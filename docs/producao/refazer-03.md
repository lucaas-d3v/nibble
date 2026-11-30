# Refazer ep03 a ep12 com as skills novas

Tarefa pro Claude Code. Rode com: `lê docs/producao/refazer-03.md e executa`.

Os episódios ep03_gps a ep12_foto foram escritos antes da biblioteca de modelos (`docs/modelos.md`), do passo
"Lista de modelos" da skill `roteiro-retencao`, do nível de detalhe da skill `objetos-3d` e da skill
`fala-elevenlabs`. Vão ser refeitos. Nenhum foi publicado, então o id de cada um continua o mesmo e os
arquivos são substituídos no lugar (a versão antiga fica no histórico do git).

## O que se aproveita e o que se refaz

**Aproveita:** a pesquisa. Em cada `episodes/<ep>/notas.md`, a tabela "Fontes e conferência" e as
"Simplificações assumidas" foram conferidas e continuam valendo. Não refaça a pesquisa; só complete se a
frase nova afirmar algo que a tabela não cobre.

**Refaz do zero, seguindo `roteiro-retencao` inteira:** tema, gancho com Quadro 0, estrutura, frases, a
Lista de modelos (seção 5), a encenação, a validação e a entrega. Trate o `script.json` antigo como
rascunho de outra pessoa: leia pra saber o que já foi tentado, mas não edite em cima dele. A skill
`roteiro-retencao` manda; a skill `storytelling` só entra se ajudar em algo que ela não cobre.

**Voz:** ep03 a ep08 já têm voz gerada, mas com o texto antigo. Ela deixa de valer quando o texto muda.
Não rode `make voice` nem `make episodio` (gastam crédito); quem roda é o Lucas.

## Ordem

### 0. Modelos que esses episódios usam

Pela biblioteca, quase tudo que ep03–ep12 usam já é `ok` (phone, microwave, router, card, card_reader,
remote, qr_paper, monitor, external_hd, beam, wave, subpixels). Antes dos roteiros, com a skill `objetos-3d`:

1. `earbuds`: **refazer**. Fone intra-auricular de verdade (corpo com haste curta ou formato de feijão,
   ponteira de silicone), estojo de tampa basculante com dobradiça, LED pequeno na frente, sem marca.
   Mantenha os campos atuais (`open`, `play_at`, `play_until`, `color`) e as âncoras.
2. `satellite`: **melhorar**. Corpo com manta térmica dourada amassada (relevo em mapa normal), painéis com
   células e moldura, antena de navegação em forma de painel com elementos helicoidais apontando pra
   Terra. Tem que aguentar close, porque é o objeto central do ep03.
3. `packet` (usado no ep10): só se a Lista de modelos do ep10 novo ainda precisar dele.

Pra cada um: foto de antes e depois com `make modelos TIPO="..."`, nota pela rubrica, linha atualizada em
`docs/modelos.md`. O resto de `docs/producao/remodelagem.md` (tecla, HD, ventoinha...) não bloqueia esta
tarefa: esses modelos não aparecem do ep03 ao ep12.

### 1. Primeiro par: ep03_gps e ep04_microondas

Pra cada episódio:

1. Leia `docs/aprendizados.md` e `docs/ideias.md` (o que já funcionou e o que já foi feito).
2. Siga `roteiro-retencao` do começo ao fim. Na Lista de modelos, cada objeto do roteiro tem que estar
   na biblioteca como `ok`; se não estiver, crie ou melhore com `objetos-3d` **antes** de encenar, e
   faça um commit só do modelo.
3. Rode a skill `fala-elevenlabs` no texto (`node pipeline/voice.mjs <ep> --dry`) e acrescente o que
   faltar em `voice/pronuncia.json` ou no `"pronuncia"` do episódio.
4. `make validate EP=<ep>` e `make retention EP=<ep>` passando.
5. Stills do quadro 0 e do meio de cada cena (`make stills EP=<ep>`). Olhe cada um: tudo lê? algum objeto
   estoura no brilho? escala coerente com o Nibble? Corrija antes de seguir.
6. `notas.md` novo: mantenha a tabela de fontes; acrescente a Lista de modelos (tipo, estado, plano) e
   o que mudou em relação à versão antiga e por quê.
7. Atualize o título, a descrição e as hashtags do episódio em `docs/publicacao.md` e a linha dele em
   `docs/ideias.md`.
8. Um commit por episódio: `<ep>: v2 com as skills novas`.

**Pare depois do primeiro par.** Escreva um resumo curto pro Lucas: os dois ganchos novos, a Lista de
modelos de cada um, a nota de retenção antiga e a nova, e os stills do quadro 0. Ele gera a voz, renderiza,
olha e diz se segue.

### 2. O resto, de dois em dois

Quando o Lucas disser pra seguir: ep05_senha + ep06_armazenamento, ep07_controle + ep08_pixel,
ep09_aproximacao + ep10_bluetooth, ep11_qrcode + ep12_foto. Mesmo processo, com uma parada curta depois de
cada par (resumo de três linhas por episódio). Se o Lucas tiver dito que não precisa parar, siga direto.

## Regras que continuam valendo

- Nenhuma marca ou logo real em modelo, tela ou texto.
- Não rode `make voice` nem `make episodio`.
- Nada de chave ou token no repositório.
- Commits com o autor `lucaas-d3v <lucaas-d3v@users.noreply.github.com>`.
