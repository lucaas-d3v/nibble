#!/usr/bin/env node
// Thumbnails em Full HD, 16:9 (1920x1080) e 9:16 (1080x1920), sempre no mesmo estilo do canal:
// cena do próprio episódio no fundo, título grande com *trecho* em âmbar, a etiqueta da camada
// e a marca CAMADA ZERO embaixo. Roda sozinho no fim do make render / render60.
//
//   node pipeline/thumb.mjs ep01_tecla [--scene 3] [--at 1.5] [--title "Texto *âmbar*"] [--draft] [--format wide|vertical]
//
// No script.json (tudo opcional):
//   "thumb": { "scene": "sc03_matriz", "at": 3.4, "title": "Teclado *não avisa*", "side": "right",
//              "camera": { "pos": [...], "target": [...], "fov": 24, "focus": "nibble" } }
// Sem "thumb": cena do gancho, no instante da ação do Nibble, título = thumb_title ou o hook.
// O Nibble fica num terço olhando pra câmera e o título no outro lado ("side": lado do título).
// "nibble": { "mood": "shock", "anim": "point" } muda a pose só na thumbnail.
// A marca CAMADA ZERO fica embaixo do lado do Nibble: o canto inferior direito é do relógio do YouTube.
//
// Na 9:16 o título fica em cima e o Nibble embaixo, centralizado; "thumb": { "vertical": { ... } }
// aceita os mesmos campos (camera, at, title, nibble) só pra ela.
//
// Sai em output/<ep>_thumb.jpg e <ep>_thumb_9x16.jpg (o YouTube aceita até 2 MB), mais os .png.
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { launchBrowser } from './browser.mjs';
import { ROOT, resolveEpisode, loadEpisode, timelineFor, parseArgs } from './common.mjs';

const MAX_BYTES = 2 * 1024 * 1024;
const FORMATS = {
  wide: { W: 1920, H: 1080, suffix: '' },
  vertical: { W: 1080, H: 1920, suffix: '_9x16' },
};

export async function makeThumb(epArg, opts = {}) {
  const dir = resolveEpisode(epArg);
  const episode = loadEpisode(dir);
  const T = episode.thumb ?? {};
  const scenes = episode.scenes;
  const pick = opts.scene !== undefined ? scenes[Number(opts.scene) - 1]
    : scenes.find((s) => s.id === T.scene) ?? scenes.find((s) => s.tone === 'hook') ?? scenes[0];
  if (!pick) throw new Error(`cena ${opts.scene ?? T.scene} não existe`);

  const hook = typeof episode.hook === 'string' ? episode.hook : episode.hook?.text;
  const layer = (pick.layer ?? '').replace(/\s+/g, ' ').trim();

  // Prepara o episódio e o instante pra um formato. A cena escolhida ganha câmera própria:
  // os planos do vídeo são pensados pro 9:16 com legenda, não pra uma imagem parada com título.
  function prepare(fmt) {
    const V = fmt === 'vertical' ? { ...T, ...(T.vertical ?? {}) } : T;
    const ep = structuredClone(episode);
    const sc = ep.scenes.find((s) => s.id === pick.id);
    const n = sc.nibble?.pos ?? [-0.4, 0, 0.7];
    const side = T.side ?? 'right';
    if (fmt === 'vertical') {
      // Nibble no centro, na metade de baixo; a câmera mira acima dele pra sobrar céu pro título
      sc.camera = V.camera ?? { pos: [n[0] - 0.35, 1.0, n[2] + 3.6], target: [n[0] - 0.02, 1.1, n[2]], fov: 31, focus: 'nibble' };
    } else {
      // Nibble grande num terço, olhando pra quem vê; o outro lado livre pro título
      const dx = side === 'right' ? 0.58 : -0.58;
      sc.camera = V.camera ?? { pos: [n[0] + dx * 0.9, 1.02, n[2] + 3.0], target: [n[0] + dx, 0.82, n[2]], fov: 24, focus: 'nibble' };
    }
    delete sc.shots;
    sc.camera_move = 'static';
    sc.nibble = { ...sc.nibble, look: 'camera', ...(V.nibble ?? {}) };
    const { timeline } = timelineFor(dir, ep, 30);
    const entry = timeline.scenes.find((s) => s.id === pick.id);
    const lt = Number(opts.at ?? (opts.scene === undefined ? V.at : undefined) ?? pick.nibble?.target?.at ?? 1.2);
    const t = entry.start + Math.min(lt, entry.end - entry.start - 0.05);
    const title = opts.title ?? V.title ?? episode.thumb_title ?? hook ?? episode.title;
    return { ep, timeline, t, lt, title, side };
  }

  const draft = !!opts.draft, k = draft ? 0.5 : 1;
  const formats = opts.format ? [opts.format] : Object.keys(FORMATS);
  for (const f of formats) if (!FORMATS[f]) throw new Error(`formato "${f}" não existe (wide, vertical)`);
  const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: Number(opts.port ?? 5176), strictPort: false, hmr: false } });
  await server.listen();
  const browser = await launchBrowser();
  try {
    for (const fmt of formats) {
      const { W, H, suffix } = FORMATS[fmt];
      const { ep, timeline, t, lt, title, side } = prepare(fmt);
      const page = await browser.newPage({ viewport: { width: W * k, height: H * k }, deviceScaleFactor: 1 });
      page.on('pageerror', (e) => console.error('[página]', e.message));
      await page.goto(server.resolvedUrls.local[0], { waitUntil: 'load' });
      await page.waitForFunction(() => window.CZ?.ready, null, { timeout: 60_000 });
      await page.evaluate(([e, tl, c]) => { window.CZ.configure(c); window.CZ.load(e, tl); },
        [ep, timeline, { samples: draft ? 1 : Number(opts.samples ?? 24), shutter: 0, aperture: draft ? 0 : 0.01, hud: false, aspect: W / H }]);
      await page.evaluate((x) => window.CZ.renderAtTime(x), t);
      await page.evaluate(([html]) => {
        const d = document.createElement('div');
        d.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:10;container-type:size';
        d.innerHTML = html;
        document.getElementById('stage').appendChild(d);
        return document.fonts.ready;
      }, [fmt === 'vertical' ? overlayVertical({ title, layer }) : overlay({ title, side, layer })]);
      mkdirSync(join(dir, 'output'), { recursive: true });
      const base = join(dir, 'output', `${episode.episode_id}_thumb${suffix}${draft ? '_rascunho' : ''}`);
      const clip = { x: 0, y: 0, width: W * k, height: H * k };
      writeFileSync(`${base}.png`, await page.screenshot({ type: 'png', clip }));
      let q = 92, jpg;
      do { jpg = await page.screenshot({ type: 'jpeg', quality: q, clip }); q -= 6; } while (jpg.length > MAX_BYTES && q > 50);
      writeFileSync(`${base}.jpg`, jpg);
      console.log(`${base}.jpg  (${W * k}x${H * k}, ${(statSync(`${base}.jpg`).size / 1024).toFixed(0)} KB, cena ${pick.id} em ${lt.toFixed(2)} s)`);
      await page.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }
}

// Medidas em cqw/cqh (fração do quadro), então o rascunho em meia resolução sai igual.
function overlay({ title, side, layer }) {
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const words = title.replace(/\*/g, '').trim().split(/\s+/).length;
  // título curto fica enorme; longo diminui até caber em 3 linhas na metade do quadro
  const size = words <= 3 ? 10.5 : words <= 5 ? 8.8 : 7.4;
  const t = esc(title).replace(/\*(.+?)\*/g, '<span class="a">$1</span>');
  const right = side === 'right';
  const pos = right ? 'right:4.2cqw;text-align:right' : 'left:4.2cqw;text-align:left';
  return `
  <style>
    .cz-t { position:absolute; ${pos}; top:50%; transform:translateY(-58%); width:52cqw;
      font:700 ${size}cqw/0.98 'Space Grotesk',sans-serif; letter-spacing:-0.02em; text-transform:uppercase;
      color:#f8fafc; -webkit-text-stroke:0.55cqw #05070b; paint-order:stroke fill;
      text-shadow:0 0.5cqw 2.4cqw rgba(0,0,0,0.65); text-wrap:balance; }
    .cz-t .a { color:#ffb020; }
    .cz-l { position:absolute; ${right ? 'right' : 'left'}:4.4cqw; top:5.2cqh; font:600 1.55cqw 'JetBrains Mono',monospace;
      letter-spacing:0.16em; text-transform:uppercase; color:#38d6ff; border:0.16cqw solid rgba(56,214,255,0.75);
      border-radius:0.7cqw; padding:0.6cqw 1.1cqw; background:rgba(5,7,11,0.6); }
    .cz-m { position:absolute; ${right ? 'left' : 'right'}:4.4cqw; bottom:5.6cqh; font:700 2.1cqw 'Space Grotesk',sans-serif;
      letter-spacing:-0.01em; color:#f8fafc; text-shadow:0 0.2cqw 1cqw rgba(0,0,0,0.7); }
    .cz-m span { color:#ffb020; }
  </style>
  <div style="position:absolute;inset:0;background:linear-gradient(to ${right ? 'left' : 'right'},
    rgba(5,7,11,0.82) 0%, rgba(5,7,11,0.6) 32%, rgba(5,7,11,0) 62%)"></div>
  <div style="position:absolute;inset:0;box-shadow:inset 0 0 14cqw rgba(0,0,0,0.55)"></div>
  ${layer ? `<div class="cz-l">${esc(layer)}</div>` : ''}
  <div class="cz-t">${t}</div>
  <div class="cz-m">CAMADA <span>ZERO</span></div>`;
}

// 9:16: marca, etiqueta da camada e título no terço de cima; o Nibble embaixo. Nada de texto
// nas bordas: no feed do Shorts os botões cobrem a direita e o nome do canal cobre o rodapé.
function overlayVertical({ title, layer }) {
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const words = title.replace(/\*/g, '').trim().split(/\s+/).length;
  const size = words <= 3 ? 15 : words <= 5 ? 12.5 : 10.5;
  const t = esc(title).replace(/\*(.+?)\*/g, '<span class="a">$1</span>');
  return `
  <style>
    .cz-t { position:absolute; left:7cqw; right:7cqw; top:17cqh; text-align:center;
      font:700 ${size}cqw/0.98 'Space Grotesk',sans-serif; letter-spacing:-0.02em; text-transform:uppercase;
      color:#f8fafc; -webkit-text-stroke:0.95cqw #05070b; paint-order:stroke fill;
      text-shadow:0 0.9cqw 4cqw rgba(0,0,0,0.65); text-wrap:balance; }
    .cz-t .a { color:#ffb020; }
    .cz-l { position:absolute; left:50%; transform:translateX(-50%); top:10.5cqh; white-space:nowrap;
      font:600 2.8cqw 'JetBrains Mono',monospace; letter-spacing:0.16em; text-transform:uppercase; color:#38d6ff;
      border:0.3cqw solid rgba(56,214,255,0.75); border-radius:1.2cqw; padding:1.1cqw 2cqw; background:rgba(5,7,11,0.6); }
    .cz-m { position:absolute; left:0; right:0; top:4.6cqh; text-align:center; font:700 4.2cqw 'Space Grotesk',sans-serif;
      color:#f8fafc; text-shadow:0 0.3cqw 2cqw rgba(0,0,0,0.75); }
    .cz-m span { color:#ffb020; }
  </style>
  <div style="position:absolute;inset:0;background:linear-gradient(to bottom,
    rgba(5,7,11,0.85) 0%, rgba(5,7,11,0.62) 30%, rgba(5,7,11,0) 50%, rgba(5,7,11,0) 82%, rgba(5,7,11,0.45) 100%)"></div>
  <div style="position:absolute;inset:0;box-shadow:inset 0 0 22cqw rgba(0,0,0,0.5)"></div>
  ${layer ? `<div class="cz-l">${esc(layer)}</div>` : ''}
  <div class="cz-t">${t}</div>
  <div class="cz-m">CAMADA <span>ZERO</span></div>`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = parseArgs(process.argv.slice(2));
  if (!a._[0]) { console.error('uso: node pipeline/thumb.mjs <episódio> [--scene n] [--at s] [--title "..."] [--draft] [--format wide|vertical]'); process.exit(1); }
  await makeThumb(a._[0], a);
}
