# ep01_tecla — notas do roteiro (v2)

Reescrito em 2026-11-28 com a skill `roteiro-retencao`. O roteiro antigo (v1) está no histórico do git
(commit `fc54771` e anteriores), e o áudio dele foi pra `audio/v1_antigo/`.

## O que mudou em relação à v1

| | v1 | v2 |
|---|---|---|
| Gancho | "Seu teclado nunca avisa que você apertou." | "Seu teclado não sabe que letra você apertou." |
| Payoff | "E o teclado? Continua quieto, esperando o PC perguntar." | "Quem escreve é o PC. Na tabela americana, seu cê-cedilha vira ponto e vírgula." |
| Duração | 40,3 s (áudio real) | ~32,8 s (estimada) |
| Palavras | 90 | 73 |
| `make retention` | 92 (com áudio: duração 11/15, ritmo 6/10) | 100 (estimado, sem áudio; o ritmo só é medido depois do `make voice`) |

A v1 respondia "quem avisa quem". A v2 responde "quem escolhe a letra", e o fim cai numa coisa que quase
todo brasileiro já viu: o Ç saindo como `;` com o teclado no layout americano. O "PC pergunta" continua,
numa cena curta de 4 s.

## Fontes

- **A tecla manda posição, não letra.** HID Usage Tables (USB-IF), página Keyboard/Keypad: "the closest
  equivalent key position should be used, so that a keyboard may be modified for a different language by
  simply printing different keycaps" (o exemplo do próprio texto: o Z alemão manda o código do Y americano).
  https://www.usb.org/sites/default/files/documents/hut1_12v2.pdf
  (trecho reproduzido em https://docs.rs/objc2-ui-kit/0.3.2/objc2_ui_kit/struct.UIKeyboardHIDUsage.html)
- **A = 4, `;` = 51 (0x33).** Mesma tabela, página 0x07: `0x04 Keyboard a and A`, `0x05 b and B`,
  `0x06 c and C`, `0x33 Keyboard ; and :`. Lista: https://web.mit.edu/freebsd/head/share/misc/usb_hid_usages
- **O Ç do ABNT2 fica onde o americano tem o `;`**, então com o sistema no layout americano ele sai `;`.
  https://valorfinal.com.br/guia/configurar-teclado-abnt2 (e o mapa `br abnt2` do xkb: a tecla AC10 é
  `ccedilla` no br e `semicolon` no us).
- **107 teclas no ABNT2 completo** (104 no americano). É o número de fato do mercado, não uma norma:
  https://valorfinal.com.br/teste-de-teclado
- **Matriz:** o controlador energiza uma coluna por vez e lê as linhas; o cruzamento fechado diz qual
  tecla foi. https://en.wikipedia.org/wiki/Keyboard_matrix_circuit
- **O PC pergunta:** USB é um barramento por consulta; o controlador do PC inicia toda transferência e o
  teclado só responde ao pedido (sem novidade, responde NAK). Intervalo de 1 a 255 ms, definido pelo
  teclado. https://wiki.osdev.org/Universal_Serial_Bus · https://www.keil.com/support/man/docs/rlarm/rlarm_usb_trans_interrupt.htm
- **O processador larga tudo:** quando a resposta chega, o controlador USB gera uma interrupção, e o núcleo
  que a recebe para o que estava fazendo pra rodar o driver. É simplificação: é um núcleo, não o chip inteiro.

### Simplificações que eu assumo

- "Dois contatos se encostam" vale pra teclado mecânico e de membrana (a maioria). Teclado óptico, de efeito
  Hall e capacitivo não têm contato. Ficam de fora.
- "Seu teclado não sabe que letra você apertou": o firmware sabe a *posição* (e a tabela chama o código 4 de
  "a and A" por convenção americana), mas não sabe que letra está impressa nem que letra vai sair. Quem decide
  é o layout escolhido no sistema. Dá pra defender palavra por palavra.
- "O PC pergunta" vale pro USB (quase todo teclado hoje). Teclado PS/2 avisa sozinho. Ficou fora do roteiro.
- "A tabela" junta duas: driver (código → tecla) e layout (tecla → caractere). Pro vídeo, é uma tabela só.
- "Mas qual das 107?" vale pro ABNT2 completo; notebook tem menos, por isso o contador diz "teclas num ABNT2".

## Ganchos (0 a 3 em cada critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Soma |
|---|---|---|---|---|---|---|---|---|
| 1 | contradição | Seu teclado não sabe que letra você apertou. | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | contradição | Seu teclado nunca avisa que você apertou. (v1) | 3 | 3 | 3 | 2 | 2 | 13 |
| 3 | consequência visível | É por isso que seu Ç vira ponto e vírgula. | 2 | 3 | 3 | 3 | 2 | 13 |
| 4 | número absurdo | Pro seu teclado, a letra A é o número quatro. | 2 | 2 | 3 | 3 | 2 | 12 |
| 5 | número absurdo | Seu PC pergunta pro teclado centenas de vezes por segundo. | 1 | 2 | 2 | 3 | 2 | 10 |

- **1** ganhou: 8 palavras, o Nibble aperta o A e o A aparece na tela, então a contradição está na imagem.
- **2** perde em verdade ("nunca" não vale pro PS/2) e em imagem (é difícil mostrar algo que não acontece).
- **3** é ótimo pra quem já passou por isso e confuso pra quem não passou ("por isso" o quê?). Virou payoff e
  título da thumbnail, onde quem já passou clica.
- **4** e **5** são bons fatos, fracos como primeira frase. O 4 virou a cena 3.

Título na tela (`hook.text`): "O teclado *não manda letra*". A fala diz que ele não *sabe*, e o título diz
que ele não *manda*: completa em vez de repetir.
Thumbnail (`thumb_title`): "Por que seu *Ç vira ;*", na cena do payoff.

## Encenação (tempos estimados, sem áudio)

| Tempo | Frase | O que muda na tela |
|---|---|---|
| 0,0–0,8 | (teaser, sem voz) | tampa do processador abrindo e brilhando; título "O teclado não manda letra" |
| 0,8 | Seu teclado *não sabe* | chicote pra bancada; Nibble aperta a tecla A (1,4); pancada na ênfase |
| 1,7 | que letra você apertou. | o A aparece na tela |
| 4,3 | Então quem escreveu esse A? | etiqueta "QUEM?" na tela (já em 3,7); 4,8 corta pro rosto do Nibble, confuso |
| 6,4 | Dois contatos se *encostam*. | mergulho pra camada 4; tecla em corte afunda, faísca (7,4); "CIRCUITO FECHADO" (7,9) |
| 8,7 | Mas qual das 107? | contador 0 → 107 "teclas num ABNT2" |
| 10,2 | Um chip varre a grade: | mergulho pra dentro do chip; LED do controlador; 11,2 câmera vai até a matriz |
| 11,8 | *linha dois, coluna três*. | o cruzamento acende em âmbar; etiqueta "L2 × C3" (12,9) |
| 14,0 | Isso vira o número *quatro*. | contador 0x04 "código da tecla" (15,1) |
| 16,1 | Guarda ele. | corte seco pro Nibble em close (ciclo aberto: o número volta no fim) |
| 17,3 | E o teclado *nem avisa*: | camada 2: cabo com pulsos correndo (17,7) |
| 19,3 | espera o PC perguntar. | etiqueta "TEM NOVIDADE?" no cabo (19,4); bits 00000100 sobem (20,1) |
| 21,2 | O processador *larga tudo* | camada 1: Nibble leva susto; tampa abre e o silício acende (22,4) |
| 23,6 | e olha a tabela: | tabela digitando "0x04 → A / 0x05 → B / 0x06 → C" |
| 25,0 | quatro é a letra A. | câmera entra no silício (macro) |
| 26,8 | Quem escreve é o PC. | sobe de volta pra bancada; a tela ainda mostra o A |
| 28,6 | Na tabela americana, | etiqueta "LAYOUT EUA" na tela |
| 30,0 | seu cê-cedilha vira | plano fechado na tecla Ç (já em 29,7); a garra do Nibble aperta (30,2) |
| 31,2 | *ponto e vírgula*. | `;` aparece ao lado do A, plano da tela; chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,3 s.

## Riscos

- **Cena 3 (10 a 17 s)** é a mais longa (7 s) e a mais abstrata ("varre a grade"). É onde eu esperaria a
  primeira queda. O "Guarda ele." no fim existe pra segurar quem ia sair ali.
- **"cê-cedilha" escrito por extenso** porque um "Ç" solto pode sair errado na voz. Ouça a cena 6 depois do
  `make voice`. Se a voz tropeçar em "107", troque por "cento e sete" (aí a legenda fica por extenso).
- **"quatro é a letra A"**: escrevi "a letra A" pra não soar como artigo ("quatro é a..."). Confira na voz.
- **Payoff de nicho:** quem nunca viu o Ç virar `;` entende a ideia, mas sem o "ah, é por isso!". Aposta
  consciente no público brasileiro.
- **Duração real**: a estimada é 32,8 s; na v1 o áudio real deu 0,7 s a mais que a estimativa. Se passar de
  35 s, corte "Guarda ele" antes de mexer em qualquer outra frase.

## Depois do `make voice`

Rode `make retention EP=ep01_tecla` de novo: ritmo e duração passam a ser medidos com o áudio real, e os
tempos de `press_at`, `hit_at` e `overlays` desta tabela podem precisar de ajuste fino.
