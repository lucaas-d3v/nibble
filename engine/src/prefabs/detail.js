// Ferramentas de detalhe pra modelos que não parecem placeholder. Tudo aqui foi testado no motor
// (ver .claude/skills/objetos-3d). Use em vez de BoxGeometry crua em qualquer coisa fabricada.
import * as THREE from 'three';

/** Retângulo de cantos redondos (Shape) centrado na origem. */
export function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * Placa w × h × d centrada na origem, cantos de raio r, aresta chanfrada de b. Frente em +z.
 * Celular, cartão, controle, tampa, painel. Não chame computeVertexNormals depois (facetaria o chanfro).
 */
export function slab(w, h, d, r, b = Math.min(d * 0.3, r * 0.5), { curveSegments = 14, bevelSegments = 5 } = {}) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, h - 2 * b, Math.max(1e-3, r - b)), {
    depth: Math.max(1e-4, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments, curveSegments,
  });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return g;
}

/** UV planar 0..1 na face da frente de um slab (pra textura de serigrafia, tela, desgaste). */
export function planarUV(geo, w, h) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  uv.needsUpdate = true;
  return geo;
}

/**
 * Tela desenhada em canvas que só redesenha quando a chave muda (quantize: inteiro, texto).
 * aspect = altura / largura.
 */
export function canvasScreen(px = 1024, aspect = 2.05) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * aspect);
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = null;
  return {
    tex, W: cv.width, H: cv.height,
    draw(key, paint) { if (key === last) return; last = key; paint(ctx, cv.width, cv.height); tex.needsUpdate = true; },
  };
}

/**
 * Mapa normal a partir de um mapa de altura desenhado em canvas: branco é alto, preto é fundo,
 * o cinza 50% de base é plano. Dá frestas, parafusos, grade de ventilação, texto em relevo e costura
 * sem uma única face a mais na geometria.
 *   normalFromHeight(1024, (g, s) => { g.fillStyle = '#000'; g.fillRect(...) }, 3)
 */
export function normalFromHeight(size, draw, strength = 3) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, size, size);
  draw(g, size);
  const src = g.getImageData(0, 0, size, size).data;
  const out = g.createImageData(size, size), d = out.data;
  const h = (x, y) => src[((((y + size) % size) * size) + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let nx = -(h(x + 1, y) - h(x - 1, y)) * strength, ny = (h(x, y + 1) - h(x, y - 1)) * strength, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * size + x) * 4;
      d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}

/** Mapa de rugosidade em canvas: base + marcas (dedo, risco, mancha). Cinza claro = fosco. */
export function roughnessCanvas(size, base, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  const v = Math.round(base * 255); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, 0, size, size);
  draw?.(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}
