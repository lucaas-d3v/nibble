import * as THREE from 'three';
import { PALETTE, mat, mesh, glow, smooth, clamp01, hash, canvasTexture } from '../util.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { surfaceMaps, wornMaterial } from '../sim/gen.js';
import { normalFromHeight, roughnessCanvas } from './detail.js';

// Objetos do dia a dia: o que a pessoa reconhece no quadro 0 (celular, roteador, controle...).
// Cada um com a ficha no topo, como pede a skill objetos-3d.

// ---------------------------------------------------------------- formas

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Placa w × h × d centrada na origem, cantos de raio r, aresta chanfrada de b. Frente em +z. */
export function slab(w, h, d, r, b = Math.min(d * 0.3, r * 0.5), curve = 14) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, h - 2 * b, Math.max(1e-3, r - b)), {
    depth: Math.max(1e-4, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b,
    bevelSegments: 5, curveSegments: curve,
  });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return g; // sem computeVertexNormals: a geometria não é indexada e as normais virariam facetadas
}

/** Plano com cantos arredondados e UV de 0 a 1 (o canvas inteiro cabe nele, sem esticar). */
function roundedPlane(w, h, r, curve = 16) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), curve);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  uv.needsUpdate = true;
  return g;
}

/** Canvas que só redesenha quando a chave muda (a chave tem que ser quantizada). */
function canvasScreen(px, aspect) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * aspect);
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = null;
  return {
    tex, W: cv.width, H: cv.height,
    draw(key, paint) { if (key === last) return; last = key; paint(ctx, cv.width, cv.height); tex.needsUpdate = true; },
  };
}

// valor animado: número fixo ou { from, to, at, dur }
const anim = (x, lt, def) => {
  if (x === undefined || x === null) return def;
  if (typeof x === 'number') return x;
  return (x.from ?? 0) + ((x.to ?? 0) - (x.from ?? 0)) * smooth((lt - (x.at ?? 0)) / Math.max(1e-3, x.dur ?? 1));
};

// ---------------------------------------------------------------- desenho da tela

const C = {
  bg: '#05080d', text: '#f1f5f9', dim: '#8d9aac', faint: '#3a4658', card: '#101824', field: '#0c131d', edge: '#26344a',
  cyan: '#38d6ff', amber: '#ffb020', red: '#ff6b5f', green: '#4ade80',
};
const FONT = (w, px) => `${w} ${Math.round(px)}px "Space Grotesk", sans-serif`;

function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

function cross(c, x, y, s, color, lw) {
  c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke();
}

/** Ícone de Wi-Fi: leque de 3 arcos; level = quantos acesos (0..3); off = riscado. */
function wifiIcon(c, x, y, s, level, { off = false, on = C.text, dimC = C.faint } = {}) {
  c.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    c.strokeStyle = !off && k < level ? on : dimC; c.lineWidth = s * 0.16;
    c.beginPath(); c.arc(x, y, s * (0.32 + k * 0.33), -Math.PI * 0.75, -Math.PI * 0.25); c.stroke();
  }
  c.fillStyle = !off && level > 0 ? on : dimC; c.beginPath(); c.arc(x, y - s * 0.04, s * 0.12, 0, 7); c.fill();
  if (off) { c.strokeStyle = C.red; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(x - s * 0.95, y - s * 1.15); c.lineTo(x + s * 0.95, y + s * 0.15); c.stroke(); }
}

/** Barra de status: hora, câmera frontal (furo) e ícones. st: { time, signal (-1 = sem rede), wifi, airplane, bluetooth, battery } */
function statusBar(c, W, H, st = {}) {
  const y = H * 0.028, s = W * 0.045;
  c.fillStyle = C.text; c.font = FONT(600, W * 0.05); c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillText(st.time ?? '19:00', W * 0.08, y);
  // câmera frontal no meio da tela (é ela que diz "celular" de frente)
  c.fillStyle = '#000'; c.beginPath(); c.arc(W / 2, y, W * 0.026, 0, 7); c.fill();
  c.strokeStyle = '#1b222c'; c.lineWidth = W * 0.005; c.beginPath(); c.arc(W / 2, y, W * 0.026, 0, 7); c.stroke();
  c.fillStyle = '#26303d'; c.beginPath(); c.arc(W / 2 + W * 0.008, y - W * 0.008, W * 0.006, 0, 7); c.fill();
  // da direita pra esquerda: bateria, Wi-Fi, sinal, avião, bluetooth
  let x = W * 0.92;
  const bat = st.battery ?? 82, bw = s * 1.5, bh = s * 0.75;
  c.strokeStyle = C.text; c.lineWidth = W * 0.005; rr(c, x - bw, y - bh / 2, bw, bh, bh * 0.25); c.stroke();
  c.fillStyle = C.text; c.fillRect(x + W * 0.003, y - bh * 0.18, W * 0.006, bh * 0.36);
  c.fillStyle = bat <= 15 ? C.red : C.text; rr(c, x - bw + W * 0.007, y - bh / 2 + W * 0.007, (bw - W * 0.014) * clamp01(bat / 100), bh - W * 0.014, bh * 0.12); c.fill();
  x -= bw + s * 0.55;
  if (st.wifi !== undefined && st.wifi !== null && st.wifi !== false) {
    wifiIcon(c, x - s * 0.5, y + s * 0.42, s * 0.62, st.wifi === 'off' ? 0 : st.wifi, { off: st.wifi === 'off' });
    x -= s * 1.35;
  }
  if (!st.airplane) {
    const lv = st.signal ?? 4;
    for (let k = 0; k < 4; k++) {
      const bh2 = s * (0.3 + k * 0.23);
      c.fillStyle = lv >= 0 && k < lv ? C.text : C.faint;
      rr(c, x - s * 1.1 + k * s * 0.3, y + s * 0.38 - bh2, s * 0.2, bh2, s * 0.05); c.fill();
    }
    if (lv < 0) cross(c, x - s * 0.06, y + s * 0.16, s * 0.2, C.red, W * 0.007);
    x -= s * 1.5;
  } else {
    // avião: fuselagem, asas e cauda
    c.fillStyle = C.text; c.save(); c.translate(x - s * 0.5, y); c.rotate(Math.PI / 4);
    rr(c, -s * 0.09, -s * 0.5, s * 0.18, s, s * 0.09); c.fill();
    c.beginPath(); c.moveTo(0, -s * 0.12); c.lineTo(s * 0.5, s * 0.12); c.lineTo(-s * 0.5, s * 0.12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, s * 0.3); c.lineTo(s * 0.25, s * 0.48); c.lineTo(-s * 0.25, s * 0.48); c.closePath(); c.fill();
    c.restore(); x -= s * 1.3;
  }
  if (st.bluetooth) {
    c.strokeStyle = C.text; c.lineWidth = W * 0.006; c.lineJoin = 'round';
    const bx = x - s * 0.35;
    c.beginPath(); c.moveTo(bx - s * 0.22, y - s * 0.2); c.lineTo(bx + s * 0.22, y + s * 0.2); c.lineTo(bx, y + s * 0.42); c.lineTo(bx, y - s * 0.42);
    c.lineTo(bx + s * 0.22, y - s * 0.2); c.lineTo(bx - s * 0.22, y + s * 0.2); c.stroke();
  }
}

/** Pílula de aviso com ícone (sem internet, modo avião...). */
function banner(c, W, y, text, { color = C.red, icon = 'cloud-off' } = {}) {
  c.font = FONT(700, W * 0.074);
  const tw = c.measureText(text).width, ih = W * 0.1, pw = Math.min(W * 0.96, tw + ih * 2.1), ph = W * 0.15, x = (W - pw) / 2;
  c.fillStyle = 'rgba(8,11,16,0.94)'; rr(c, x, y - ph / 2, pw, ph, ph / 2); c.fill();
  c.strokeStyle = color; c.lineWidth = W * 0.007; rr(c, x, y - ph / 2, pw, ph, ph / 2); c.stroke();
  const ix = x + ih * 0.95, iy = y;
  if (icon === 'cloud-off') {
    c.fillStyle = color;
    c.beginPath(); c.arc(ix - ih * 0.2, iy + ih * 0.06, ih * 0.24, 0, 7); c.arc(ix + ih * 0.12, iy - ih * 0.08, ih * 0.3, 0, 7); c.arc(ix + ih * 0.38, iy + ih * 0.1, ih * 0.2, 0, 7); c.fill();
    rr(c, ix - ih * 0.44, iy + ih * 0.04, ih * 1.0, ih * 0.26, ih * 0.13); c.fill();
    c.strokeStyle = 'rgba(8,11,16,1)'; c.lineWidth = ih * 0.2; c.beginPath(); c.moveTo(ix - ih * 0.5, iy - ih * 0.5); c.lineTo(ix + ih * 0.6, iy + ih * 0.55); c.stroke();
    c.strokeStyle = color; c.lineWidth = ih * 0.09; c.beginPath(); c.moveTo(ix - ih * 0.5, iy - ih * 0.5); c.lineTo(ix + ih * 0.6, iy + ih * 0.55); c.stroke();
  } else if (icon === 'wifi-off') wifiIcon(c, ix, iy + ih * 0.35, ih * 0.5, 0, { off: true, dimC: color });
  c.fillStyle = C.text; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(text, x + ih * 1.75, y + W * 0.003);
}

// --- mapa: rota em coordenadas de 0 a 1 da tela; o ponto anda nela
const DEFAULT_ROUTE = [[0.28, 0.93], [0.28, 0.66], [0.72, 0.66], [0.72, 0.36], [0.5, 0.36], [0.5, 0.25]];
function routeAt(pts, p) {
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * 2.1); seg.push(l); L += l; }
  let d = clamp01(p) * L;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const u = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, i, dir: Math.atan2((b[1] - a[1]) * 2.1, b[0] - a[0]) };
    }
    d -= seg[i];
  }
  return { x: pts[0][0], y: pts[0][1], i: 0, dir: 0 };
}

function paintMap(c, W, H, u, v, lt) {
  c.fillStyle = '#111823'; c.fillRect(0, 0, W, H);
  // rio e praça: manchas grandes que dizem "mapa" mesmo de longe
  c.fillStyle = '#0f3152';
  c.beginPath(); c.moveTo(0, H * 0.74); c.bezierCurveTo(W * 0.3, H * 0.7, W * 0.45, H * 0.86, W, H * 0.8);
  c.lineTo(W, H * 0.87); c.bezierCurveTo(W * 0.45, H * 0.93, W * 0.3, H * 0.78, 0, H * 0.82); c.closePath(); c.fill();
  c.fillStyle = '#1a4630'; rr(c, W * 0.06, H * 0.38, W * 0.34, H * 0.2, W * 0.03); c.fill();
  c.fillStyle = '#1b2433'; rr(c, W * 0.8, H * 0.12, W * 0.16, H * 0.18, W * 0.02); c.fill();
  // ruas: grade com uma avenida em diagonal
  const street = (x0, y0, x1, y1, w, col) => {
    c.lineCap = 'round'; c.strokeStyle = '#0a0f16'; c.lineWidth = w + W * 0.012;
    c.beginPath(); c.moveTo(x0 * W, y0 * H); c.lineTo(x1 * W, y1 * H); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0 * W, y0 * H); c.lineTo(x1 * W, y1 * H); c.stroke();
  };
  for (const x of [0.28, 0.5, 0.72]) street(x, 0.06, x, 1.0, W * 0.024, '#3a4860');
  for (const y of [0.25, 0.36, 0.66]) street(-0.05, y, 1.05, y, W * 0.024, '#3a4860');
  street(-0.1, 0.18, 1.1, 0.6, W * 0.042, '#56677f');
  street(0.28, 0.06, 0.28, 1.0, W * 0.036, '#56677f');
  // rota: o que falta em ciano, o que já passou apagado
  const pts = (u.route ?? DEFAULT_ROUTE);
  const here = routeAt(pts, v);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#0a4b66'; c.lineWidth = W * 0.05;
  c.beginPath(); c.moveTo(here.x * W, here.y * H); for (let i = here.i + 1; i < pts.length; i++) c.lineTo(pts[i][0] * W, pts[i][1] * H); c.stroke();
  c.strokeStyle = C.cyan; c.lineWidth = W * 0.032; c.stroke();
  c.strokeStyle = '#4b5a70'; c.lineWidth = W * 0.022;
  c.beginPath(); c.moveTo(pts[0][0] * W, pts[0][1] * H); for (let i = 1; i <= here.i; i++) c.lineTo(pts[i][0] * W, pts[i][1] * H); c.lineTo(here.x * W, here.y * H); c.stroke();
  // destino: alfinete âmbar
  const d = pts[pts.length - 1], dx = d[0] * W, dy = d[1] * H, pr = W * 0.055;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(dx, dy, pr * 0.6, pr * 0.22, 0, 0, 7); c.fill();
  c.fillStyle = C.amber; c.beginPath(); c.moveTo(dx, dy); c.bezierCurveTo(dx - pr * 0.4, dy - pr * 0.9, dx - pr, dy - pr * 1.25, dx - pr, dy - pr * 1.85);
  c.arc(dx, dy - pr * 1.85, pr, Math.PI, 0); c.bezierCurveTo(dx + pr, dy - pr * 1.25, dx + pr * 0.4, dy - pr * 0.9, dx, dy); c.fill();
  c.fillStyle = '#3a2600'; c.beginPath(); c.arc(dx, dy - pr * 1.85, pr * 0.38, 0, 7); c.fill();
  // você: ponto com halo de precisão e cone de direção
  const hx = here.x * W, hy = here.y * H, acc = anim(u.acc, lt, 0.1) * W;
  // círculos de distância (um por satélite) abrindo até se cruzarem no ponto
  if (u.rings) {
    const R = u.rings, k = smooth((lt - (R.at ?? 0)) / (R.dur ?? 1.2)), n = R.n ?? 3;
    const centers = [[0.12, 0.2], [0.9, 0.26], [0.5, 0.93], [0.1, 0.9]].slice(0, n);
    centers.forEach(([cx, cy], i) => {
      const dx = cx * W - hx, dy = cy * H - hy, dist = Math.hypot(dx, dy), ki = smooth((lt - (R.at ?? 0) - i * 0.15) / (R.dur ?? 1.2));
      if (ki <= 0) return;
      c.strokeStyle = 'rgba(5,8,13,0.85)'; c.lineWidth = W * 0.03;
      c.beginPath(); c.arc(cx * W, cy * H, dist * ki, 0, 7); c.stroke();
      c.strokeStyle = `rgba(56,214,255,${0.45 + 0.55 * ki})`; c.lineWidth = W * 0.016;
      c.beginPath(); c.arc(cx * W, cy * H, dist * ki, 0, 7); c.stroke();
      // o satélite de cada círculo: ponto ciano com anel
      c.fillStyle = '#05080d'; c.beginPath(); c.arc(cx * W, cy * H, W * 0.042, 0, 7); c.fill();
      c.strokeStyle = C.cyan; c.lineWidth = W * 0.01; c.beginPath(); c.arc(cx * W, cy * H, W * 0.042, 0, 7); c.stroke();
      c.fillStyle = C.cyan; c.beginPath(); c.arc(cx * W, cy * H, W * 0.018, 0, 7); c.fill();
    });
    if (k >= 1) { c.strokeStyle = C.amber; c.lineWidth = W * 0.014; c.beginPath(); c.arc(hx, hy, W * 0.06, 0, 7); c.stroke(); }
  }
  c.fillStyle = 'rgba(56,214,255,0.16)'; c.beginPath(); c.arc(hx, hy, acc, 0, 7); c.fill();
  c.strokeStyle = 'rgba(56,214,255,0.45)'; c.lineWidth = W * 0.004; c.stroke();
  const cone = c.createRadialGradient(hx, hy, 0, hx, hy, W * 0.13);
  cone.addColorStop(0, 'rgba(56,214,255,0.55)'); cone.addColorStop(1, 'rgba(56,214,255,0)');
  c.fillStyle = cone; c.beginPath(); c.moveTo(hx, hy); c.arc(hx, hy, W * 0.13, here.dir - 0.5, here.dir + 0.5); c.closePath(); c.fill();
  c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(hx, hy, W * 0.036, 0, 7); c.fill();
  c.fillStyle = u.dot_color ?? C.cyan; c.beginPath(); c.arc(hx, hy, W * 0.026, 0, 7); c.fill();
  // cartão de instrução no alto (o que diz "navegação" de cara)
  if (u.card) {
    const y0 = H * 0.06, ch = H * 0.105;
    c.fillStyle = 'rgba(14,22,34,0.96)'; rr(c, W * 0.05, y0, W * 0.9, ch, W * 0.05); c.fill();
    c.strokeStyle = C.edge; c.lineWidth = W * 0.004; c.stroke();
    // seta de virar à direita
    const ax = W * 0.18, ay = y0 + ch * 0.62, s = ch * 0.34;
    c.strokeStyle = C.text; c.lineWidth = W * 0.022; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(ax - s * 0.6, ay + s * 0.6); c.lineTo(ax - s * 0.6, ay - s * 0.25); c.lineTo(ax + s * 0.55, ay - s * 0.25); c.stroke();
    c.fillStyle = C.text; c.beginPath(); c.moveTo(ax + s * 0.95, ay - s * 0.25); c.lineTo(ax + s * 0.35, ay - s * 0.7); c.lineTo(ax + s * 0.35, ay + s * 0.2); c.closePath(); c.fill();
    c.font = FONT(700, W * 0.1); c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(u.card, W * 0.34, y0 + ch * 0.53);
  }
  if (u.banner) banner(c, W, H * 0.93, u.banner, { color: u.banner_color ?? C.red, icon: u.banner_icon ?? 'cloud-off' });
}

function paintBattery(c, W, H, u, v) {
  c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
  const bw = W * 0.42, bh = H * 0.36, x = (W - bw) / 2, y = H * 0.22;
  c.fillStyle = C.text; rr(c, W / 2 - bw * 0.2, y - H * 0.025, bw * 0.4, H * 0.04, W * 0.02); c.fill();
  c.strokeStyle = C.text; c.lineWidth = W * 0.022; rr(c, x, y, bw, bh, W * 0.06); c.stroke();
  const pad = W * 0.035, fh = (bh - 2 * pad) * clamp01(v / 100);
  const col = v <= 15 ? C.red : u.color === 'green' ? C.green : C.amber;
  c.fillStyle = col; rr(c, x + pad, y + bh - pad - fh, bw - 2 * pad, Math.max(fh, 1), W * 0.03); c.fill();
  if (u.charging) {
    const cx = W / 2, cy = y + bh / 2, s = bh * 0.2;
    c.fillStyle = '#0a0d12'; c.strokeStyle = C.text; c.lineWidth = W * 0.012; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(cx + s * 0.2, cy - s * 1.2); c.lineTo(cx - s * 0.6, cy + s * 0.15); c.lineTo(cx, cy + s * 0.15);
    c.lineTo(cx - s * 0.2, cy + s * 1.2); c.lineTo(cx + s * 0.6, cy - s * 0.15); c.lineTo(cx, cy - s * 0.15); c.closePath(); c.fill(); c.stroke();
  }
  c.fillStyle = C.text; c.font = FONT(700, W * 0.24); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(`${Math.round(v)}%`, W / 2, H * 0.72);
  if (u.caption) { c.fillStyle = C.dim; c.font = FONT(500, W * 0.065); c.fillText(u.caption, W / 2, H * 0.82); }
}

function paintLogin(c, W, H, u, v, lt) {
  c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
  // cadeado
  const lx = W / 2, ly = H * 0.21, s = W * 0.13;
  c.strokeStyle = C.dim; c.lineWidth = W * 0.032; c.beginPath(); c.arc(lx, ly - s * 0.35, s * 0.62, Math.PI, 0); c.lineTo(lx + s * 0.62, ly + s * 0.1); c.moveTo(lx - s * 0.62, ly - s * 0.35); c.lineTo(lx - s * 0.62, ly + s * 0.1); c.stroke();
  c.fillStyle = u.result === 'ok' && lt >= (u.result_at ?? 1e9) ? C.green : C.amber; rr(c, lx - s, ly, s * 2, s * 1.5, s * 0.28); c.fill();
  c.fillStyle = '#1a1205'; c.beginPath(); c.arc(lx, ly + s * 0.62, s * 0.2, 0, 7); c.fill(); c.fillRect(lx - s * 0.08, ly + s * 0.65, s * 0.16, s * 0.45);
  c.fillStyle = C.text; c.font = FONT(700, W * 0.1); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(u.title ?? 'Entrar', W / 2, H * 0.37);
  const field = (label, y, draw, err) => {
    c.fillStyle = C.dim; c.font = FONT(500, W * 0.05); c.textAlign = 'left'; c.fillText(label, W * 0.09, y - H * 0.032);
    c.fillStyle = C.field; rr(c, W * 0.08, y, W * 0.84, H * 0.075, W * 0.04); c.fill();
    c.strokeStyle = err ? C.red : C.edge; c.lineWidth = W * 0.006; c.stroke();
    draw(y + H * 0.0375);
  };
  field(u.user_label ?? 'E-mail', H * 0.46, (cy) => { c.fillStyle = C.text; c.font = FONT(500, W * 0.058); c.fillText(u.user ?? 'voce@email.com', W * 0.13, cy); });
  const err = u.result === 'error' && lt >= (u.result_at ?? 1e9);
  field(u.pass_label ?? 'Senha', H * 0.6, (cy) => {
    const n = Math.round(v);
    for (let k = 0; k < n; k++) { c.fillStyle = C.text; c.beginPath(); c.arc(W * 0.15 + k * W * 0.068, cy, W * 0.022, 0, 7); c.fill(); }
    if (Math.floor(lt * 2.5) % 2 === 0) { c.fillStyle = C.cyan; c.fillRect(W * 0.13 + n * W * 0.068, cy - H * 0.021, W * 0.009, H * 0.042); }
  }, err);
  const ok = u.result === 'ok' && lt >= (u.result_at ?? 1e9);
  c.fillStyle = ok ? C.green : err ? C.red : C.cyan; rr(c, W * 0.08, H * 0.74, W * 0.84, H * 0.075, W * 0.04); c.fill();
  c.fillStyle = '#06121a'; c.font = FONT(700, W * 0.064); c.textAlign = 'center';
  c.fillText(ok ? (u.ok_text ?? 'Senha certa') : err ? (u.error_text ?? 'Senha errada') : (u.button ?? 'Entrar'), W / 2, H * 0.778);
}

function paintStorage(c, W, H, u, v) {
  c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
  c.fillStyle = C.text; c.font = FONT(700, W * 0.082); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(u.title ?? 'Armazenamento', W * 0.08, H * 0.12);
  const unit = u.unit ?? 'GB';
  c.font = FONT(700, W * 0.2); c.fillText(`${Math.round(v)} ${unit}`, W * 0.08, H * 0.27);
  c.fillStyle = C.dim; c.font = FONT(500, W * 0.062); c.fillText(u.caption ?? `de ${u.total ?? 128} ${unit}`, W * 0.08, H * 0.355);
  const total = u.total ?? 128, parts = u.parts ?? [{ label: 'Sistema', gb: 14, color: 'amber' }, { label: 'Apps', gb: 38, color: 'cyan' }];
  const bx = W * 0.08, bw = W * 0.84, by = H * 0.41, bh = H * 0.04;
  c.fillStyle = '#1b2533'; rr(c, bx, by, bw, bh, bh / 2); c.fill();
  c.save(); rr(c, bx, by, bw, bh, bh / 2); c.clip();
  let x = bx;
  for (const p of parts) { const w = bw * p.gb / total; c.fillStyle = C[p.color] ?? p.color ?? C.cyan; c.fillRect(x, by, w, bh); x += w + W * 0.006; }
  c.restore();
  parts.forEach((p, i) => {
    const y = H * 0.52 + i * H * 0.075;
    c.fillStyle = C[p.color] ?? p.color ?? C.cyan; c.beginPath(); c.arc(W * 0.11, y, W * 0.025, 0, 7); c.fill();
    c.fillStyle = C.text; c.font = FONT(500, W * 0.062); c.textAlign = 'left'; c.fillText(p.label, W * 0.17, y);
    c.fillStyle = C.dim; c.textAlign = 'right'; c.fillText(`${p.gb} ${unit}`, W * 0.92, y);
  });
}

function paintDownload(c, W, H, u, v) {
  c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
  c.fillStyle = C.text; c.font = FONT(700, W * 0.082); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(u.title ?? 'Baixando', W * 0.08, H * 0.12);
  // ícone do arquivo
  const ix = W * 0.08, iy = H * 0.19, is = W * 0.17;
  c.fillStyle = C.card; rr(c, ix, iy, is, is, W * 0.03); c.fill();
  c.strokeStyle = C.cyan; c.lineWidth = W * 0.018; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(ix + is / 2, iy + is * 0.22); c.lineTo(ix + is / 2, iy + is * 0.68); c.moveTo(ix + is * 0.3, iy + is * 0.5); c.lineTo(ix + is / 2, iy + is * 0.7); c.lineTo(ix + is * 0.7, iy + is * 0.5); c.stroke();
  c.beginPath(); c.moveTo(ix + is * 0.25, iy + is * 0.82); c.lineTo(ix + is * 0.75, iy + is * 0.82); c.stroke();
  c.fillStyle = C.text; c.font = FONT(500, W * 0.062); c.fillText(u.file ?? 'arquivo.zip', W * 0.3, iy + is * 0.36);
  c.fillStyle = C.dim; c.font = FONT(500, W * 0.05); c.fillText(u.size ?? '1,2 GB', W * 0.3, iy + is * 0.72);
  c.fillStyle = C.text; c.font = FONT(700, W * 0.22); c.textAlign = 'center'; c.fillText(`${Math.floor(v)}%`, W / 2, H * 0.46);
  const bx = W * 0.08, bw = W * 0.84, by = H * 0.54, bh = H * 0.032;
  c.fillStyle = '#1b2533'; rr(c, bx, by, bw, bh, bh / 2); c.fill();
  c.fillStyle = u.color ? C[u.color] ?? u.color : C.cyan; rr(c, bx, by, Math.max(bh, bw * clamp01(v / 100)), bh, bh / 2); c.fill();
  if (u.sub) { c.fillStyle = C.dim; c.font = FONT(500, W * 0.062); c.fillText(u.sub, W / 2, H * 0.62); }
}

function paintText(c, W, H, u, lt) {
  c.fillStyle = u.bg ?? C.bg; c.fillRect(0, 0, W, H);
  const lines = String(u.text ?? '').split('\n');
  const n = u.type_at === undefined ? Infinity : Math.max(0, Math.floor((lt - u.type_at) / (u.char_time ?? 0.06)) + 1);
  const size = W * (u.size ?? 0.11);
  c.font = FONT(700, size); c.textAlign = 'center'; c.textBaseline = 'middle';
  let left = n;
  lines.forEach((l, i) => {
    const shown = l.slice(0, Math.max(0, left)); left -= l.length;
    c.fillStyle = (u.colors?.[i] && (C[u.colors[i]] ?? u.colors[i])) ?? (u.color ? C[u.color] ?? u.color : C.text);
    c.fillText(shown, W / 2, H * (u.y ?? 0.5) + (i - (lines.length - 1) / 2) * size * 1.22);
  });
}

// --- QR: módulos gerados (não é um código de verdade), com os 3 quadrados de canto
function qrModules(n = 25, seed = 3) {
  const m = [];
  const finder = (r, c) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const rr2 = r + i, cc = c + j; if (rr2 < 0 || cc < 0 || rr2 >= n || cc >= n) continue; const ring = Math.max(Math.abs(i - 3), Math.abs(j - 3)); m[rr2 * n + cc] = ring === 3 || ring <= 1 ? 1 : 0; } };
  for (let i = 0; i < n * n; i++) m[i] = hash(i * 7.31 + seed * 13.7) > 0.52 ? 1 : 0;
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  for (let k = 8; k < n - 8; k++) { m[6 * n + k] = k % 2 ? 0 : 1; m[k * n + 6] = k % 2 ? 0 : 1; }
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const ring = Math.max(Math.abs(i), Math.abs(j)); m[(n - 7 + i) * n + (n - 7 + j)] = ring === 1 ? 0 : 1; }
  return m;
}
const QR = qrModules();

function paintQr(c, W, H, u, lt) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#20262f'); g.addColorStop(1, '#0c0f14');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const n = 25, size = W * 0.62, x0 = (W - size) / 2, y0 = H * 0.42 - size / 2, m = size / (n + 4);
  c.fillStyle = '#e6ebf0'; c.fillRect(x0, y0, size, size);
  c.fillStyle = '#0b0f14';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (QR[i * n + j]) c.fillRect(x0 + (j + 2) * m, y0 + (i + 2) * m, m + 0.6, m + 0.6);
  // rasgo no canto de baixo à direita (o único canto sem quadrado de posição); corner: 'tl' rasga um quadrado
  const torn = u.torn ?? 0;
  if (torn > 0 && u.corner === 'tl') {
    const t = Math.sqrt(torn) * size * 1.15;
    c.save(); c.translate(x0 * 2 + size, y0 * 2 + size); c.rotate(Math.PI);
  }
  if (torn > 0) {
    const t = Math.sqrt(torn) * size * 1.15, cx = x0 + size, cy = y0 + size;
    c.fillStyle = g; c.beginPath(); c.moveTo(cx + 2, cy - t - 2);
    for (let k = 0; k <= 12; k++) { const a = k / 12, j = (hash(k * 3.7 + 1) - 0.5) * size * 0.06; c.lineTo(cx - t * a + j, cy - t * (1 - a) + j); }
    c.lineTo(cx + 2, cy + 2); c.closePath(); c.fill();
    c.strokeStyle = '#f6f8fa'; c.lineWidth = W * 0.006; c.beginPath();
    for (let k = 0; k <= 12; k++) { const a = k / 12, j = (hash(k * 3.7 + 1) - 0.5) * size * 0.06; k ? c.lineTo(cx - t * a + j, cy - t * (1 - a) + j) : c.moveTo(cx - t * a + j, cy - t * (1 - a) + j); }
    c.stroke();
  }
  if (torn > 0 && u.corner === 'tl') c.restore();
  if (u.scribble) {
    c.strokeStyle = '#1d4ed8'; c.lineWidth = W * 0.02; c.lineCap = 'round'; c.beginPath();
    for (let k = 0; k < 9; k++) { const yy = y0 + size * (0.25 + k * 0.05), xx = x0 + size * (0.15 + hash(k) * 0.1); k ? c.lineTo(xx + size * 0.55, yy) : c.moveTo(xx, yy); c.lineTo(xx, yy + size * 0.025); }
    c.stroke();
  }
  const ok = lt >= (u.ok_at ?? 1e9), fail = lt >= (u.fail_at ?? 1e9);
  // cantoneiras de mira
  const pad = W * 0.05, bx = x0 - pad, by = y0 - pad, bs = size + 2 * pad, arm = bs * 0.16;
  c.strokeStyle = ok ? C.green : fail ? C.red : C.cyan; c.lineWidth = W * 0.016; c.lineCap = 'round';
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const px = bx + sx * bs, py = by + sy * bs, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
    c.beginPath(); c.moveTo(px, py + dy * arm); c.lineTo(px, py); c.lineTo(px + dx * arm, py); c.stroke();
  }
  if (!ok && !fail) {
    const k = (Math.floor(lt * 24) / 24) % 1.4 / 1.4, ly = by + bs * (0.5 - 0.5 * Math.cos(k * Math.PI * 2));
    const lg = c.createLinearGradient(0, ly - H * 0.03, 0, ly); lg.addColorStop(0, 'rgba(56,214,255,0)'); lg.addColorStop(1, 'rgba(56,214,255,0.55)');
    c.fillStyle = lg; c.fillRect(bx, ly - H * 0.03, bs, H * 0.03);
    c.fillStyle = C.cyan; c.fillRect(bx, ly, bs, W * 0.008);
  }
  c.fillStyle = C.text; c.font = FONT(600, W * 0.058); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(u.hint ?? 'Aponte para o código', W / 2, H * 0.1);
  if (ok || fail) {
    const y = H * 0.8;
    c.fillStyle = 'rgba(16,24,36,0.96)'; rr(c, W * 0.08, y, W * 0.84, H * 0.1, W * 0.05); c.fill();
    c.strokeStyle = ok ? C.green : C.red; c.lineWidth = W * 0.006; c.stroke();
    c.fillStyle = ok ? C.text : C.red; c.font = FONT(700, W * 0.068); c.fillText(ok ? (u.result ?? 'Código lido') : (u.fail_text ?? 'Não deu pra ler'), W / 2, y + H * 0.05);
  }
}

function paintCamera(c, W, H, u, lt) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const vy = H * 0.09, vh = H * 0.69;
  c.save(); c.beginPath(); c.rect(0, vy, W, vh); c.clip();
  if (u.subject === 'remote') {
    // quarto escuro e o controle apontado pra câmera; o LED pisca roxo quando aperta
    const g = c.createLinearGradient(0, vy, 0, vy + vh); g.addColorStop(0, '#191c22'); g.addColorStop(1, '#0b0d11');
    c.fillStyle = g; c.fillRect(0, vy, W, vh);
    const rx = W / 2, ry = vy + vh * 0.62, rw = W * 0.36, rh = vh * 0.62;
    c.fillStyle = '#23272e'; rr(c, rx - rw / 2, ry - rh * 0.42, rw, rh, rw * 0.3); c.fill();
    c.strokeStyle = '#3a404a'; c.lineWidth = W * 0.008; c.stroke();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = '#383e48'; c.beginPath(); c.arc(rx + (j - 1) * rw * 0.27, ry + rh * 0.05 + i * rh * 0.13, rw * 0.075, 0, 7); c.fill(); }
    c.fillStyle = '#b3261e'; c.beginPath(); c.arc(rx, ry - rh * 0.2, rw * 0.1, 0, 7); c.fill();
    const lx = rx, ly = ry - rh * 0.38;
    c.fillStyle = '#121418'; c.beginPath(); c.ellipse(lx, ly, rw * 0.11, rw * 0.06, 0, 0, 7); c.fill();
    const ir = u.ir_at !== undefined && lt >= u.ir_at && lt < u.ir_at + (u.ir_dur ?? 1.6) && hash(Math.floor(lt * 14)) > 0.3;
    if (ir) {
      const rg = c.createRadialGradient(lx, ly, 0, lx, ly, W * 0.2);
      rg.addColorStop(0, 'rgba(255,240,255,1)'); rg.addColorStop(0.18, 'rgba(214,150,255,0.95)'); rg.addColorStop(0.5, 'rgba(150,80,255,0.35)'); rg.addColorStop(1, 'rgba(120,60,255,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(lx, ly, W * 0.2, 0, 7); c.fill();
    }
  } else {
    // cena genérica: céu, sol e morros (lê como "foto" em qualquer tamanho)
    const g = c.createLinearGradient(0, vy, 0, vy + vh); g.addColorStop(0, '#24457a'); g.addColorStop(0.6, '#d9875b'); g.addColorStop(1, '#f2b66d');
    c.fillStyle = g; c.fillRect(0, vy, W, vh);
    c.fillStyle = '#ffe3a3'; c.beginPath(); c.arc(W * 0.66, vy + vh * 0.52, W * 0.1, 0, 7); c.fill();
    c.fillStyle = '#3b2a3a'; c.beginPath(); c.moveTo(0, vy + vh * 0.75); c.lineTo(W * 0.3, vy + vh * 0.55); c.lineTo(W * 0.55, vy + vh * 0.72); c.lineTo(W * 0.8, vy + vh * 0.6); c.lineTo(W, vy + vh * 0.7); c.lineTo(W, vy + vh); c.lineTo(0, vy + vh); c.closePath(); c.fill();
    c.fillStyle = '#21182a'; c.beginPath(); c.moveTo(0, vy + vh * 0.86); c.lineTo(W * 0.45, vy + vh * 0.76); c.lineTo(W, vy + vh * 0.88); c.lineTo(W, vy + vh); c.lineTo(0, vy + vh); c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = W * 0.003;
  for (const k of [1, 2]) { c.beginPath(); c.moveTo((W * k) / 3, vy); c.lineTo((W * k) / 3, vy + vh); c.moveTo(0, vy + (vh * k) / 3); c.lineTo(W, vy + (vh * k) / 3); c.stroke(); }
  const flash = u.press_at !== undefined ? clamp01(1 - (lt - u.press_at - 0.05) / 0.18) * (lt >= u.press_at + 0.05 ? 1 : 0) : 0;
  if (flash > 0) { c.fillStyle = `rgba(255,255,255,${(flash * 0.85).toFixed(2)})`; c.fillRect(0, vy, W, vh); }
  c.restore();
  if (u.badge) {
    c.font = FONT(700, W * 0.06); const tw = c.measureText(u.badge).width;
    c.fillStyle = 'rgba(0,0,0,0.6)'; rr(c, W / 2 - tw / 2 - W * 0.04, vy + H * 0.025, tw + W * 0.08, W * 0.1, W * 0.05); c.fill();
    c.fillStyle = C.amber; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u.badge, W / 2, vy + H * 0.025 + W * 0.05);
  }
  c.font = FONT(600, W * 0.048); c.textAlign = 'center'; c.textBaseline = 'middle';
  [['VÍDEO', 0.26], ['FOTO', 0.5], ['RETRATO', 0.76]].forEach(([t, x]) => { c.fillStyle = t === 'FOTO' ? C.amber : C.dim; c.fillText(t, W * x, H * 0.815); });
  const sx = W / 2, sy = H * 0.9, down = u.press_at !== undefined ? smooth((lt - u.press_at) / 0.08) * (1 - smooth((lt - u.press_at - (u.hold ?? 0.15)) / 0.15)) : 0;
  c.strokeStyle = '#f1f5f9'; c.lineWidth = W * 0.014; c.beginPath(); c.arc(sx, sy, W * 0.105, 0, 7); c.stroke();
  c.fillStyle = down > 0.5 ? '#b8c0cc' : '#f1f5f9'; c.beginPath(); c.arc(sx, sy, W * (0.085 - 0.015 * down), 0, 7); c.fill();
  c.fillStyle = '#2a3442'; rr(c, W * 0.13, sy - W * 0.06, W * 0.12, W * 0.12, W * 0.03); c.fill();
  c.strokeStyle = '#d7dde5'; c.lineWidth = W * 0.01; c.beginPath(); c.arc(W * 0.81, sy, W * 0.05, 0.3, 2.6); c.stroke(); c.beginPath(); c.arc(W * 0.81, sy, W * 0.05, 3.4, 5.8); c.stroke();
}

// foto colorida (céu, sol amarelo, morros verdes, casinha vermelha): cores puras pra mostrar os subpixels
function paintPhoto(c, W, H, u = {}, lt = 0) {
  const g = c.createLinearGradient(0, 0, 0, H * 0.7); g.addColorStop(0, '#1f6fe0'); g.addColorStop(1, '#58b4ff');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff36b'; c.beginPath(); c.arc(W * 0.5, H * 0.34, W * 0.2, 0, 7); c.fill();
  c.fillStyle = '#ffe600'; c.beginPath(); c.arc(W * 0.5, H * 0.34, W * 0.16, 0, 7); c.fill();
  c.fillStyle = '#2fbf3a'; c.beginPath(); c.moveTo(0, H * 0.66); c.quadraticCurveTo(W * 0.3, H * 0.52, W * 0.6, H * 0.64); c.quadraticCurveTo(W * 0.8, H * 0.7, W, H * 0.6); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#1e8f2a'; c.beginPath(); c.moveTo(0, H * 0.8); c.quadraticCurveTo(W * 0.5, H * 0.68, W, H * 0.82); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#e8342b'; c.fillRect(W * 0.62, H * 0.6, W * 0.18, H * 0.08);
  c.beginPath(); c.moveTo(W * 0.6, H * 0.6); c.lineTo(W * 0.71, H * 0.54); c.lineTo(W * 0.82, H * 0.6); c.fill();
  // foto de um quadro só no escuro: escura e granulada (noise de 0 a 1; clean_at limpa)
  const nz = (u.noise ?? 0) * (u.clean_at !== undefined && lt >= u.clean_at ? 0 : 1);
  if (nz > 0) {
    c.fillStyle = `rgba(4,6,12,${0.55 * nz})`; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200 * nz; i++) {
      const x = hash(i * 1.37) * W, y = hash(i * 2.91 + 7) * H, k = hash(i * 5.3 + 1);
      c.fillStyle = k < 0.33 ? 'rgba(255,80,80,0.55)' : k < 0.66 ? 'rgba(80,255,120,0.5)' : 'rgba(120,140,255,0.6)';
      c.fillRect(x, y, W * 0.008, W * 0.008);
    }
  }
}

// rajada: o celular grava quadros sem parar com a câmera aberta e guarda os últimos; no clique, junta vários
function paintBurst(c, W, H, u, lt) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.rect(0, H * 0.08, W, H * 0.5); c.clip();
  c.translate(0, H * 0.08 - H * 0.12); paintPhoto(c, W, H); c.restore();
  const press = u.press_at ?? 1e9, frozen = lt >= press, merge = u.merge_at !== undefined ? clamp01((lt - u.merge_at) / 0.8) : 0;
  // fita de quadros: anda pra esquerda enquanto grava; para no clique
  const fw = W * 0.2, fh = H * 0.09, gap = W * 0.03, y = H * 0.66;
  const shift = frozen ? (press * 2.2) % 1 : (lt * 2.2) % 1;
  for (let i = -1; i < 6; i++) {
    const idx = i, x = W * 0.06 + (idx - shift) * (fw + gap);
    const before = frozen && idx >= 0 && idx <= 3, at = frozen && idx === 4;
    let mx = x, my = y, sc = 1;
    if (merge > 0 && (before || at)) { const k = smooth(merge); mx = x + (W * 0.4 - x) * k; my = y + (H * 0.78 - y) * k; sc = 1 - 0.25 * k; }
    c.save(); c.beginPath(); c.rect(mx, my, fw * sc, fh * sc); c.clip();
    c.translate(mx, my); c.scale(fw * sc / W, fh * sc / H); paintPhoto(c, W, H); c.restore();
    c.strokeStyle = at ? C.amber : before ? C.cyan : 'rgba(255,255,255,0.25)'; c.lineWidth = W * (before || at ? 0.01 : 0.004);
    c.strokeRect(mx, my, fw * sc, fh * sc);
  }
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = FONT(700, W * 0.055);
  if (!frozen) {
    c.fillStyle = Math.floor(lt * 2) % 2 ? '#ff3b3b' : '#7a1b1b'; c.beginPath(); c.arc(W * 0.09, H * 0.62, W * 0.02, 0, 7); c.fill();
    c.fillStyle = C.text; c.fillText(u.rec ?? 'gravando antes do clique', W * 0.13, H * 0.62);
  } else if (merge <= 0) {
    c.fillStyle = C.cyan; c.fillText(u.before ?? 'antes do clique', W * 0.06, H * 0.62);
    c.fillStyle = C.amber; c.textAlign = 'right'; c.fillText(u.at ?? 'no clique', W * 0.94, H * 0.62);
  } else {
    c.fillStyle = C.amber; c.textAlign = 'center'; c.font = FONT(700, W * 0.075); c.fillText(u.merged ?? 'viram uma foto', W / 2, H * 0.92);
  }
  // botão de foto
  const sx = W / 2, sy = H * 0.88 - (merge > 0 ? H * 0.2 : 0), down = smooth((lt - press) / 0.08) * (1 - smooth((lt - press - 0.2) / 0.15));
  if (merge <= 0) {
    c.strokeStyle = '#f1f5f9'; c.lineWidth = W * 0.014; c.beginPath(); c.arc(sx, sy, W * 0.09, 0, 7); c.stroke();
    c.fillStyle = down > 0.5 ? '#b8c0cc' : '#f1f5f9'; c.beginPath(); c.arc(sx, sy, W * (0.072 - 0.012 * down), 0, 7); c.fill();
  }
}

// espectro da luz: o que o olho vê, o que a câmera vê e onde fica o controle (infravermelho)
function paintSpectrum(c, W, H, u, lt) {
  c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
  c.fillStyle = C.text; c.font = FONT(700, W * 0.085); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(u.title ?? 'Cores da luz', W * 0.08, H * 0.12);
  // faixa: violeta (380 nm) → vermelho (750) → infravermelho escuro (até ~1100, onde o silício para)
  const x0 = W * 0.08, x1 = W * 0.92, y = H * 0.4, h = H * 0.12, nm = (v) => x0 + (x1 - x0) * (v - 380) / (1100 - 380);
  const g = c.createLinearGradient(nm(380), 0, nm(750), 0);
  ['#7a2bff', '#2f5bff', '#16c6ff', '#2ee86a', '#f6e33a', '#ff8a1e', '#ff2b2b'].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
  c.fillStyle = g; c.fillRect(nm(380), y, nm(750) - nm(380), h);
  const gi = c.createLinearGradient(nm(750), 0, nm(1100), 0); gi.addColorStop(0, '#3a0a0a'); gi.addColorStop(1, '#0d0608');
  c.fillStyle = gi; c.fillRect(nm(750), y, nm(1100) - nm(750), h);
  c.strokeStyle = C.edge; c.lineWidth = W * 0.004; c.strokeRect(x0, y, x1 - x0, h);
  // colchetes: teu olho (380–750) e a câmera (380–1100)
  const bracket = (a, b, yy, text, col, up) => {
    c.strokeStyle = col; c.lineWidth = W * 0.012; c.lineCap = 'round';
    const d = up ? -1 : 1;
    c.beginPath(); c.moveTo(nm(a), yy); c.lineTo(nm(a), yy + d * H * 0.025); c.lineTo(nm(b), yy + d * H * 0.025); c.lineTo(nm(b), yy); c.stroke();
    c.fillStyle = col; c.font = FONT(700, W * 0.065); c.textAlign = 'center';
    c.fillText(text, (nm(a) + nm(b)) / 2, yy + d * H * 0.06);
  };
  if (lt >= (u.eye_at ?? 0)) bracket(380, 750, y - H * 0.01, u.eye ?? 'teu olho', C.text, true);
  if (lt >= (u.cam_at ?? 1e9)) bracket(380, 1100, y + h + H * 0.01, u.cam ?? 'câmera', C.cyan, false);
  if (lt >= (u.mark_at ?? 1e9)) {
    const mx = nm(940);
    c.fillStyle = '#c084fc'; c.beginPath(); c.moveTo(mx, y + h * 0.15); c.lineTo(mx - W * 0.035, y - H * 0.06); c.lineTo(mx + W * 0.035, y - H * 0.06); c.closePath(); c.fill();
    c.font = FONT(700, W * 0.06); c.textAlign = 'center'; c.fillText(u.mark ?? 'controle', mx - W * 0.05, y - H * 0.09);
  }
  c.fillStyle = C.dim; c.font = FONT(500, W * 0.05); c.textAlign = 'left'; c.fillText('380 nm', x0, y + h + H * 0.13);
  c.textAlign = 'right'; c.fillText('1100 nm', x1, y + h + H * 0.13);
}

// rosto falando (vídeo): a boca abre no 'mouth_at'; o balão de fala é o som, que chega 'delay' segundos depois
function paintTalk(c, W, H, u, lt) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b3f5e'); g.addColorStop(1, '#141c2a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.45, r = W * 0.3;
  c.fillStyle = '#f2c79b'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.fillStyle = '#3b2a20'; c.beginPath(); c.arc(cx, cy - r * 0.15, r * 1.02, Math.PI * 1.08, Math.PI * 1.92); c.fill();
  c.fillStyle = '#1b1410'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.35, cy - r * 0.05, r * 0.09, 0, 7); c.fill(); }
  const m0 = u.mouth_at ?? 0.6, md = u.mouth_dur ?? 0.5;
  const open = lt >= m0 && lt < m0 + md ? Math.sin(Math.PI * (lt - m0) / md) : 0;
  c.fillStyle = '#6b1d1d'; c.beginPath(); c.ellipse(cx, cy + r * 0.45, r * 0.32, r * (0.05 + 0.3 * open), 0, 0, 7); c.fill();
  const sAt = m0 + (u.delay ?? 0), on = lt >= sAt && lt < sAt + md + 0.5;
  if (on) {
    const bx = W * 0.62, by = H * 0.17;
    c.fillStyle = '#f8fafc'; rr(c, bx - W * 0.2, by - H * 0.045, W * 0.4, H * 0.09, W * 0.05); c.fill();
    c.beginPath(); c.moveTo(bx - W * 0.1, by + H * 0.04); c.lineTo(bx - W * 0.16, by + H * 0.08); c.lineTo(bx - W * 0.02, by + H * 0.04); c.fill();
    c.fillStyle = '#0b1220'; c.font = FONT(700, W * 0.1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u.say ?? 'OI!', bx, by + H * 0.003);
  }
  c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, W * 0.06, H * 0.93, W * 0.88, H * 0.007, H * 0.004); c.fill();
  c.fillStyle = '#ff3b3b'; rr(c, W * 0.06, H * 0.93, W * 0.4, H * 0.007, H * 0.004); c.fill();
}

// jogo: um alvo; no 'hit_at' o tiro acerta (clarão e "BUM!" na tela, na hora; o som é outra história)
function paintGame(c, W, H, u, lt) {
  c.fillStyle = '#0d1420'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1b2a3d'; for (let i = 0; i < 6; i++) c.fillRect(0, H * (0.2 + i * 0.13), W, H * 0.004);
  const cx = W / 2, cy = H * 0.46, hit = u.hit_at !== undefined && lt >= u.hit_at;
  [[0.3, '#ff6b5f'], [0.21, '#f1f5f9'], [0.12, '#ff6b5f'], [0.05, '#f1f5f9']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, W * r, 0, 7); c.fill(); });
  if (hit) {
    const k = clamp01((lt - u.hit_at) / 0.5);
    c.fillStyle = `rgba(255,200,80,${(1 - k) * 0.9})`; c.beginPath(); c.arc(cx, cy, W * (0.12 + 0.3 * k), 0, 7); c.fill();
    c.fillStyle = C.amber; c.font = FONT(700, W * 0.2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u.say ?? 'BUM!', cx, H * 0.2);
  }
  c.strokeStyle = '#f8fafc'; c.lineWidth = W * 0.012;
  c.beginPath(); c.arc(cx, cy, W * 0.06, 0, 7); c.moveTo(cx - W * 0.1, cy); c.lineTo(cx + W * 0.1, cy); c.moveTo(cx, cy - W * 0.1); c.lineTo(cx, cy + W * 0.1); c.stroke();
}

// vídeo vertical (o jeito que a pessoa vê vídeo no celular): cena, barra de progresso e, travado, a rodinha
function paintVideo(c, W, H, u, v, lt) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1f3b63'); g.addColorStop(0.55, '#b9654a'); g.addColorStop(1, '#2a1c2c');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // cena: sol, prédios e uma pessoa andando (o que muda de quadro a quadro quando o vídeo anda)
  const walk = u.buffering ? 0.4 : (v % 1);
  c.fillStyle = '#ffd59a'; c.beginPath(); c.arc(W * 0.7, H * 0.36, W * 0.12, 0, 7); c.fill();
  c.fillStyle = '#251a2b';
  [[0.0, 0.5, 0.22], [0.2, 0.42, 0.16], [0.38, 0.55, 0.2], [0.6, 0.47, 0.18], [0.8, 0.52, 0.22]].forEach(([x, y, w]) => c.fillRect(W * x, H * y, W * w, H));
  c.fillStyle = 'rgba(255,214,150,0.55)';
  for (let i = 0; i < 18; i++) c.fillRect(W * (0.03 + (i % 6) * 0.16), H * (0.58 + Math.floor(i / 6) * 0.06), W * 0.035, H * 0.018);
  const px = W * (0.2 + 0.6 * walk), py = H * 0.78;
  c.fillStyle = '#0d0a12'; c.beginPath(); c.arc(px, py - H * 0.075, W * 0.035, 0, 7); c.fill();
  rr(c, px - W * 0.03, py - H * 0.06, W * 0.06, H * 0.07, W * 0.02); c.fill();
  if (u.buffering) {
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, W, H);
    const a0 = Math.floor(lt * 14) / 14 * Math.PI * 2.4, R = W * 0.12;
    c.lineCap = 'round'; c.lineWidth = W * 0.028;
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.arc(W / 2, H * 0.47, R, 0, 7); c.stroke();
    c.strokeStyle = '#f1f5f9'; c.beginPath(); c.arc(W / 2, H * 0.47, R, a0, a0 + 1.9); c.stroke();
    c.fillStyle = C.text; c.font = FONT(700, W * 0.07); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(u.label ?? 'carregando', W / 2, H * 0.47 + R + W * 0.1);
  }
  // barra de progresso: vermelho o que já passou, cinza o que já baixou
  const by = H * 0.93, bx = W * 0.06, bw = W * 0.88, played = clamp01(u.buffering ? (u.progress ?? 0.35) : v % 1);
  c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, bx, by, bw, H * 0.007, H * 0.004); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; rr(c, bx, by, bw * Math.min(1, played + (u.buffering ? 0.02 : 0.15)), H * 0.007, H * 0.004); c.fill();
  c.fillStyle = '#ff3b3b'; rr(c, bx, by, bw * played, H * 0.007, H * 0.004); c.fill();
  c.beginPath(); c.arc(bx + bw * played, by + H * 0.0035, W * 0.022, 0, 7); c.fill();
}

// ---------------------------------------------------------------- celular

/**
 * Celular genérico (sem marca).
 * Onde aparece: quase toda a semana 1 (ep03_gps, ep05_senha, ep06_armazenamento, ep07_controle, ep11_qrcode,
 *   ep12_foto, ep13_touch...), no quadro 0 (plano hero com o Nibble, flutuando como peça em exibição) e nos
 *   planos prop e macro, onde a tela tem que ler.
 * Identidade (de frente, que é como a câmera vê): retângulo alto 2:1, cantos bem arredondados, tela preta
 *   brilhante que toma quase toda a frente, câmera frontal num furo no alto da tela, barra de status com hora,
 *   borda fina de metal escovado que pega a luz de contorno, botões na lateral direita. De costas: ilha de
 *   câmera com duas lentes e flash.
 * Medidas de referência (celular de 6,1"): ~147 × 71 × 8 mm, raio de canto ~11 mm, borda da tela ~2,3 mm
 *   (fichas de aparelhos comuns: 146–151 × 70–72 × 7,6–8,9 mm). Maior lado = 1: 0,484 × 1 × 0,06
 *   (espessura arredondada pra cima, ~8,8 mm, pra borda ler no plano hero).
 * Centro na origem, frente (tela) pra +z. Botões em +x (aparecem com rot[1] negativo, o padrão do canal).
 * Campos:
 *   ui: estado da tela, objeto ou lista. Na lista, o primeiro vale desde o início e cada um dos seguintes
 *       entra no seu `at`. Todos aceitam `status` (sobrepõe o do celular).
 *     { kind: 'battery', from, to, at, dur, charging, caption }
 *     { kind: 'map', from, to, at, dur (andamento do ponto na rota, 0 a 1), card ("200 m"), banner ("SEM INTERNET"),
 *       banner_icon ('cloud-off' | 'wifi-off'), acc (raio do halo, fração da largura; aceita {from,to,at,dur}), route }
 *     { kind: 'login', from, to, at, dur (pontinhos da senha), user, result ('ok' | 'error'), result_at, ok_text, error_text }
 *     { kind: 'storage', from, to, at, dur (o número grande), total, unit, caption, parts: [{ label, gb, color }] }
 *     { kind: 'camera', press_at, hold, subject ('remote'), ir_at, ir_dur, badge }
 *     { kind: 'qr', torn (0 a 0,3: fração rasgada), corner ('br' padrão, sem quadrado de posição; 'tl' rasga um
 *       quadrado), scribble, ok_at, result, fail_at, fail_text, hint }
 *     { kind: 'download', from, to, at, dur, file, size, sub, color }
 *     { kind: 'text', text, size, color, colors, y, bg, type_at, char_time }
 *     { kind: 'video', buffering (rodinha de carregando), progress (0 a 1, onde parou), from, to, at, dur (andamento
 *       quando toca), label }
 *     { kind: 'spectrum', eye_at, cam_at, mark_at (colchete do olho, da câmera e marca do controle em 940 nm), title, eye, cam, mark }
 *     { kind: 'photo', noise (0 a 1: foto escura e granulada de um quadro só), clean_at } (cores puras: céu, sol amarelo,
 *       morro verde, casinha vermelha)
 *     { kind: 'burst', press_at (o clique: a fita para e marca 4 quadros antes e 1 no clique), merge_at (os quadros
 *       voam pra um só), rec, before, at, merged (textos) }
 *     { kind: 'talk', mouth_at, mouth_dur, delay (o balão de fala, que é o som, chega delay s depois da boca), say }
 *     { kind: 'game', hit_at (clarão e "BUM!" no alvo), say }
 *     { kind: 'off' } (tela apagada)
 *   status: { time, signal (0..4; -1 = sem rede), wifi (0..3, 'off' ou ausente), airplane, bluetooth, battery }
 *   color: cor da traseira; brightness: intensidade da tela (padrão 1,1, abaixo do limiar do bloom).
 * Âncoras: centro da tela [0, 0, 0.034]; barra de status [0.15, 0.46, 0.034]; topo da tela [0, 0.42, 0.034];
 *   botão lateral [0.245, 0.2, 0]; ilha de câmera (atrás) [-0.12, 0.33, -0.045].
 */
export function phone(o) {
  const W = 0.484, H = 1, D = 0.06, R = 0.08, bz = 0.016;
  const root = new THREE.Group();
  const wear = surfaceMaps('rubber', o.seed ?? 23);
  const rep = (t, r = [1.6, 1.6]) => { const x = t.clone(); x.repeat.set(...r); x.needsUpdate = true; return x; };
  // aro de alumínio escovado: a aresta chanfrada pega a luz de contorno e desenha o celular no escuro
  const alu = new THREE.MeshPhysicalMaterial({
    color: o.frame ?? 0xb3bdc9, metalness: 1, roughness: 0.42, roughnessMap: rep(wear.rm), anisotropy: 0.6,
    normalMap: rep(wear.normalMap), normalScale: new THREE.Vector2(0.15, 0.15),
  });
  root.add(mesh(slab(W, H, D, R, 0.012), alu));
  // vidro da frente, um pouco saltado do aro
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x06080b, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, metalness: 0 });
  root.add(mesh(slab(W - 0.01, H - 0.01, 0.008, R - 0.005, 0.0025), glass, { pos: [0, 0, D / 2 - 0.002] }));
  // traseira de vidro fosco com marca de dedo
  const back = new THREE.MeshStandardMaterial({
    color: o.color ?? 0x55657a, roughness: 0.62, roughnessMap: rep(wear.rm, [1.2, 1.2]), metalness: 0.15,
    normalMap: rep(wear.normalMap, [1.2, 1.2]), normalScale: new THREE.Vector2(0.08, 0.08),
  });
  root.add(mesh(slab(W - 0.01, H - 0.01, 0.006, R - 0.005, 0.002), back, { pos: [0, 0, -D / 2 + 0.001] }));
  // ilha de câmera: duas lentes e flash
  const islandMat = new THREE.MeshPhysicalMaterial({ color: 0x2a313b, metalness: 0.6, roughness: 0.3, clearcoat: 0.6 });
  const ix = -W / 2 + 0.115, iy = H / 2 - 0.17;
  root.add(mesh(slab(0.17, 0.3, 0.016, 0.06, 0.005), islandMat, { pos: [ix, iy, -D / 2 - 0.009] }));
  const lensProfile = [[0, 0], [0.05, 0], [0.056, 0.004], [0.056, 0.012], [0.046, 0.016], [0.03, 0.013], [0, 0.011]].map(([x, y]) => new THREE.Vector2(x, y));
  const ring = new THREE.LatheGeometry(lensProfile, 40);
  const ringMat = new THREE.MeshPhysicalMaterial({ color: 0x9aa5b2, metalness: 1, roughness: 0.25 });
  const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x0a0d14, roughness: 0.05, clearcoat: 1, metalness: 0.2, emissive: 0x1a2440, emissiveIntensity: 0.25 });
  for (const ly of [0.07, -0.05]) {
    root.add(mesh(ring, ringMat, { pos: [ix, iy + ly, -D / 2 - 0.017], rot: [-Math.PI / 2, 0, 0] }));
    root.add(mesh(new THREE.CircleGeometry(0.031, 32), lensGlass, { pos: [ix, iy + ly, -D / 2 - 0.0285], rot: [0, Math.PI, 0], shadow: false }));
  }
  root.add(mesh(new THREE.CircleGeometry(0.014, 20), new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.3, emissive: 0x2a2418, emissiveIntensity: 0.4 }), { pos: [ix + 0.05, iy - 0.115, -D / 2 - 0.0175], rot: [0, Math.PI, 0], shadow: false }));
  // botões na lateral direita: volume (comprido) e liga/desliga
  const btn = (len, y) => mesh(slab(0.022, len, 0.014, 0.007, 0.003), alu, { pos: [W / 2 + 0.0005, y, 0], rot: [0, Math.PI / 2, 0] });
  root.add(btn(0.13, 0.22), btn(0.075, 0.05));

  // tela: canvas no emissivo de um plano de cantos redondos logo à frente do vidro
  const sw = W - 2 * bz, sh = H - 2 * bz;
  const scr = canvasScreen(720, sh / sw);
  // vidro de tela: reflexo fraco (specularIntensity) pra luz de preenchimento não virar mancha em cima do conteúdo
  const screenMat = new THREE.MeshPhysicalMaterial({
    color: 0x000000, emissive: 0xffffff, emissiveMap: scr.tex, emissiveIntensity: o.brightness ?? 1.1,
    roughness: 0.24, roughnessMap: rep(wear.rm, [0.9, 0.9]), metalness: 0, specularIntensity: 0.3, envMapIntensity: 0.8,
  });
  root.add(mesh(roundedPlane(sw, sh, R - bz * 0.9), screenMat, { pos: [0, 0, D / 2 + 0.0026], shadow: false }));

  const states = (Array.isArray(o.ui) ? o.ui : [o.ui ?? { kind: 'text', text: '' }]).map((u, k) => ({ ...u, show: k === 0 ? -1e9 : u.at ?? 0 }));
  return {
    root,
    update(ltRaw) {
      // a tela de verdade atualiza a 60 Hz: o desenho anda em degraus de 1/60 s, e os sub-quadros
      // do motion blur dentro do mesmo degrau reaproveitam o canvas (redesenhar é o que custa)
      const lt = Math.floor(ltRaw * 60) / 60;
      let k = 0;
      for (let i = 0; i < states.length; i++) if (lt >= states[i].show) k = i;
      const u = states[k], kind = u.kind ?? 'text';
      const st = { ...(o.status ?? {}), ...(u.status ?? {}) };
      const v = (u.from ?? 0) + ((u.to ?? u.from ?? 0) - (u.from ?? 0)) * smooth((lt - (u.at ?? 0)) / Math.max(1e-3, u.dur ?? 1));
      // chave quantizada: só o que muda o desenho
      let q;
      switch (kind) {
        case 'map': q = `${Math.round(v * 600)}|${Math.round(anim(u.acc, lt, 0.1) * 400)}|${u.rings ? Math.round(clamp01((lt - (u.rings.at ?? 0)) / ((u.rings.dur ?? 1.2) + 0.5)) * 90) : ''}`; break;
        case 'login': q = `${Math.round(v)}|${Math.floor(lt * 2.5) % 2}|${lt >= (u.result_at ?? 1e9)}`; break;
        case 'qr': q = `${lt >= (u.ok_at ?? 1e9) ? 'ok' : lt >= (u.fail_at ?? 1e9) ? 'fail' : Math.floor(lt * 24)}`; break;
        case 'camera': q = `${u.press_at !== undefined ? Math.round(clamp01((lt - u.press_at) / 0.5) * 30) : 0}|${u.ir_at !== undefined && lt >= u.ir_at && lt < u.ir_at + (u.ir_dur ?? 1.6) ? Math.floor(lt * 14) : -1}`; break;
        case 'text': q = u.type_at === undefined ? '' : `${Math.max(0, Math.floor((lt - u.type_at) / (u.char_time ?? 0.06)))}`; break;
        case 'off': q = ''; break;
        case 'video': q = u.buffering ? `b${Math.floor(lt * 14)}` : `${Math.round(v * 300)}`; break;
        case 'spectrum': q = `${lt >= (u.eye_at ?? 0)}${lt >= (u.cam_at ?? 1e9)}${lt >= (u.mark_at ?? 1e9)}`; break;
        case 'photo': q = `${u.clean_at !== undefined && lt >= u.clean_at}`; break;
        case 'burst': { const pr = u.press_at ?? 1e9; q = `${lt >= pr ? 'f' + Math.round(clamp01((lt - pr) / 0.4) * 10) : Math.floor(lt * 30)}|${u.merge_at !== undefined ? Math.round(clamp01((lt - u.merge_at) / 0.8) * 24) : ''}`; break; }
        case 'talk': { const m0 = u.mouth_at ?? 0.6, md = u.mouth_dur ?? 0.5, sA = m0 + (u.delay ?? 0); q = `${lt >= m0 && lt < m0 + md ? Math.round((lt - m0) * 30) : -1}|${lt >= sA && lt < sA + md + 0.5}`; break; }
        case 'game': q = u.hit_at !== undefined && lt >= u.hit_at ? `${Math.round(clamp01((lt - u.hit_at) / 0.5) * 20)}` : 'w'; break;
        default: q = `${Math.floor(v)}`;
      }
      scr.draw(`${k}|${kind}|${q}`, (c, w, h) => {
        if (kind === 'off') { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); return; }
        if (kind === 'map') paintMap(c, w, h, u, v, lt);
        else if (kind === 'battery') paintBattery(c, w, h, u, v);
        else if (kind === 'login') paintLogin(c, w, h, u, v, lt);
        else if (kind === 'storage') paintStorage(c, w, h, u, v);
        else if (kind === 'download') paintDownload(c, w, h, u, v);
        else if (kind === 'qr') paintQr(c, w, h, u, lt);
        else if (kind === 'camera') paintCamera(c, w, h, u, lt);
        else if (kind === 'video') paintVideo(c, w, h, u, v, lt);
        else if (kind === 'spectrum') paintSpectrum(c, w, h, u, lt);
        else if (kind === 'photo') paintPhoto(c, w, h, u, lt);
        else if (kind === 'burst') paintBurst(c, w, h, u, lt);
        else if (kind === 'talk') paintTalk(c, w, h, u, lt);
        else if (kind === 'game') paintGame(c, w, h, u, lt);
        else paintText(c, w, h, u, lt);
        // a barra de status vai por cima de tudo (o mapa ocupa a tela inteira)
        if (kind === 'map' || kind === 'video' || kind === 'photo' || kind === 'talk') { const gr = c.createLinearGradient(0, 0, 0, h * 0.06); gr.addColorStop(0, 'rgba(5,8,13,0.95)'); gr.addColorStop(1, 'rgba(5,8,13,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h * 0.06); }
        statusBar(c, w, h, st);
      });
    },
  };
}

// ---------------------------------------------------------------- satélite

// painel solar: células azul-escuras com o fio prateado (busbar) e a fresta clara entre elas
let solarTex = null;
function solarTexture() {
  if (solarTex) return solarTex;
  const W = 1024, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#9aa6b5'; c.fillRect(0, 0, W, H);
  const cols = 6, rows = 8, pad = 14, gap = 7, cw = (W - 2 * pad - (cols - 1) * gap) / cols, ch = (H - 2 * pad - (rows - 1) * gap) / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = pad + i * (cw + gap), y = pad + j * (ch + gap);
    const g = c.createLinearGradient(x, y, x + cw, y + ch);
    const k = hash(i * 7 + j * 13) * 0.22;
    g.addColorStop(0, `rgb(${22 + k * 40},${42 + k * 50},${104 + k * 60})`); g.addColorStop(1, `rgb(${12 + k * 20},${24 + k * 30},${66 + k * 40})`);
    c.fillStyle = g; c.fillRect(x, y, cw, ch);
    // cantos cortados da célula, como nas de verdade
    c.fillStyle = '#9aa6b5'; const cc = cw * 0.08;
    for (const [px, py, sx, sy] of [[x, y, 1, 1], [x + cw, y, -1, 1], [x, y + ch, 1, -1], [x + cw, y + ch, -1, -1]]) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + sx * cc, py); c.lineTo(px, py + sy * cc); c.fill(); }
    c.strokeStyle = 'rgba(200,212,228,0.55)'; c.lineWidth = 2;
    for (let s = 1; s < 5; s++) { c.beginPath(); c.moveTo(x + (cw * s) / 5, y + 4); c.lineTo(x + (cw * s) / 5, y + ch - 4); c.stroke(); }
    c.lineWidth = 4; c.beginPath(); c.moveTo(x + 3, y + ch * 0.5); c.lineTo(x + cw - 3, y + ch * 0.5); c.stroke();
  }
  solarTex = new THREE.CanvasTexture(cv); solarTex.colorSpace = THREE.SRGBColorSpace; solarTex.anisotropy = 8;
  return solarTex;
}

// manta térmica (MLI): folha dourada amassada em facetas, com as emendas de fita. Altura em canvas vira o
// relevo e a mesma altura vira a rugosidade (a dobra pega luz, o plano reflete mais)
let foilMaps = null;
function foilTextures() {
  if (foilMaps) return foilMaps;
  const draw = (g, s) => {
    // facetas: muitos triângulos de alturas diferentes; a borda de cada um vira um vinco no mapa normal
    for (let i = 0; i < 900; i++) {
      const x = hash(i * 3.1) * s, y = hash(i * 5.7 + 1) * s, r = s * (0.025 + hash(i * 1.3 + 2) * 0.07);
      const v = Math.round(60 + hash(i * 9.1 + 3) * 140);
      g.fillStyle = `rgba(${v},${v},${v},0.5)`;
      g.beginPath();
      for (let k = 0; k < 3; k++) { const a = hash(i * 11 + k) * Math.PI * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      g.fill();
    }
    // poucas dobras longas, quebradas em zigue-zague (dobra de folha, não risco)
    for (let i = 0; i < 26; i++) {
      let x = hash(i * 4.3 + 7) * s, y = hash(i * 6.1 + 9) * s, a = hash(i * 2.9) * Math.PI;
      g.strokeStyle = 'rgba(225,225,225,0.45)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { a += (hash(i * 13 + k) - 0.5) * 1.2; x += Math.cos(a) * s * 0.035; y += Math.sin(a) * s * 0.035; g.lineTo(x, y); }
      g.stroke();
    }
    // emendas de fita: faixas retas um pouco mais altas
    g.fillStyle = 'rgba(200,200,200,0.8)';
    g.fillRect(0, s * 0.33, s, s * 0.018); g.fillRect(s * 0.62, 0, s * 0.018, s);
  };
  const normal = normalFromHeight(1024, draw, 5);
  const rough = roughnessCanvas(1024, 0.3, (g, s) => { g.globalAlpha = 0.5; draw(g, s); });
  for (const t of [normal, rough]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.2, 3.2); }
  foilMaps = { normal, rough };
  return foilMaps;
}

// radiador: placa branca com a grade de espelhinhos (OSR) que joga o calor fora
let osrTex = null;
function osrTexture() {
  osrTex ??= canvasTexture(512, (c, s) => {
    c.fillStyle = '#c9d0d8'; c.fillRect(0, 0, s, s);
    const n = 8, p = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 200 + Math.round(hash(i * 17 + j * 5) * 40);
      c.fillStyle = `rgb(${v},${v + 4},${v + 10})`; c.fillRect(i * p + 3, j * p + 3, p - 6, p - 6);
    }
  });
  return osrTex;
}

// hélice da antena de navegação: fio enrolado em torno do eixo y, da base (y = 0) pra baixo
class HelixCurve extends THREE.Curve {
  constructor(r, h, turns) { super(); this.r = r; this.h = h; this.turns = turns; }
  getPoint(t, out = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return out.set(Math.cos(a) * this.r, -t * this.h, Math.sin(a) * this.r);
  }
}

/**
 * Satélite de navegação genérico (inspirado nos de GPS, sem marca nem bandeira).
 * Onde aparece: ep03_gps, plano hero e low (no céu, acima do celular), prop e close (é o objeto central do ep03).
 * Identidade: caixa coberta de manta dourada amassada, duas asas de painel solar azul com moldura e fio prateado,
 *   e a antena de navegação embaixo: um painel com doze hélices apontando pra Terra. Sem as asas vira uma caixa;
 *   sem o dourado, um poste; sem as hélices, um satélite qualquer (de TV).
 * Medidas: o de GPS tem corpo de ~2,5 m e asas abertas de mais de 10 m, com a antena de 12 hélices na face que olha
 *   pra Terra (4 no anel de dentro, 8 no de fora). Aqui o corpo foi engordado pra ler no celular (o canal estiliza
 *   peça em exibição, como a tecla gigante do ep01). Maior lado (asas) = 1.
 * Centro na origem, antenas pra -y (a Terra), painéis de frente pra +z.
 * Campos: broadcast_at (começa a "gritar": anéis de sinal descendo; ausente = não emite), period (s entre anéis),
 *   color (cor do sinal, padrão ciano).
 * Âncoras: corpo [0, 0, 0.11]; antenas [0, -0.17, 0]; ponta da asa direita [0.5, 0, 0]; radiador (topo) [0, 0.14, 0].
 */
export function satellite(o) {
  const root = new THREE.Group();
  const wear = surfaceMaps('rubber', o.seed ?? 41);
  const rep = (t, r) => { const x = t.clone(); x.repeat.set(...r); x.needsUpdate = true; return x; };
  const fm = foilTextures();
  // corpo: manta dourada amassada. Meio metal: metal puro some no ambiente fraco do motor (fica marrom no vazio)
  const foil = new THREE.MeshStandardMaterial({
    color: 0xeaa53a, metalness: 0.6, roughness: 1, roughnessMap: fm.rough, normalMap: fm.normal, normalScale: new THREE.Vector2(1.1, 1.1),
  });
  const bus = new THREE.Group();
  bus.add(mesh(slab(0.24, 0.26, 0.2, 0.02, 0.008, 6), foil));
  // faixa de manta prateada na cintura (quebra o bloco dourado e dá escala)
  const silverFoil = new THREE.MeshStandardMaterial({ color: 0xc3cad3, metalness: 0.7, roughness: 1, roughnessMap: fm.rough, normalMap: fm.normal, normalScale: new THREE.Vector2(0.8, 0.8) });
  bus.add(mesh(slab(0.244, 0.05, 0.204, 0.02, 0.006, 6), silverFoil, { pos: [0, -0.085, 0] }));
  // radiador branco no topo, com a grade de espelhinhos
  const white = new THREE.MeshStandardMaterial({ map: osrTexture(), roughness: 0.4, metalness: 0.25, roughnessMap: rep(wear.rm, [1, 1]) });
  bus.add(mesh(slab(0.21, 0.17, 0.012, 0.012, 0.004), white, { pos: [0, 0.134, 0], rot: [-Math.PI / 2, 0, 0] }));
  const dark = new THREE.MeshStandardMaterial({ color: 0x23272e, metalness: 0.7, roughness: 0.45 });
  // sensor (caixinha preta com lente) na frente: escala e o "olho" do satélite
  bus.add(mesh(new RoundedBoxGeometry(0.045, 0.03, 0.02, 2, 0.006), dark, { pos: [0.06, 0.07, 0.106] }));
  bus.add(mesh(new THREE.CircleGeometry(0.009, 20), new THREE.MeshPhysicalMaterial({ color: 0x0a0d14, roughness: 0.05, clearcoat: 1, emissive: 0x1a2440, emissiveIntensity: 0.3 }), { pos: [0.06, 0.07, 0.1165], shadow: false }));
  root.add(bus);

  // antena de navegação: painel que olha pra Terra, com 4 hélices no anel de dentro e 8 no de fora
  const plate = new THREE.MeshStandardMaterial({ color: 0xd2d8df, metalness: 0.35, roughness: 0.45, roughnessMap: rep(wear.rm, [1, 1]) });
  root.add(mesh(slab(0.2, 0.2, 0.014, 0.018, 0.004), plate, { pos: [0, -0.137, 0], rot: [Math.PI / 2, 0, 0] }));
  const wire = new THREE.MeshStandardMaterial({ color: 0xe9edf1, metalness: 0.6, roughness: 0.3 });
  const helixGeo = new THREE.TubeGeometry(new HelixCurve(0.0095, 0.062, 4.5), 120, 0.0022, 6);
  const cupGeo = new THREE.CylinderGeometry(0.016, 0.014, 0.008, 24, 1, true);
  const capGeo = new THREE.CircleGeometry(0.014, 24);
  const spots = [];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; spots.push([Math.cos(a) * 0.036, Math.sin(a) * 0.036]); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; spots.push([Math.cos(a) * 0.077, Math.sin(a) * 0.077]); }
  const helix = new THREE.InstancedMesh(helixGeo, wire, spots.length);
  const cups = new THREE.InstancedMesh(cupGeo, dark, spots.length);
  const caps = new THREE.InstancedMesh(capGeo, dark, spots.length);
  const d = new THREE.Object3D();
  spots.forEach(([x, z], i) => {
    d.position.set(x, -0.144, z); d.rotation.set(0, i * 1.3, 0); d.updateMatrix(); helix.setMatrixAt(i, d.matrix);
    d.position.set(x, -0.148, z); d.rotation.set(0, 0, 0); d.updateMatrix(); cups.setMatrixAt(i, d.matrix);
    d.position.set(x, -0.1445, z); d.rotation.set(Math.PI / 2, 0, 0); d.updateMatrix(); caps.setMatrixAt(i, d.matrix);
  });
  for (const im of [helix, cups, caps]) { im.instanceMatrix.needsUpdate = true; im.castShadow = im.receiveShadow = true; im.userData.noProbe = true; root.add(im); }

  // asas: motor de giro na lateral, garfo, e dois painéis com moldura de cada lado
  const boom = new THREE.MeshStandardMaterial({ color: 0x9aa5b2, metalness: 0.85, roughness: 0.35 });
  const cells = new THREE.MeshStandardMaterial({ map: solarTexture(), metalness: 0.35, roughness: 0.26, roughnessMap: rep(wear.rm, [1, 1]) });
  const backMat = new THREE.MeshStandardMaterial({ color: 0xcdd3da, roughness: 0.65, metalness: 0.1 });
  const frameShape = (() => {
    const s = new THREE.Shape(), w = 0.15, h = 0.19, t = 0.007;
    s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.lineTo(-w / 2, -h / 2);
    const hole = new THREE.Path(); hole.moveTo(-w / 2 + t, -h / 2 + t); hole.lineTo(-w / 2 + t, h / 2 - t); hole.lineTo(w / 2 - t, h / 2 - t); hole.lineTo(w / 2 - t, -h / 2 + t); hole.lineTo(-w / 2 + t, -h / 2 + t);
    s.holes.push(hole);
    return s;
  })();
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2 });
  frameGeo.translate(0, 0, -0.003);
  const strut = (a, b, r = 0.0045) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), boom);
    m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  };
  for (const s of [-1, 1]) {
    // motor de giro (cilindro saindo da lateral) e a haste
    root.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 24), dark, { pos: [s * 0.13, 0, 0], rot: [0, 0, Math.PI / 2] }));
    root.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 12), boom, { pos: [s * 0.16, 0, 0], rot: [0, 0, Math.PI / 2] }));
    // garfo: a haste abre em V até os cantos de dentro do primeiro painel
    const g = new THREE.Group(); g.rotation.x = -0.12;
    g.add(strut([s * 0.18, 0, 0], [s * 0.196, 0.09, 0]), strut([s * 0.18, 0, 0], [s * 0.196, -0.09, 0]));
    for (const k of [0, 1]) {
      const cx = s * (0.27 + k * 0.155);
      const panel = new THREE.Group(); panel.position.set(cx, 0, 0);
      panel.add(mesh(new THREE.BoxGeometry(0.148, 0.188, 0.005), backMat, { pos: [0, 0, -0.0015] }));
      panel.add(mesh(new THREE.PlaneGeometry(0.138, 0.178), cells, { pos: [0, 0, 0.0012], shadow: false }));
      panel.add(mesh(frameGeo, boom));
      // nervuras atrás (de costas o painel não vira uma placa lisa)
      for (const yy of [-0.06, 0, 0.06]) panel.add(mesh(new THREE.BoxGeometry(0.14, 0.006, 0.006), boom, { pos: [0, yy, -0.007] }));
      g.add(panel);
      // dobradiça entre os painéis
      if (k === 0) for (const yy of [-0.06, 0.06]) g.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.014, 10), boom, { pos: [s * 0.3475, yy, 0] }));
    }
    root.add(g);
  }
  // sinal: anéis descendo e abrindo, como quem grita pra todo mundo embaixo
  const N = 4, rings = [];
  if (o.broadcast_at !== undefined) {
    for (let i = 0; i < N; i++) {
      const m = new THREE.MeshBasicMaterial({ color: o.color ?? PALETTE.cyan, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
      const r = mesh(new THREE.TorusGeometry(1, 0.03, 8, 64), m, { rot: [Math.PI / 2, 0, 0], scale: 1e-3, shadow: false });
      r.visible = false; // anel ainda não nascido: pequeno e escondido (não alarga a caixa do objeto no enquadramento)
      root.add(r); rings.push({ r, m });
    }
  }
  return {
    root,
    update(lt) {
      if (!rings.length) return;
      const per = o.period ?? 0.7, t0 = o.broadcast_at;
      rings.forEach(({ r, m }, i) => {
        const u = (lt - t0) / per - i; // anel i nasce em t0 + i*per e se repete a cada N*per
        const ph = u < 0 ? -1 : (u % N) / N; // 0..1 ao longo da vida
        if (ph < 0) { r.visible = false; return; }
        r.visible = true;
        const k = smooth(ph);
        r.position.y = -0.2 - k * 0.9;
        const rad = 0.06 + k * 0.42; r.scale.set(rad, rad, rad * 0.6 + 0.4);
        m.opacity = Math.sin(Math.PI * Math.min(1, ph * 1.3)) * 0.9;
      });
    },
  };
}

// ---------------------------------------------------------------- micro-ondas

// porta: moldura preta opaca e janela com a grade de furinhos (a luz passa, a onda de 12 cm não)
let doorTex = null;
function doorTexture() {
  if (doorTex) return doorTex;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768;
  const c = cv.getContext('2d');
  c.fillStyle = 'rgba(12,14,18,1)'; c.fillRect(0, 0, 1024, 768);
  const x0 = 110, y0 = 120, w = 760, h = 520;
  c.clearRect(x0, y0, w, h);
  c.fillStyle = 'rgba(8,10,14,0.22)'; c.fillRect(x0, y0, w, h);
  c.fillStyle = 'rgba(10,12,16,0.6)';
  for (let y = y0 + 6; y < y0 + h; y += 14) for (let x = x0 + 6 + ((y / 14) % 2) * 7; x < x0 + w; x += 14) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(70,78,90,1)'; c.lineWidth = 6; c.strokeRect(x0, y0, w, h);
  doorTex = new THREE.CanvasTexture(cv); doorTex.colorSpace = THREE.SRGBColorSpace; doorTex.anisotropy = 8;
  return doorTex;
}

/**
 * Micro-ondas de bancada genérico (sem marca).
 * Onde aparece: ep04_microondas, plano hero (na mesa, ao lado do Nibble) e prop/macro (a porta e a grade).
 * Identidade: caixa larga e baixa, porta com janela escura e grade de furinhos ocupando dois terços da frente,
 *   painel à direita com visor de tempo e teclas, puxador, luz amarela por dentro e o prato girando com a caneca.
 *   Sem o painel vira forno; sem a janela, um cofre.
 * Medidas de referência (20 a 25 L): ~45 × 26 × 34 cm; janela ~28 × 17 cm. Maior lado = 1: 1 × 0,58 × 0,74.
 * Base em y = 0, frente pra +z. Dobradiça da porta à esquerda.
 * Campos: on_at (liga: luz, prato girando, visor contando), off_at, timer (s no visor, padrão 30), open_at (abre a
 *   porta), food ('mug' | 'none'), color (corpo), leak_at (anéis âmbar fracos saindo da porta: o vazamento),
 *   leak_period, leak_strength (opacidade, padrão 0,5).
 * Âncoras: janela [-0.14, 0.3, 0.38]; visor [0.36, 0.47, 0.38]; grade (canto da janela) [-0.3, 0.42, 0.38];
 *   painel [0.36, 0.25, 0.38].
 */
export function microwave(o) {
  const W = 1, H = 0.58, D = 0.74, z = D / 2;
  const root = new THREE.Group();
  const body = wornMaterial(o.color ?? 0xd3d8de, 'rubber', { seed: o.seed ?? 17, metalness: 0.15, roughness: 0.62, normalScale: 0.08 });
  // carcaça oca: tampa, fundo, lateral esquerda, fundo de trás e o bloco do painel à direita. A frente fica
  // aberta atrás da porta, pra janela mostrar o interior aceso
  const t = 0.035, y0 = 0.02, PW = 0.31;
  root.add(mesh(new RoundedBoxGeometry(W, t, D, 3, 0.014), body, { pos: [0, H - t / 2, 0] }));
  root.add(mesh(new RoundedBoxGeometry(W, t, D, 3, 0.014), body, { pos: [0, y0 + t / 2, 0] }));
  root.add(mesh(new RoundedBoxGeometry(t, H - y0, D, 3, 0.014), body, { pos: [-W / 2 + t / 2, y0 + (H - y0) / 2, 0] }));
  root.add(mesh(new RoundedBoxGeometry(W, H - y0, t, 3, 0.014), body, { pos: [0, y0 + (H - y0) / 2, -D / 2 + t / 2] }));
  root.add(mesh(new RoundedBoxGeometry(PW, H - y0, D, 3, 0.02), body, { pos: [W / 2 - PW / 2, y0 + (H - y0) / 2, 0] }));
  for (const [x, zz] of [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.3], [0.42, 0.3]]) root.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.025, 16), mat(0x15181d, { roughness: 0.9 }), { pos: [x, 0.0125, zz] }));
  // frestas de ventilação na lateral direita
  const vent = mat(0x1a1d22, { roughness: 0.8 });
  for (let i = 0; i < 7; i++) root.add(mesh(new THREE.BoxGeometry(0.004, 0.012, 0.22), vent, { pos: [W / 2 + 0.001, 0.36 + i * 0.025, -0.12], shadow: false }));
  // interior: paredes claras que acendem quando liga
  const cav = { x0: -W / 2 + 0.036, x1: W / 2 - 0.311, y0: y0 + t + 0.001, y1: H - t - 0.001, z0: -z + t + 0.001, z1: z - 0.002 };
  const cw = cav.x1 - cav.x0, ch = cav.y1 - cav.y0, cd = cav.z1 - cav.z0, cx = (cav.x0 + cav.x1) / 2;
  const inner = new THREE.MeshStandardMaterial({ color: 0xbfc3b8, roughness: 0.7, side: THREE.BackSide, emissive: 0xffc46b, emissiveIntensity: 0 });
  root.add(mesh(new THREE.BoxGeometry(cw, ch, cd), inner, { pos: [cx, (cav.y0 + cav.y1) / 2, (cav.z0 + cav.z1) / 2], shadow: false }));
  // prato giratório de vidro e a caneca
  const plateGroup = new THREE.Group(); plateGroup.position.set(cx, cav.y0 + 0.02, -0.03);
  plateGroup.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 48), new THREE.MeshStandardMaterial({ color: 0xd8e2e8, roughness: 0.15, transparent: true, opacity: 0.55, emissive: 0xffc46b, emissiveIntensity: 0 }), { shadow: false }));
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xc8463a, roughness: 0.4, emissive: 0xffb050, emissiveIntensity: 0 });
  if ((o.food ?? 'mug') === 'mug') {
    const prof = [[0, 0], [0.055, 0], [0.06, 0.01], [0.062, 0.12], [0.055, 0.12], [0.053, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
    const mug = new THREE.Group();
    mug.add(mesh(new THREE.LatheGeometry(prof, 32), mugMat));
    mug.add(mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 20, Math.PI * 1.2), mugMat, { pos: [0.064, 0.065, 0], rot: [0, 0, -Math.PI * 0.6] }));
    mug.add(mesh(new THREE.CircleGeometry(0.053, 24), mat(0x3b2416, { roughness: 0.25 }), { pos: [0, 0.1, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
    mug.position.set(0.05, 0.006, 0.02);
    plateGroup.add(mug);
  }
  root.add(plateGroup);
  // porta na dobradiça da esquerda
  const hinge = new THREE.Group(); hinge.position.set(-W / 2 + 0.02, 0, z + 0.004);
  const dw = 0.66, dh = H - 0.08;
  const doorFrame = new THREE.MeshPhysicalMaterial({ color: 0x0c0e12, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.22, transparent: true, opacity: 1, map: doorTexture(), depthWrite: false });
  hinge.add(mesh(new THREE.PlaneGeometry(dw, dh), doorFrame, { pos: [dw / 2, 0.04 + dh / 2, 0.012], shadow: false }));
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.5 });
  for (const [x, y, w, h] of [[dw / 2, 0.04 + 0.006, dw, 0.012], [dw / 2, 0.04 + dh - 0.006, dw, 0.012], [0.006, 0.04 + dh / 2, 0.012, dh], [dw - 0.006, 0.04 + dh / 2, 0.012, dh]]) {
    hinge.add(mesh(new THREE.BoxGeometry(w, h, 0.024), edgeMat, { pos: [x, y, 0] }));
  }
  const handle = new THREE.MeshPhysicalMaterial({ color: 0xc3cad3, metalness: 1, roughness: 0.3 });
  hinge.add(mesh(new RoundedBoxGeometry(0.03, dh * 0.7, 0.04, 3, 0.012), handle, { pos: [dw - 0.035, 0.04 + dh / 2, 0.035] }));
  root.add(hinge);
  // painel: vidro preto, visor e teclas
  const panel = new THREE.MeshPhysicalMaterial({ color: 0x0d1014, roughness: 0.3, clearcoat: 0.7 });
  root.add(mesh(new RoundedBoxGeometry(0.27, H - 0.08, 0.02, 2, 0.008), panel, { pos: [W / 2 - 0.165, 0.04 + (H - 0.08) / 2, z + 0.004] }));
  const disp = canvasScreen(256, 0.42);
  root.add(mesh(new THREE.PlaneGeometry(0.2, 0.084), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: disp.tex, emissiveIntensity: 1.2 }), { pos: [W / 2 - 0.165, 0.47, z + 0.0155], shadow: false }));
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.05, 0.034, 0.012, 2, 0.005), new THREE.MeshStandardMaterial({ color: 0x3a414b, roughness: 0.5 }), 12);
  const dd = new THREE.Object3D();
  for (let i = 0; i < 12; i++) { dd.position.set(W / 2 - 0.235 + (i % 3) * 0.07, 0.385 - Math.floor(i / 3) * 0.048, z + 0.017); dd.updateMatrix(); keys.setMatrixAt(i, dd.matrix); }
  keys.instanceMatrix.needsUpdate = true; keys.castShadow = keys.receiveShadow = true; keys.userData.noProbe = true;
  root.add(keys);
  const startMat = new THREE.MeshStandardMaterial({ color: 0x2e7d4f, roughness: 0.4, emissive: 0x4ade80, emissiveIntensity: 0 });
  root.add(mesh(new RoundedBoxGeometry(0.2, 0.05, 0.014, 2, 0.008), startMat, { pos: [W / 2 - 0.165, 0.1, z + 0.017] }));
  // vazamento: anéis âmbar fracos saindo da janela pra frente (o tiquinho que a grade não segura)
  const leaks = [];
  if (o.leak_at !== undefined) for (let i = 0; i < 4; i++) {
    const m = new THREE.MeshBasicMaterial({ color: o.leak_color ?? PALETTE.amber, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const r = mesh(new THREE.TorusGeometry(1, 0.012, 8, 72), m, { pos: [cx, (cav.y0 + cav.y1) / 2, z + 0.05], shadow: false });
    root.add(r); leaks.push({ r, m });
  }
  const onAt = o.on_at, offAt = o.off_at ?? 1e9, timer = o.timer ?? 30;
  return {
    root,
    update(lt) {
      leaks.forEach(({ r, m }, i) => {
        const u = (lt - o.leak_at) / (o.leak_period ?? 0.6) - i, alive = lt < offAt;
        if (u < 0 || !alive) { r.visible = false; return; }
        const ph = (u % leaks.length) / leaks.length;
        r.visible = true;
        const rad = 0.12 + smooth(ph) * 0.9; r.scale.set(rad, rad * 0.8, 1);
        r.position.z = z + 0.05 + smooth(ph) * 0.5;
        m.opacity = Math.sin(Math.PI * Math.min(1, ph * 1.2)) * (o.leak_strength ?? 0.5);
      });
      const on = onAt !== undefined && lt >= onAt && lt < offAt;
      const k = on ? smooth((lt - onAt) / 0.15) : 0;
      inner.emissiveIntensity = 0.85 * k;
      plateGroup.children[0].material.emissiveIntensity = 0.25 * k;
      mugMat.emissiveIntensity = 0.18 * k;
      startMat.emissiveIntensity = on ? 0.9 : 0;
      // o prato gira a ~6 rpm; o ângulo é a integral do tempo ligado (não acumula estado)
      const run = onAt === undefined ? 0 : Math.max(0, Math.min(lt, offAt) - onAt);
      plateGroup.rotation.y = run * 0.63;
      const left = on ? Math.max(0, Math.ceil(timer - (lt - onAt))) : timer;
      disp.draw(`${on}|${left}`, (c, w, h) => {
        c.fillStyle = '#040506'; c.fillRect(0, 0, w, h);
        c.fillStyle = on ? '#4de2ff' : '#1d4a57'; c.font = '600 82px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, w / 2, h / 2 + 4);
      });
      const open = o.open_at !== undefined ? smooth((lt - o.open_at) / 0.5) : 0;
      hinge.rotation.y = -open * 1.6;
    },
  };
}

// ---------------------------------------------------------------- roteador

/**
 * Roteador Wi-Fi genérico (sem marca).
 * Onde aparece: ep04_microondas e ep17_wifi, planos hero e prop.
 * Identidade: caixa preta baixa e larga, 2 a 4 antenas pra cima atrás, fileira de LEDs na frente, pés de borracha.
 *   Sem as antenas vira um decodificador; sem os LEDs, uma caixa.
 * Medidas de referência: ~23 × 15 × 3,5 cm, antenas ~16 cm. Maior lado = 1: 1 × 0,15 × 0,65; antenas 0,68.
 * Base em y = 0, frente pra +z.
 * Campos: antennas (2..4, padrão 3), on_at (LEDs acendem; ausente = ligado), traffic (0..1, pisca mais rápido),
 *   wave_at (ondas de Wi-Fi saindo em anéis), period, color (cor das ondas).
 * Âncoras: LEDs [0, 0.1, 0.33]; ponta da antena do meio [0, 0.86, -0.26]; topo [0, 0.17, 0].
 */
let routerMaps = null;

export function router(o) {
  const root = new THREE.Group();
  // corpo: relevo (ventilação, fresta da tampa, parafusos) e marca de dedo em textura, sem geometria extra
  routerMaps ??= {
    normal: normalFromHeight(1024, (g, s) => {
      g.fillStyle = '#000';
      for (let i = 0; i < 14; i++) g.fillRect(s * 0.12 + i * s * 0.054, s * 0.2, s * 0.022, s * 0.3);
      g.fillRect(0, s * 0.62, s, s * 0.008);
      g.fillStyle = '#fff';
      [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92]].forEach(([x, y]) => { g.beginPath(); g.arc(s * x, s * y, s * 0.018, 0, 7); g.fill(); });
    }, 4),
    rough: roughnessCanvas(512, 0.6, (g, s) => {
      g.fillStyle = 'rgba(60,60,60,0.35)'; g.beginPath(); g.ellipse(s * 0.6, s * 0.4, s * 0.12, s * 0.07, 0.4, 0, 7); g.fill();
    }),
  };
  const shell = new THREE.MeshPhysicalMaterial({
    color: o.color ?? 0x1e232b, roughness: 1, roughnessMap: routerMaps.rough, normalMap: routerMaps.normal,
    normalScale: new THREE.Vector2(1.2, 1.2), clearcoat: 0.25, clearcoatRoughness: 0.4,
  });
  root.add(mesh(new RoundedBoxGeometry(1, 0.13, 0.65, 4, 0.05), shell, { pos: [0, 0.025 + 0.065, 0] }));
  for (const [x, zz] of [[-0.42, -0.25], [0.42, -0.25], [-0.42, 0.25], [0.42, 0.25]]) root.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.025, 14), mat(0x0e1014, { roughness: 0.95 }), { pos: [x, 0.0125, zz] }));
  // LEDs na frente
  const leds = [];
  for (let i = 0; i < 5; i++) {
    const m = glow(i === 0 ? PALETTE.amber : PALETTE.cyan, 0);
    root.add(mesh(new THREE.SphereGeometry(0.012, 12, 8), m, { pos: [-0.16 + i * 0.08, 0.1, 0.326], shadow: false }));
    leds.push(m);
  }
  // antenas: articulação e haste arredondada
  const ant = wornMaterial(0x171b21, 'rubber', { seed: (o.seed ?? 29) + 3, roughness: 0.7, normalScale: 0.2 });
  const n = Math.max(2, Math.min(4, o.antennas ?? 3));
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : -0.38 + (0.76 * i) / (n - 1);
    const g = new THREE.Group(); g.position.set(x, 0.15, -0.26);
    g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 20), ant, { rot: [0, 0, Math.PI / 2] }));
    g.add(mesh(new THREE.CapsuleGeometry(0.028, 0.6, 6, 16), ant, { pos: [0, 0.33, 0] }));
    g.rotation.z = (x === 0 ? 0 : -Math.sign(x)) * (o.tilt ?? 0.12);
    root.add(g);
  }
  // ondas de Wi-Fi: anéis que saem do roteador e abrem
  const rings = [];
  if (o.wave_at !== undefined) for (let i = 0; i < 4; i++) {
    const m = new THREE.MeshBasicMaterial({ color: o.color ?? PALETTE.cyan, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const r = mesh(new THREE.TorusGeometry(1, 0.016, 8, 72), m, { rot: [Math.PI / 2, 0, 0], pos: [0, 0.35, -0.1], shadow: false });
    root.add(r); rings.push({ r, m });
  }
  return {
    root,
    update(lt) {
      const on = o.on_at === undefined || lt >= o.on_at;
      leds.forEach((m, i) => {
        const blink = i === 0 ? 1 : Math.floor(lt * (3 + 9 * (o.traffic ?? 0.3)) + hash(i) * 7) % 2;
        m.emissiveIntensity = on ? (i === 0 ? 2.2 : 1.5 + 2.5 * blink) : 0;
      });
      const per = o.period ?? 0.8;
      rings.forEach(({ r, m }, i) => {
        const u = (lt - o.wave_at) / per - i;
        if (u < 0) { r.visible = false; return; }
        const ph = (u % rings.length) / rings.length;
        r.visible = true;
        const rad = 0.15 + smooth(ph) * 1.6; r.scale.set(rad, rad, 1);
        m.opacity = Math.sin(Math.PI * Math.min(1, ph * 1.2)) * 0.45;
      });
    },
  };
}

// ---------------------------------------------------------------- HD externo

/**
 * HD externo portátil genérico (sem marca).
 * Onde aparece: ep06_armazenamento, planos hero (na mesa, ligado no PC) e prop (o rótulo "1 TB").
 * Identidade: placa retangular grossa de cantos redondos, plástico fosco escuro, rótulo com a capacidade, porta
 *   USB numa ponta com o cabo saindo, LED que pisca quando lê. Sem o cabo vira uma bateria externa.
 * Medidas de referência (2,5"): ~115 × 80 × 15 mm. Maior lado = 1: 1 × 0,7 × 0,13.
 * Centro na origem, rótulo na face +z, porta USB em +x.
 * Campos: label (texto do rótulo, padrão "1 TB"), active (LED piscando), cable (true: cabo saindo da porta),
 *   color.
 * Âncoras: rótulo [0, 0, 0.066]; porta [0.5, 0, 0]; LED [-0.36, -0.26, 0.066].
 */
export function external_hd(o) {
  const root = new THREE.Group();
  const shell = wornMaterial(o.color ?? 0x2a3038, 'rubber', { seed: o.seed ?? 37, roughness: 0.75, normalScale: 0.25 });
  root.add(mesh(slab(1, 0.7, 0.13, 0.09, 0.03), shell));
  // faixa de acabamento brilhante na borda (pega a luz de contorno e separa do fundo)
  const trim = new THREE.MeshPhysicalMaterial({ color: 0x8792a0, metalness: 0.9, roughness: 0.3 });
  root.add(mesh(slab(1.004, 0.704, 0.02, 0.09, 0.006), trim));
  // rótulo com a capacidade
  const lab = canvasScreen(512, 0.5);
  lab.draw(o.label ?? '1 TB', (c, w, h) => {
    c.fillStyle = '#1b2027'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8edf3'; c.font = FONT(700, h * 0.62); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.label ?? '1 TB', w / 2, h * 0.54);
  });
  root.add(mesh(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshStandardMaterial({ map: lab.tex, roughness: 0.6 }), { pos: [0.04, 0.05, 0.0662], shadow: false }));
  // porta e cabo
  root.add(mesh(new THREE.BoxGeometry(0.02, 0.09, 0.04), mat(0x0b0d10, { roughness: 0.6 }), { pos: [0.5, 0, 0], shadow: false }));
  if (o.cable !== false) {
    const pts = [[0.52, 0, 0], [0.62, 0, 0], [0.75, -0.05, -0.05], [0.9, -0.2, -0.15], [1.05, -0.45, -0.25]].map((p) => new THREE.Vector3(...p));
    root.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 10), mat(0x14171c, { roughness: 0.55 })));
    root.add(mesh(new RoundedBoxGeometry(0.08, 0.07, 0.05, 2, 0.012), mat(0x1c2026, { roughness: 0.5 }), { pos: [0.56, 0, 0] }));
  }
  const led = glow(PALETTE.cyan, 0);
  root.add(mesh(new THREE.SphereGeometry(0.012, 12, 8), led, { pos: [-0.36, -0.26, 0.066], shadow: false }));
  return {
    root,
    update(lt) {
      const on = o.active === undefined ? true : o.active;
      led.emissiveIntensity = on ? (Math.floor(lt * 7 + hash(3) * 5) % 3 ? 3.5 : 0.8) : 0.3;
    },
  };
}

// ---------------------------------------------------------------- monitor

function paintDrive(c, W, H, u, v) {
  c.fillStyle = '#0d131c'; c.fillRect(0, 0, W, H);
  // barra da janela do gerenciador de arquivos (genérico, sem marca)
  c.fillStyle = '#172231'; c.fillRect(0, 0, W, H * 0.12);
  c.fillStyle = C.dim; c.font = FONT(600, H * 0.055); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(u.title ?? 'Computador', W * 0.04, H * 0.06);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(W * (0.9 + i * 0.03), H * 0.06, H * 0.018, 0, 7); c.fill(); });
  // ícone do disco (icon: false tira o ícone e encosta o texto à esquerda, pra um objeto na frente da tela)
  const tx = u.icon === false ? W * 0.06 : W * 0.27;
  if (u.icon !== false) {
    const ix = W * 0.06, iy = H * 0.24, iw = W * 0.16, ih = H * 0.26;
    c.fillStyle = '#2c3644'; rr(c, ix, iy, iw, ih, H * 0.03); c.fill();
    c.fillStyle = '#4b5869'; rr(c, ix + iw * 0.12, iy + ih * 0.62, iw * 0.76, ih * 0.18, H * 0.02); c.fill();
    c.fillStyle = C.cyan; c.beginPath(); c.arc(ix + iw * 0.8, iy + ih * 0.3, H * 0.02, 0, 7); c.fill();
  }
  c.fillStyle = C.text; c.font = FONT(600, H * 0.075); c.fillText(u.name ?? 'HD externo (E:)', tx, H * 0.29);
  // número grande: o que o sistema mostra
  const unit = u.unit ?? 'GB';
  c.font = FONT(700, H * 0.2); c.fillStyle = u.color ? C[u.color] ?? u.color : C.text;
  c.fillText(`${Math.round(v)} ${unit}`, tx, H * 0.47);
  // barra de uso
  const bx = tx, bw = W * 0.93 - tx, by = H * 0.62, bh = H * 0.05;
  c.fillStyle = '#1e2a39'; rr(c, bx, by, bw, bh, bh / 2); c.fill();
  c.fillStyle = C.cyan; rr(c, bx, by, Math.max(bh, bw * clamp01(u.used ?? 0.06)), bh, bh / 2); c.fill();
  // linha de detalhe (capacidade em bytes), como na janela de propriedades
  if (u.bytes) {
    if (u.icon !== false) { c.fillStyle = C.dim; c.font = FONT(500, H * 0.06); c.fillText('Capacidade:', W * 0.06, H * 0.8); }
    c.fillStyle = C.text; c.font = `600 ${Math.round(H * 0.064)}px "JetBrains Mono", monospace`; c.fillText(`${u.bytes} bytes`, tx, H * 0.8);
  }
  if (u.caption) { c.fillStyle = C.dim; c.font = FONT(500, H * 0.06); c.fillText(u.caption, tx, H * 0.9); }
}

/**
 * Monitor de PC genérico (sem marca), com tela em canvas 16:9.
 * Onde aparece: ep06_armazenamento (o disco no gerenciador de arquivos) e, se precisar, ep14 a ep16.
 * Identidade: tela larga de borda fina, queixo um pouco mais grosso embaixo, pescoço e pé. Tela preta brilhante.
 * Medidas de referência (24"): ~54 × 32 cm de tela, pé de ~20 cm. Maior lado = 1: 1 × 0,6 (tela) + pé.
 * Base em y = 0, tela pra +z.
 * Campos: ui (objeto ou lista, como no celular): { kind: 'drive', name, from, to, at, dur (o número grande),
 *   unit, used (0 a 1, barra), bytes (texto), caption, title, icon (false: sem ícone, texto encostado à esquerda) } | { kind: 'text', text, size, color, colors, y, bg,
 *   type_at, char_time } | { kind: 'off' }; brightness.
 * Âncoras: centro da tela [0, 0.66, 0.03]; número grande [0.05, 0.69, 0.03]; linha de bytes [0.05, 0.48, 0.03].
 */
export function monitor(o) {
  const root = new THREE.Group();
  const W = 1, Hs = 0.6, y0 = 0.36;
  const shell = wornMaterial(0x1d2128, 'rubber', { seed: o.seed ?? 51, roughness: 0.7, normalScale: 0.2 });
  root.add(mesh(new RoundedBoxGeometry(W, Hs, 0.04, 3, 0.012), shell, { pos: [0, y0 + Hs / 2, 0] }));
  root.add(mesh(new RoundedBoxGeometry(0.09, 0.3, 0.04, 2, 0.015), shell, { pos: [0, 0.2, -0.05] }));
  root.add(mesh(new RoundedBoxGeometry(0.38, 0.025, 0.22, 3, 0.01), shell, { pos: [0, 0.0125, -0.02] }));
  const scr = canvasScreen(1280, 0.5625);
  const sm = new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: scr.tex, emissiveIntensity: o.brightness ?? 1.1, roughness: 0.3, specularIntensity: 0.3 });
  const bw = 0.012;
  root.add(mesh(new THREE.PlaneGeometry(W - 2 * bw, (W - 2 * bw) * 0.5625), sm, { pos: [0, y0 + Hs / 2 + 0.012, 0.0205], shadow: false }));
  const states = (Array.isArray(o.ui) ? o.ui : [o.ui ?? { kind: 'text', text: '' }]).map((u, k) => ({ ...u, show: k === 0 ? -1e9 : u.at ?? 0 }));
  return {
    root,
    update(ltRaw) {
      const lt = Math.floor(ltRaw * 60) / 60;
      let k = 0;
      for (let i = 0; i < states.length; i++) if (lt >= states[i].show) k = i;
      const u = states[k], kind = u.kind ?? 'text';
      const v = (u.from ?? 0) + ((u.to ?? u.from ?? 0) - (u.from ?? 0)) * smooth((lt - (u.at ?? 0)) / Math.max(1e-3, u.dur ?? 1));
      const q = kind === 'text' ? (u.type_at === undefined ? '' : `${Math.floor((lt - u.type_at) / (u.char_time ?? 0.06))}`) : kind === 'off' ? '' : `${Math.round(v)}`;
      scr.draw(`${k}|${kind}|${q}`, (c, w, h) => {
        if (kind === 'off') { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); return; }
        if (kind === 'drive') paintDrive(c, w, h, u, v);
        else paintText(c, w, h, { size: 0.07, ...u }, lt);
      });
    },
  };
}

// ---------------------------------------------------------------- controle remoto

/**
 * Controle remoto de TV genérico (sem marca).
 * Onde aparece: ep07_controle, planos hero (na mão do Nibble ou flutuando) e prop (apontado pra câmera do celular).
 * Identidade: barra comprida e fina de plástico escuro, botão vermelho de ligar em cima, direcional redondo no meio,
 *   grade de números, e o LED escuro na ponta. Sem a grade de botões vira um estojo.
 * Medidas de referência: ~45 × 180 × 22 mm. Maior lado = 1: 0,25 × 1 × 0,12.
 * Centro na origem, botões pra +z, ponta com o LED pra +y.
 * Campos: press_at (o botão de ligar afunda), hold, ir_at, ir_dur (o LED brilha roxo como a câmera vê; ausente =
 *   o LED fica escuro, que é o que o olho vê), color.
 * Âncoras: LED [0, 0.5, 0.02]; botão de ligar [0, 0.36, 0.06]; direcional [0, 0.12, 0.06].
 */
export function remote(o) {
  const root = new THREE.Group();
  const shell = wornMaterial(o.color ?? 0x23272e, 'rubber', { seed: o.seed ?? 43, roughness: 0.7, normalScale: 0.3 });
  root.add(mesh(slab(0.25, 1, 0.12, 0.1, 0.035), shell));
  const rubber = new THREE.MeshStandardMaterial({ color: 0x4a515c, roughness: 0.65 });
  // grade de números
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.05, 0.034, 0.024, 2, 0.01), rubber, 12);
  const d = new THREE.Object3D();
  for (let i = 0; i < 12; i++) { d.position.set(-0.065 + (i % 3) * 0.065, -0.1 - Math.floor(i / 3) * 0.06, 0.062); d.updateMatrix(); keys.setMatrixAt(i, d.matrix); }
  keys.instanceMatrix.needsUpdate = true; keys.castShadow = keys.receiveShadow = true; keys.userData.noProbe = true;
  root.add(keys);
  // direcional
  root.add(mesh(new THREE.TorusGeometry(0.058, 0.016, 10, 32), rubber, { pos: [0, 0.12, 0.062] }));
  root.add(mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0x8a94a3, roughness: 0.4 }), { pos: [0, 0.12, 0.064], rot: [Math.PI / 2, 0, 0] }));
  // volume e canal
  for (const x of [-0.08, 0.08]) root.add(mesh(new RoundedBoxGeometry(0.04, 0.1, 0.022, 2, 0.01), rubber, { pos: [x, -0.37, 0.062] }));
  // ligar (afunda no press_at)
  const power = new THREE.Group(); power.position.set(0, 0.36, 0.062);
  power.add(mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.024, 24), new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.45 }), { rot: [Math.PI / 2, 0, 0] }));
  root.add(power);
  // LED na ponta, atrás de uma janelinha escura
  root.add(mesh(new THREE.SphereGeometry(0.03, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x1a0d12, roughness: 0.1, clearcoat: 1 }), { pos: [0, 0.495, 0.01], rot: [-Math.PI / 2, 0, 0] }));
  const irMat = glow(0xb57bff, 0);
  const ir = mesh(new THREE.SphereGeometry(0.022, 16, 10), irMat, { pos: [0, 0.5, 0.012], shadow: false });
  root.add(ir);
  return {
    root,
    update(lt) {
      const p = o.press_at, hold = o.hold ?? 0.6;
      const down = p === undefined ? 0 : smooth((lt - p) / 0.08) * (1 - smooth((lt - p - hold) / 0.15));
      power.position.z = 0.062 - down * 0.01;
      const on = o.ir_at !== undefined && lt >= o.ir_at && lt < o.ir_at + (o.ir_dur ?? 1.2);
      // o código é uma rajada: liga e desliga em blocos (o olho da câmera junta e vê piscando)
      irMat.emissiveIntensity = on && hash(Math.floor(lt * 16)) > 0.35 ? 6 : 0;
    },
  };
}

// ---------------------------------------------------------------- subpixels

/**
 * Subpixels de tela vistos de muito perto (o que aparece com lupa ou câmera macro).
 * Onde aparece: ep08_pixel, plano hero/prop, ocupando o quadro depois do zoom no celular.
 * Identidade: fundo preto com pontinhos de luz vermelhos, verdes e azuis em grade. Layout 'diamond' (OLED de celular:
 *   verdes pequenos em grade, vermelhos e azuis maiores alternando) ou 'stripe' (LCD: três tirinhas por pixel).
 * Medidas: a grade toda mede 1 no maior lado; centro na origem, virada pra +z.
 * Campos: layout ('diamond' | 'stripe'), cols, rows, color ([r, g, b] de 0 a 1, a cor mostrada), to, at, dur (anima
 *   até outra cor), split ({ x: fração das colunas a partir da qual vale a outra cor, color }), off (brilho do
 *   subpixel apagado, padrão 0,05, pra ver que ele existe), steps ([{ at, color, dur }] em sequência), peak (brilho do
 *   aceso, padrão 1,35).
 * Âncoras: o subpixel (i, j) de cada cor fica em ((i + 0,5) / cols − 0,5, 0,5 − (j + 0,5) / rows) × tamanho; o
 *   centro da grade é [0, 0, 0].
 */
export function subpixels(o) {
  const cols = o.cols ?? 10, rows = o.rows ?? 14, layout = o.layout ?? 'diamond';
  const p = 1 / Math.max(cols, rows), w = cols * p, h = rows * p;
  const root = new THREE.Group();
  root.add(mesh(new THREE.PlaneGeometry(w + p, h + p), new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.5 }), { pos: [0, 0, -0.004], shadow: false }));
  const geoDot = (r) => new THREE.CircleGeometry(r, 28);
  const geoDiamond = (r) => { const sh = roundedRect(r * 1.5, r * 1.5, r * 0.4); const g = new THREE.ShapeGeometry(sh, 6); g.rotateZ(Math.PI / 4); return g; };
  const geoStripe = () => { const g = new THREE.ShapeGeometry(roundedRect(p * 0.26, p * 0.82, p * 0.08), 6); return g; };
  const groups = { r: [], g: [], b: [] };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = (i + 0.5) * p - w / 2, y = h / 2 - (j + 0.5) * p;
    if (layout === 'stripe') { groups.r.push([x - p * 0.31, y, i]); groups.g.push([x, y, i]); groups.b.push([x + p * 0.31, y, i]); }
    else {
      groups.g.push([x + p * 0.25, y - p * 0.25, i]);
      ((i + j) % 2 ? groups.b : groups.r).push([x - p * 0.25, y + p * 0.25, i]);
    }
  }
  const base = { r: new THREE.Color(1, 0.04, 0.03), g: new THREE.Color(0.06, 1, 0.1), b: new THREE.Color(0.1, 0.22, 1) };
  const ims = {};
  for (const k of ['r', 'g', 'b']) {
    const geo = layout === 'stripe' ? geoStripe() : k === 'g' ? geoDot(p * 0.17) : geoDiamond(p * 0.26);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true }), groups[k].length);
    const d = new THREE.Object3D();
    groups[k].forEach(([x, y], n) => { d.position.set(x, y, 0); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n, base[k]); });
    im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.userData.noProbe = true;
    root.add(im); ims[k] = im;
  }
  const c0 = o.color ?? [1, 1, 0], c1 = o.to ?? c0, off = o.off ?? 0.05, tmp = new THREE.Color();
  let last = '';
  return {
    root,
    update(lt) {
      const k = smooth((lt - (o.at ?? 0)) / Math.max(1e-3, o.dur ?? 1));
      let cur = [0, 1, 2].map((n) => c0[n] + (c1[n] - c0[n]) * k);
      // steps: [{ at, color, dur }] em sequência (apagado → vermelho → amarelo...)
      for (const st of o.steps ?? []) {
        if (lt < st.at) break;
        const u = smooth((lt - st.at) / Math.max(1e-3, st.dur ?? 0.3)), prev = cur;
        cur = [0, 1, 2].map((n) => prev[n] + (st.color[n] - prev[n]) * u);
      }
      const sp = o.split, alt = sp?.color ?? cur;
      const key = cur.map((x) => Math.round(x * 64)).join() + (sp ? `|${sp.x}` : '');
      if (key === last) return; last = key;
      ['r', 'g', 'b'].forEach((ch, n) => {
        groups[ch].forEach(([, , i], m) => {
          const v = sp && i / cols >= sp.x ? alt[n] : cur[n];
          // aceso brilha acima do limiar do bloom (ponto pequeno pode); apagado fica um fantasma escuro
          const lvl = off + ((o.peak ?? 1.35) - off) * v;
          ims[ch].setColorAt(m, tmp.copy(base[ch]).multiplyScalar(lvl));
        });
        ims[ch].instanceColor.needsUpdate = true;
      });
    },
  };
}

// ---------------------------------------------------------------- cartão e maquininha

// ícone genérico de aproximação (arcos), desenhado aqui, sem marca
function tapIcon(c, x, y, s, color) {
  c.strokeStyle = color; c.lineCap = 'round'; c.lineWidth = s * 0.12;
  for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x - s * 0.5, y, s * (0.35 + k * 0.28), -0.75, 0.75); c.stroke(); }
}

/**
 * Cartão genérico de banco, com chip e antena (sem bandeira, sem nome de banco).
 * Onde aparece: ep09_aproximacao, planos hero e prop (encostando na maquininha) e o corte com a antena.
 * Identidade: retângulo de cantos arredondados bem fino, chip dourado à esquerda, ícone de aproximação, números
 *   escondidos e um nome. Em corte: a espiral de cobre dando voltas na borda, ligada no chip.
 * Medidas: padrão ID-1, 85,60 × 53,98 × 0,76 mm. Maior lado = 1: 1 × 0,63 × 0,012 (engrossado pra ler de lado).
 * Centro na origem, frente pra +z.
 * Campos: cutaway (corpo transparente, mostra a antena), powered_at (a antena e o chip acendem: a energia chegou),
 *   powered_until, color (cor do cartão).
 * Âncoras: chip [-0.3, 0.05, 0.007]; antena (borda) [0.42, 0.25, 0]; centro [0, 0, 0.007].
 */
export function card(o) {
  const root = new THREE.Group();
  const W = 1, H = 0.63, D = 0.012;
  const face = canvasScreen(1024, 0.63);
  face.draw('face', (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, o.color ?? '#1d3c6e'); g.addColorStop(1, '#0d1b33');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = w * 0.01;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(w * 1.05, h * 1.1, w * (0.35 + k * 0.09), Math.PI, Math.PI * 1.5); c.stroke(); }
    tapIcon(c, w * 0.88, h * 0.3, w * 0.07, 'rgba(240,245,250,0.85)');
    c.fillStyle = 'rgba(240,245,250,0.9)'; c.font = `600 ${Math.round(h * 0.085)}px "JetBrains Mono", monospace`; c.textBaseline = 'middle';
    c.fillText('•••• •••• •••• 4821', w * 0.08, h * 0.64);
    c.font = FONT(600, h * 0.07); c.fillText('NIBBLE T. BOLA', w * 0.08, h * 0.83);
  });
  const glassy = !!o.cutaway;
  const bodyMat = glassy
    ? new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.14, roughness: 0.1, depthWrite: false })
    : new THREE.MeshPhysicalMaterial({ color: 0x14243f, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  root.add(mesh(slab(W, H, D, 0.05, 0.004, 10), bodyMat, { shadow: !glassy }));
  if (!glassy) root.add(mesh(roundedPlane(W - 0.004, H - 0.004, 0.048), new THREE.MeshPhysicalMaterial({ map: face.tex, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), { pos: [0, 0, D / 2 + 0.0006], shadow: false }));
  // chip dourado com os contatos
  const chipMat = new THREE.MeshPhysicalMaterial({ color: 0xd8b45a, metalness: 1, roughness: 0.28, emissive: PALETTE.amber, emissiveIntensity: 0 });
  const chip = mesh(new RoundedBoxGeometry(0.13, 0.1, 0.006, 2, 0.012), chipMat, { pos: [-0.3, 0.05, D / 2 + 0.002] });
  root.add(chip);
  const lines = new THREE.MeshStandardMaterial({ color: 0x8a6d2c, roughness: 0.5 });
  for (const y of [-0.016, 0.016]) root.add(mesh(new THREE.BoxGeometry(0.12, 0.004, 0.002), lines, { pos: [-0.3, 0.05 + y, D / 2 + 0.0055], shadow: false }));
  root.add(mesh(new THREE.BoxGeometry(0.004, 0.09, 0.002), lines, { pos: [-0.3, 0.05, D / 2 + 0.0055], shadow: false }));
  // antena: espiral de cobre na borda (só aparece em corte)
  const coilMat = new THREE.MeshStandardMaterial({ color: PALETTE.copper, metalness: 0.9, roughness: 0.3, emissive: PALETTE.amber, emissiveIntensity: 0 });
  if (glassy) {
    for (let k = 0; k < 4; k++) {
      const m = 0.05 + k * 0.022, w = W - 2 * m, h = H - 2 * m, r = 0.04;
      const sh = roundedRect(w, h, r), pts = sh.getSpacedPoints(120).map((p) => new THREE.Vector3(p.x, p.y, 0));
      root.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.005, 6, true), coilMat, { shadow: false }));
    }
    // fio da antena até o chip
    root.add(mesh(new THREE.BoxGeometry(0.15, 0.008, 0.004), coilMat, { pos: [-0.38, 0.05, 0], shadow: false }));
  }
  return {
    root,
    update(lt) {
      const on = o.powered_at !== undefined && lt >= o.powered_at && lt < (o.powered_until ?? 1e9);
      const k = on ? smooth((lt - o.powered_at) / 0.15) : 0;
      coilMat.emissiveIntensity = k * (1.6 + 0.4 * Math.sin(lt * 40));
      chipMat.emissiveIntensity = k * 0.9;
    },
  };
}

function paintPos(c, W, H, u, lt) {
  c.fillStyle = '#0a0f15'; c.fillRect(0, 0, W, H);
  const st = u.status ?? 'wait';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = C.text; c.font = FONT(700, H * 0.17); c.fillText(u.amount ?? 'R$ 12,50', W / 2, H * 0.24);
  if (st === 'wait') {
    tapIcon(c, W * 0.56, H * 0.56, H * 0.22, C.cyan);
    c.fillStyle = C.dim; c.font = FONT(600, H * 0.1); c.fillText(u.text ?? 'Aproxime o cartão', W / 2, H * 0.86);
  } else if (st === 'reading') {
    const a0 = Math.floor(lt * 14) / 14 * Math.PI * 2.4;
    c.lineCap = 'round'; c.lineWidth = H * 0.04; c.strokeStyle = 'rgba(56,214,255,0.2)'; c.beginPath(); c.arc(W / 2, H * 0.56, H * 0.15, 0, 7); c.stroke();
    c.strokeStyle = C.cyan; c.beginPath(); c.arc(W / 2, H * 0.56, H * 0.15, a0, a0 + 1.9); c.stroke();
    c.fillStyle = C.dim; c.font = FONT(600, H * 0.1); c.fillText(u.text ?? 'Lendo...', W / 2, H * 0.86);
  } else {
    c.strokeStyle = C.green; c.lineWidth = H * 0.05; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(W * 0.42, H * 0.56); c.lineTo(W * 0.49, H * 0.65); c.lineTo(W * 0.6, H * 0.46); c.stroke();
    c.fillStyle = C.green; c.font = FONT(700, H * 0.12); c.fillText(u.text ?? 'Aprovado', W / 2, H * 0.86);
  }
}

/**
 * Maquininha de cartão genérica (sem marca).
 * Onde aparece: ep09_aproximacao, planos hero e prop (o cartão encostando na tela).
 * Identidade: corpo grosso de mão, tela no alto, teclado numérico com as teclas coloridas de cancelar, corrigir e
 *   confirmar embaixo, bobina de papel atrás no topo. A tela mostra o valor e o pedido de aproximar.
 * Medidas de referência: ~80 × 170 × 55 mm. Maior lado = 1: 0,47 × 1 × 0,3 (mais fina na frente).
 * Centro na origem, tela pra +z, topo pra +y.
 * Campos: ui (como no celular, lista com at): { kind: 'pos', status: 'wait' | 'reading' | 'ok', amount, text };
 *   field_at (anéis do campo saindo da tela pra frente), field_until, period, color (cor dos anéis).
 * Âncoras: centro da tela [0, 0.26, 0.11]; teclado [0, -0.2, 0.1]; ponto do campo [0, 0.26, 0.15].
 */
export function card_reader(o) {
  const root = new THREE.Group();
  const shell = wornMaterial(0x2a3038, 'rubber', { seed: o.seed ?? 57, roughness: 0.65, normalScale: 0.25 });
  root.add(mesh(slab(0.47, 1, 0.2, 0.09, 0.04), shell, { pos: [0, 0, 0] }));
  // cabeça mais alta atrás (onde fica a bobina de papel)
  root.add(mesh(new RoundedBoxGeometry(0.45, 0.3, 0.16, 4, 0.06), shell, { pos: [0, 0.33, -0.1] }));
  root.add(mesh(new THREE.BoxGeometry(0.3, 0.012, 0.02), mat(0x0b0d10, { roughness: 0.9 }), { pos: [0, 0.48, -0.06], shadow: false }));
  root.add(mesh(new THREE.PlaneGeometry(0.22, 0.04), mat(0xe9e4d8, { roughness: 0.9 }), { pos: [0, 0.505, -0.065], rot: [-0.5, 0, 0], shadow: false }));
  // tela
  const scr = canvasScreen(640, 0.7);
  root.add(mesh(new RoundedBoxGeometry(0.38, 0.29, 0.012, 2, 0.02), new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.15, clearcoat: 0.8 }), { pos: [0, 0.26, 0.101] }));
  const sm = new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: scr.tex, emissiveIntensity: 1.1, roughness: 0.3, specularIntensity: 0.3 });
  root.add(mesh(new THREE.PlaneGeometry(0.35, 0.245), sm, { pos: [0, 0.26, 0.1075], shadow: false }));
  // teclado: 3 × 4 cinza e a fileira colorida
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.1, 0.06, 0.02, 2, 0.012), new THREE.MeshStandardMaterial({ color: 0x4a525e, roughness: 0.55 }), 12);
  const d = new THREE.Object3D();
  for (let i = 0; i < 12; i++) { d.position.set(-0.12 + (i % 3) * 0.12, 0.04 - Math.floor(i / 3) * 0.085, 0.104); d.updateMatrix(); keys.setMatrixAt(i, d.matrix); }
  keys.instanceMatrix.needsUpdate = true; keys.castShadow = keys.receiveShadow = true; keys.userData.noProbe = true;
  root.add(keys);
  [[0xc0392b, -0.12], [0xf1c40f, 0], [0x27ae60, 0.12]].forEach(([col, x]) => root.add(mesh(new RoundedBoxGeometry(0.1, 0.06, 0.02, 2, 0.012), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }), { pos: [x, -0.38, 0.104] })));
  // campo: anéis saindo da tela pra frente (a maquininha é que solta a energia)
  const rings = [];
  if (o.field_at !== undefined) for (let i = 0; i < 4; i++) {
    const m = new THREE.MeshBasicMaterial({ color: o.color ?? PALETTE.cyan, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const r = mesh(new THREE.TorusGeometry(1, 0.012, 8, 72), m, { pos: [0, 0.26, 0.12], shadow: false });
    root.add(r); rings.push({ r, m });
  }
  const states = (Array.isArray(o.ui) ? o.ui : [o.ui ?? { kind: 'pos' }]).map((u, k) => ({ ...u, show: k === 0 ? -1e9 : u.at ?? 0 }));
  return {
    root,
    update(ltRaw) {
      const lt = Math.floor(ltRaw * 60) / 60;
      let k = 0;
      for (let i = 0; i < states.length; i++) if (lt >= states[i].show) k = i;
      const u = states[k];
      scr.draw(`${k}|${(u.status ?? 'wait') === 'reading' ? Math.floor(lt * 14) : ''}`, (c, w, h) => paintPos(c, w, h, u, lt));
      const per = o.period ?? 0.5, alive = ltRaw < (o.field_until ?? 1e9);
      rings.forEach(({ r, m }, i) => {
        const uu = (ltRaw - o.field_at) / per - i;
        if (uu < 0 || !alive) { r.visible = false; return; }
        const ph = (uu % rings.length) / rings.length;
        r.visible = true;
        const rad = 0.08 + smooth(ph) * 0.3; r.scale.set(rad, rad, 1);
        r.position.z = 0.12 + smooth(ph) * 0.25;
        m.opacity = Math.sin(Math.PI * Math.min(1, ph * 1.2)) * 0.55;
      });
    },
  };
}

// ---------------------------------------------------------------- fones

const sgnpow = (x, e) => Math.sign(x) * Math.abs(x) ** e;

/**
 * Seixo: superelipsoide de semieixos a (x), c (y), b (z), centro em y0, só a faixa de latitude [t0, t1]
 * (−π/2 é o fundo, π/2 o topo). n: quão quadrado é em planta (2 = oval, 3 = retângulo arredondado);
 * e: quão chato é em cima e embaixo (1 = elipsoide, 0,6 = sabonete). Normais pelo próprio parâmetro, sem
 * costura. Cortar em duas faixas dá base e tampa que fecham num seixo só.
 */
function pebbleGeometry(a, b, c, y0, { n = 2.6, e = 0.7, t0 = -Math.PI / 2, t1 = Math.PI / 2, slices = 72, stacks = 24 } = {}) {
  const P = (f) => (Math.abs(Math.cos(f)) ** n + Math.abs(Math.sin(f)) ** n) ** (-1 / n);
  const at = (f, t) => {
    const k = P(f) * sgnpow(Math.cos(t), e);
    return new THREE.Vector3(a * k * Math.cos(f), y0 + c * sgnpow(Math.sin(t), e), b * k * Math.sin(f));
  };
  const pos = [], nor = [], uv = [], idx = [], h = 1e-3;
  for (let j = 0; j <= stacks; j++) {
    const t = t0 + ((t1 - t0) * j) / stacks;
    for (let i = 0; i <= slices; i++) {
      const f = (i / slices) * Math.PI * 2, p = at(f, t);
      const dt = at(f, Math.min(Math.PI / 2, t + h)).sub(at(f, Math.max(-Math.PI / 2, t - h)));
      const df = at(f + h, t).sub(at(f - h, t));
      let nn = new THREE.Vector3().crossVectors(df, dt);
      if (nn.lengthSq() < 1e-14) nn.set(0, Math.sign(t) || 1, 0);
      nn.normalize();
      if (nn.dot(new THREE.Vector3(p.x, p.y - y0, p.z)) < 0) nn.negate();
      pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); uv.push(i / slices, j / stacks);
    }
  }
  const W = slices + 1;
  for (let j = 0; j < stacks; j++) for (let i = 0; i < slices; i++) {
    const p0 = j * W + i, p1 = p0 + 1, p2 = p0 + W, p3 = p2 + 1;
    idx.push(p0, p2, p1, p1, p2, p3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  // a ordem dos triângulos tem que concordar com a normal de fora
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C2 = new THREE.Vector3(), q = Math.floor(stacks / 2) * W * 6 + 6 * Math.floor(slices / 4);
  A.fromArray(pos, idx[q] * 3); B.fromArray(pos, idx[q + 1] * 3); C2.fromArray(pos, idx[q + 2] * 3);
  const fn = B.clone().sub(A).cross(C2.clone().sub(A)), vn = new THREE.Vector3().fromArray(nor, idx[q] * 3);
  if (fn.dot(vn) < 0) { for (let k = 0; k < idx.length; k += 3) [idx[k + 1], idx[k + 2]] = [idx[k + 2], idx[k + 1]]; g.setIndex(idx); }
  return { geo: g, ring: (t) => ({ y: y0 + c * sgnpow(Math.sin(t), e), k: sgnpow(Math.cos(t), e) }), P };
}

/** Contorno do corte do seixo na escala k (lista de [x, z]). */
const pebbleOutline = (a, b, k, P, n = 96) => Array.from({ length: n }, (_, i) => {
  const f = (i / n) * Math.PI * 2, r = P(f) * k;
  return [a * r * Math.cos(f), b * r * Math.sin(f)];
});

/**
 * Tampo plano no corte do seixo (o "dentro" do estojo), na altura y, de frente pra cima (up) ou pra baixo.
 * hole: escala do furo no meio (anel da borda da parede); sem hole, tampo cheio.
 */
function pebbleCap(a, b, k, y, P, up, material, hole = 0) {
  const pts = pebbleOutline(a, b, k, P);
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  if (hole) s.holes.push(new THREE.Path(pebbleOutline(a, b, k * hole, P).reverse().map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ShapeGeometry(s, 4);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * a * k) + 0.5, p.getY(i) / (2 * b * k) + 0.5);
  g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); // o contorno é simétrico em z: os dois lados batem
  return mesh(g, material, { pos: [0, y, 0] });
}

// dentro do estojo: os dois berços em forma de feijão, com os contatos dourados no fundo
let budsCaseTex = null;
function budsCaseTexture() {
  if (budsCaseTex) return budsCaseTex;
  budsCaseTex = canvasTexture(512, (c, s) => {
    c.fillStyle = '#2c333c'; c.fillRect(0, 0, s, s);
    for (const sx of [-1, 1]) {
      const cx = s / 2 + sx * s * 0.22, cy = s * 0.46;
      const g = c.createRadialGradient(cx, cy, s * 0.02, cx, cy, s * 0.17);
      g.addColorStop(0, '#040506'); g.addColorStop(0.75, '#0a0c0f'); g.addColorStop(1, '#2a3038');
      c.fillStyle = g;
      c.beginPath(); c.ellipse(cx, cy, s * 0.15, s * 0.19, sx * 0.25, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(cx + sx * s * 0.03, cy + s * 0.2, s * 0.05, s * 0.12, sx * 0.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#b8913e';
      for (const d of [-1, 1]) { c.beginPath(); c.arc(cx + sx * s * 0.03 + d * s * 0.018, cy + s * 0.27, s * 0.011, 0, 7); c.fill(); }
    }
  });
  return budsCaseTex;
}

/**
 * Fones bluetooth com estojo (genéricos, sem marca).
 * Onde aparece: ep10_bluetooth, planos hero e prop (ao lado do celular).
 * Identidade: estojo de seixo (oval achatado) que abre em concha pela dobradiça de trás, com a emenda da tampa,
 *   o LED pequeno na frente e os dois berços em forma de feijão por dentro; dois fones intra-auriculares com
 *   corpo redondo, haste curta pra baixo, bico inclinado com ponteira de silicone e a face de toque brilhante.
 *   Sem a haste e a ponteira, os fones viram pedrinhas; sem o estojo aberto, de longe, viram duas balas.
 * Medidas de referência: estojo ~62 × 48 × 26 mm; fone ~22 mm de corpo, ~32 mm com a haste. Estojo = 1 de largura
 *   (1 × 0,44 × 0,78); os fones em exibição, um pouco maiores que no estojo, flutuando acima dele.
 * Centro na origem (emenda em y = 0, fundo em -0,3), frente pra +z, dobradiça atrás (z = -0,39).
 * Campos: open (tampa aberta, padrão true), play_at (os fones "tocam": anel âmbar pulsando na face), play_until,
 *   color (cor do estojo e dos fones).
 * Âncoras: fone esquerdo [-0.25, 0.62, 0.1]; fone direito [0.25, 0.62, 0.1]; LED [0, -0.1, 0.4]; dobradiça
 *   [0, 0, -0.39].
 */
export function earbuds(o) {
  const root = new THREE.Group();
  const wear = surfaceMaps('rubber', o.seed ?? 61);
  const rep = (t, r) => { const x = t.clone(); x.repeat.set(...r); x.needsUpdate = true; return x; };
  const color = o.color ?? 0x434b57;
  // plástico brilhante com marca de dedo: a rugosidade varia, o verniz é fraco pra o topo não estourar
  const shell = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.6, roughnessMap: rep(wear.rm, [1.5, 1.5]), clearcoat: 0.25, clearcoatRoughness: 0.38,
    normalMap: rep(wear.normalMap, [1.5, 1.5]), normalScale: new THREE.Vector2(0.06, 0.06),
  });
  const inner = new THREE.MeshStandardMaterial({ map: budsCaseTexture(), roughness: 0.8 });
  const innerLid = wornMaterial(0x39404a, 'rubber', { seed: 63, roughness: 0.8, normalScale: 0.15 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: 0.9 });
  // estojo: um seixo só, cortado na emenda
  const a = 0.5, b = 0.39, c = 0.22, y0 = -0.08; // emenda em y = 0: y0 + c·sin(t)^0,7 = 0
  const tSeam = Math.asin(((0 - y0) / c) ** (1 / 0.7));
  const base = pebbleGeometry(a, b, c, y0, { t0: -Math.PI / 2, t1: tSeam });
  root.add(mesh(base.geo, shell));
  const seam = base.ring(tSeam), wall = 0.93;
  // borda da parede (anel na cor do estojo) e o berço rebaixado por dentro
  root.add(pebbleCap(a, b, seam.k, 0, base.P, true, shell, wall));
  root.add(pebbleCap(a, b, seam.k * wall, -0.02, base.P, true, inner));
  // tampa: pendurada na dobradiça de trás, oca por dentro como a base
  const lidG = pebbleGeometry(a, b, c, y0, { t0: tSeam, t1: Math.PI / 2 });
  const hinge = new THREE.Group(); hinge.position.set(0, 0.005, -b * seam.k);
  const lid = new THREE.Group(); lid.position.set(0, -0.005, b * seam.k); hinge.add(lid);
  lid.add(mesh(lidG.geo, shell));
  lid.add(pebbleCap(a, b, seam.k, 0, lidG.P, false, shell, wall));
  lid.add(pebbleCap(a, b, seam.k * wall, 0.03, lidG.P, false, innerLid));
  hinge.rotation.x = (o.open ?? true) ? -1.82 : 0;
  root.add(hinge);
  // emenda: a fresta escura entre a tampa e a base, que lê como estojo mesmo fechado
  const outline = pebbleOutline(a, b, seam.k * 1.002, base.P, 128).map(([x, z]) => new THREE.Vector3(x, 0.002, z));
  root.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outline, true), 160, 0.0045, 6, true), dark, { shadow: false }));
  const pin = new THREE.MeshStandardMaterial({ color: 0x9aa5b2, metalness: 0.9, roughness: 0.35 });
  // LED pequeno na frente (ponto: pode brilhar)
  root.add(mesh(new THREE.SphereGeometry(0.014, 12, 8), glow(PALETTE.cyan, 2.4), { pos: [0, -0.1, b * 0.995 + 0.004], scale: [1, 1, 0.5], shadow: false }));

  // fones: corpo, haste, bico com ponteira, face de toque
  const bud = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.42, roughnessMap: rep(wear.rm, [0.6, 0.6]), clearcoat: 0.55, clearcoatRoughness: 0.2,
  });
  const tip = wornMaterial(0x6b7480, 'rubber', { seed: 65, roughness: 0.9, normalScale: 0.15 });
  const face = new THREE.MeshPhysicalMaterial({ color: 0x1b2027, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, metalness: 0.2 });
  const grill = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.9 });
  const tipGeo = new THREE.LatheGeometry([[0, 0.002], [0.03, 0], [0.058, 0.012], [0.068, 0.034], [0.062, 0.058], [0.044, 0.072], [0.022, 0.074], [0, 0.07]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const puckGeo = new THREE.LatheGeometry([[0, 0.026], [0.05, 0.025], [0.066, 0.019], [0.072, 0.008], [0.072, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 48);
  const Y = new THREE.Vector3(0, 1, 0);
  const rings = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.25, 0.62, 0.1); g.rotation.set(0.2, s * 0.55, s * -0.12);
    g.add(mesh(new THREE.SphereGeometry(0.11, 40, 28), bud, { scale: [1, 0.96, 0.82] }));
    // haste curta pra baixo, com a ponta de metal (contato de carga) e o microfone
    g.add(mesh(new THREE.CapsuleGeometry(0.036, 0.17, 8, 24), bud, { pos: [0, -0.15, 0.012], rot: [0.08, 0, 0] }));
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.033, 0.014, 24), pin, { pos: [0, -0.268, 0.022], rot: [0.08, 0, 0] }));
    g.add(mesh(new THREE.SphereGeometry(0.012, 12, 8), grill, { pos: [0, -0.2, 0.05], scale: [1, 1.6, 0.4], shadow: false }));
    // bico inclinado pra dentro e pra trás, com a ponteira de silicone
    const dir = new THREE.Vector3(-s * 0.62, 0.08, -0.78).normalize();
    const noz = new THREE.Group(); noz.quaternion.setFromUnitVectors(Y, dir); noz.position.copy(dir.clone().multiplyScalar(0.06));
    noz.add(mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.07, 28), bud, { pos: [0, 0.035, 0] }));
    noz.add(mesh(tipGeo, tip, { pos: [0, 0.055, 0] }));
    noz.add(mesh(new THREE.CircleGeometry(0.018, 20), grill, { pos: [0, 0.055 + 0.0745, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
    g.add(noz);
    // face de toque: disco brilhante saltado, com o anel que acende quando toca
    g.add(mesh(puckGeo, face, { pos: [0, 0.005, 0.068], rot: [Math.PI / 2, 0, 0] }));
    const rm = glow(PALETTE.amber, 0);
    g.add(mesh(new THREE.TorusGeometry(0.074, 0.006, 8, 48), rm, { pos: [0, 0.005, 0.07], shadow: false }));
    rings.push(rm); root.add(g);
  }
  return {
    root,
    update(lt) {
      const on = o.play_at !== undefined && lt >= o.play_at && lt < (o.play_until ?? 1e9);
      // anel fino: filete, pode passar do limiar
      rings.forEach((m) => { m.emissiveIntensity = on ? 1.4 + 1.2 * Math.max(0, Math.sin((lt - o.play_at) * 18)) : 0; });
    },
  };
}

// ---------------------------------------------------------------- QR impresso

/**
 * QR code impresso num papel (genérico: os módulos são gerados, não é um código que dá pra ler de verdade).
 * Onde aparece: ep11_qrcode, planos hero e prop, inteiro, rasgado ou riscado, com destaques por camada.
 * Identidade: quadrado de papel branco com a grade preta e os três quadrados de posição nos cantos. Sem os três
 *   quadrados vira um ladrilho qualquer.
 * Medidas: o papel mede 1 × 1 (centro na origem, frente pra +z).
 * Campos: torn (0 a 0,35, fração rasgada), corner ('br' | 'tl': 'tl' leva junto um quadrado de posição),
 *   torn_at (rasga nesse instante; antes, inteiro), scribble (risco de caneta), highlight ('finders' acende os três
 *   quadrados; 'data' pinta a mensagem de ciano e a sobra de âmbar), highlight_at, heal_at (o pedaço rasgado volta,
 *   aceso, como a conta refaz).
 * Âncoras: quadrado de cima à esquerda [-0.33, 0.33, 0.01]; de cima à direita [0.33, 0.33, 0.01]; de baixo à esquerda
 *   [-0.33, -0.33, 0.01]; canto rasgado (baixo à direita) [0.36, -0.36, 0.01].
 */
export function qr_paper(o) {
  const root = new THREE.Group();
  const scr = canvasScreen(768, 1);
  const mat2 = new THREE.MeshStandardMaterial({ map: scr.tex, roughness: 0.85, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: scr.tex, emissiveIntensity: 0.12 });
  root.add(mesh(new THREE.PlaneGeometry(1, 1), mat2, { shadow: true }));
  const n = 25;
  const isFinder = (i, j) => (i < 8 && j < 8) || (i < 8 && j >= n - 8) || (i >= n - 8 && j < 8);
  return {
    root,
    update(lt) {
      const tornNow = (o.torn ?? 0) > 0 && lt >= (o.torn_at ?? -1);
      const hl = o.highlight && lt >= (o.highlight_at ?? 0) ? o.highlight : '';
      const heal = o.heal_at !== undefined ? clamp01((lt - o.heal_at) / 0.8) : 0;
      const key = `${tornNow}|${hl}|${Math.round(heal * 12)}|${Math.floor(lt * 4) % 2}`;
      scr.draw(key, (c, W, H) => {
        c.clearRect(0, 0, W, H);
        c.fillStyle = '#eef1f4'; c.fillRect(0, 0, W, H);
        const m = W / (n + 4);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          if (!QR[i * n + j]) continue;
          let col = '#0b0f14';
          if (hl === 'finders' && isFinder(i, j)) col = '#e08a00';
          if (hl === 'data' && !isFinder(i, j)) col = i * n + j < n * n * 0.62 ? '#0a6e8c' : '#c26a00';
          c.fillStyle = col; c.fillRect((j + 2) * m, (i + 2) * m, m + 0.6, m + 0.6);
        }
        if (o.scribble) {
          c.strokeStyle = '#1d4ed8'; c.lineWidth = W * 0.022; c.lineCap = 'round'; c.beginPath();
          for (let k = 0; k < 8; k++) { const yy = H * (0.32 + k * 0.05), xx = W * (0.25 + hash(k) * 0.1); k ? c.lineTo(xx + W * 0.5, yy) : c.moveTo(xx, yy); c.lineTo(xx, yy + H * 0.025); }
          c.stroke();
        }
        if (tornNow) {
          // recorte do rasgo (transparente) com borda de papel; 'tl' gira pra rasgar o canto de cima à esquerda
          c.save();
          if (o.corner === 'tl') { c.translate(W, H); c.rotate(Math.PI); }
          const t = Math.sqrt(o.torn) * W * 1.15;
          const path = () => { c.beginPath(); c.moveTo(W + 2, H - t - 2); for (let k = 0; k <= 12; k++) { const a = k / 12, jj = (hash(k * 3.7 + 1) - 0.5) * W * 0.06; c.lineTo(W - t * a + jj, H - t * (1 - a) + jj); } c.lineTo(W + 2, H + 2); c.closePath(); };
          path(); c.save(); c.clip();
          if (heal > 0) {
            // a conta refaz: o papel volta e os módulos do pedaço acendem em âmbar, um a um (e ficam âmbar)
            c.clearRect(0, 0, W, H); c.fillStyle = `rgba(238,241,244,${Math.min(1, heal * 1.5)})`; c.fillRect(0, 0, W, H);
            c.fillStyle = '#e08a00';
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (QR[i * n + j] && hash(i * 31 + j) < heal) c.fillRect((j + 2) * m, (i + 2) * m, m + 0.6, m + 0.6);
          } else c.clearRect(0, 0, W, H);
          c.restore();
          if (heal < 1) {
            c.strokeStyle = '#ffffff'; c.lineWidth = W * 0.008; c.beginPath();
            for (let k = 0; k <= 12; k++) { const a = k / 12, jj = (hash(k * 3.7 + 1) - 0.5) * W * 0.06; k ? c.lineTo(W - t * a + jj, H - t * (1 - a) + jj) : c.moveTo(W - t * a + jj, H - t * (1 - a) + jj); }
            c.stroke();
          }
          c.restore();
        }
      });
      mat2.emissiveIntensity = hl ? 0.35 : 0.12;
    },
  };
}
