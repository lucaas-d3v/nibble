# Produção da semana 1: 15 roteiros (29/11 a 06/12)

Este arquivo é uma tarefa pro Claude Code. Pra rodar: `claude`, e "lê docs/producao/semana-01.md e executa".

## O que eu (Lucas) quero

O prefab de celular e o primeiro roteiro da semana (ep03_gps), pesquisado, conferido e com foco total em
retenção. Os outros 14 temas da lista saem depois, de 4 em 4, pelo ciclo de 48 h (ver "Ponto de parada").

## Regras desta tarefa

1. **Use a skill `roteiro-retencao` em cada episódio**, do começo ao fim (tema, 5 ganchos, relógio,
   encenação, validação, entrega). Antes do primeiro, leia `docs/roteiro.md`, `docs/aprendizados.md` e os
   roteiros e `notas.md` do ep01_tecla e do ep02_carga.
2. **O ep02 deu 40% de "continuaram assistindo" e 56% de duração média.** As seções "Quadro 0" e
   "Orçamento de abstração" da skill são obrigatórias aqui, não sugestão:
   - o quadro 0 mostra o objeto do dia a dia no estado do problema, legível em 1 s sem som;
   - o título na tela nomeia o objeto;
   - teaser só se o primeiro quadro dele passar no mesmo teste;
   - no máximo uma cena seguida sem o objeto na tela;
   - a cena mais funda tem até 5 s;
   - re-gancho entre 45% e 55% do vídeo.
3. **Verdade antes de retenção.** Cada afirmação técnica precisa de fonte no `notas.md`. Se a pesquisa mostrar
   que o gancho-semente da lista é falso ou enganoso, reescreva pra versão verdadeira. Se o tema inteiro não
   se sustenta, troque por um da reserva (fim do arquivo) e me diga por quê. Os "cuidados" da lista são pontos
   que eu já sei que são frágeis; confira esses primeiro.
4. **Não rode `make voice`, `make episodio` nem `make render60`.** Voz gasta crédito e eu rodo o render.
   Pode rodar à vontade: `make validate`, `make retention`, `make stills` e
   `node pipeline/render.mjs <ep> --stills --at 0` (o quadro 0 do vídeo). Renderiza na GPU por padrão.
5. **Olhe as imagens.** Depois do `make stills`, abra os PNG e confira:
   - o quadro 0;
   - um quadro por cena;
   - legenda cobrindo peça;
   - etiqueta ilegível;
   - Nibble cortado;
   - objeto que não parece o que é.

   Conserte e renderize de novo. O avaliador não enxerga nada disso.
6. **Um commit por episódio**, em português, com push logo depois. A cada episódio pronto, me avise em uma
   linha ("ep03_gps pronto: nota 96, ~31 s") pra eu já mandar renderizar enquanto tu escreve o próximo.
7. **Mesma voz, mesmo canal.** O Nibble fala igual em todos (informal, pt-BR, frase curta).

## Fase 0: objetos do dia a dia (antes do ep03)

O quadro 0 depende de a pessoa reconhecer o objeto em 1 s. No ep02 o celular foi montado com caixas e não
convenceu. Quase todos os episódios da semana precisam de um celular, então ele vem primeiro.

**Use a skill `objetos-3d` pra cada objeto** (ficha, bloqueio, acabamento, conferência com nota mínima,
registro em `docs/modelos.md`). O `references/receitas.md` dela tem um celular testado no motor como ponto de
partida, e o `router` em `everyday.js` é o exemplo de acabamento. O roteador da lista já existe.

1. **Prefab `phone`**, em `engine/src/prefabs/`:
   - corpo com cantos arredondados e borda de metal escovado;
   - ilha de câmera e botões laterais;
   - desgaste leve (`wornMaterial` em `engine/src/sim/gen.js`);
   - tela emissiva desenhada num canvas (como o `screen` em `display.js`), trocando com o campo `ui`:
     - `battery`: ícone e porcentagem;
     - `map`: ruas e pino;
     - `login`: campo de senha com pontinhos;
     - `storage`: barra de armazenamento com o número;
     - `camera`: visor e botão;
     - `qr`: leitor de QR;
     - `download`: barra e porcentagem;
     - `text`: texto livre na fonte do canal;
   - o valor animável no tempo (por exemplo `ui: { kind: "battery", from: 15, to: 80, at: 0.2, dur: 1.4 }`);
   - ícones da barra de status opcionais (sem rede, modo avião, Wi-Fi, bluetooth).
   Nada de marca real: sem maçã, sem logo, sem nome de fabricante.
2. **Os outros objetos, só quando o episódio precisar** (não faça todos antes):
   - `microwave`: porta de vidro, luz interna, prato girando;
   - `remote`: controle com LED na ponta;
   - `card` e `card_reader`: cartão com chip e maquininha genéricos, sem bandeira;
   - `earbuds`: fones com estojo;
   - `glove`: luva, se o episódio do touch precisar.
3. Pra cada prefab:
   - registrar no `REGISTRY` de `engine/src/prefabs/index.js` e no `PREFABS` de `shared/catalog.js`;
   - rodar `make schema`;
   - colocar uma cena no `ep90_catalogo`;
   - conferir em stills nos planos `hero`, `prop` e `macro`, em 9:16.

   Tem que parecer o objeto de verdade ao lado do Nibble e dos cenários, não um placeholder.
4. Rode `make validate` em todos os episódios existentes e `node pipeline/golden.mjs` (nesta máquina ele pula
   por falta de SwiftShader; o CI confere). Commit e push do prefab antes de começar o ep03.

## Ponto de parada

Depois do prefab `phone` e do roteiro do ep03_gps, **pare e espere meu ok**. Me mande:
- os stills do celular (bancada e vazio, plano `hero` e `prop`) com a nota de cada critério da skill
  `objetos-3d`;
- o quadro 0 e um quadro por cena do ep03;
- a nota do `make retention`.

Eu renderizo, assisto e digo o que mudar. Depois do meu ok, **esta tarefa termina**: os outros 14 saem
de 4 em 4 pelo `docs/producao/ciclo.md`, que roda a cada 48 h com os números dos vídeos publicados. Assim
cada lote de roteiros já usa o que os vídeos anteriores ensinaram. A lista abaixo continua valendo como
fonte dos temas e dos pontos frágeis (ela também está na fila do `docs/ideias.md`).

## A lista

| Quando | id | Tema | Gancho-semente | Quadro 0 | Cuidados na pesquisa |
|---|---|---|---|---|---|
| dom 29/11 19h | `ep03_gps` | GPS | "O GPS do teu celular nunca manda nada pro satélite." | celular sem internet (ícone de sem rede) com o pino andando no mapa | GPS só recebe; posição pelo tempo de chegada de 4 ou mais satélites (o 4º acerta o relógio). Sem internet funciona, mas o mapa precisa estar baixado e a primeira posição demora mais (o A-GPS usa a internet pra ajudar). |
| seg 30/11 12h | `ep04_microondas` | micro-ondas × Wi-Fi | "O micro-ondas e o teu Wi-Fi usam a mesma frequência." | vídeo travando no celular com o micro-ondas ligado ao lado | Os dois ficam em ~2,4 GHz; a blindagem vaza pouco, mas o bastante; o Wi-Fi de 5 GHz não sofre. **Não** repita o mito de que 2,45 GHz é "a frequência da água". |
| seg 30/11 19h | `ep05_senha` | senha | "O site não sabe tua senha, e mesmo assim confere." | tela de login com o campo de senha em pontinhos | Hash com salt, num site bem feito. Site que guarda a senha em texto é site mal feito: diga isso, não prometa que todo site faz certo. |
| ter 01/12 12h | `ep06_armazenamento` | armazenamento | "Teu celular de 128 GB não tem 128 GB." | tela de armazenamento mostrando menos de 128 | Duas causas: o sistema ocupa espaço, e GB decimal × binário (128 bilhões de bytes = 119 "GB" no Windows). Confira o que iPhone e Android mostram hoje. Se o binário só valer no PC, considere o pendrive no Windows como objeto. |
| ter 01/12 19h | `ep07_controle` | controle remoto | "Teu controle remoto pisca, e só a câmera vê." | controle apontado pra câmera do celular, a luz aparecendo na tela | Infravermelho perto de 940 nm; o sensor da câmera enxerga. Muita câmera traseira tem filtro de infravermelho; a frontal costuma mostrar. Diga "a câmera do celular", sem prometer que toda câmera vê. |
| qua 02/12 12h | `ep08_pixel` | pixel | "Cada pixel da tua tela são três luzes." | zoom na tela do celular até aparecerem os subpixels | Vale pra LCD (vermelho, verde, azul). Muita tela OLED divide subpixel entre pixels vizinhos (PenTile). Ajuste o texto ("três luzinhas, na maioria das telas") ou escolha o exemplo certo. |
| qua 02/12 19h | `ep09_aproximacao` | cartão por aproximação | "Teu cartão de aproximação não tem bateria." | cartão encostando na maquininha, a tela dela reagindo | 13,56 MHz; a maquininha cria o campo e o cartão se alimenta dele por indução; alcance de poucos centímetros. Sem bandeira de cartão nem marca de maquininha. Na fala, "aproximação" no lugar da sigla. |
| qui 03/12 12h | `ep10_bluetooth` | fone bluetooth | "Teu fone bluetooth toca o som atrasado." | vídeo no celular com a boca fora de sincronia | Atraso típico por codec (pesquise os números). Os apps de vídeo atrasam a imagem pra compensar, por isso o vídeo parece certo e o jogo não. Confira como Android e iOS fazem isso. |
| qui 03/12 19h | `ep11_qrcode` | QR code | "Um QR code funciona mesmo rasgado." | QR riscado ou rasgado e o celular lendo | Correção de erro Reed-Solomon: L 7%, M 15%, Q 25%, H 30%. Os três quadrados dos cantos precisam aparecer. Não diga que qualquer rasgo funciona. |
| sex 04/12 12h | `ep12_foto` | foto do celular | "Quando você tira uma foto, o celular tira várias." | dedo no botão da câmera | Vários quadros empilhados (HDR, modo noite) e o buffer que grava antes do clique. Vale pra celular atual, não pra todo celular. |
| sex 04/12 19h | `ep13_touch` | tela touch | "A tela do celular não sente o teu dedo, sente a tua eletricidade." | luva tocando a tela e nada acontecendo | "Tua eletricidade" é **impreciso**: é capacitância (o dedo conduz e muda o campo da tela; a luva isola). Reescreva o gancho pra uma versão verdadeira, por exemplo sobre a tela não sentir força. |
| sáb 05/12 12h | `ep14_lixeira` | apagar arquivo | "Esvaziar a lixeira não apaga o arquivo." | lixeira vazia na tela | Verdade em HD, pendrive e cartão: o arquivo fica até ser sobrescrito. Em SSD o TRIM apaga logo; no celular a criptografia deixa irrecuperável. Gancho mais seguro: "apagar só apaga o endereço". Diga o escopo. |
| sáb 05/12 19h | `ep15_download` | barra de download | "A barra de download tá chutando." | barra parada em 99% | O tempo restante vem da velocidade recente. O 99% parado é o fim do trabalho (conferir, mover, descompactar). Pesquise exemplos reais de navegador e instalador. |
| dom 06/12 12h | `ep16_reiniciar` | reiniciar | "Reiniciar resolve porque o PC esquece tudo." | a pergunta clássica "já tentou desligar e ligar?" | A memória zera, processos e drivers começam do zero. Bônus verdadeiro: no Windows com Inicialização Rápida, "desligar" hiberna o núcleo do sistema; "reiniciar" não. Confira antes de usar. |
| dom 06/12 19h | `ep17_wifi` | Wi-Fi e parede | "O Wi-Fi atravessa parede, mas perde pro teu corpo." | barras do Wi-Fi caindo de cômodo em cômodo | Parede (concreto, tijolo), metal e água atenuam. O corpo humano atenua alguns dB: **meça a frase**, "perde pro teu corpo" pode ser exagero. Não repita a explicação do ep04. |

## Variedade na semana

Quinze vídeos com o mesmo molde cansam quem segue o canal.
- **Alavancas de gancho variadas:** no máximo 4 contradições na semana. Distribua entre número absurdo, erro
  comum, pergunta que incomoda e consequência visível.
- **Cenários variados**, e nunca três cenas seguidas no mesmo cenário escuro.
- **Roupa variada:** alterne `esd`, `goggles` e `hoodie` conforme o tema.
- **Animações variadas:** não abra todo episódio com `press`.
- **Duração entre 25 e 35 s.** O ep02 mostrou que o meio é onde perde gente.

## Siglas

GPS, QR e GB são palavra do dia a dia: adicione ao `KNOWN` do `pipeline/retention.mjs` (num commit separado).
NFC não: na fala vira "aproximação". Bluetooth e Wi-Fi já são palavras. Quando a voz pode ler errado, escreva
o número como se fala ("128 gigas", "dois vírgula quatro gigahertz") e anote no `notas.md` pra eu conferir
depois do `make voice`.

## Publicação

Pra cada episódio, no `notas.md`, a parte de publicação da skill:
- título do YouTube com palavras de busca, diferente do título na tela;
- `thumb_title`;
- descrição;
- comentário pra fixar.

E um `docs/calendario.md` com a semana inteira, uma linha por episódio:

| Quando | Episódio | Título | Thumb | Comentário fixado | Teaser | Nota | Duração | Estado |
|---|---|---|---|---|---|---|---|---|

O `Estado` começa como "roteiro pronto". Eu atualizo pra "renderizado" e "publicado". A coluna `Teaser`
(sim ou não) existe pra gente comparar depois se o teaser ajuda ou atrapalha.

## No fim

Me mande um resumo curto, uma linha por episódio: nota do `make retention`, duração estimada, o maior risco,
o que trocou em relação à lista (gancho reescrito, tema trocado) e o que eu preciso ouvir na voz.

## Reserva (se algum tema cair)

- **USB-C:** carregador e celular combinam 5, 9 ou 15 V antes de passar energia. Ficou de fora do ep02.
- **Acelerômetro:** como o celular sabe que tu virou ele de lado.
- **Bluetooth:** o nome vem de um rei viking, Harald "Dente Azul". Confira a história antes.
- **Modo avião:** o que ele desliga de verdade.
