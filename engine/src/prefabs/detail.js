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

/**
 * Torno de seção "quadrada arredondada": um LatheGeometry cujo círculo vira superelipse
 * (|x|^n + |z|^n = r^n). n = 2 é o torno comum; 4 a 6 dá quadrado de canto redondo; 8+ fica quase reto.
 * points: perfil [[r, y], ...] como no LatheGeometry, do eixo embaixo, pra fora, subindo e voltando pro eixo
 * em cima (normais pra fora). sx, sz esticam a seção (retângulo). Tampa de tecla, carcaça de switch, corpo de
 * chip, pé de monitor: qualquer peça de plástico injetado que é "uma caixa de lados inclinados e cantos macios".
 * Quina viva no perfil: dois pontos bem próximos (o torno suaviza as normais entre pontos vizinhos).
 */
export function squircleLathe(points, { n = 4, segments = 64, sx = 1, sz = 1 } = {}) {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);
  const p = g.attributes.position, rows = points.length;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
    if (r < 1e-9) continue;
    const k = (Math.abs(x / r) ** n + Math.abs(z / r) ** n) ** (-1 / n);
    p.setXYZ(i, x * k * sx, p.getY(i), z * k * sz);
  }
  g.computeVertexNormals();
  // a primeira coluna se repete no fim (costura) e o eixo tem um vértice por fatia: as normais têm que bater
  const nr = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let j = 0; j < rows; j++) {
    if (points[j][0] < 1e-9) {
      v.set(0, 0, 0);
      for (let i = 0; i <= segments; i++) v.add(w.fromBufferAttribute(nr, i * rows + j));
      v.normalize();
      for (let i = 0; i <= segments; i++) nr.setXYZ(i * rows + j, v.x, v.y, v.z);
    } else {
      const a = j, b = segments * rows + j;
      v.fromBufferAttribute(nr, a).add(w.fromBufferAttribute(nr, b)).normalize();
      nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z);
    }
  }
  nr.needsUpdate = true;
  return g;
}

/** "Raio" de superelipse do ponto (x, z): o r do squircleLathe em que ele cai (pra decalque seguir a forma). */
export const squircleRadius = (x, z, n = 4, sx = 1, sz = 1) => (Math.abs(x / sx) ** n + Math.abs(z / sz) ** n) ** (1 / n);

/** Hélice em torno do eixo y, da base (y = 0) pra cima (up) ou pra baixo: mola, antena helicoidal. */
export class HelixCurve extends THREE.Curve {
  constructor(r, h, turns, up = false) { super(); this.r = r; this.h = h; this.turns = turns; this.up = up; }
  getPoint(t, out = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return out.set(Math.cos(a) * this.r, (this.up ? 1 : -1) * t * this.h, Math.sin(a) * this.r);
  }
}

/**
 * Mola de verdade (fio enrolado, de y = 0 até h) que comprime sem achatar o fio: setLength(L) recalcula
 * só a altura do centro do fio. Função pura de L: dá pra chamar em todo sub-quadro.
 */
export function springGeometry(r, h, turns, wire, { tubular = 160, radial = 8 } = {}) {
  const curve = new HelixCurve(r, h, turns, true);
  const g = new THREE.TubeGeometry(curve, tubular, wire, radial, false);
  const p = g.attributes.position, base = Float32Array.from(p.array), cy = new Float32Array(p.count);
  // centro do fio de cada vértice: o tubo é montado anel por anel, (radial + 1) vértices por anel
  for (let i = 0; i <= tubular; i++) {
    const y = curve.getPoint(i / tubular).y;
    for (let k = 0; k <= radial; k++) cy[i * (radial + 1) + k] = y;
  }
  let last = h;
  g.setLength = (L) => {
    if (Math.abs(L - last) < 1e-4) return;
    last = L;
    const s = L / h;
    for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = base[i * 3 + 1] + cy[i] * (s - 1);
    p.needsUpdate = true;
  };
  return g;
}
