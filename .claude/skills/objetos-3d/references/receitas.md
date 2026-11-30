# Receitas

Código testado no Three.js da versão do projeto (r187). Imports relativos a `engine/src/prefabs/`.
`slab`, `roundedRect`, `planarUV`, `canvasScreen`, `normalFromHeight` e `roughnessCanvas` já existem em
`detail.js`: importe de lá (`import { slab, normalFromHeight } from './detail.js'`). As versões abaixo são
pra entender o que elas fazem. Exemplo completo de modelo bem acabado: `router` em `everyday.js`.

## Esqueleto de um prefab

```js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PALETTE, mat, metal, glow, mesh, smooth, ramp, hash } from '../util.js';
import { wornMaterial } from '../sim/gen.js';

/**
 * Roteador genérico (sem marca).
 * Onde: ep04_microondas e ep17_wifi, planos hero e prop.
 * Identidade: caixa baixa e larga, 2 a 4 antenas pra cima, fileira de LEDs na frente, pés de borracha.
 * Medidas de referência: ~230 × 150 × 35 mm, antenas ~160 mm.
 * Base em y = 0, frente pra +z, maior lado = 1.
 * Campos: antennas (2..4), on_at (os LEDs acendem), traffic (0..1, pisca mais rápido).
 * Âncoras: LEDs em [0, 0.12, 0.33]; ponta da antena esquerda em [-0.38, 0.85, -0.2].
 */
export function router(o) {
  const root = new THREE.Group();
  // ... formas, materiais
  return {
    root,
    update(lt) {
      // função pura de lt: nada de estado entre chamadas
    },
  };
}
```

Registrar: `REGISTRY` em `index.js`, `PREFABS` em `shared/catalog.js`, `make schema`, linha em `docs/roteiro.md`.

## Forma arredondada (celular, cartão, controle, tampa)

Retângulo com cantos redondos extrudado com bevel: aresta macia que pega luz, frente plana pra tela.

```js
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

/** Placa de w × h × d centrada na origem, cantos de raio r, aresta chanfrada de b. Frente em +z. */
export function slab(w, h, d, r, b = Math.min(d * 0.3, r * 0.5)) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, h - 2 * b, Math.max(1e-3, r - b)), {
    depth: Math.max(1e-4, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b,
    bevelSegments: 5, curveSegments: 14,
  });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return g; // não chame computeVertexNormals: a geometria é não indexada e as normais virariam facetadas
}
```

Celular de referência (~147 × 71 × 8 mm, maior lado = 1), testado no motor (bancada e vazio, lê como
celular no plano `hero`, sem estourar o bloom). O `scr` vem da receita "Tela desenhada em canvas", abaixo.
É ponto de partida: ainda faltam botões laterais, lentes na ilha e desgaste.

```js
const body = mesh(slab(0.48, 1, 0.075, 0.075),
  new THREE.MeshPhysicalMaterial({ color: 0xb9c2cc, metalness: 1, roughness: 0.34, anisotropy: 0.7 }));
const glass = mesh(slab(0.455, 0.975, 0.006, 0.065),                       // vidro encostado na frente do corpo
  new THREE.MeshPhysicalMaterial({ color: 0x040507, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
  { pos: [0, 0, 0.0405] });
const content = mesh(new THREE.PlaneGeometry(0.43, 0.93),                   // o conteúdo da tela, logo à frente do vidro
  new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: scr.tex, emissiveIntensity: 1.1, roughness: 0.1 }),
  { pos: [0, 0, 0.044], shadow: false });
const island = mesh(slab(0.17, 0.17, 0.02, 0.05), metal(0x2a3038), { pos: [-0.12, 0.38, -0.047] }); // ilha de câmera atrás
```

Para caixas simples (roteador, micro-ondas): `new RoundedBoxGeometry(w, h, d, 4, raio)`.

## Relevo sem geometria: frestas, parafusos, grade, texto

O detalhe terciário vai na textura. Desenhe a altura em canvas (cinza 50% é plano, preto é fundo, branco é
alto) e `normalFromHeight` transforma em mapa normal. Testado no `router`:

```js
const normal = normalFromHeight(1024, (g, s) => {
  g.fillStyle = '#000';
  for (let i = 0; i < 14; i++) g.fillRect(s * 0.12 + i * s * 0.054, s * 0.2, s * 0.022, s * 0.3); // grade
  g.fillRect(0, s * 0.62, s, s * 0.008);                                                        // fresta
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(s * 0.08, s * 0.08, s * 0.018, 0, 7); g.fill();                          // parafuso
}, 4);
const rough = roughnessCanvas(512, 0.6, (g, s) => {                                             // marca de dedo
  g.fillStyle = 'rgba(60,60,60,0.35)'; g.beginPath(); g.ellipse(s * 0.6, s * 0.4, s * 0.12, s * 0.07, 0.4, 0, 7); g.fill();
});
const body = new THREE.MeshPhysicalMaterial({ color: 0x1d222b, roughness: 1, roughnessMap: rough, normalMap: normal,
  normalScale: new THREE.Vector2(1.2, 1.2), clearcoat: 0.25, clearcoatRoughness: 0.4 });
```

- Gere os mapas **uma vez por tipo** (variável no módulo, como `routerMaps` no `router`), não por objeto.
- O `RoundedBoxGeometry` repete o UV em cada face: o relevo aparece em todas. Pra relevo só em cima, use
  uma tampa separada (`slab` deitado) com o mapa só nela, ou `planarUV`.
- Texto em relevo: `g.font = ...; g.fillText(...)` em branco no mesmo canvas de altura.

## Revolução (botão, lente, fone, pé de borracha)

```js
// perfil (raio, altura) de baixo pra cima, girado em torno de y
const pts = [[0, 0], [0.09, 0], [0.1, 0.01], [0.1, 0.03], [0.085, 0.045], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y));
const lens = new THREE.LatheGeometry(pts, 48);
```

## Tela desenhada em canvas

```js
function canvasScreen(px = 1024, aspect = 2.05) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * aspect);
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = null;
  return {
    tex, W: cv.width, H: cv.height,
    /** Só redesenha quando a chave muda. A chave tem que ser quantizada (inteiro, texto). */
    draw(key, paint) { if (key === last) return; last = key; paint(ctx, cv.width, cv.height); tex.needsUpdate = true; },
  };
}

const scr = canvasScreen(); // o material do conteúdo está na receita do celular, acima:
// emissiveIntensity 1.1 fica abaixo do limiar do bloom; só o conteúdo claro brilha um pouco

// no update:
const pct = Math.round(15 + 65 * smooth((lt - 0.2) / 1.4));
scr.draw(`bat${pct}`, (c, W, H) => {
  c.fillStyle = '#05080d'; c.fillRect(0, 0, W, H);
  c.font = `700 ${W * 0.22}px "Space Grotesk"`; c.textAlign = 'center'; c.fillStyle = '#f8fafc';
  c.fillText(`${pct}%`, W / 2, H * 0.45);
});
```

Fontes disponíveis no motor: "Space Grotesk" (500, 700) e "JetBrains Mono" (500, 600). Texto na tela
precisa ter pelo menos ~6% da largura da tela pra ler no plano `prop`.

Ponha o conteúdo num `PlaneGeometry` à frente do vidro, como na receita do celular. Não use o `emissiveMap`
direto no `slab`: o UV do `ExtrudeGeometry` sai das coordenadas x, y da forma e o canvas fica esticado e
repetido nas bordas.

## Dobradiça (porta, tampa)

```js
const hinge = new THREE.Group();
hinge.position.set(-W / 2, 0, D / 2);         // o eixo fica na borda da porta
root.add(hinge);
hinge.add(mesh(doorGeo, doorMat, { pos: [W / 2, 0, 0] })); // a porta pendurada no eixo

// update:
const open = smooth((lt - (o.open_at ?? 1)) / 0.45);
hinge.rotation.y = -open * 1.9;               // abre ~110°
```

## LED que pisca, sem estado

```js
const ledMat = glow(PALETTE.cyan, 0);         // um material por LED que pisca diferente
// update:
const on = lt >= (o.on_at ?? 0) ? 1 : 0;
const blink = Math.floor(lt * (3 + 9 * (o.traffic ?? 0)) + hash(i) * 7) % 2;
ledMat.emissiveIntensity = on * (1.5 + 2.5 * blink); // ponto pequeno: pode passar do limiar e brilhar
```

## Muitas peças iguais

```js
const im = new THREE.InstancedMesh(geo, material, n);
const d = new THREE.Object3D();
for (let i = 0; i < n; i++) { d.position.set(x(i), y(i), 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
im.instanceMatrix.needsUpdate = true;
im.castShadow = im.receiveShadow = true;
im.userData.noProbe = true; // sem isso o verificador de fluidez trata as peças como partículas
```

Cor por instância: `im.setColorAt(i, cor)` e `im.instanceColor.needsUpdate = true`. Pra cor que acende
(emissiva por instância), veja como `env/memoria.js` multiplica o emissivo pela cor da instância.

## Materiais

| Superfície | Material |
|---|---|
| Plástico fosco (roteador, controle) | `wornMaterial(cor, 'rubber', { roughness: 0.75, normalScale: 0.35 })` |
| Plástico brilhante | `new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 })` |
| Alumínio escovado | `new THREE.MeshPhysicalMaterial({ color: 0xb9c2cc, metalness: 1, roughness: 0.34, anisotropy: 0.7 })` (se o brilho alongado não aparecer, use `roughnessMap` com listras finas em canvas) |
| Metal pintado (micro-ondas, gabinete) | `wornMaterial(cor, 'paint', { metalness: 0.2, roughness: 0.6 })` |
| Borracha (pé, cabo) | `wornMaterial(0x1b1f26, 'rubber', { roughness: 0.95 })` |
| Madeira | `wornMaterial(cor, 'wood', { repeat: [2, 1] })` |
| Vidro de tela | o `glass` da receita de tela |
| Vidro comum (porta, lente) | `new THREE.MeshPhysicalMaterial({ color: 0xdfe8f0, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false })` |
| Placa de circuito | `pcb(seed)` de `common.js` |
| Contato, trilha | `metal(PALETTE.copper)`, `metal(PALETTE.gold)` |
| Luz pequena (LED) | `glow(cor, 2..7)` |

Cor base: nunca `0x000000` nem `0xffffff`. Preto de plástico: `PALETTE.plastic` (0x14181f). Branco de
eletrodoméstico: ~`0xd9dde2`.

## Cutaway (mostrar o que tem dentro)

Como no `key`: carcaça em `MeshStandardMaterial` transparente (`opacity` 0,12 a 0,2, `depthWrite: false`,
`shadow: false` no `mesh`) e as peças internas opacas. Ative por um campo `cutaway: true`, pra o mesmo
objeto servir nos dois usos.
