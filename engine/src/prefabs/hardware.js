import * as THREE from 'three';
import { PALETTE, mat, metal, glow, mesh, canvasTexture, lerp, smooth, ramp, clamp01, hash, easeOutBack } from '../util.js';
import { createEmitter } from '../sim/sim.js';
import { boardMaterial, wornMaterial } from '../sim/gen.js';
import { pcb, labelTexture, nandLabel } from './common.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { squircleLathe, squircleRadius, springGeometry, roundedRect, slab, planarUV, normalFromHeight, roughnessCanvas } from './detail.js';

export function cpu(o) {
  const root = new THREE.Group();
  root.add(mesh(new THREE.BoxGeometry(1, 0.05, 1), pcb(3)));
  // contatos dourados embaixo
  const pads = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), metal(PALETTE.gold), 24 * 24);
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) m4.setPosition(-0.46 + i * 0.04, -0.035, -0.46 + j * 0.04), pads.setMatrixAt(n++, m4);
  root.add(pads);
  // die: o silício de verdade
  // silício: planta gerada no Zig (blocos de memória, barramentos roteados, trilhas acesas)
  const dieMat = boardMaterial({ size: 1024, grid: 48, seed: o.seed ?? 11, style: 1, components: 7, nets: 90 }, { emissive: 1, normalScale: 0.8 });
  dieMat.emissiveIntensity = 0;
  root.add(mesh(new THREE.BoxGeometry(0.4, 0.03, 0.4), dieMat, { pos: [0, 0.04, 0] }));
  // tampa metálica (IHS) com gravação
  const lid = new THREE.Group();
  lid.add(mesh(new THREE.BoxGeometry(0.78, 0.07, 0.78), metal(PALETTE.steel, { roughness: 0.28 })));
  lid.add(mesh(new THREE.BoxGeometry(0.88, 0.02, 0.88), metal(PALETTE.steel, { roughness: 0.34 }), { pos: [0, -0.03, 0] }));
  lid.add(mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: labelTexture(o.label ?? 'CZ-0\n64 BIT', { fg: '#5b6675', bg: '#c9d1dc' }), metalness: 0.9, roughness: 0.3 }), { pos: [0, 0.0355, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  lid.position.y = 0.075;
  root.add(lid);
  return {
    root,
    update(lt) {
      const open = o.cutaway ? easeOutBack(ramp(lt, o.open_at ?? 0.5, 0.8)) : 0;
      lid.position.set(0, 0.075 + open * 0.34, -open * 0.4);
      lid.rotation.x = -open * 0.3;
      dieMat.emissiveIntensity = (o.cutaway ? open : 0) * (2.6 + Math.sin(lt * 7) * 0.6) + (o.active ? 0.8 : 0);
    },
  };
}

// gravação dos chips de memória
let ramLabel = null;
function ramLabelTexture() {
  ramLabel ??= canvasTexture(256, (c, s) => {
    c.clearRect(0, 0, s, s);
    c.fillStyle = 'rgba(150,162,178,0.9)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 ${s * 0.16}px "JetBrains Mono", monospace`; c.fillText('D5', s / 2, s * 0.38);
    c.font = `500 ${s * 0.1}px "JetBrains Mono", monospace`; c.fillText('16Gb', s / 2, s * 0.56);
    c.fillStyle = 'rgba(8,10,13,0.85)'; c.beginPath(); c.arc(s * 0.2, s * 0.2, s * 0.05, 0, 7); c.fill();
  });
  return ramLabel;
}

/**
 * Pente de memória (DIMM), genérico.
 * Onde aparece: catálogo; episódios de memória (o que a RAM guarda e esquece). Planos prop e hero, em pé ou deitado.
 * Identidade: placa verde comprida e baixa com a fileira de oito chips pretos chanfrados, a fileira de contatos
 *   dourados embaixo com o entalhe fora do meio e os recortes das travas nas pontas; componentes miudinhos entre os
 *   chips e o chip pequeno de identificação. Sem o entalhe e os contatos vira uma régua.
 * Medidas de referência: 133 × 31 × 1,2 mm de placa, chips de ~10 × 13 mm. Aqui 1,4 × 0,36 (proporção mais alta que
 *   a real, pra os chips lerem). Centro na origem, chips pra +z, contatos pra -y.
 * Campos: active (os chips acendem em onda: lendo e escrevendo).
 * Âncoras: chip do meio [0.08, 0.04, 0.025]; contatos [0, -0.14, 0.012]; entalhe [-0.08, -0.17, 0].
 */
export function ram(o) {
  const root = new THREE.Group();
  // placa com os recortes das travas nas pontas (forma extrudada) e o entalhe embaixo
  const W = 1.4, H = 0.36, T = 0.022;
  const sh = new THREE.Shape();
  sh.moveTo(-W / 2, -H / 2); sh.lineTo(-0.11, -H / 2); sh.lineTo(-0.11, -H / 2 + 0.04); sh.absarc(-0.08, -H / 2 + 0.04, 0.03, Math.PI, 0, true); sh.lineTo(-0.05, -H / 2);
  sh.lineTo(W / 2, -H / 2); sh.lineTo(W / 2, -0.02); sh.absarc(W / 2, 0.01, 0.03, -Math.PI / 2, Math.PI / 2, true); sh.lineTo(W / 2, H / 2);
  sh.lineTo(-W / 2, H / 2); sh.lineTo(-W / 2, 0.04); sh.absarc(-W / 2, 0.01, 0.03, Math.PI / 2, -Math.PI / 2, true); sh.closePath();
  const boardGeo = new THREE.ExtrudeGeometry(sh, { depth: T - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 12 });
  boardGeo.translate(0, 0, -(T - 0.004) / 2);
  planarUV(boardGeo, W, H);
  root.add(mesh(boardGeo, pcb(8, { repeat: [1, 0.26] })));
  // chips: corpo chanfrado com gravação; acendem inteiros quando ativos (abaixo do limiar)
  const chips = [], lbl = ramLabelTexture();
  for (let i = 0; i < 8; i++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x15191f, emissive: PALETTE.amber, emissiveIntensity: 0, roughness: 0.5 });
    chips.push(m);
    const x = -0.56 + i * 0.16;
    root.add(mesh(slab(0.13, 0.17, 0.026, 0.008, 0.006), m, { pos: [x, 0.045, T / 2 + 0.013] }));
    root.add(mesh(new THREE.PlaneGeometry(0.11, 0.11), new THREE.MeshStandardMaterial({ map: lbl, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }), { pos: [x, 0.05, T / 2 + 0.0265], shadow: false }));
  }
  // chip pequeno de identificação e componentes miúdos (instâncias)
  root.add(mesh(slab(0.07, 0.05, 0.014, 0.004, 0.003), mat(0x15191f, { roughness: 0.5 }), { pos: [0.6, -0.08, T / 2 + 0.007] }));
  const smd = new THREE.InstancedMesh(new RoundedBoxGeometry(0.018, 0.01, 0.008, 1, 0.002), mat(0x6b5a44, { roughness: 0.5 }), 24);
  const d = new THREE.Object3D();
  for (let i = 0; i < 24; i++) { d.position.set(-0.6 + (i % 12) * 0.1 + 0.04, i < 12 ? -0.07 : 0.15, T / 2 + 0.004); d.updateMatrix(); smd.setMatrixAt(i, d.matrix); }
  smd.instanceMatrix.needsUpdate = true; smd.userData.noProbe = true;
  root.add(smd);
  // contatos dourados dos dois lados, com o vão do entalhe
  const pads = new THREE.InstancedMesh(new RoundedBoxGeometry(0.02, 0.07, 0.003, 1, 0.001), metal(PALETTE.gold, { roughness: 0.3 }), 88);
  let n = 0;
  for (let i = 0; i < 44; i++) {
    const x = -0.67 + i * 0.031; if (Math.abs(x + 0.08) < 0.04) continue;
    for (const s of [-1, 1]) { d.position.set(x, -0.135, s * (T / 2 + 0.0015)); d.updateMatrix(); pads.setMatrixAt(n++, d.matrix); }
  }
  pads.count = n; pads.instanceMatrix.needsUpdate = true; pads.userData.noProbe = true;
  root.add(pads);
  return {
    root,
    update(lt) {
      chips.forEach((m, i) => { m.emissiveIntensity = o.active ? Math.max(0, Math.sin(lt * 5 - i * 0.8)) ** 4 * 1.1 : 0; }); // chip inteiro: abaixo do bloom
    },
  };
}

// gravação a laser do chip: texto cinza claro, a bolinha do pino 1 e a meia-lua do molde
const chipLabels = new Map();
function chipLabel(text) {
  if (!chipLabels.has(text)) chipLabels.set(text, canvasTexture(1024, (c, s) => {
    c.clearRect(0, 0, s, s);
    const h = s * 0.467; // a gravação ocupa a face de cima (0,9 × 0,42)
    const y0 = (s - h) / 2;
    c.fillStyle = 'rgba(150,162,178,0.95)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 ${Math.round(h * 0.42)}px "JetBrains Mono", monospace`;
    c.fillText(text, s * 0.53, y0 + h * 0.48);
    c.font = `500 ${Math.round(h * 0.11)}px "JetBrains Mono", monospace`; c.fillStyle = 'rgba(120,132,148,0.9)';
    c.fillText('2547  CZ-16', s * 0.53, y0 + h * 0.82);
    // pino 1: bolinha rebaixada no canto e a meia-lua na ponta
    c.fillStyle = 'rgba(8,10,13,0.9)'; c.beginPath(); c.arc(s * 0.09, y0 + h * 0.76, h * 0.075, 0, 7); c.fill();
    c.beginPath(); c.arc(0, y0 + h / 2, h * 0.11, -Math.PI / 2, Math.PI / 2); c.fill();
  }));
  return chipLabels.get(text);
}

/** Perna em asa de gaivota: sai do meio do corpo, desce dobrando e abre o pé pra fora (+z), largura em x. */
function gullWingGeometry(w, t, { z0 = 0.19, z1 = 0.235, z2 = 0.265, z3 = 0.31, y0 = 0, y1 = -0.07 } = {}) {
  // linha do meio da chapa, com as dobras arredondadas
  const c = new THREE.CurvePath();
  c.add(new THREE.LineCurve(new THREE.Vector2(z0, y0), new THREE.Vector2(z1 - 0.012, y0)));
  c.add(new THREE.QuadraticBezierCurve(new THREE.Vector2(z1 - 0.012, y0), new THREE.Vector2(z1 + 0.006, y0), new THREE.Vector2(z1 + 0.01, y0 - 0.018)));
  c.add(new THREE.LineCurve(new THREE.Vector2(z1 + 0.01, y0 - 0.018), new THREE.Vector2(z2 - 0.01, y1 + 0.018)));
  c.add(new THREE.QuadraticBezierCurve(new THREE.Vector2(z2 - 0.01, y1 + 0.018), new THREE.Vector2(z2 - 0.006, y1), new THREE.Vector2(z2 + 0.012, y1)));
  c.add(new THREE.LineCurve(new THREE.Vector2(z2 + 0.012, y1), new THREE.Vector2(z3, y1)));
  const pts = c.getSpacedPoints(40), up = [], dn = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const d = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(), nrm = new THREE.Vector2(-d.y, d.x).multiplyScalar(t / 2);
    up.push(pts[i].clone().add(nrm)); dn.push(pts[i].clone().sub(nrm));
  }
  const shape = new THREE.Shape([...up, ...dn.reverse()]);
  const g = new THREE.ExtrudeGeometry(shape, { depth: w - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, -(w - 0.004) / 2);
  g.rotateY(-Math.PI / 2); // a forma estava em (z, y) no plano xy da Shape: gira pra x virar z
  return g;
}

/**
 * Circuito integrado de pernas laterais (SOIC-16 engordado), genérico.
 * Onde aparece: ep01 (cena 3, o microcontrolador do teclado: label "MCU", flutuando inclinado acima da matriz).
 * Identidade: bloco preto de epóxi com a quina chanfrada, gravação cinza clara em cima, a bolinha do pino 1 e a
 *   meia-lua do molde numa ponta; oito pernas de cada lado, em asa de gaivota (saem do meio, descem e abrem o pé
 *   pra fora). Sem as pernas dobradas vira um dominó; com perna reta, um pente.
 * Medidas de referência: SOIC-16, 10 × 4 × 1,5 mm de corpo, passo de 1,27 mm, 6 mm de ponta a ponta das pernas.
 *   Aqui o corpo é mais largo e mais alto que o real pra ler a gravação: 0,9 × 0,14 × 0,42, pernas até ±0,31.
 * Centro na origem (corpo de -0,075 a 0,065; pé das pernas em -0,1), gravação pra +y, pino 1 em -x/+z.
 * Campos: label (padrão "MCU"), on_at (a bolinha do pino 1 acende: o chip ligou), color (cor da luz).
 * Âncoras: gravação [0, 0.066, 0]; pino 1 [-0.37, 0.066, 0.12]; pernas da frente [0, -0.1, 0.29].
 */
export function chip(o) {
  const root = new THREE.Group();
  const L = 0.9, Wd = 0.42, Hc = 0.14, yb = -0.075;
  const epoxy = wornMaterial(0x1a1e25, 'rubber', { seed: 99, roughness: 0.58, normalScale: 0.2, repeat: [2, 1] });
  const body = slab(L, Wd, Hc, 0.02, 0.018);
  root.add(mesh(body, epoxy, { pos: [0, yb + Hc / 2, 0], rot: [-Math.PI / 2, 0, 0] }));
  // gravação (decalque logo acima da face de cima)
  root.add(mesh(new THREE.PlaneGeometry(L - 0.04, L - 0.04), new THREE.MeshStandardMaterial({ map: chipLabel(o.label ?? 'MCU'), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }), { pos: [0, yb + Hc + 0.0012, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  // pernas: uma geometria, dezesseis instâncias (estanho)
  const leg = gullWingGeometry(0.05, 0.013, { z0: Wd / 2 - 0.03, z1: Wd / 2 + 0.025, z2: Wd / 2 + 0.06, z3: Wd / 2 + 0.105, y0: yb + Hc * 0.42, y1: -0.1 + 0.0065 });
  const legs = new THREE.InstancedMesh(leg, metal(0xaeb6c0, { roughness: 0.48 }), 16); // estanho fosco: liso, a fileira inteira espelhava a luz âmbar
  const d = new THREE.Object3D();
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    d.position.set(-0.385 + i * 0.11, 0, 0); d.rotation.set(0, s > 0 ? 0 : Math.PI, 0); d.updateMatrix();
    legs.setMatrixAt(i * 2 + (s > 0 ? 0 : 1), d.matrix);
  }
  legs.instanceMatrix.needsUpdate = true; legs.castShadow = legs.receiveShadow = true; legs.userData.noProbe = true;
  root.add(legs);
  // a bolinha do pino 1 acende quando o chip liga (ponto pequeno: pode brilhar)
  const led = glow(o.color ?? PALETTE.amber, 0);
  root.add(mesh(new THREE.CircleGeometry(0.02, 20), led, { pos: [-L / 2 + 0.083, yb + Hc + 0.0018, 0.115], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  return { root, update(lt) { led.emissiveIntensity = lt > (o.on_at ?? 0) ? 2.4 + Math.sin(lt * 12) * 1.2 : 0; } };
}

// legenda da tecla: letra clara em fundo transparente (decalque que segue a concha da tampa)
const keyLegends = new Map();
function keyLegend(text, ink = '#eef2f7') {
  const id = `${text}|${ink}`;
  if (!keyLegends.has(id)) keyLegends.set(id, canvasTexture(512, (c, s) => {
    c.clearRect(0, 0, s, s);
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fs = text.length > 1 ? s * 0.55 / Math.max(1, text.length * 0.55) : s * 0.78;
    c.font = `600 ${Math.round(fs)}px "Space Grotesk", sans-serif`;
    c.fillText(text, s / 2, s * 0.53);
  }));
  return keyLegends.get(id);
}

/**
 * Tecla mecânica: tampa esculpida em cima de um switch, numa plaquinha de circuito.
 * Onde aparece: ep00 (cena 9, o Nibble aperta), ep01 (quadro 0, na mesa; cena 2 em corte, grande, flutuando;
 *   payoff). Volta em qualquer episódio de teclado. Planos hero (na mesa ao lado do Nibble), prop e macro (corte).
 * Identidade: tampa de lados inclinados e cantos macios, topo levemente côncavo (a concha pega a luz e diz
 *   "dedo aqui"), legenda impressa; embaixo, a carcaça do switch (parte de cima mais larga, chanfrada, com as
 *   travas nas laterais) e o encaixe na de baixo. Sem a concha e o chanfro vira casinha; sem o switch, um dado.
 * Medidas de referência (perfil OEM, switch tipo MX): tampa 18 × 18 mm na base, ~12,5 mm no topo, ~9,5 mm de
 *   altura; switch 15,6 mm, curso de 4 mm; haste em cruz de 4 mm, braço de 1,3 mm. Aqui 1 mm ≈ 0,039 (mesmo
 *   espaço local de antes, por causa das cenas e âncoras antigas): tampa 0,7 de base, topo em y = 0,78.
 * Base (placa) em y = 0, frente pra +z.
 * Campos: label, press_at, hold, cutaway (tudo transparente: tampa e carcaça de plástico claro, aparecem a haste em
 *   cruz entrando na tampa, a mola e os dois contatos), color (tampa; padrão ardósia 0x4a566b; tampa clara ganha
 *   legenda escura), stem (cor da haste).
 * Âncoras: topo da tampa [0, 0.78, 0] (onde o Nibble aperta); contatos [0, 0.14, 0.1]; haste [0, 0.55, 0].
 */
export function key(o) {
  const root = new THREE.Group();
  const cut = !!o.cutaway;
  const clear = (opacity, color = 0x9fd8ff) => new THREE.MeshPhysicalMaterial({
    color, transparent: true, opacity, roughness: 0.2, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.3, depthWrite: false, side: THREE.DoubleSide,
  });
  // placa de circuito (com quina arredondada) e os dois pinos de solda
  root.add(mesh(new RoundedBoxGeometry(0.9, 0.04, 0.9, 2, 0.008), pcb(5), { pos: [0, -0.02, 0] }));
  // carcaça de baixo: caixa quase reta, presa na placa
  const lowMat = cut ? clear(0.11) : wornMaterial(0x252a32, 'rubber', { seed: 71, roughness: 0.6, normalScale: 0.15 });
  const low = squircleLathe([[0, 0.002], [0.268, 0.002], [0.278, 0.012], [0.278, 0.19], [0.268, 0.2], [0, 0.2]], { n: 8, segments: 48 });
  root.add(mesh(low, lowMat, { shadow: !cut }));
  // carcaça de cima: mais larga, sobe reta e fecha num chanfro até o furo da haste
  const topMat = cut ? clear(0.12) : wornMaterial(0x1d2229, 'rubber', { seed: 73, roughness: 0.5, normalScale: 0.15 });
  const top = squircleLathe([[0.29, 0.2], [0.3, 0.212], [0.3, 0.31], [0.292, 0.33], [0.246, 0.438], [0.232, 0.456], [0.21, 0.46], [0.132, 0.46], [0.122, 0.455], [0.122, 0.4]], { n: 7, segments: 56 });
  root.add(mesh(top, topMat, { shadow: !cut }));
  // encaixe: trava da carcaça de baixo entrando na de cima (frente e trás) e as travas de prender na chapa (lados)
  const tabMat = cut ? clear(0.3) : lowMat;
  for (const s of [-1, 1]) {
    root.add(mesh(new RoundedBoxGeometry(0.13, 0.08, 0.024, 2, 0.006), tabMat, { pos: [0, 0.225, s * 0.296], shadow: !cut }));
    root.add(mesh(new RoundedBoxGeometry(0.03, 0.11, 0.15, 2, 0.008), topMat, { pos: [s * 0.306, 0.27, 0], rot: [0, 0, s * 0.12], shadow: !cut }));
  }
  // os dois contatos de metal que fecham o circuito (na frente, onde a câmera vê pelo corte)
  const contactMat = new THREE.MeshStandardMaterial({ color: PALETTE.copper, metalness: 0.85, roughness: 0.35, emissive: PALETTE.amber, emissiveIntensity: 0 });
  const fixed = new THREE.Group(); fixed.position.set(0.1, 0.01, 0.16);
  fixed.add(mesh(new RoundedBoxGeometry(0.018, 0.24, 0.1, 2, 0.006), contactMat, { pos: [0, 0.12, 0] }));
  fixed.add(mesh(new THREE.SphereGeometry(0.018, 14, 10), contactMat, { pos: [-0.012, 0.2, 0] }));
  const leaf = new THREE.Group(); leaf.position.set(-0.14, 0.01, 0.16);
  leaf.add(mesh(new RoundedBoxGeometry(0.012, 0.27, 0.09, 2, 0.004), contactMat, { pos: [0, 0.135, 0] }));
  leaf.add(mesh(new THREE.SphereGeometry(0.016, 14, 10), contactMat, { pos: [0.01, 0.25, 0] }));
  root.add(fixed, leaf);
  // haste: corpo dentro da carcaça, cruz em cima (entra na tampa), pino embaixo (dentro da mola)
  const stemMat = mat(o.stem ?? 0xd9422b, { roughness: 0.42 });
  const moving = new THREE.Group();
  moving.add(mesh(new RoundedBoxGeometry(0.21, 0.2, 0.2, 2, 0.02), stemMat, { pos: [0, 0.345, 0] }));
  moving.add(mesh(new RoundedBoxGeometry(0.16, 0.25, 0.048, 2, 0.012), stemMat, { pos: [0, 0.575, 0] }));
  moving.add(mesh(new RoundedBoxGeometry(0.048, 0.25, 0.16, 2, 0.012), stemMat, { pos: [0, 0.575, 0] }));
  moving.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16), stemMat, { pos: [0, 0.17, 0] }));
  // tampa esculpida: casca com parede, concha em cima e o encaixe da cruz por dentro
  const H0 = 0.41, H1 = 0.78, s0 = 0.35, s1 = 0.255, w = 0.04, dish = 0.03;
  const capProfile = [
    [0, H1 - 0.08], [s1 - w - 0.02, H1 - 0.075], [s1 - w + 0.005, H1 - 0.09],       // teto de dentro
    [s0 - w, H0 + 0.006], [s0 - w + 0.004, H0], [s0 - 0.004, H0], [s0, H0 + 0.006],  // parede de dentro e a borda
    [s1 + 0.034, H1 - 0.05], [s1 + 0.018, H1 - 0.014], [s1 + 0.004, H1 - 0.002],    // lado inclinado e o arredondado
  ];
  for (let i = 10; i >= 0; i--) { const r = (s1 * i) / 10; capProfile.push([r, H1 - dish * (1 - (r / s1) ** 2)]); } // a concha
  const capGeo = squircleLathe(capProfile, { n: 4.2, segments: 72 });
  // ardósia média: a tampa escura sumia na mesa e no fundo; tampa clara ganha legenda escura
  const capColor = new THREE.Color(o.color ?? 0x4a566b), light = capColor.getHSL({}).l > 0.55;
  const capMat = cut ? clear(0.2, 0xcfe0ee) : wornMaterial(capColor, 'rubber', { seed: 77, roughness: 0.62, normalScale: 0.22 });
  moving.add(mesh(capGeo, capMat, { shadow: !cut }));
  // encaixe da cruz pendurado no teto da tampa
  moving.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 28, 1, cut), cut ? clear(0.22, 0xcfe0ee) : capMat, { pos: [0, H1 - 0.08 - 0.045, 0], shadow: !cut }));
  // legenda: decalque que acompanha a concha, 2 milésimos acima dela
  const lg = new THREE.PlaneGeometry(0.4, 0.4, 20, 20); lg.rotateX(-Math.PI / 2);
  const lp = lg.attributes.position;
  for (let i = 0; i < lp.count; i++) { const rr = Math.min(s1, squircleRadius(lp.getX(i), lp.getZ(i), 4.2)); lp.setY(i, H1 - dish * (1 - (rr / s1) ** 2) + 0.002); }
  lg.computeVertexNormals();
  moving.add(mesh(lg, new THREE.MeshStandardMaterial({ map: keyLegend(o.label ?? 'A', light && !cut ? '#1d2430' : '#eef2f7'), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }), { shadow: false }));
  root.add(moving);
  // mola de verdade em volta do pino
  const springGeo = springGeometry(0.058, 0.23, 7, 0.0075);
  const spring = mesh(springGeo, metal(PALETTE.steel, { roughness: 0.3 }), { pos: [0, 0.012, 0], shadow: false });
  root.add(spring);
  const pressAt = o.press_at ?? 1.0, hold = o.hold ?? 0.9, travel = 0.14;
  return {
    root,
    update(lt) {
      // desce rápido (contato), segura, volta mais suave
      const down = smooth((lt - pressAt) / 0.1) * (1 - smooth((lt - pressAt - hold) / 0.18));
      moving.position.y = -down * travel;
      springGeo.setLength(0.23 - down * travel);
      leaf.rotation.z = -down * 0.62; // a lâmina encosta no contato fixo
      const closed = down > 0.85 ? 1 : 0;
      contactMat.emissiveIntensity = closed * (1.3 + Math.sin(lt * 30) * 0.3);
    },
  };
}

export function key_matrix(o) {
  const rows = o.rows ?? 4, cols = o.cols ?? 6, pitch = 0.2;
  const root = new THREE.Group();
  const w = cols * pitch, h = rows * pitch;
  root.add(mesh(new THREE.BoxGeometry(w + 0.2, 0.03, h + 0.2), pcb(2), { pos: [0, -0.02, 0] }));
  const rowM = [], colM = [], cell = [];
  for (let r = 0; r < rows; r++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x3a2a10, emissive: PALETTE.amber, emissiveIntensity: 0.15, roughness: 0.4 });
    rowM.push(m);
    root.add(mesh(new THREE.BoxGeometry(w, 0.012, 0.022), m, { pos: [0, 0.004, (r - (rows - 1) / 2) * pitch], shadow: false }));
  }
  for (let c = 0; c < cols; c++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x0c2a36, emissive: PALETTE.cyan, emissiveIntensity: 0.15, roughness: 0.4 });
    colM.push(m);
    root.add(mesh(new THREE.BoxGeometry(0.022, 0.012, h), m, { pos: [(c - (cols - 1) / 2) * pitch, 0.018, 0], shadow: false }));
    for (let r = 0; r < rows; r++) {
      const cm = new THREE.MeshStandardMaterial({ color: 0x2b3445, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 });
      cell.push(cm);
      root.add(mesh(new THREE.BoxGeometry(0.13, 0.05, 0.13), cm, { pos: [(c - (cols - 1) / 2) * pitch, 0.05, (r - (rows - 1) / 2) * pitch] }));
    }
  }
  const [hr, hc] = o.hit ?? [1, 2];
  const period = o.scan_period ?? 1.2;
  return {
    root,
    update(lt) {
      // o microcontrolador energiza uma coluna por vez e lê as linhas
      const active = Math.floor((lt / period) * cols) % cols;
      colM.forEach((m, c) => { m.emissiveIntensity = c === active ? 4 : 0.15; });
      const found = active === hc && lt > (o.hit_at ?? 0);
      rowM.forEach((m, r) => { m.emissiveIntensity = found && r === hr ? 4.5 : 0.15; });
      cell.forEach((m, i) => {
        const c = Math.floor(i / rows), r = i % rows;
        const isHit = c === hc && r === hr && lt > (o.hit_at ?? 0);
        m.emissive.set(isHit ? PALETTE.amber : PALETTE.cyan);
        m.emissiveIntensity = isHit ? (found ? 5 : 1.2) : (c === active ? 0.25 : 0);
      });
    },
  };
}

export function ssd(o) {
  const root = new THREE.Group();
  root.add(mesh(new THREE.BoxGeometry(1.6, 0.03, 0.42), pcb(14, { repeat: [1, 0.26] })));
  const chips = [-0.42, 0.12].map((x, i) => {
    const m = new THREE.MeshStandardMaterial({ color: 0x0f1218, emissive: PALETTE.amber, emissiveIntensity: 0, roughness: 0.4 });
    root.add(mesh(new THREE.BoxGeometry(0.42, 0.05, 0.3), m, { pos: [x, 0.04, 0] }));
    root.add(mesh(new THREE.PlaneGeometry(0.3, 0.16), mat(0xffffff, { map: nandLabel(i ? 'NAND\n1TB' : 'NAND\n1TB'), roughness: 0.6 }), { pos: [x, 0.0651, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
    return m;
  });
  root.add(mesh(new THREE.BoxGeometry(0.22, 0.045, 0.22), mat(0x1a1f27, { roughness: 0.35 }), { pos: [0.52, 0.037, 0] }));
  for (let i = 0; i < 18; i++) if (i !== 4) root.add(mesh(new THREE.BoxGeometry(0.02, 0.031, 0.1), metal(PALETTE.gold), { pos: [-0.79, 0, -0.17 + i * 0.02], shadow: false }));
  root.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.032, 20, 1, false, Math.PI / 2, Math.PI), metal(PALETTE.gold), { pos: [0.8, 0, 0], rot: [0, 0, 0] }));
  return { root, update(lt) { chips.forEach((m, i) => { m.emissiveIntensity = o.active ? Math.max(0, Math.sin(lt * 9 + i * 2)) ** 6 * 1.15 : 0; }); } };
}

// adesivo do cubo: disco escuro com aro e "12V" (sem marca)
let fanSticker = null;
function fanStickerTexture() {
  fanSticker ??= canvasTexture(256, (c, s) => {
    c.fillStyle = '#20252d'; c.fillRect(0, 0, s, s);
    c.strokeStyle = '#8d99aa'; c.lineWidth = s * 0.035; c.beginPath(); c.arc(s / 2, s / 2, s * 0.4, 0, 7); c.stroke();
    c.strokeStyle = '#4d5868'; c.lineWidth = s * 0.012; c.beginPath(); c.arc(s / 2, s / 2, s * 0.32, 0, 7); c.stroke();
    c.fillStyle = '#c3ccd8'; c.font = `600 ${s * 0.16}px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('12V', s / 2, s * 0.5);
  });
  return fanSticker;
}

/**
 * Pás curvas de ventoinha (todas numa geometria só), em volta do eixo y, entre r0 e r1, com altura axial h.
 * Cada pá é uma superfície fina: varrida pra trás (curva) e torcida (ângulo de ataque), dos dois lados.
 */
function fanBladeGeometry(n, r0, r1, h, { sweep = 0.55, span = [0.55, 0.8], camber = 0.018 } = {}) {
  const S = 14, T = 10, pos = [], idx = [];
  for (let k = 0; k < n; k++) {
    const base = (k / n) * Math.PI * 2, o = pos.length / 3;
    for (let i = 0; i <= S; i++) {
      const s = i / S, r = r0 + (r1 - r0) * s, w = span[0] + (span[1] - span[0]) * s;
      for (let j = 0; j <= T; j++) {
        const t = j / T, a = base + sweep * s * s + (t - 0.5) * w;
        const y = (t - 0.5) * h * (1 - 0.25 * s) + camber * (1 - (2 * t - 1) ** 2);
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      }
    }
    for (let i = 0; i < S; i++) for (let j = 0; j < T; j++) {
      const a = o + i * (T + 1) + j, b = a + T + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function fanBlades(radius, n, color) {
  const g = new THREE.Group();
  // fosco: pá brilhante espelha a luz principal e vira um clarão em cima do cubo
  const bladeMat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: THREE.DoubleSide });
  g.add(mesh(fanBladeGeometry(n, radius * 0.36, radius * 0.97, radius * 0.3), bladeMat));
  // cubo: copo do rotor com o adesivo em cima
  const hubMat = wornMaterial(0x1c2027, 'rubber', { seed: 95, roughness: 0.55, normalScale: 0.15 });
  const cup = squircleLathe([[0, -radius * 0.17], [radius * 0.37, -radius * 0.17], [radius * 0.37, radius * 0.14], [radius * 0.355, radius * 0.165], [radius * 0.33, radius * 0.17], [0, radius * 0.17]], { n: 2, segments: 48 });
  g.add(mesh(cup, hubMat));
  g.add(mesh(new THREE.CircleGeometry(radius * 0.3, 40), new THREE.MeshStandardMaterial({ map: fanStickerTexture(), roughness: 0.7 }), { pos: [0, radius * 0.171, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  return g;
}

/**
 * Ventoinha de gabinete (120 mm, genérica).
 * Onde aparece: catálogo (cena 3), dentro da placa de vídeo (`gpu`, só o rotor). Planos prop e hero.
 * Identidade: moldura quadrada com as duas abas (em cima e embaixo) e os quatro furos de parafuso nos cantos, o
 *   anel em volta das pás, sete pás curvas e torcidas, cubo redondo com adesivo, e atrás os quatro braços que
 *   seguram o motor. Sem a moldura vira hélice de brinquedo; sem as pás curvas, um ralo.
 * Medidas de referência: 120 × 120 × 25 mm, furos a 105 mm, cubo de ~40 mm. Maior lado = 1 (1 × 0,21 × 1).
 * Centro na origem, eixo em y; a frente (o lado do adesivo, que sopra pra dentro do gabinete) pra +y.
 * Campos: rpm, spin_at (gira com aceleração a partir daí), blades (padrão 7), color (pás), glow (cor do anel de luz
 *   fino na borda de dentro; 0 desliga), frame (false: só o rotor, pra ventoinha embutida).
 * Âncoras: adesivo [0, 0.105, 0]; furo de cima à direita [0.4375, 0.105, -0.4375].
 */
export function fan(o) {
  const root = new THREE.Group();
  const R = 0.485, Ht = 0.21;
  if (o.frame !== false) {
    const frame = wornMaterial(0x1d2128, 'rubber', { seed: 93, roughness: 0.6, normalScale: 0.2, repeat: [2, 2] });
    // abas de cima e de baixo: quadrado de canto redondo com o furo grande e os quatro de parafuso
    const flangeShape = roundedRect(1, 1, 0.06), hp = 0.4375;
    flangeShape.holes.push(new THREE.Path().absarc(0, 0, R, 0, Math.PI * 2, true));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) flangeShape.holes.push(new THREE.Path().absarc(x * hp, z * hp, 0.022, 0, Math.PI * 2, true));
    const t = 0.03, flange = new THREE.ExtrudeGeometry(flangeShape, { depth: t - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 40 });
    flange.rotateX(-Math.PI / 2); flange.translate(0, -(t - 0.012) / 2, 0);
    for (const s of [-1, 1]) root.add(mesh(flange, frame, { pos: [0, s * (Ht / 2 - t / 2), 0] }));
    // parede redonda em volta das pás, entre as abas
    const wall = new THREE.LatheGeometry([[R, -Ht / 2 + t], [R + 0.012, -Ht / 2 + t], [R + 0.012, Ht / 2 - t], [R, Ht / 2 - t], [R, -Ht / 2 + t]].map(([x, y]) => new THREE.Vector2(x, y)), 72);
    root.add(mesh(wall, frame));
    // colunas dos parafusos nos cantos (o vão entre as abas é o que dá o perfil de ventoinha de lado)
    const post = new THREE.LatheGeometry([[0.022, -Ht / 2 + t], [0.045, -Ht / 2 + t], [0.045, Ht / 2 - t], [0.022, Ht / 2 - t], [0.022, -Ht / 2 + t]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) root.add(mesh(post, frame, { pos: [x * hp, 0, z * hp] }));
    // atrás: os quatro braços e o suporte do motor
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4 + 0.25, arm = mesh(new RoundedBoxGeometry(R - 0.17, 0.03, 0.035, 2, 0.01), frame);
      arm.position.set(Math.cos(a) * (R + 0.17) / 2, -Ht / 2 + 0.03, Math.sin(a) * (R + 0.17) / 2); arm.rotation.y = -a;
      root.add(arm);
    }
    root.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 40), frame, { pos: [0, -Ht / 2 + 0.03, 0] }));
  }
  const rotor = fanBlades(0.5, o.blades ?? 7, o.color ?? 0x2a2f38);
  root.add(rotor);
  // anel de luz opcional e sutil: filete fino na borda de dentro da aba da frente
  if (o.glow !== 0 && o.frame !== false) {
    root.add(mesh(new THREE.TorusGeometry(R - 0.004, 0.006, 8, 96), glow(o.glow ?? PALETTE.cyan, 0.9), { rot: [Math.PI / 2, 0, 0], pos: [0, Ht / 2 - 0.004, 0], shadow: false }));
  }
  const rps = (o.rpm ?? 900) / 60, spin = o.spin_at ?? 0;
  // gira com aceleração suave a partir de spin_at (ângulo = integral da velocidade)
  return { root, update(lt) { const u = Math.max(0, lt - spin), ramp = 0.6; const ang = u < ramp ? 0.5 * u * u / ramp : u - ramp / 2; rotor.rotation.y = -ang * rps * Math.PI * 2; } };
}

/**
 * Placa de vídeo de duas ventoinhas (genérica, sem marca).
 * Onde aparece: catálogo (cena 4); episódios de jogo/gráfico. Planos prop e hero, deitada e inclinada pra câmera.
 * Identidade: carcaça escura com dois furos redondos e as ventoinhas dentro, as aletas do dissipador aparecendo pela
 *   lateral, a faixa de luz na borda, a placa verde embaixo com os contatos dourados do encaixe, e o suporte de metal
 *   com as portas de vídeo na ponta. Sem as aletas e o suporte vira uma caixa com ventiladores.
 * Medidas de referência: ~270 × 40 × 120 mm (duas fendas). Aqui 2,0 × 0,3 × 0,9 (mesmo tamanho de antes).
 * Centro da placa na origem, ventoinhas pra +y, suporte em -x, contatos do encaixe em -z.
 * Campos: rpm, spin_at, glow (cor da faixa).
 * Âncoras: ventoinha da esquerda [-0.48, 0.25, 0]; faixa de luz [0, 0.25, 0.43]; portas [-1.02, 0.12, 0].
 */
export function gpu(o) {
  const root = new THREE.Group();
  root.add(mesh(new RoundedBoxGeometry(2.0, 0.05, 0.9, 2, 0.008), pcb(21, { repeat: [1, 0.45] })));
  // placa traseira de metal escuro
  root.add(mesh(new RoundedBoxGeometry(1.96, 0.012, 0.86, 2, 0.004), metal(0x2a3038, { roughness: 0.55 }), { pos: [0, -0.032, 0] }));
  const shell = wornMaterial(0x1d2229, 'rubber', { seed: 101, roughness: 0.55, normalScale: 0.2, repeat: [3, 1.4] });
  // carcaça: tampa com os dois furos redondos (as ventoinhas ficam dentro) e as tampas das pontas
  const top = roundedRect(1.95, 0.86, 0.06);
  for (const x of [-0.48, 0.48]) top.holes.push(new THREE.Path().absarc(x, 0, 0.415, 0, Math.PI * 2, true));
  const topGeo = new THREE.ExtrudeGeometry(top, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 48 });
  topGeo.rotateX(-Math.PI / 2);
  root.add(mesh(topGeo, shell, { pos: [0, 0.222, 0] }));
  for (const x of [-0.48, 0.48]) root.add(mesh(new THREE.TorusGeometry(0.415, 0.012, 10, 72), shell, { pos: [x, 0.236, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) root.add(mesh(new RoundedBoxGeometry(0.04, 0.2, 0.86, 2, 0.012), shell, { pos: [s * 0.955, 0.13, 0] }));
  // dissipador: aletas finas de alumínio, à vista pela lateral (uma geometria, muitas instâncias)
  const finCount = 64, fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.075, 0.82), metal(0xa6afba, { roughness: 0.45 }), finCount);
  const d = new THREE.Object3D();
  for (let i = 0; i < finCount; i++) { d.position.set(-0.91 + (i * 1.82) / (finCount - 1), 0.07, 0); d.updateMatrix(); fins.setMatrixAt(i, d.matrix); }
  fins.instanceMatrix.needsUpdate = true; fins.castShadow = fins.receiveShadow = true; fins.userData.noProbe = true;
  root.add(fins);
  // dois tubos de calor de cobre atravessando as aletas
  for (const z of [-0.18, 0.18]) root.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.84, 16), metal(PALETTE.copper, { roughness: 0.4 }), { pos: [0, 0.09, z], rot: [0, 0, Math.PI / 2] }));
  // faixa de luz na borda da frente (filete comprido: abaixo do limiar)
  root.add(mesh(new RoundedBoxGeometry(1.8, 0.012, 0.02, 1, 0.005), glow(o.glow ?? PALETTE.amber, 1.1), { pos: [0, 0.236, 0.425], shadow: false }));
  // ventoinhas embutidas (só o rotor)
  const fans = [-0.48, 0.48].map((x) => { const f = fan({ rpm: o.rpm ?? 1400, glow: 0, spin_at: o.spin_at, frame: false }); f.root.scale.setScalar(0.8); f.root.position.set(x, 0.17, 0); root.add(f.root); return f; });
  // contatos dourados do encaixe (com o chanfro do lado mais curto)
  const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.052, 0.06), metal(PALETTE.gold, { roughness: 0.3 }), 26);
  for (let i = 0, n = 0; i < 27; i++) { if (i === 6) continue; d.position.set(-0.8 + i * 0.045, 0, -0.47); d.updateMatrix(); pads.setMatrixAt(n++, d.matrix); }
  pads.instanceMatrix.needsUpdate = true; pads.userData.noProbe = true;
  root.add(pads);
  // suporte de metal na ponta, com as portas de vídeo
  const bracket = new THREE.Group(); bracket.position.set(-1.015, 0.115, 0);
  bracket.add(mesh(new RoundedBoxGeometry(0.014, 0.3, 0.98, 2, 0.004), metal(0xc3cad3, { roughness: 0.4 })));
  const port = mat(0x0b0d10, { roughness: 0.7 });
  for (const [z, w] of [[-0.3, 0.13], [-0.1, 0.1], [0.08, 0.1], [0.26, 0.1]]) bracket.add(mesh(new RoundedBoxGeometry(0.02, 0.06, w, 1, 0.008), port, { pos: [-0.004, 0.02, z] }));
  for (let i = 0; i < 7; i++) bracket.add(mesh(new RoundedBoxGeometry(0.018, 0.025, 0.05, 1, 0.008), port, { pos: [-0.003, -0.09, -0.3 + i * 0.1] }));
  root.add(bracket);
  return { root, update(lt) { fans.forEach((f) => f.update(lt)); } };
}

// prato: espelho com as trilhas concêntricas na rugosidade e um setor um pouco mais fosco (deixa ver o giro)
let hddMaps = null;
function hddTextures() {
  if (hddMaps) return hddMaps;
  const platterRough = roughnessCanvas(1024, 0.13, (g, s) => {
    for (let r = 0.2; r < 0.5; r += 0.012) { g.strokeStyle = `rgba(255,255,255,${0.05 + hash(r * 99) * 0.08})`; g.lineWidth = s * 0.003; g.beginPath(); g.arc(s / 2, s / 2, r * s, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.moveTo(s / 2, s / 2); g.arc(s / 2, s / 2, s * 0.5, 0.2, 0.75); g.closePath(); g.fill();
  });
  // tampa: parafusos em volta, o do eixo e o do braço, e o ressalto em volta do prato (relevo em mapa normal)
  const lidNormal = normalFromHeight(1024, (g, s) => {
    const W = 1.016, L = 1.47, px = (x) => (x / W + 0.5) * s, pz = (z) => (z / L + 0.5) * s;
    g.strokeStyle = '#c8c8c8'; g.lineWidth = s * 0.012; g.beginPath(); g.ellipse(px(0), pz(-0.2), (0.49 / W) * s, (0.49 / L) * s, 0, 0, 7); g.stroke();
    const screw = (x, z, r = 0.022) => { g.fillStyle = '#e8e8e8'; g.beginPath(); g.ellipse(px(x), pz(z), (r / W) * s, (r / L) * s, 0, 0, 7); g.fill(); g.fillStyle = '#404040'; g.fillRect(px(x) - s * 0.012, pz(z) - s * 0.002, s * 0.024, s * 0.004); };
    for (const [x, z] of [[-0.46, -0.69], [0.46, -0.69], [-0.46, 0.69], [0.46, 0.69], [-0.47, 0.25], [0.47, 0.05]]) screw(x, z);
    screw(0, -0.2, 0.03); screw(0.33, 0.47, 0.03);
  }, 4);
  hddMaps = { platterRough, lidNormal };
  return hddMaps;
}
let hddLabel = null;
function hddLabelTexture() {
  hddLabel ??= canvasTexture(512, (c, s) => {
    c.fillStyle = '#d9dde2'; c.fillRect(0, 0, s, s);
    c.fillStyle = '#2b3445'; c.fillRect(0, 0, s, s * 0.16);
    c.fillStyle = '#e8edf3'; c.font = `700 ${s * 0.09}px "Space Grotesk", sans-serif`; c.textBaseline = 'middle'; c.fillText('3.5" HDD', s * 0.06, s * 0.08);
    c.fillStyle = '#1d2430'; c.font = `700 ${s * 0.2}px "Space Grotesk", sans-serif`; c.fillText('2 TB', s * 0.06, s * 0.36);
    c.font = `500 ${s * 0.06}px "JetBrains Mono", monospace`; c.fillStyle = '#4a5566';
    ['7200 RPM  SATA', 'S/N 0000-CZ-0042', '+5V 0.6A  +12V 0.5A'].forEach((t, i) => c.fillText(t, s * 0.06, s * (0.58 + i * 0.1)));
    for (let i = 0; i < 34; i++) { c.fillStyle = '#1d2430'; c.fillRect(s * (0.06 + i * 0.026), s * 0.88, s * (hash(i) > 0.5 ? 0.014 : 0.007), s * 0.08); }
  });
  return hddLabel;
}

/**
 * HD de 3,5" (genérico, sem marca).
 * Onde aparece: catálogo (cena 5); episódio de armazenamento/lixeira. Planos prop e macro (aberto, de cima).
 * Identidade: caixa de alumínio fundido com a tampa escovada, parafusos e etiqueta; aberto (`cutaway`), o prato
 *   espelhado com o eixo no meio, o braço triangular de inox que sai do canto com a cabeça na ponta, o ímã em forma
 *   de feijão atrás do braço e a rampa onde a cabeça estaciona. Sem o braço vira toca-discos sem agulha; sem a
 *   caixa, um CD.
 * Medidas de referência: 101,6 × 26,1 × 147 mm, prato de 95 mm. Aqui 1 unidade = 100 mm (1,016 × 0,26 × 1,47,
 *   o mesmo tamanho de antes na cena); centro na origem, tampa pra +y, conector pra +z.
 * Campos: rpm (padrão 120: devagar, pra ler; 5400 ou 7200 vira borrão), seek_at (o braço sai da rampa e passa a
 *   buscar trilhas; a cabeça acende quando assenta), cutaway (tira a tampa e mostra o prato e o braço).
 * Âncoras: eixo [0, 0.04, -0.2]; cabeça em repouso [0.43, 0.03, 0.04]; ímã [0.45, 0.08, 0.6]; etiqueta [0, 0.13, 0.25].
 */
export function hdd(o) {
  const root = new THREE.Group();
  const W = 1.016, L = 1.47, Hb = 0.26, wall = 0.03, yFloor = -0.08, yTop = 0.105;
  const maps = hddTextures();
  const cast = wornMaterial(0x7d8793, 'rubber', { seed: 97, metalness: 0.6, roughness: 0.62, normalScale: 0.25 });
  // base: fundo e as quatro paredes de alumínio fundido (aberto, dá pra ver por dentro)
  root.add(mesh(slab(W, L, 0.06, 0.04, 0.012), cast, { pos: [0, -Hb / 2 + 0.03, 0], rot: [-Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) {
    root.add(mesh(new RoundedBoxGeometry(wall, yTop - yFloor + 0.06, L, 2, 0.008), cast, { pos: [s * (W / 2 - wall / 2), (yTop + yFloor - 0.06) / 2, 0] }));
    root.add(mesh(new RoundedBoxGeometry(W, yTop - yFloor + 0.06, wall, 2, 0.008), cast, { pos: [0, (yTop + yFloor - 0.06) / 2, s * (L / 2 - wall / 2)] }));
  }
  root.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.004, 64), mat(0x5d6672, { roughness: 0.7 }), { pos: [0, yFloor + 0.002, -0.2], shadow: false }));
  // conector SATA atrás
  root.add(mesh(new RoundedBoxGeometry(0.34, 0.06, 0.03, 2, 0.006), mat(0x14181f, { roughness: 0.5 }), { pos: [-0.2, -0.09, L / 2 + 0.012] }));
  // prato espelhado, girando, com o grampo e os parafusos do eixo
  const platter = new THREE.Group(); platter.position.set(0, 0, -0.2);
  platter.add(mesh(new THREE.CylinderGeometry(0.475, 0.475, 0.012, 128), new THREE.MeshPhysicalMaterial({ color: 0xe2e7ee, metalness: 1, roughness: 1, roughnessMap: maps.platterRough, envMapIntensity: 3 })));
  const hub = metal(0xc9d1dc, { roughness: 0.25 });
  platter.add(mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.03, 48), hub, { pos: [0, 0.02, 0] }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; platter.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 12), metal(0x6f7884), { pos: [Math.cos(a) * 0.08, 0.037, Math.sin(a) * 0.08] })); }
  root.add(platter);
  // rampa de estacionar, na borda do prato
  root.add(mesh(new RoundedBoxGeometry(0.06, 0.05, 0.12, 2, 0.01), mat(0x1d2229, { roughness: 0.5 }), { pos: [0.47, 0.005, 0.08] }));
  // braço: triângulo de inox do eixo até a ponta, suspensão fina e a cabeça; atrás, a bobina
  const P = new THREE.Vector3(0.33, 0, 0.47), S = new THREE.Vector3(0, 0, -0.2), La = 0.5;
  const arm = new THREE.Group(); arm.position.set(P.x, 0.03, P.z);
  const steel = metal(0xd3d9e1, { roughness: 0.26, envMapIntensity: 2 });
  const tri = new THREE.Shape(); tri.moveTo(0, -0.085); tri.lineTo(La - 0.14, -0.022); tri.lineTo(La - 0.14, 0.022); tri.lineTo(0, 0.085); tri.closePath();
  tri.holes.push(new THREE.Path().absarc(0.16, 0, 0.03, 0, Math.PI * 2, true));
  const triGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  triGeo.rotateX(-Math.PI / 2);
  arm.add(mesh(triGeo, steel));
  arm.add(mesh(new RoundedBoxGeometry(0.15, 0.004, 0.03, 1, 0.002), steel, { pos: [La - 0.075, -0.004, 0] }));
  const head = new THREE.MeshStandardMaterial({ color: 0x1b2333, emissive: PALETTE.cyan, emissiveIntensity: 0, roughness: 0.4 });
  arm.add(mesh(new RoundedBoxGeometry(0.03, 0.014, 0.024, 1, 0.003), head, { pos: [La, -0.012, 0] }));
  // pivô (rolamento) e a bobina atrás, que mexe com o braço
  arm.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 32), metal(0x9aa4b0, { roughness: 0.3 }), { pos: [0, 0.01, 0] }));
  const coilShape = new THREE.Shape(); coilShape.absarc(0, 0, 0.2, Math.PI - 0.5, Math.PI + 0.5, false); coilShape.absarc(0, 0, 0.07, Math.PI + 0.5, Math.PI - 0.5, true);
  const coilGeo = new THREE.ExtrudeGeometry(coilShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 24 });
  coilGeo.rotateX(-Math.PI / 2);
  arm.add(mesh(coilGeo, metal(PALETTE.copper, { roughness: 0.45 }), { pos: [0, -0.004, 0] }));
  root.add(arm);
  const d0 = S.clone().sub(P), theta0 = Math.atan2(-d0.z, d0.x); // braço apontando pro eixo
  // ímã do atuador: placa em feijão por cima da bobina, presa na base
  const magShape = new THREE.Shape(); magShape.absarc(0, 0, 0.27, Math.PI - 1.0, Math.PI + 0.5, false); magShape.absarc(0, 0, 0.09, Math.PI + 0.5, Math.PI - 1.0, true);
  const magGeo = new THREE.ExtrudeGeometry(magShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3, curveSegments: 32 });
  magGeo.rotateX(-Math.PI / 2);
  const mag = mesh(magGeo, metal(0xa7b0bb, { roughness: 0.4 }), { pos: [P.x, 0.06, P.z] });
  mag.rotation.y = theta0 + 0.4;
  root.add(mag);
  // tampa: alumínio escovado com parafusos em relevo e a etiqueta
  if (!o.cutaway) {
    // tampa grande e plana virada pra luz: metal fosco, senão vira um clarão
    const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xa2aab4, metalness: 0.9, roughness: 0.64, normalMap: maps.lidNormal, normalScale: new THREE.Vector2(0.8, 0.8) });
    const lid = slab(W - 0.004, L - 0.004, 0.025, 0.04, 0.008);
    planarUV(lid, W, L);
    root.add(mesh(lid, lidMat, { pos: [0, yTop + 0.0125, 0], rot: [-Math.PI / 2, 0, 0] }));
    root.add(mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: hddLabelTexture(), roughness: 0.6 }), { pos: [0, yTop + 0.0255, 0.33], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  }
  const rps = (o.rpm ?? 120) / 60;
  return {
    root,
    update(lt) {
      platter.rotation.y = -lt * rps * Math.PI * 2;
      // busca: o braço sai da rampa e salta entre trilhas, com assentamento suave
      const seek = o.seek_at ?? 1, k = Math.max(0, lt - seek), step = Math.floor(k / 0.9);
      const b0 = step === 0 ? 0.74 : 0.08 + hash(step + 3) * 0.5, b1 = 0.08 + hash(step + 4) * 0.5, f = smooth(((k % 0.9) - 0.1) / 0.25);
      arm.rotation.y = theta0 + (lt < seek ? 0.74 : lerp(b0, b1, f));
      head.emissiveIntensity = lt >= seek && f > 0.95 ? 2.6 : 0;
    },
  };
}
