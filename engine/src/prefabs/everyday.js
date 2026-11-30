// Objetos do dia a dia: o que a pessoa reconhece no quadro 0 (celular, roteador, controle...).
// Padrão de qualidade e processo: .claude/skills/objetos-3d. Ferramentas: ./detail.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PALETTE, mat, glow, mesh, hash } from '../util.js';
import { normalFromHeight, roughnessCanvas } from './detail.js';

let routerMaps = null;

/**
 * Roteador Wi-Fi genérico, sem marca.
 * Identidade: caixa baixa e larga de plástico escuro, antenas finas pra cima, fileira de LEDs na frente,
 * grade de ventilação em cima. Referência: ~230 × 35 × 150 mm, antenas ~160 mm.
 * Base em y = 0, frente pra +z, maior lado = 1.
 * Campos: antennas (2 a 4, padrão 4), on_at (LEDs acendem), traffic (0..1: pisca mais rápido), tilt (abre as antenas).
 * Âncoras: LEDs em [0, 0.1, 0.34]; ponta da 1ª antena em [-0.36, 0.78, -0.28].
 */
export function router(o) {
  const root = new THREE.Group();
  routerMaps ??= {
    normal: normalFromHeight(1024, (g, s) => {
      g.fillStyle = '#000';
      for (let i = 0; i < 14; i++) g.fillRect(s * 0.12 + i * s * 0.054, s * 0.2, s * 0.022, s * 0.3); // ventilação
      g.fillRect(0, s * 0.62, s, s * 0.008);                                                        // fresta da tampa
      g.fillStyle = '#fff';
      [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92]].forEach(([x, y]) => { g.beginPath(); g.arc(s * x, s * y, s * 0.018, 0, 7); g.fill(); });
    }, 4),
    rough: roughnessCanvas(512, 0.6, (g, s) => {
      g.fillStyle = 'rgba(60,60,60,0.35)'; g.beginPath(); g.ellipse(s * 0.6, s * 0.4, s * 0.12, s * 0.07, 0.4, 0, 7); g.fill(); // marca de dedo
    }),
  };
  const body = new THREE.MeshPhysicalMaterial({
    color: o.color ?? 0x1d222b, roughness: 1, roughnessMap: routerMaps.rough, normalMap: routerMaps.normal,
    normalScale: new THREE.Vector2(1.2, 1.2), clearcoat: 0.25, clearcoatRoughness: 0.4,
  });
  root.add(mesh(new RoundedBoxGeometry(1, 0.16, 0.66, 4, 0.04), body, { pos: [0, 0.08, 0] }));
  // pés de borracha
  [[-0.42, -0.26], [0.42, -0.26], [-0.42, 0.26], [0.42, 0.26]].forEach(([x, z]) =>
    root.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.012, 20), mat(0x0d0f13, { roughness: 0.95 }), { pos: [x, 0.006, z] })));
  const n = Math.max(2, Math.min(4, o.antennas ?? 4)), tilt = o.tilt ?? 0.12;
  const antMat = mat(0x1a1e25, { roughness: 0.7 });
  for (let i = 0; i < n; i++) {
    const a = new THREE.Group();
    a.position.set(-0.36 + (i * 0.72) / (n - 1), 0.16, -0.28);
    a.rotation.z = (i - (n - 1) / 2) * tilt;
    a.add(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 20), antMat, { pos: [0, 0.02, 0] })); // articulação
    a.add(mesh(new THREE.CapsuleGeometry(0.022, 0.52, 6, 16), antMat, { pos: [0, 0.3, 0] }));
    root.add(a);
  }
  const leds = [];
  for (let i = 0; i < 5; i++) {
    const m = glow(i < 4 ? PALETTE.cyan : PALETTE.amber, 0);
    leds.push(m);
    root.add(mesh(new THREE.SphereGeometry(0.012, 16, 12), m, { pos: [-0.3 + i * 0.08, 0.1, 0.331], shadow: false }));
  }
  const onAt = o.on_at ?? 0, traffic = o.traffic ?? 0.3;
  return {
    root,
    update(lt) {
      const on = lt >= onAt ? 1 : 0;
      leds.forEach((m, i) => {
        // o LED de energia (âmbar) fica fixo; os de dados piscam, mais rápido com mais tráfego
        const blink = i === 4 ? 1 : Math.floor(lt * (2 + 10 * traffic) + hash(i + 1) * 7) % 2;
        m.emissiveIntensity = on * (i === 4 ? 2.2 : 1.2 + 1.8 * blink);
      });
    },
  };
}
