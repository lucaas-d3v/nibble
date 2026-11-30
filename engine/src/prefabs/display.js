import * as THREE from 'three';
import { PALETTE, mat, metal, glow, mesh, canvasTexture, lerp, smooth, ramp, clamp01, hash, easeOutBack } from '../util.js';
import { createEmitter } from '../sim/sim.js';
import { boardMaterial } from '../sim/gen.js';
import { pcb, labelTexture, nandLabel } from './common.js';
import { wornMaterial } from '../sim/gen.js';
import { slab, squircleLathe, roughnessCanvas, roundedRect } from './detail.js';

let screenMaps = null;

/**
 * Monitor com a letra sendo digitada (a tela do ep01: "quem escreveu esse A?").
 * Onde aparece: ep01 (cenas 1 e 6, flutuando acima do Nibble, plano hero; o A é o que a pessoa lê).
 * Identidade: painel fino de moldura estreita (queixo um pouco maior embaixo), aresta chanfrada que pega a luz,
 *   caixa de trás mais funda no meio, pescoço de metal inclinado e base oval de metal. Sem o pé vira um quadro;
 *   sem a moldura, um tablet.
 * Medidas de referência (monitor de 24", 16:10 da tela em canvas): ~535 × 340 mm de painel, moldura de ~8 mm,
 *   base de ~230 × 160 mm. Painel = 1,48 de largura; centro do painel na origem, frente pra +z.
 * Campos: text, type_at, char_time (o texto aparece letra por letra, com o cursor ciano piscando).
 * Âncoras: centro da tela [0, 0.02, 0.03]; canto de cima à direita [0.7, 0.44, 0.03]; base [0, -0.82, 0].
 */
export function screen(o) {
  const root = new THREE.Group();
  const W = 1.48, H = 0.94, D = 0.05;
  screenMaps ??= { rough: roughnessCanvas(512, 0.55, (g, s) => {
    g.fillStyle = 'rgba(40,40,40,0.35)'; g.beginPath(); g.ellipse(s * 0.7, s * 0.3, s * 0.1, s * 0.06, 0.5, 0, 7); g.fill();
    g.beginPath(); g.ellipse(s * 0.2, s * 0.75, s * 0.08, s * 0.05, -0.3, 0, 7); g.fill();
  }) };
  const shell = wornMaterial(0x1d2128, 'rubber', { seed: 81, roughness: 0.62, normalScale: 0.18 });
  // painel: placa de quina chanfrada (a moldura é a borda dela em volta da tela)
  root.add(mesh(slab(W, H, D, 0.022, 0.009), shell));
  // vidro preto da moldura, só na frente, com marca de dedo
  root.add(mesh(slab(W - 0.012, H - 0.012, 0.004, 0.018, 0.0015), new THREE.MeshPhysicalMaterial({
    color: 0x0b0e12, roughness: 1, roughnessMap: screenMaps.rough, clearcoat: 0.3, clearcoatRoughness: 0.3,
  }), { pos: [0, 0, D / 2] }));
  // caixa de trás: mais funda no meio, onde entra o pescoço
  root.add(mesh(slab(0.9, 0.56, 0.07, 0.08, 0.025), shell, { pos: [0, -0.04, -D / 2 - 0.025] }));
  // pescoço e base oval de metal escovado
  // metal fosco: a base é uma superfície plana e grande virada pra luz; metal liso nela estoura no bloom
  const alu = new THREE.MeshPhysicalMaterial({ color: 0x6f7782, metalness: 1, roughness: 0.66, roughnessMap: screenMaps.rough });
  const neck = new THREE.Group(); neck.position.set(0, -0.8, -0.1);
  neck.add(mesh(slab(0.13, 0.78, 0.03, 0.03, 0.01), alu, { pos: [0, 0.39, 0] }));
  root.add(neck);
  root.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 28), alu, { pos: [0, -0.81, -0.1] }));
  const baseGeo = squircleLathe([[0, -0.84], [0.33, -0.84], [0.34, -0.836], [0.345, -0.828], [0.335, -0.818], [0.32, -0.815], [0, -0.815]], { n: 2, segments: 64, sz: 0.62 });
  root.add(mesh(baseGeo, alu, { pos: [0, 0, -0.06] }));
  // LED de ligado no queixo (ponto pequeno)
  root.add(mesh(new THREE.SphereGeometry(0.006, 10, 8), glow(PALETTE.cyan, 2.2), { pos: [0.66, -0.445, D / 2 + 0.004], shadow: false }));
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 480;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // conteúdo: fundo quase preto, só a letra e o cursor passam um pouco do limiar do bloom
  const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.2, specularIntensity: 0.35 });
  root.add(mesh(new THREE.PlaneGeometry(1.42, 0.84), m, { pos: [0, 0.02, D / 2 + 0.0035], shadow: false }));
  const text = o.text ?? 'A', typeAt = o.type_at ?? 1.0;
  let last = '';
  return {
    root,
    update(lt) {
      const shown = text.slice(0, Math.max(0, Math.floor((lt - typeAt) / (o.char_time ?? 0.12)) + 1));
      const cursor = Math.floor(lt * 2.5) % 2 === 0;
      const stateKey = shown + cursor;
      if (stateKey === last) return; last = stateKey;
      ctx.fillStyle = '#07101c'; ctx.fillRect(0, 0, 768, 480);
      ctx.fillStyle = '#16314a'; ctx.fillRect(0, 0, 768, 44);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(28 + i * 30, 22, 9, 0, 7); ctx.fill(); });
      ctx.font = '600 210px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffb020';
      const wT = ctx.measureText(lt >= typeAt ? shown : '').width, x0 = 384 - (wT + 40) / 2;
      if (lt >= typeAt) ctx.fillText(shown, x0, 272);
      if (cursor) { ctx.fillStyle = '#38d6ff'; ctx.fillRect(x0 + (lt >= typeAt ? wT : 0) + 12, 180, 26, 180); }
      tex.needsUpdate = true;
    },
  };
}

/**
 * Janela de terminal flutuando (o computador "falando" em texto).
 * Onde aparece: catálogo (cena 9); episódios de software. Plano prop, inclinada pra câmera.
 * Identidade: painel escuro de canto redondo com a aresta chanfrada (pega a luz de contorno), moldura fina mais clara
 *   em volta do vidro, barra de título com os três botões, texto monoespaçado verde no prompt e cursor ciano.
 * Medidas: 1,6 × 1,0 × 0,05 (proporção de janela 16:10). Centro na origem, tela pra +z.
 * Campos: lines (`$` verde, `!` vermelho), type_at, char_time.
 * Âncoras: centro da tela [0, 0, 0.03]; primeira linha [-0.6, 0.28, 0.03].
 */
export function terminal(o) {
  const root = new THREE.Group();
  const body = wornMaterial(0x161b23, 'rubber', { seed: 83, roughness: 0.55, normalScale: 0.15 });
  root.add(mesh(slab(1.6, 1.0, 0.05, 0.045, 0.012), body));
  // moldura fina e clara em volta do vidro (o que separa a janela do fundo escuro)
  const rim = new THREE.Shape(); const outer = roundedRect(1.555, 0.965, 0.03); rim.setFromPoints(outer.getPoints(16));
  rim.holes.push(new THREE.Path(roundedRect(1.53, 0.94, 0.02).getPoints(16).reverse()));
  const rimGeo = new THREE.ExtrudeGeometry(rim, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
  root.add(mesh(rimGeo, new THREE.MeshPhysicalMaterial({ color: 0x5b6b80, metalness: 0.6, roughness: 0.35 }), { pos: [0, 0, 0.024] }));
  const cv = document.createElement('canvas'); cv.width = 800; cv.height = 500;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  root.add(mesh(new THREE.PlaneGeometry(1.52, 0.93), new THREE.MeshPhysicalMaterial({ color: 0x000000, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 1.2, roughness: 0.22, specularIntensity: 0.35 }), { pos: [0, 0, 0.0262], shadow: false }));
  const lines = o.lines ?? ['$ make render', 'ok'], ct = o.char_time ?? 0.05, at = o.type_at ?? 0.8;
  let last = '';
  return {
    root,
    update(lt) {
      let n = Math.max(0, Math.floor((lt - at) / ct));
      const shown = lines.map((l) => { const k = Math.min(l.length, n); n -= l.length + 4; return n + l.length + 4 >= 0 ? l.slice(0, k) : null; }).filter((l) => l !== null);
      const cursor = Math.floor(lt * 2.5) % 2 === 0;
      const key = shown.join('|') + cursor;
      if (key === last) return; last = key;
      ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, 800, 500);
      ctx.fillStyle = '#111a24'; ctx.fillRect(0, 0, 800, 40);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(26 + i * 28, 20, 8, 0, 7); ctx.fill(); });
      ctx.font = '500 34px "JetBrains Mono", monospace'; ctx.textBaseline = 'top';
      shown.forEach((l, i) => { ctx.fillStyle = l.startsWith('$') ? '#7CFFB2' : l.startsWith('!') ? '#ff8a80' : '#d8e1ec'; ctx.fillText(l, 24, 64 + i * 46); });
      if (cursor) { const l = shown[shown.length - 1] ?? ''; ctx.fillStyle = '#38d6ff'; ctx.fillRect(24 + ctx.measureText(l).width + 4, 64 + Math.max(0, shown.length - 1) * 46, 18, 36); }
      tex.needsUpdate = true;
    },
  };
}
