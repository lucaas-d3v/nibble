import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PALETTE, mat, metal, glow, mesh, canvasTexture, lerp, smooth, ramp, clamp01, hash, easeOutBack } from '../util.js';
import { createEmitter } from '../sim/sim.js';
import { boardMaterial } from '../sim/gen.js';
import { pcb, labelTexture, nandLabel } from './common.js';

export function cable(o) {
  const from = new THREE.Vector3(...(o.from ?? [-0.8, 0, 0])), to = new THREE.Vector3(...(o.to ?? [0.8, 0, 0]));
  const mid = from.clone().lerp(to, 0.5); mid.y -= o.sag ?? 0.25; mid.z += o.bow ?? 0.15;
  const curve = new THREE.CatmullRomCurve3([from, from.clone().lerp(mid, 0.5).setY(lerp(from.y, mid.y, 0.75)), mid, to.clone().lerp(mid, 0.5).setY(lerp(to.y, mid.y, 0.75)), to]);
  const root = new THREE.Group();
  root.add(mesh(new THREE.TubeGeometry(curve, 80, o.radius ?? 0.035, 16), mat(o.color ?? 0x1b2230, { roughness: 0.5 })));
  [from, to].forEach((p) => root.add(mesh(new THREE.BoxGeometry(0.16, 0.08, 0.1), metal(PALETTE.steel), { pos: p.toArray() })));
  const n = o.pulses ?? 5;
  const pulses = Array.from({ length: n }, () => {
    const p = mesh(new THREE.SphereGeometry((o.radius ?? 0.035) * 1.5, 16, 12), glow(o.pulse_color ?? PALETTE.amber, 5), { shadow: false });
    root.add(p); return p;
  });
  return {
    root,
    update(lt) {
      const start = o.start_at ?? 0, speed = o.speed ?? 0.7;
      pulses.forEach((p, i) => {
        const u = (lt - start) * speed - i / n;
        p.visible = u >= 0 && (o.loop === false ? u <= 1 : true);
        if (p.visible) { p.position.copy(curve.getPointAt(o.loop === false ? clamp01(u) : u % 1)); }
      });
    },
  };
}

export function bit_grid(o) {
  const bits = (o.pattern ?? '01000001').replace(/[^01]/g, '');
  const cols = o.cols ?? 8, rows = Math.ceil(bits.length / cols), pitch = 0.16;
  const root = new THREE.Group();
  const cells = [...bits].map((b, i) => {
    const m = new THREE.MeshStandardMaterial({ color: 0x1b2333, emissive: PALETTE.amber, emissiveIntensity: 0, roughness: 0.35, metalness: 0.4 });
    const c = mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), m, { pos: [((i % cols) - (cols - 1) / 2) * pitch, ((rows - 1) / 2 - Math.floor(i / cols)) * pitch, 0] });
    root.add(c);
    return { c, m, on: b === '1', i };
  });
  return {
    root,
    update(lt) {
      cells.forEach(({ c, m, on, i }) => {
        const k = on ? easeOutBack(ramp(lt, (o.start_at ?? 0.3) + i * (o.stagger ?? 0.09), 0.3)) : 0;
        c.position.z = k * 0.07; c.scale.setScalar(1 + k * 0.08);
        m.emissiveIntensity = k * (1.05 + Math.sin(lt * 5 + i) * 0.1); // cubo inteiro aceso: abaixo do limiar do bloom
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

export function gate(o) {
  const kind = o.gate ?? 'and', [fn, sym] = GATES[kind] ?? GATES.and, one = kind === 'not';
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.add(mesh(new THREE.BoxGeometry(0.62, 0.16, 0.7), mat(0x1c2433, { roughness: 0.4, metalness: 0.3 })));
  body.add(mesh(new THREE.PlaneGeometry(0.5, 0.5), mat(0xffffff, { map: labelTexture(sym, { fg: '#e8edf5', bg: '#1c2433', font: 120 }), roughness: 0.5 }), { pos: [0, 0.081, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  if (kind.startsWith('n')) body.add(mesh(new THREE.TorusGeometry(0.05, 0.018, 8, 20), mat(0xe8edf5), { pos: [0.37, 0, 0], rot: [0, Math.PI / 2, 0] }));
  root.add(body);
  const wire = (x0, x1, z) => { const m = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, emissive: PALETTE.amber, emissiveIntensity: 0, roughness: 0.4 }); root.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, Math.abs(x1 - x0), 12), m, { pos: [(x0 + x1) / 2, 0, z], rot: [0, 0, Math.PI / 2], shadow: false })); return m; };
  const ins = one ? [wire(-0.85, -0.31, 0)] : [wire(-0.85, -0.31, -0.18), wire(-0.85, -0.31, 0.18)];
  const out = wire(kind.startsWith('n') ? 0.43 : 0.31, 0.95, 0);
  const seq = (o.inputs ?? (one ? ['0', '1'] : ['00', '01', '10', '11'])).map((s) => [...s].map(Number));
  const step = o.step ?? 1.2;
  return {
    root,
    update(lt) {
      const v = seq[Math.floor(Math.max(0, lt - (o.start_at ?? 0.5)) / step) % seq.length];
      ins.forEach((m, i) => { m.emissiveIntensity = v[i] ? 4 : 0.05; });
      out.emissiveIntensity = fn(v[0], v[1]) ? 5 : 0.05;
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

export function packet(o) {
  const root = new THREE.Group();
  root.add(mesh(new THREE.BoxGeometry(0.62, 0.3, 0.3), mat(0x1d2738, { roughness: 0.35, metalness: 0.4 })));
  root.add(mesh(new THREE.BoxGeometry(0.16, 0.31, 0.31), glow(o.color ?? PALETTE.amber, 1.1), { pos: [-0.24, 0, 0], shadow: false }));
  root.add(mesh(new THREE.PlaneGeometry(0.4, 0.2), mat(0xffffff, { map: labelTexture(o.label ?? 'TCP', { fg: '#e8edf5', bg: '#1d2738', font: 90 }), roughness: 0.5 }), { pos: [0.07, 0, 0.151], shadow: false }));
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
