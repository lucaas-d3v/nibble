import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PALETTE, mat, metal, glow, mesh, canvasTexture, lerp, smooth, ramp, clamp01, hash, easeOutBack } from '../util.js';
import { createEmitter } from '../sim/sim.js';
import { boardMaterial, wornMaterial } from '../sim/gen.js';
import { slab, roundedRect } from './detail.js';
import { pcb, labelTexture, nandLabel } from './common.js';

/**
 * Conector de cabo (USB-C por padrão, ou USB-A): bota de borracha, capa de plástico e ponta de metal, ao longo de +z
 * a partir da origem (onde o cabo entra). Devolve { group, length }: a ponta de metal termina em z = length.
 */
function cablePlug(kind, r, jacket) {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshPhysicalMaterial({ color: 0x262b33, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const steel = metal(PALETTE.steel, { roughness: 0.3 });
  const dark = mat(0x07090c, { roughness: 0.8 });
  const W = 3.4 * r, T = 1.85 * r, Lb = 1.6 * r, Lm = 4.2 * r;
  // bota: afina do corpo até o cabo, com dois anéis (alívio de tensão)
  const boot = new THREE.LatheGeometry([[r * 1.02, 0], [r * 1.12, Lb * 0.35], [r * 1.02, Lb * 0.42], [r * 1.22, Lb * 0.7], [T * 0.5, Lb], [T * 0.5, Lb + 0.001]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  g.add(mesh(boot, jacket, { rot: [Math.PI / 2, 0, 0] }));
  // capa: placa de cantos bem redondos (a largura deitada)
  g.add(mesh(slab(W, T, Lm, T * 0.45, T * 0.16), shellMat, { pos: [0, 0, Lb + Lm / 2] }));
  let L = Lb + Lm;
  if (kind === 'usb-a') {
    // casca retangular de metal com a língua de plástico por dentro
    const w = W * 0.86, t = T * 0.62, l = 2.6 * r;
    g.add(mesh(new RoundedBoxGeometry(w, t, l, 2, r * 0.06), steel, { pos: [0, 0, L + l / 2] }));
    g.add(mesh(new THREE.BoxGeometry(w * 0.9, t * 0.8, 0.002), dark, { pos: [0, 0, L + l + 0.0005], shadow: false }));
    g.add(mesh(new THREE.BoxGeometry(w * 0.8, t * 0.28, l * 0.9), mat(0xd9dde2, { roughness: 0.5 }), { pos: [0, t * 0.15, L + l * 0.5 + 0.002] }));
    L += l;
  } else {
    // USB-C: ponta de metal em forma de pílula, com a boca escura
    const w = W * 0.68, t = T * 0.42, l = 1.9 * r;
    const tip = slab(w, t, l, t / 2, t * 0.12);
    g.add(mesh(tip, steel, { pos: [0, 0, L + l / 2] }));
    g.add(mesh(new THREE.ShapeGeometry(roundedRect(w * 0.82, t * 0.6, t * 0.3), 8), dark, { pos: [0, 0, L + l + 0.0006], shadow: false }));
    L += l;
  }
  return { group: g, length: L };
}

/**
 * Cabo USB com pulsos de dado correndo por dentro.
 * Onde aparece: ep01 (cena 4, o cabo entre o teclado e o PC, flutuando), ep02 (cena 1 e payoff, carregando o celular).
 * Identidade: capa de borracha grossa e macia, que cai em curva; nas pontas, a bota de borracha, a capa de plástico
 *   e a ponta de metal (USB-C, em pílula; ou USB-A, retangular). Sem o conector vira fio de luz; sem a curva, um bastão.
 * Medidas de referência: cabo de ~4 mm; USB-C com capa de ~12 × 6,5 × 20 mm e ponta de 8,3 × 2,5 mm. O conector é
 *   proporcional à grossura do cabo (radius), um pouco menor que o real pra caber no quadro.
 * Pontas: a ponta de metal termina exatamente em `from` e `to` (é ali que o cabo "encaixa": porta do celular, do PC).
 * Campos: from, to (locais), sag, bow, radius (padrão 0,045), color, plug ('usb-c', 'usb-a' ou 'none'), pulses,
 *   speed (voltas por segundo), start_at, loop (false: cada pulso passa uma vez e some no fim), pulse_color.
 * Âncoras: as pontas (from, to); o meio da curva fica em torno de [(from+to)/2 com y − sag].
 */
export function cable(o) {
  const from = new THREE.Vector3(...(o.from ?? [-0.8, 0, 0])), to = new THREE.Vector3(...(o.to ?? [0.8, 0, 0]));
  const mid = from.clone().lerp(to, 0.5); mid.y -= o.sag ?? 0.25; mid.z += o.bow ?? 0.15;
  const ctrl = [from.clone().lerp(mid, 0.5).setY(lerp(from.y, mid.y, 0.75)), to.clone().lerp(mid, 0.5).setY(lerp(to.y, mid.y, 0.75))];
  const r = o.radius ?? 0.045, kind = o.plug ?? 'usb-c';
  const root = new THREE.Group();
  const jacket = wornMaterial(o.color ?? 0x1d222a, 'rubber', { seed: 91, roughness: 0.78, normalScale: 0.3, repeat: [6, 1] });
  // o conector é rígido e reto: ele vai da ponta (from/to) pra dentro, na direção da curva; o cabo começa atrás dele
  let a = from, b = to;
  const ends = [];
  if (kind !== 'none') {
    for (const [tip, toward] of [[from, ctrl[0]], [to, ctrl[1]]]) {
      const p = cablePlug(kind, r, jacket), dir = toward.clone().sub(tip).normalize(); // pra dentro
      const out = dir.clone().negate(), up = Math.abs(out.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const x = new THREE.Vector3().crossVectors(up, out).normalize(), y = new THREE.Vector3().crossVectors(out, x);
      const back = tip.clone().addScaledVector(dir, p.length);
      p.group.position.copy(back); p.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, out));
      root.add(p.group);
      ends.push({ back, dir });
    }
    a = ends[0].back; b = ends[1].back;
  }
  // a curva sai de cada conector na direção dele (sem dobra seca na bota) e cai até o meio
  const lead = (e) => (e ? e.back.clone().addScaledVector(e.dir, Math.max(r * 3, 0.35 * e.back.distanceTo(mid))) : null);
  const inner = (p) => p.clone().lerp(mid, 0.5).setY(lerp(p.y, mid.y, 0.75));
  const pts = kind === 'none' ? [a, inner(a), mid, inner(b), b] : [a, lead(ends[0]), mid, lead(ends[1]), b];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const tubular = 160;
  const tube = new THREE.TubeGeometry(curve, tubular, r, 20);
  // pulsos: faixas de luz na capa, como se a luz corresse por dentro. Mapa 1D ao longo do cabo, recalculado a
  // partir de lt (função pura) e só quando as posições mudam
  const N = 256, data = new Uint8Array(N * 4), glowTex = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat);
  glowTex.magFilter = glowTex.minFilter = THREE.LinearFilter; glowTex.needsUpdate = true;
  const tubeMat = jacket.clone();
  Object.assign(tubeMat, { emissive: new THREE.Color(o.pulse_color ?? PALETTE.amber), emissiveMap: glowTex, emissiveIntensity: 2.0 });
  root.add(mesh(tube, tubeMat));
  const n = o.pulses ?? 5, len = curve.getLength(), band = Math.min(0.05, 0.045 / len); // pulso curto: o cabo continua sendo borracha
  let last = '';
  return {
    root,
    update(lt) {
      const start = o.start_at ?? 0, speed = o.speed ?? 0.7, once = o.loop === false;
      const ps = [];
      for (let i = 0; i < n; i++) {
        const u = (lt - start) * speed - i / n;
        if (u < 0 || (once && u > 1)) continue;
        ps.push(once ? u : u % 1);
      }
      const key = ps.map((p) => Math.round(p * N)).join(',');
      if (key === last) return;
      last = key;
      for (let k = 0; k < N; k++) {
        const x = k / (N - 1);
        let v = 0;
        // frente dura e cauda comprida: dá pra ver pra que lado o dado anda
        for (const p of ps) { const d = p - x; v = Math.max(v, d < 0 ? Math.exp(-((d / (band * 0.35)) ** 2)) : d < band * 3 ? Math.exp(-d / (band * 0.7)) : 0); }
        const c = Math.round(255 * Math.min(1, v));
        data[k * 4] = data[k * 4 + 1] = data[k * 4 + 2] = c; data[k * 4 + 3] = 255;
      }
      glowTex.needsUpdate = true;
    },
  };
}

// dígito gravado na face do bit (branco: a cor vem do material, que muda com o estado)
const bitDigits = {};
const bitDigit = (d) => (bitDigits[d] ??= canvasTexture(256, (c, s) => {
  c.clearRect(0, 0, s, s); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `600 ${s * 0.62}px "JetBrains Mono", monospace`; c.fillText(d, s / 2, s * 0.54);
}));

/**
 * Fileira (ou grade) de bits: cubinhos de canto macio com o 0 ou o 1 gravado na frente; o 1 salta pra frente e acende.
 * Onde aparece: ep01 (cena 4, o código da tecla, "00000100"), ep02 (as vagas do grafite, deitadas). Planos hero e prop.
 * Identidade: cubos iguais em fila, chanfrados, com o dígito na cara; o aceso é âmbar e fica na frente dos outros.
 * Medidas: cubo de 0,13, passo de 0,16. Centro na origem, dígitos pra +z.
 * Campos: pattern ("01000001"), cols, start_at, stagger.
 * Âncoras: bit i (da esquerda, primeira linha) [-(cols-1)·0,08 + i·0,16, 0, 0.07].
 */
export function bit_grid(o) {
  const bits = (o.pattern ?? '01000001').replace(/[^01]/g, '');
  const cols = o.cols ?? 8, rows = Math.ceil(bits.length / cols), pitch = 0.16;
  const root = new THREE.Group();
  const geo = new RoundedBoxGeometry(0.13, 0.13, 0.13, 3, 0.02);
  const dim = new THREE.Color(0x7d8aa0), inked = new THREE.Color(0x3a2608);
  const cells = [...bits].map((b, i) => {
    const m = new THREE.MeshPhysicalMaterial({ color: 0x232c3d, emissive: PALETTE.amber, emissiveIntensity: 0, roughness: 0.42, metalness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.4 });
    const c = mesh(geo, m, { pos: [((i % cols) - (cols - 1) / 2) * pitch, ((rows - 1) / 2 - Math.floor(i / cols)) * pitch, 0] });
    const dm = new THREE.MeshStandardMaterial({ map: bitDigit(b), color: dim.clone(), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    c.add(mesh(new THREE.PlaneGeometry(0.11, 0.11), dm, { pos: [0, 0, 0.0652], shadow: false }));
    root.add(c);
    return { c, m, dm, on: b === '1', i };
  });
  return {
    root,
    update(lt) {
      cells.forEach(({ c, m, dm, on, i }) => {
        const k = on ? easeOutBack(ramp(lt, (o.start_at ?? 0.3) + i * (o.stagger ?? 0.09), 0.3)) : 0;
        c.position.z = k * 0.07; c.scale.setScalar(1 + k * 0.08);
        m.emissiveIntensity = k * (1.05 + Math.sin(lt * 5 + i) * 0.1); // cubo inteiro aceso: abaixo do limiar do bloom
        dm.color.copy(dim).lerp(inked, clamp01(k)); // no aceso, o dígito fica escuro (contraste com o âmbar)
      });
    },
  };
}

export function transistor(o) {
  const root = new THREE.Group();
  // cobre e óxido foscos e com aresta arredondada: face grande de metal liso espelha a luz principal e
  // estoura no bloom mesmo com o transistor desligado
  const rb = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r);
  root.add(mesh(rb(1.2, 0.2, 0.6, 0.03), mat(PALETTE.silicon, { roughness: 0.5, metalness: 0.4 }), { pos: [0, -0.1, 0] }));
  const cu = metal(PALETTE.copper, { roughness: 0.62, metalness: 0.8 });
  root.add(mesh(rb(0.34, 0.1, 0.5), cu, { pos: [-0.38, 0.03, 0] }));  // fonte
  root.add(mesh(rb(0.34, 0.1, 0.5), cu, { pos: [0.38, 0.03, 0] }));   // dreno
  const channel = glow(PALETTE.cyan, 0);
  root.add(mesh(new THREE.BoxGeometry(0.42, 0.03, 0.46), channel, { pos: [0, -0.005, 0], shadow: false }));
  root.add(mesh(rb(0.4, 0.02, 0.5, 0.008), mat(0xb9c3cf, { roughness: 0.45 }), { pos: [0, 0.03, 0] })); // óxido
  const gate = new THREE.MeshStandardMaterial({ color: 0x6e4a18, emissive: PALETTE.amber, emissiveIntensity: 0, metalness: 0.6, roughness: 0.5 });
  root.add(mesh(rb(0.36, 0.14, 0.5), gate, { pos: [0, 0.11, 0] }));
  return {
    root,
    update(lt) {
      const period = o.period ?? 0, on = period ? ((lt - (o.on_at ?? 0.8)) % period) < period / 2 && lt > (o.on_at ?? 0.8) : lt > (o.on_at ?? 0.8);
      // área grande: abaixo do limiar do bloom (1,25), senão vira mancha
      gate.emissiveIntensity = on ? 0.9 : 0; channel.emissiveIntensity = on ? 1.15 : 0;
    },
  };
}

// porta lógica: entradas mudam ao longo do tempo, a saída é calculada e acende
export const GATES = { and: [(a, b) => a & b, '&'], or: [(a, b) => a | b, '≥1'], xor: [(a, b) => a ^ b, '=1'], nand: [(a, b) => 1 - (a & b), '&'], nor: [(a, b) => 1 - (a | b), '≥1'], not: [(a) => 1 - a, '1'] };

// símbolos clássicos desenhados no plano (x pra frente = saída, y da forma = -z do objeto)
function gateShape(kind) {
  const s = new THREE.Shape();
  if (kind === 'and' || kind === 'nand') {
    s.moveTo(-0.31, -0.3); s.lineTo(0, -0.3); s.absarc(0, 0, 0.3, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-0.31, 0.3); s.closePath();
    return { shape: s, tip: 0.3, back: () => -0.31 };
  }
  if (kind === 'not') {
    s.moveTo(-0.3, -0.27); s.lineTo(0.22, 0); s.lineTo(-0.3, 0.27); s.closePath();
    return { shape: s, tip: 0.22, back: () => -0.3 };
  }
  // ou: costas côncavas e bico na frente
  s.moveTo(-0.31, -0.3); s.quadraticCurveTo(0.12, -0.3, 0.34, 0); s.quadraticCurveTo(0.12, 0.3, -0.31, 0.3);
  s.quadraticCurveTo(-0.17, 0, -0.31, -0.3);
  // x das costas na altura z (a curva de trás é uma parábola de -0,31 nas pontas a -0,24 no meio)
  return { shape: s, tip: 0.34, back: (z) => -0.24 - 0.07 * (z / 0.3) ** 2 };
}

/**
 * Porta lógica no símbolo clássico, em relevo, com os fios de entrada e de saída que acendem com o valor.
 * Onde aparece: catálogo (cena 6); episódios de "como o processador faz conta". Planos prop e hero, inclinada pra
 *   câmera (`rot[0]` ≈ 0,9).
 * Identidade: o desenho que todo livro usa: E em forma de D, OU com as costas curvas e bico, OU exclusivo com a
 *   segunda curva atrás, NÃO em triângulo; a bolinha na saída nega (NÃO-E, NÃO-OU, NÃO). Sem o formato vira uma caixa
 *   com símbolo escrito, que só quem estudou lê.
 * Medidas: símbolo de 0,62 × 0,6 (mais a bolinha), 0,12 de altura; fios de -0,85 a 0,95 em x. Centro na origem,
 *   deitado (relevo pra +y), saída pra +x.
 * Campos: gate (and, or, xor, nand, nor, not), inputs (sequência, ex. ["00","01","10","11"]), step (s por combinação),
 *   start_at.
 * Âncoras: entrada de cima [-0.85, 0, -0.18]; de baixo [-0.85, 0, 0.18]; saída [0.95, 0, 0]; símbolo [0, 0.06, 0].
 */
export function gate(o) {
  const kind = GATES[o.gate] ? o.gate : 'and', fn = GATES[kind][0], one = kind === 'not', neg = kind.startsWith('n');
  const root = new THREE.Group();
  const top = new THREE.MeshPhysicalMaterial({ color: 0x3a4660, roughness: 0.58, clearcoat: 0.1, clearcoatRoughness: 0.4 });
  const side = new THREE.MeshPhysicalMaterial({ color: 0x232b3b, roughness: 0.5, metalness: 0.2 });
  const H = 0.12, bev = 0.022;
  const extrude = (shape) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: H - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 4, curveSegments: 32 });
    g.rotateX(-Math.PI / 2); g.translate(0, -(H - 2 * bev) / 2, 0);
    return g;
  };
  const sym = gateShape(kind === 'xor' ? 'or' : kind);
  root.add(mesh(extrude(sym.shape), [top, side]));
  if (kind === 'xor') {
    // a segunda curva, solta atrás das costas
    const c = new THREE.Shape(), d = 0.075, t = 0.028;
    c.moveTo(-0.31 - d, -0.3); c.quadraticCurveTo(-0.17 - d, 0, -0.31 - d, 0.3); c.lineTo(-0.31 - d - t, 0.3); c.quadraticCurveTo(-0.17 - d - t, 0, -0.31 - d - t, -0.3); c.closePath();
    root.add(mesh(extrude(c), [top, side]));
  }
  let outX = sym.tip;
  if (neg || one) {
    // a bolinha da negação
    root.add(mesh(new THREE.TorusGeometry(0.042, 0.02, 14, 32), side, { pos: [sym.tip + 0.06, 0, 0], rot: [Math.PI / 2, 0, 0] }));
    root.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 24), top, { pos: [sym.tip + 0.06, 0.005, 0] }));
    outX = sym.tip + 0.12;
  }
  // fios: tubo fino com a ponta redonda; desligado é cinza, ligado acende âmbar (filete: pode passar do limiar)
  const wire = (x0, x1, z) => {
    const m = new THREE.MeshStandardMaterial({ color: 0x4a5263, emissive: PALETTE.amber, emissiveIntensity: 0, roughness: 0.4, metalness: 0.3 });
    root.add(mesh(new THREE.CapsuleGeometry(0.02, Math.abs(x1 - x0), 6, 14), m, { pos: [(x0 + x1) / 2, 0, z], rot: [0, 0, Math.PI / 2], shadow: false }));
    root.add(mesh(new THREE.SphereGeometry(0.035, 16, 12), m, { pos: [x0 < 0 ? Math.min(x0, x1) : Math.max(x0, x1), 0, z], shadow: false }));
    return m;
  };
  const xorGap = kind === 'xor' ? 0.1 : 0;
  const ins = one ? [wire(-0.85, sym.back(0) + 0.02, 0)] : [-0.18, 0.18].map((z) => wire(-0.85, sym.back(z) - xorGap + 0.02, z));
  const out = wire(outX - 0.01, 0.95, 0);
  const seq = (o.inputs ?? (one ? ['0', '1'] : ['00', '01', '10', '11'])).map((s) => [...s].map(Number));
  const step = o.step ?? 1.2;
  return {
    root,
    update(lt) {
      const v = seq[Math.floor(Math.max(0, lt - (o.start_at ?? 0.5)) / step) % seq.length];
      ins.forEach((m, i) => { m.emissiveIntensity = v[i] ? 2.6 : 0; });
      out.emissiveIntensity = fn(v[0], v[1]) ? 3 : 0;
    },
  };
}

// células de memória (DRAM): bits gravados linha a linha; com leak, a carga vaza e volta no refresh
export function mem_cells(o) {
  const rows = o.rows ?? 4, cols = o.cols ?? 8, pitch = 0.16;
  const bits = (o.pattern ?? '01001101 10110010 01110001 11001010').replace(/[^01]/g, '');
  const root = new THREE.Group();
  root.add(mesh(new THREE.BoxGeometry(cols * pitch + 0.1, 0.04, rows * pitch + 0.1), mat(0x141b27, { roughness: 0.5, metalness: 0.4 }), { pos: [0, -0.04, 0] }));
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x1e2635, emissive: PALETTE.cyan, emissiveIntensity: 0, roughness: 0.3, metalness: 0.5 });
    root.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 20), m, { pos: [(c - (cols - 1) / 2) * pitch, 0.02, (r - (rows - 1) / 2) * pitch] }));
    cells.push({ m, r, on: bits[(r * cols + c) % bits.length] === '1' });
  }
  const wAt = o.write_at ?? 0.5, rowT = o.row_time ?? 0.25, period = o.refresh ?? 2.2;
  return {
    root,
    update(lt) {
      for (const c of cells) {
        const w = smooth((lt - wAt - c.r * rowT) / 0.12);
        let q = c.on ? w : 0;
        if (o.leak && q > 0) { const since = (lt - wAt - c.r * rowT) % period; q *= 1 - 0.75 * clamp01(since / period); }
        c.m.emissiveIntensity = q * 1.15; // o bloco de células acesas não pode virar mancha
      }
    },
  };
}

// etiqueta de envio do pacote: texto grande (o cabeçalho), código de barras e a linha de "de → para"
const packetLabels = new Map();
function packetLabel(text) {
  if (!packetLabels.has(text)) packetLabels.set(text, canvasTexture(512, (c, s) => {
    const h = s * 0.59, y0 = (s - h) / 2; // a etiqueta é 0,34 × 0,2
    c.clearRect(0, 0, s, s);
    c.fillStyle = '#dfe3e8'; c.fillRect(0, y0, s, h);
    c.fillStyle = '#1d2430'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = `700 ${Math.round(h * (text.length > 4 ? 0.3 : 0.4))}px "JetBrains Mono", monospace`;
    c.fillText(text, s * 0.06, y0 + h * 0.36);
    c.font = `500 ${Math.round(h * 0.11)}px "JetBrains Mono", monospace`; c.fillStyle = '#4a5566';
    c.fillText('192.168.0.7 → 8.8.8.8', s * 0.06, y0 + h * 0.66);
    for (let i = 0; i < 46; i++) { c.fillStyle = '#1d2430'; c.fillRect(s * (0.06 + i * 0.019), y0 + h * 0.78, s * (hash(i * 3.3) > 0.55 ? 0.011 : 0.005), h * 0.15); }
  }));
  return packetLabels.get(text);
}

/**
 * Pacote de rede, desenhado como um pacote de verdade: a caixinha que viaja com a etiqueta de endereço.
 * Onde aparece: ep10 (v1, o som indo do celular pro fone), catálogo (cena 8). Planos hero e prop, quase sempre
 *   andando com `keys`.
 * Identidade: caixa de canto macio, fita colorida dando a volta numa ponta (o cabeçalho), fita por cima e a etiqueta
 *   de envio na frente com o tipo ("TCP", "GET /"), o "de → para" e o código de barras. Sem a etiqueta, um tijolo;
 *   sem a fita, uma caixa de sapato.
 * Medidas: 0,62 × 0,3 × 0,3. Centro na origem, etiqueta pra +z.
 * Campos: label (padrão "TCP"), color (cor da fita do cabeçalho, padrão âmbar).
 * Âncoras: etiqueta [0.07, 0, 0.15]; cabeçalho [-0.22, 0.15, 0]; topo [0, 0.15, 0].
 */
export function packet(o) {
  const root = new THREE.Group();
  const box = wornMaterial(0x2b3547, 'rubber', { seed: 87, roughness: 0.6, normalScale: 0.25 });
  root.add(mesh(new RoundedBoxGeometry(0.62, 0.3, 0.3, 4, 0.035), box));
  // fita do cabeçalho: dá a volta na ponta, colorida e um pouco acesa (abaixo do limiar: é uma área grande)
  const col = new THREE.Color(o.color ?? PALETTE.amber);
  const tape = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.45 });
  root.add(mesh(new RoundedBoxGeometry(0.11, 0.312, 0.312, 3, 0.038), tape, { pos: [-0.21, 0, 0] }));
  // fita por cima, no comprimento (escura, de plástico)
  root.add(mesh(new RoundedBoxGeometry(0.5, 0.006, 0.07, 1, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x3d4a60, roughness: 0.25, clearcoat: 0.6 }), { pos: [0.05, 0.151, 0] }));
  // etiqueta de envio na frente
  root.add(mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ map: packetLabel(o.label ?? 'TCP'), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }), { pos: [0.07, 0, 0.1512], shadow: false }));
  return { root, update() {} };
}

/**
 * Feixe reto de sinal de rádio entre dois pontos (locais ao objeto): linha fina e pulsos que andam de from pra to.
 * Campos: from, to, start_at (a linha acende e os pulsos saem), speed (voltas por segundo), pulses, loop, color, radius, opacity.
 */
export function beam(o) {
  const from = new THREE.Vector3(...(o.from ?? [0, 1, 0])), to = new THREE.Vector3(...(o.to ?? [0, 0, 0]));
  const dir = to.clone().sub(from), len = dir.length(), rad = o.radius ?? 0.006, col = o.color ?? PALETTE.cyan;
  const root = new THREE.Group();
  const lineMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const line = mesh(new THREE.CylinderGeometry(rad, rad, len, 8, 1, true), lineMat, { shadow: false });
  line.position.copy(from.clone().lerp(to, 0.5));
  line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  root.add(line);
  const n = o.pulses ?? 3, pm = glow(col, o.intensity ?? 4);
  const pulses = Array.from({ length: n }, () => { const p = mesh(new THREE.SphereGeometry(rad * 3.4, 12, 8), pm, { shadow: false }); root.add(p); return p; });
  return {
    root,
    update(lt) {
      const at = o.start_at ?? 0, k = smooth((lt - at) / 0.3);
      lineMat.opacity = k * (o.opacity ?? 0.35); line.visible = k > 0;
      pulses.forEach((p, i) => {
        const u = (lt - at) * (o.speed ?? 0.8) - i / n;
        p.visible = u >= 0 && (o.loop === false ? u <= 1 : true);
        if (p.visible) p.position.copy(from).lerp(to, o.loop === false ? clamp01(u) : u % 1);
      });
    },
  };
}

/**
 * Onda senoidal brilhante (frequência, luz, campo): bolinhas instanciadas coladas, numa linha ao longo de x.
 * Campos: length (comprimento, padrão 1,6), wavelength (comprimento de onda, padrão 0,4), amplitude (0,08),
 *   speed (ciclos por segundo da onda andando; negativo anda pra esquerda), start_at (a onda se desenha da
 *   esquerda pra direita), draw (s pra desenhar inteira), stop (fração de 0 a 1 onde a onda para, como numa
 *   parede), color, intensity, radius.
 * Âncoras: começo [-length/2, 0, 0]; fim [length/2, 0, 0].
 */
export function wave(o) {
  const L = o.length ?? 1.6, lam = o.wavelength ?? 0.4, A = o.amplitude ?? 0.08, rad = o.radius ?? 0.012;
  const n = Math.max(8, Math.ceil(L / (rad * 0.7)));
  const root = new THREE.Group();
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(rad, 8, 6), glow(o.color ?? PALETTE.amber, o.intensity ?? 2.4), n);
  im.castShadow = false; im.frustumCulled = false; im.userData.noProbe = true;
  root.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    root,
    update(lt) {
      const draw = o.start_at === undefined ? 1 : clamp01((lt - o.start_at) / (o.draw ?? 0.6));
      const stop = o.stop ?? 1, ph = (o.speed ?? 1) * lt;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), on = u <= draw && u <= stop;
        const x = -L / 2 + L * u;
        // pontas afinam (a onda nasce e some, sem corte seco)
        const taper = Math.min(1, u * 12, (Math.min(draw, stop) - u) * 12 + 0.15);
        p.set(x, A * Math.sin(2 * Math.PI * (x / lam - ph)), 0); s.setScalar(on ? Math.max(0.0001, taper) : 0.0001);
        im.setMatrixAt(i, m4.compose(p, q, s));
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
}
