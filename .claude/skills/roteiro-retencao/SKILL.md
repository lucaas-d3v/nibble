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

## As duas métricas que o roteiro controla

O YouTube Studio mostra duas coisas que dependem do roteiro, e cada uma é decidida num trecho diferente:

| Métrica no Studio | O que mede | Onde se decide |
|---|---|---|
| **Continuaram assistindo** | quem parou no vídeo em vez de passar pro próximo | quadro 0 e o primeiro segundo, antes de a voz terminar a primeira frase |
| **Duração média** (em %) | até onde, em média, as pessoas vão | o meio do vídeo: cada cena abstrata ou lenta corta aqui |

Metas internas do canal (são nossas, não do YouTube; recalibre com `docs/aprendizados.md`):
**60% ou mais** continuaram assistindo e **80% ou mais** de duração média. Loop bem feito passa de 100%.

Referência atual (22 h no ar): ep02 40% e 56%, ep01 45% e 55%. Os dois abaixo da meta. No ep02, metade do
público saiu nos primeiros 12 s, e 98% das visualizações vêm do feed: os primeiros 12 s são onde o roteiro
mais ganha ou perde. Detalhes em `docs/aprendizados.md`.

## Antes de escrever

1. Leia `docs/roteiro.md` (contrato do JSON, catálogo de cena, regras de escrita),
   `docs/aprendizados.md` (o que os vídeos publicados já mostraram) e `docs/ideias.md` (o que já foi
   publicado, está na fila ou foi descartado: tema repetido não entra).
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

### Quadro 0: o que a pessoa vê antes de decidir

A decisão de passar acontece com o som desligado e em menos de 1 s, olhando um quadro só. Por isso:

- O primeiro quadro mostra **o objeto do dia a dia no estado do problema**, legível sem contexto:
  o celular com a bateria parada nos 80%, a tecla afundando com o A na tela. Não uma peça interna.
- O título na tela (`hook.text`) **nomeia o objeto**. "Por que os últimos 20% demoram?" não diz 20% de quê;
  "Por que a *bateria* trava nos 80%?" diz.
- `teaser` só se o primeiro quadro dele passar no mesmo teste. Close de partícula, chip ou silício
  não passa: quem nunca viu o vídeo não sabe o que é aquilo e passa. Na dúvida, sem teaser, e a cena 1
  começa já em movimento (o objeto mudando: barra subindo, tecla descendo).
- Teste rápido: renderize o quadro 0 com `make stills` e mostre pra alguém por 1 s, sem som.
  Se a pessoa não disser o objeto e o problema, refaça.

Junto com a frase escolhida:
- `hook.text`: o título na tela, até 7 palavras, com `*trecho*` em âmbar. Não precisa repetir a fala;
  melhor quando complementa (fala pergunta, título afirma).
- `teaser`: um momento do episódio em que **o objeto do dia a dia** já aparece mudando (ver "Quadro 0"), 0,8 s.
  Se nenhum momento passa nesse teste, não use teaser.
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

### Orçamento de abstração

O meio do vídeo é onde a duração média cai, e cai nas cenas que saem do mundo da pessoa
(átomos, grafite, sinal no cabo). Então:

- **No máximo uma cena seguida sem o objeto do dia a dia na tela.** Depois dela, volta pro celular,
  pro teclado, pra tela, nem que seja por 1 s, e mostra o efeito do que acabou de explicar.
- **A cena mais funda é a mais curta.** Até 5 s. Se precisa de mais pra fazer sentido, o tema tá fundo demais
  pra um vídeo curto: corta uma camada.
- **Re-gancho entre 45% e 55% do vídeo:** uma frase que volta à promessa do gancho com um detalhe novo
  ("é por isso que trava nos 80"). É o ponto em que quem ia sair lembra por que entrou.
- **Aposto custa caro.** "o do lápis" gasta 1 s; só fica se a imagem dele resolve uma dúvida que a pessoa teria.
- Na tabela de encenação, marque com **(abstrato)** cada linha sem objeto do dia a dia. Duas seguidas: conserta.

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
  A conversa vem do comentário fixado (ver Entrega), fora do vídeo.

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

## 5. Lista de modelos (antes de escrever a encenação)

Todo objeto que vai aparecer precisa existir e estar bom. Abra `docs/modelos.md` e monte, no `notas.md`,
a seção **Modelos** com uma linha por objeto: o que é, o tipo, se já existe, a nota e o estado.

| Situação | O que fazer |
|---|---|
| existe e está `ok` | use |
| existe, está `melhorar` e vai aparecer no quadro 0, em `prop` ou em `macro` | melhore com a skill `objetos-3d` antes de seguir |
| existe e está `refazer` | refaça com a skill `objetos-3d` antes de seguir, ou troque a encenação pra não precisar dele |
| não existe | crie com a skill `objetos-3d` (entra na biblioteca e serve pros próximos episódios) |

- **Objeto do dia a dia nunca é feito de `box`, `sphere` ou `cylinder`.** Primitiva só pra coisa abstrata
  (átomo, bloco de dado, vaga).
- Prefira encenação que reaproveita modelo `ok` da biblioteca quando ela conta a mesma coisa.
- Escolha a gramática de escala de cada cena ("mundo do Nibble" ou "vitrine") e não misture na mesma cena.
- Modelo novo ou melhorado é commit separado, antes do commit do roteiro.

## 6. Encenação

- Cada frase tem uma imagem. Monte uma tabela no `notas.md`: tempo aproximado, frase, o que muda
  na tela. Se uma linha não tem nada mudando, conserte antes de escrever o JSON.
- O Nibble reage ao que diz: `shock` na revelação, `point` quando apresenta peça, `think` na pergunta,
  `celebrate` no payoff, `press` quando ele mesmo causa a ação.
- Ênfase e evento visual no mesmo instante: a peça acende quando a palavra em âmbar aparece.
- A numeração da `layer` desce ao longo do vídeo ("camada 5 · você" até "camada 1 · o silício").

## 7. Validar e iterar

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

## 8. Entrega

Antes de entregar, rode a skill `fala-elevenlabs` na narração (`make fala`, riscos, testes de pronúncia).
Errar uma sigla na voz custa crédito e uma cena refeita.

- `episodes/<id>/script.json` válido.
- `episodes/<id>/notas.md` com: as fontes, os 5 ganchos com notas, a lista de modelos, a tabela de
  encenação e a nota do `make retention` antes e depois das correções.
- No `notas.md`, a parte de publicação:
  - **Título do YouTube:** diferente do título na tela, com as palavras que a pessoa pesquisa
    ("bateria", "celular", "teclado"). O título traz a pergunta; a thumbnail, a contradição.
  - **Comentário pra fixar:** uma pergunta curta sobre a vida da pessoa, que dê pra responder em 3 palavras
    ("Você tira o celular da tomada antes dos 100%?"). Comentário puxa distribuição, e assim não entra no vídeo.
  - **Descrição:** uma frase do episódio em cima e a padrão do canal embaixo.
- Atualize o estado do episódio em `docs/ideias.md` (`roteiro`).
- Resposta curta pro Lucas: tema, gancho escolhido, duração estimada, nota, e o que ainda é risco
  (por exemplo, "a camada 3 é a mais abstrata, é onde eu esperaria queda").

## 9. Depois de publicar: aprender com a curva

Quando o Lucas mandar os números do YouTube Studio (print, texto do assistente do Studio ou CSV de "Retenção do público"):

0. Leia primeiro as duas métricas da tabela do começo: "continuaram assistindo" fala do quadro 0 e do gancho;
   duração média fala do meio. Compare com as metas e com os episódios anteriores em `docs/aprendizados.md`.
   O diagnóstico do assistente do Studio é palpite como o nosso: confira contra o roteiro e a linha do tempo
   antes de aceitar. Com menos de 48 h no ar a curva detalhada ainda não existe; registre os números e volte.

1. Converta posição em % pra segundos (`% × duração total`) e localize a cena e a frase de cada queda
   usando a linha do tempo (`node -e` com `timelineFor` de `pipeline/common.mjs`, ou `make retention`).
2. Separe: queda nos primeiros 3 s é gancho ou thumbnail; queda no meio é cena lenta ou abstrata;
   queda logo antes do fim é payoff fraco; retenção acima de 100% no fim mostra que o loop funcionou.
3. Compare com o que o `make retention` apontou. Se o avaliador errou, diga onde.
4. Registre em `docs/aprendizados.md` (crie se não existir) uma linha por achado, com o episódio e o
  número: "ep01: queda de 18% em 9–12 s, cena da matriz; texto abstrato demais". Marque como
  **hipótese** o que veio de um vídeo só e como **confirmado** o que se repetiu em 2 ou mais. Esse arquivo
  é lido no começo de todo roteiro novo, e é ele que transforma palpite em método.
5. Se o padrão se repetir em 2 ou mais vídeos, proponha mudar o `pipeline/retention.mjs` (peso, limite
  ou regra nova) e esta skill. Com um vídeo só, mude no máximo uma coisa no próximo episódio, pra dar
  pra saber o que funcionou.
