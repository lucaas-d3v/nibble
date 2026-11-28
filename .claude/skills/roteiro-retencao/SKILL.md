---
name: roteiro-retencao
description: Escreve, revisa ou conserta roteiros (script.json) do Camada Zero com foco total em retenção de vídeo curto. Use para qualquer pedido de episódio novo, gancho, reescrita de roteiro, "melhora a retenção" ou análise da curva de retenção de um vídeo publicado.
---

# Roteiro com foco em retenção (Camada Zero)

Teu único objetivo aqui é um roteiro que segure a pessoa do quadro 0 ao último e faça ela rever.
Qualidade técnica, beleza e completude vêm depois disso. Se uma frase é verdadeira, bonita e
interessante, mas não puxa pra próxima, ela sai.

Seja honesto com o Lucas: ninguém garante uma porcentagem de retenção. O que este processo garante
é que o roteiro não tenha nenhum motivo conhecido de abandono, e que cada vídeo publicado ensine
algo pro próximo.

## Antes de escrever

1. Leia `docs/roteiro.md` (contrato do JSON, catálogo de cena, regras de escrita) e
   `docs/aprendizados.md` (o que os vídeos publicados já mostraram; pode não existir ainda).
2. Leia `episodes/ep01_tecla/script.json` como exemplo de ritmo e encenação.
3. Confira o catálogo real em `shared/catalog.js` (animações, cenários, objetos). Não invente
   campo nem objeto que não existe: o validador recusa.

## 1. Tema: uma pergunta que a pessoa já teve

- O tema é uma ação do dia a dia com um mistério dentro: "o que acontece quando você…".
  Bom: apertar uma tecla, carregar o celular, mandar um áudio, a barra de download travar em 99%.
  Ruim: "como funciona a memória cache" (assunto de aula, ninguém se perguntou isso no ônibus).
- Teste: dá pra contar o tema numa frase de até 9 palavras que dá vontade de saber o resto?
  Se não dá, troca de tema antes de escrever qualquer coisa.
- Pesquise antes de escrever. Toda afirmação técnica tem que ser verdadeira e conferível.
  Anote as fontes em `episodes/<id>/notas.md`. Na dúvida, corte a frase; simplificar pode, inventar não.

## 2. Gancho: escreva 5, fique com 1

Escreva 5 primeiras frases diferentes, cada uma com uma alavanca de `references/ganchos.md`
(contradição, número absurdo, erro comum, pergunta que dói, consequência visível). Dê nota de 0 a 3
em cada critério e fique com a maior soma:

| Critério | Pergunta |
|---|---|
| Curta | Até 9 palavras? Dá pra falar em menos de 3 s? |
| Lacuna | Abre uma pergunta que só o vídeo responde? |
| Concreta | Fala de coisa que a pessoa vê, toca ou usa? |
| Verdade | Dá pra defender cada palavra? |
| Imagem | O Nibble tem algo pra fazer na tela enquanto fala isso? |

Junto com a frase escolhida:
- `hook.text`: o título na tela, até 7 palavras, com `*trecho*` em âmbar. Não precisa repetir a fala;
  melhor quando complementa (fala pergunta, título afirma).
- `teaser`: o momento mais visual do episódio (faísca, peça abrindo, chip acendendo), 0,8 s.
- A segunda frase entrega a pergunta explícita e curta: "Então como o A chega na tela?".

Registre os 5 ganchos e as notas em `notas.md`. O Lucas pode preferir outro.

## 3. Estrutura e relógio

Mire em 30 a 40 s. Cada segundo a mais derruba a porcentagem assistida.

| Tempo | O que acontece |
|---|---|
| 0 a 0,8 s | teaser sem voz, título de gancho por cima, chicote pra cena 1 |
| 0,8 a 3 s | primeira frase (a voz entra até 1 s) |
| 3 a 6 s | a pergunta explícita |
| 6 a ~30 s | 3 ou 4 camadas, uma ideia cada, 5 a 8 s cada |
| últimos 5 a 8 s | resposta (payoff) e frase que emenda no começo |

Regras de ritmo, sem exceção:
- **Algo novo na tela a cada 3 s, no máximo.** Ênfase, `shots`, `overlays`, `labels`, `keys`,
  `appear_at`, ação do Nibble. Escreva a encenação junto com o texto, não depois.
- **Cada camada termina puxando a próxima.** A última frase de uma cena deixa uma ponta solta
  ("e aí ele fica quieto."), a primeira da seguinte resolve e abre outra.
- **Um ciclo aberto no meio** (lá pelos 40% do vídeo): uma frase que promete algo pro fim
  ("e o mais estranho vem do cabo"). Só prometa o que entrega.
- **Payoff responde a pergunta do gancho com as palavras do gancho**, e a última frase leva de volta
  à primeira (`"loop": true`). Quem não percebe o corte assiste de novo, e isso conta como retenção.
- **Nada de pedir inscrição, like ou comentário no fim.** Entrega que acabou e quebra o loop.

## 4. Frase por frase

- Fale como fala: "pra", "tá", "aí", "a gente". Frase curta: até 12 palavras, nunca mais de 18.
- Número no lugar de adjetivo: "mil vezes por segundo", não "extremamente rápido".
- Uma imagem concreta por cena, de coisa que a pessoa já viu.
- Ênfase (`*palavra*`): 1 ou 2 por cena, sempre na palavra que carrega a surpresa. Cada ênfase vira
  legenda própria, pancada de lente e som; tem que valer isso.
- `||` só onde a pausa ajuda a entender ou cria expectativa. Pergunta antes do `||` ganha pausa longa.
- Siglas só PC, USB, TV, LED. O resto vira palavra.
- Proibido (o avaliador acusa): "imagine", "você sabia", "neste vídeo", "hoje vamos", "vamos explorar",
  "mergulhar", "fascinante", "incrível", "desvendar", "jornada", "no mundo de hoje", "em resumo",
  "crucial", "fundamental", "essencial", "basicamente", "não é apenas… é", lista de três, travessão.
- Leia em voz alta (ou conte: ~2,8 palavras por segundo). Se tropeça, reescreve.

## 5. Encenação

- Cada frase tem uma imagem. Monte uma tabela no `notas.md`: tempo aproximado, frase, o que muda
  na tela. Se uma linha não tem nada mudando, conserte antes de escrever o JSON.
- O Nibble reage ao que diz: `shock` na revelação, `point` quando apresenta peça, `think` na pergunta,
  `celebrate` no payoff, `press` quando ele mesmo causa a ação.
- Ênfase e evento visual no mesmo instante: a peça acende quando a palavra em âmbar aparece.
- A numeração da `layer` desce ao longo do vídeo ("camada 5 · você" até "camada 1 · o silício").

## 6. Validar e iterar

Rode, nesta ordem, até passar:

```bash
make validate EP=<id>
make retention EP=<id>
```

- Meta: **90 ou mais** no `make retention`. Abaixo de 85, não entregue: conserte os 3 itens que o
  avaliador manda corrigir primeiro e rode de novo.
- Trecho parado apontado pelo avaliador se conserta com encenação (overlay, shot, label), não com
  texto a mais.
- Duração alta se conserta cortando uma ideia inteira, nunca acelerando a fala.
- Se puder renderizar, `make stills EP=<id>` e olhe os quadros: legenda cobrindo peça, Nibble fora
  de quadro e etiqueta ilegível também derrubam retenção.
- Depois do `make voice`, rode `make retention` de novo: o ritmo e a duração passam a ser medidos
  com o áudio real.

## 7. Entrega

- `episodes/<id>/script.json` válido.
- `episodes/<id>/notas.md` com: as fontes, os 5 ganchos com notas, a tabela de encenação e a nota
  do `make retention` antes e depois das correções.
- Resposta curta pro Lucas: tema, gancho escolhido, duração estimada, nota, e o que ainda é risco
  (por exemplo, "a camada 3 é a mais abstrata, é onde eu esperaria queda").

## 8. Depois de publicar: aprender com a curva

Quando o Lucas mandar a retenção do YouTube Studio (print ou CSV exportado de "Retenção do público"):

1. Converta posição em % pra segundos (`% × duração total`) e localize a cena e a frase de cada queda
   usando a linha do tempo (`node -e` com `timelineFor` de `pipeline/common.mjs`, ou `make retention`).
2. Separe: queda nos primeiros 3 s é gancho ou thumbnail; queda no meio é cena lenta ou abstrata;
   queda logo antes do fim é payoff fraco; retenção acima de 100% no fim mostra que o loop funcionou.
3. Compare com o que o `make retention` apontou. Se o avaliador errou, diga onde.
4. Registre em `docs/aprendizados.md` (crie se não existir) uma linha por achado, com o episódio e o
  número: "ep01: queda de 18% em 9–12 s, cena da matriz; texto abstrato demais". Esse arquivo é lido
  no começo de todo roteiro novo, e é ele que transforma palpite em método.
5. Se o padrão se repetir em 2 ou mais vídeos, proponha mudar o `pipeline/retention.mjs` (peso, limite
  ou regra nova) e esta skill.
