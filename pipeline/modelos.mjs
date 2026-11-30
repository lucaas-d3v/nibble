#!/usr/bin/env node
// Catálogo visual dos modelos: renderiza cada prefab sozinho, enquadrado automático, no mesmo plano,
// e salva em docs/modelos/<tipo>.jpg. É o que o Claude Code olha antes de decidir se um modelo serve
// pra um roteiro ou precisa ser refeito (skill objetos-3d), e o que mostra a biblioteca crescendo.
//
//   node pipeline/modelos.mjs                  todos           (make modelos)
//   node pipeline/modelos.mjs phone router     só esses        (make modelos TIPO="phone router")
//   node pipeline/modelos.mjs --draft          rápido, pra conferir enquadramento
//
// Cada tipo aparece no estado mais revelador (tecla apertada, processador aberto), definido em DEMOS.
// Tipo novo sem demo sai no estado padrão: acrescente a demo dele aqui junto com o prefab.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { launchBrowser } from './browser.mjs';
import { ROOT, parseArgs } from './common.mjs';
import { buildTimeline } from '../shared/timeline.js';
import { PREFABS } from '../shared/catalog.js';

// estado de exibição de cada tipo: campos do objeto e o instante da foto
export const DEMOS = {
  cpu: { o: { cutaway: true, open_at: 0.2 }, at: 1.6, view: 'top' },
  ram: { o: { active: true }, at: 1.2 },
  chip: { o: { label: 'MCU', on_at: 0.2 }, at: 1.2, view: 'top' },
  key: { o: { label: 'A', press_at: 1.0, hold: 2 }, at: 1.4 },
  key_matrix: { o: { rows: 4, cols: 6, hit: [1, 2], hit_at: 0.5 }, at: 1.4, view: 'top' },
  cable: { o: { from: [-0.6, 0.2, 0], to: [0.6, -0.15, 0], sag: 0.3, pulses: 4, start_at: 0 }, at: 1.4 },
  bit_grid: { o: { pattern: '01000001', start_at: 0.2 }, at: 1.6 },
  transistor: { o: { on_at: 0.5 }, at: 1.4 },
  screen: { o: { text: 'A', type_at: 0.3 }, at: 1.2 },
  particles: { o: { kind: 'sparks', start_at: 0.8, count: 90, speed: 1.6, spread: 0.9, floor: -0.4, size: 0.012 }, at: 1.1 },
  ssd: { o: { active: true }, at: 1.2, view: 'top' },
  fan: { o: { rpm: 900, spin_at: 0.2 }, at: 1.4 },
  gpu: { o: { rpm: 900, spin_at: 0.2 }, at: 1.4 },
  hdd: { o: { rpm: 5400, seek_at: 0.4, cutaway: true }, at: 1.4, view: 'top' },
  gate: { o: { gate: 'nand', inputs: ['10'], start_at: 0.2 }, at: 1.2, view: 'top' }, // uma entrada acesa e a saída acesa: mostra o fio apagado e o aceso
  mem_cells: { o: { rows: 4, cols: 8, pattern: '10110010', write_at: 0.2 }, at: 1.6 },
  packet: { o: { label: 'GET /' }, at: 1.2 },
  terminal: { o: { lines: ['$ make episodio', 'pronto'], type_at: 0.2 }, at: 2.4 },
  router: { o: { on_at: 0.2, traffic: 0.5 }, at: 1.3 },
  phone: { o: { ui: { kind: 'map', card: '200 m' } }, at: 1.2 },
  satellite: { o: { broadcast_at: 1.05 }, at: 1.3 }, // o primeiro anel ainda perto da antena: o enquadramento fica no satélite
  beam: { o: { from: [-0.6, 0.3, 0], to: [0.6, -0.3, 0], start_at: 0, pulses: 3 }, at: 1.2 },
  microwave: { o: { on_at: 0.2, timer: 30, food: 'mug' }, at: 1.4 },
  wave: { o: { length: 1.4, wavelength: 0.35, amplitude: 0.12, start_at: 0 }, at: 1.4 },
  external_hd: { o: { label: '1 TB', active: true }, at: 1.2 },
  monitor: { o: { ui: { kind: 'drive', name: 'HD externo', from: 1000, to: 931, at: 0.2, dur: 0.8, unit: 'GB' } }, at: 1.4 },
  remote: { o: { press_at: 0.8, hold: 1 }, at: 1.2 },
  subpixels: { o: { layout: 'diamond', color: [1, 0.5, 0.1] }, at: 1.2 },
  card: { o: {}, at: 1.2 },
  card_reader: { o: { ui: [{ kind: 'pos', status: 'wait', amount: 'R$ 12,50' }] }, at: 1.2 },
  earbuds: { o: { open: true }, at: 1.2 },
  qr_paper: { o: {}, at: 1.2 },
  box: { o: { color: 0x8a94a3 }, at: 1 },
  sphere: { o: { color: 0x8a94a3 }, at: 1 },
  cylinder: { o: { color: 0x8a94a3 }, at: 1 },
  arrow: { o: { color: 0xffb020 }, at: 1 },
};

const args = parseArgs(process.argv.slice(2));
const only = args._.length ? args._ : PREFABS;
const bad = only.filter((t) => !PREFABS.includes(t));
if (bad.length) { console.error(`tipo desconhecido: ${bad.join(', ')} (catálogo: ${PREFABS.join(', ')})`); process.exit(1); }
const draft = !!args.draft;
const S = draft ? 360 : 720;
const outDir = join(ROOT, 'docs', 'modelos');
mkdirSync(outDir, { recursive: true });

// objeto no alto, longe do chão do estúdio; o Nibble fica fora (visible: false)
const P = [0, 1.25, 0];
const episodeFor = (type, camera) => ({
  episode_id: `ep97_modelo_${type}`, title: type, outfit: 'esd',
  scenes: [{
    id: 'm', narration: 'Modelo.', environment: 'vazio', tone: 'curious', camera_move: 'static', camera,
    nibble: { visible: false, pos: [-3, 0, 0] },
    objects: [{ id: 'o', type, pos: P, ...(DEMOS[type]?.o ?? {}) }],
  }],
});

const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: 5178, strictPort: false, hmr: false } });
await server.listen();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: S, height: S }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('[página]', e.message));
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'load' });
  await page.waitForFunction(() => window.CZ?.ready, null, { timeout: 60_000 });
  for (const type of only) {
    const t0 = Date.now(), demo = DEMOS[type] ?? {}, at = demo.at ?? 1.2;
    // 1ª passada: mede a caixa do objeto; 2ª: câmera em 3/4 (ou de cima) que enquadra a caixa
    const probe = episodeFor(type, 'hero');
    await page.evaluate(([e, tl]) => { window.CZ.configure({ samples: 1, hud: false, aspect: 1 }); window.CZ.load(e, tl); }, [probe, buildTimeline(probe, {}, 30)]);
    const b = await page.evaluate(([t]) => window.CZ.bounds(t, 'o'), [at]);
    const c = b.min.map((v, k) => (v + b.max[k]) / 2), size = b.max.map((v, k) => v - b.min[k]);
    const r = Math.max(0.15, Math.hypot(...size) / 2), fov = 28;
    const dist = (r / Math.sin((fov * Math.PI) / 360)) * 1.08;
    const dir = demo.view === 'top' ? [0.35, 0.82, 0.45] : [0.55, 0.32, 0.77];
    const n = Math.hypot(...dir);
    const camera = { pos: c.map((v, k) => v + (dir[k] / n) * dist), target: c, fov, focus: c };
    const ep = episodeFor(type, camera);
    await page.evaluate(([e, tl, cfg]) => { window.CZ.configure(cfg); window.CZ.load(e, tl); },
      [ep, buildTimeline(ep, {}, 30), { samples: draft ? 2 : 16, shutter: 0, aperture: 0, hud: false, aspect: 1 }]);
    await page.evaluate(([t]) => window.CZ.renderAtTime(t), [at]);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: S, height: S } });
    writeFileSync(join(outDir, `${type}.jpg`), jpg);
    console.log(`docs/modelos/${type}.jpg  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
} finally {
  await browser.close();
  await server.close();
}
