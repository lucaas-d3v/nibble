#!/usr/bin/env node
// Arte do canal: foto de perfil e banners, renderizados pelo próprio motor (o Nibble de verdade,
// não um desenho à parte) no tamanho exato que cada rede pede.
//
//   node pipeline/brand.mjs                    todas as peças de brand/assets.json
//   node pipeline/brand.mjs perfil             só uma
//   node pipeline/brand.mjs --guides           desenha as áreas seguras por cima (pra conferir)
//   node pipeline/brand.mjs --draft            rápido: metade do tamanho, 1 amostra
//
// Saída em brand/out/. Com CZ_GPU=1 sai em segundos; no software, alguns minutos por peça.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { launchBrowser } from './browser.mjs';
import { ROOT, parseArgs } from './common.mjs';
import { buildTimeline } from '../shared/timeline.js';

const args = parseArgs(process.argv.slice(2));
const cfg = JSON.parse(readFileSync(join(ROOT, 'brand', 'assets.json'), 'utf8'));
const only = args._[0];
const assets = cfg.assets.filter((a) => !only || a.id === only);
if (!assets.length) { console.error(`peça "${only}" não existe (${cfg.assets.map((a) => a.id).join(', ')})`); process.exit(1); }
const draft = !!args.draft;
const outDir = join(ROOT, 'brand', 'out');
mkdirSync(outDir, { recursive: true });

// Texto por cima da imagem. Tudo em px do tamanho final; "*trecho*" sai em âmbar.
// Cada camada: { kind: 'wordmark'|'line'|'tag'|'stack', x, y, size, align, ... }
function overlayHTML(a, k) {
  const px = (v) => `${(v * k).toFixed(1)}px`;
  const amber = (s) => s.replace(/\*(.+?)\*/g, '<span style="color:#ffb020">$1</span>');
  const parts = [];
  if (a.scrim) {
    // escurece um lado pra o texto ler em cima do cenário sem caixa nem borda
    const { side = 'right', from = 0.45, strength = 0.7 } = a.scrim;
    parts.push(`<div style="position:absolute;inset:0;background:linear-gradient(to ${side === 'right' ? 'left' : 'right'},
      rgba(5,7,11,${strength}) 0%, rgba(5,7,11,${strength * 0.75}) ${(1 - from) * 55}%, rgba(5,7,11,0) ${(1 - from) * 100}%)"></div>`);
  }
  for (const L of a.text ?? []) {
    const anchor = L.align === 'right' ? `right:${px(a.size[0] - L.x)}` : L.align === 'center' ? `left:${px(L.x)};transform:translateX(-50%)` : `left:${px(L.x)}`;
    const base = `position:absolute;${anchor};top:${px(L.y)};white-space:nowrap;text-align:${L.align ?? 'left'};`;
    if (L.kind === 'wordmark') {
      parts.push(`<div style="${base}font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:${px(L.size)};line-height:0.92;
        letter-spacing:-0.025em;color:#f8fafc;text-shadow:0 ${px(L.size * 0.04)} ${px(L.size * 0.25)} rgba(0,0,0,0.55)">${amber(L.text)}</div>`);
    } else if (L.kind === 'line') {
      parts.push(`<div style="${base}font-family:'Space Grotesk',sans-serif;font-weight:500;font-size:${px(L.size)};line-height:1.15;
        color:rgba(248,250,252,0.86);text-shadow:0 ${px(2)} ${px(L.size * 0.5)} rgba(0,0,0,0.7)">${amber(L.text)}</div>`);
    } else if (L.kind === 'tag') {
      // mesma pílula das camadas nos vídeos
      parts.push(`<div style="${base}font-family:'JetBrains Mono',monospace;font-weight:600;font-size:${px(L.size)};letter-spacing:0.18em;
        text-transform:uppercase;color:rgba(56,214,255,0.95);border:${px(Math.max(1.5, L.size * 0.08))} solid rgba(56,214,255,0.7);
        border-radius:${px(L.size * 0.4)};padding:${px(L.size * 0.38)} ${px(L.size * 0.75)};background:rgba(5,7,11,0.45)">${amber(L.text)}</div>`);
    }
  }
  if (args.guides) {
    for (const g of a.guides ?? []) {
      const [w, h] = g.size, x = g.at ? g.at[0] : (a.size[0] - w) / 2, y = g.at ? g.at[1] : (a.size[1] - h) / 2;
      parts.push(`<div style="position:absolute;left:${px(x)};top:${px(y)};width:${px(w)};height:${px(h)};
        border:${px(3)} dashed ${g.color ?? '#ff3b6b'};${g.round ? 'border-radius:50%;' : ''}box-sizing:border-box"></div>
        <div style="position:absolute;left:${px(x + 8)};top:${px(y + 6)};font:600 ${px(22)} 'JetBrains Mono';color:${g.color ?? '#ff3b6b'}">${g.label ?? ''}</div>`);
    }
  }
  return parts.join('');
}

const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: Number(args.port ?? 5174), strictPort: false, hmr: false } });
await server.listen();
const browser = await launchBrowser();
try {
  for (const a of assets) {
    const k = draft ? 0.5 : 1;
    const [W, H] = a.size, w = Math.round(W * k), h = Math.round(H * k);
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => console.error('[página]', e.message));
    await page.goto(server.resolvedUrls.local[0], { waitUntil: 'load' });
    await page.waitForFunction(() => window.CZ?.ready, null, { timeout: 60_000 });
    const episode = { episode_id: `brand_${a.id}`, title: a.id, outfit: cfg.outfit ?? 'esd', scenes: [{ id: a.id, narration: 'Oi.', ...a.scene }] };
    const timeline = buildTimeline(episode, {}, 30);
    const t0 = Date.now();
    await page.evaluate(([ep, tl, c]) => { window.CZ.configure(c); window.CZ.load(ep, tl); },
      [episode, timeline, { samples: draft ? 1 : Number(args.samples ?? a.samples ?? 24), shutter: 0, aperture: draft ? 0 : a.aperture ?? 0.012, hud: false, aspect: W / H }]);
    await page.evaluate((t) => window.CZ.renderAtTime(t), a.at ?? 1.5);
    await page.evaluate((html) => {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:10';
      d.innerHTML = html;
      document.getElementById('stage').appendChild(d);
      return document.fonts.ready;
    }, overlayHTML(a, k));
    const name = `${a.file ?? a.id}${args.guides ? '_guias' : ''}${draft ? '_rascunho' : ''}.png`;
    const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: w, height: h } });
    writeFileSync(join(outDir, name), png);
    console.log(`${join('brand/out', name)}  (${w}x${h}, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
