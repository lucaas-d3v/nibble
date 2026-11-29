# ep05_senha — Como o site confere tua senha sem saber ela

Tema em uma frase: **como o site sabe que a senha tá errada?** (8 palavras; todo mundo já viu "senha incorreta").

Resposta do episódio: site bem feito não guarda a senha, guarda um resumo dela feito por uma conta que só anda
pra frente (o hash, aqui "senha moída"). Pra conferir, ele mói o que você digitou e compara os dois moídos. Antes
de moer, joga um sal diferente pra cada pessoa, pra duas senhas iguais não darem o mesmo moído. E se um site te
manda a tua senha por e-mail, ele guardou ela inteira: foge.

## O que mudou em relação à lista

- Gancho-semente: "O site não sabe tua senha, e mesmo assim confere." (10 palavras). Virou duas frases: **"O site
  não sabe tua senha. Então como ele sabe que você errou?"**; a primeira com 6 palavras e a segunda com a
  pergunta que todo mundo já teve ("senha incorreta").
- O cuidado da lista virou o ciclo aberto e o payoff: "Mas tem site que nem mói" (38%) e "Site bom não sabe
  tua senha. Se ele te manda ela por e-mail, não mói. Foge." O vídeo não promete que todo site faz certo.
- "Hash" e "salt" não aparecem como sigla nem em inglês: viraram "senha moída" e "sal" (o termo técnico em
  português também é sal).

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "O site não sabe tua senha." / "Site bom não sabe tua senha." | Sim, pra site bem feito: a senha é guardada como hash, "never be stored in plaintext or with reversible encryption". Simplificação: na hora do login o servidor recebe a senha (pela conexão cifrada) pra calcular o hash e descarta. | [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| "Ele guarda tua senha moída." | Sim (imagem). Hash é uma conta de mão única: do moído não dá pra voltar à senha. A carne moída é a metáfora; o nome técnico é função de hash (Argon2id, bcrypt, PBKDF2). | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| "Mas tem site que nem mói." | Sim. Há casos documentados de site que guarda e devolve a senha em texto puro (o projeto Plain Text Offenders junta exemplos desde 2011). | [Enpass](https://www.enpass.io/blog/security/hey-websites-please-dont-email-me-my-passwords/); [Troy Hunt](https://www.troyhunt.com/lessons-in-website-security-anti/); [SANS](https://sans.org/blog/how-not-to-do-web-site-user-registration) |
| "Pra conferir, ele mói o que você digitou. Não bateu? Errou." | Sim. A mesma senha com o mesmo sal sempre dá o mesmo hash; o site calcula o hash do que chegou e compara com o guardado. | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| "E joga sal antes: um tempero diferente pra cada pessoa." | Sim. "A salt is a unique, randomly generated string that is added to each password as part of the hashing process." Duas pessoas com "gato123" ficam com moídos diferentes. | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| "Se ele te manda ela por e-mail, não mói. Foge." | Sim, pra *a tua* senha (a que você escolheu): se o site consegue te mandar ela, ele guarda ela inteira ou de um jeito reversível. Mandar uma senha nova gerada na hora, ou um link pra trocar, é outra coisa (o certo é o link). | [Sophos](https://news.sophos.com/?p=288666) (link de redefinição); [Enpass](https://www.enpass.io/blog/security/hey-websites-please-dont-email-me-my-passwords/); [Krebs](https://krebsonsecurity.com/?p=15462) (enviar e guardar são coisas diferentes) |

Simplificações assumidas (pode, não inventa):
- "Moída" fala da mão única. O moído do hash é sempre o mesmo pra mesma entrada (a carne de verdade não é); a
  conferência da cena 3 depende disso, e o texto não promete o contrário.
- "Foge" é conselho prático: no mínimo, não repita essa senha em lugar nenhum.
- Os hashes da tela ("9f2c 8a1e...") são ilustração encurtada; um de verdade é mais comprido.
- Não falei de "pimenta" (segredo extra fora do banco) nem de por que o hash tem que ser lento: não cabem em 30 s.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Contradição | **"O site não sabe tua senha."** | 3 | 3 | 3 | 2 | 3 | **14** |
| 2 | Erro comum | "Esqueci a senha? Nem o site sabe." | 3 | 3 | 3 | 2 | 2 | 13 |
| 3 | Número absurdo | "Tua senha vira 64 letras que ninguém desfaz." | 3 | 2 | 2 | 2 | 3 | 12 |
| 4 | Pergunta que incomoda | "Por que o site nunca te manda tua senha de volta?" | 1 | 3 | 3 | 2 | 2 | 11 |
| 5 | Pergunta que incomoda | "Como o site confere uma senha que ele não sabe?" | 1 | 3 | 3 | 2 | 2 | 11 |

- O 1 ganhou: 6 palavras, com a tela de login na imagem. Verdade 2 porque vale pra site bem feito; o vídeo diz
  isso no meio ("tem site que nem mói") e no fim ("site bom").
- O 4 virou o payoff (o e-mail com a senha).
- Contradições da semana até aqui: ep03 e ep05 (o ep04 abriu com número absurdo).

`hook.text`: **"O site *não guarda* tua senha"** (2 linhas; a primeira versão, "Como o site confere tua senha?", deu
3 linhas e cobria o topo do celular no quadro 0).
`thumb_title`: **"O site *não sabe* tua senha"** (thumbnail na cena da senha moída).
**Teaser: não.** O quadro 0 é a cena 1 já em movimento: a senha sendo digitada em pontinhos.

## Quadro 0 e orçamento de abstração

- Quadro 0: celular grande com a tela de login (cadeado âmbar, "Entrar", e-mail preenchido, campo de senha vazio
  com o cursor); título "O SITE NÃO GUARDA TUA SENHA" em 2 linhas por cima. Os pontinhos começam a entrar no
  primeiro segundo.
- O celular está na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, o sal): 4,3 s.
- Re-gancho: "Não bateu? Errou." em 13,7 s = 50% (responde a pergunta do gancho).
- Ciclo aberto: "Mas tem site que nem mói." em 8,3 s (30%), pago no fim (o e-mail com a senha).

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | tela de login; os pontinhos da senha entram (0 a 1,4 s); título do gancho |
| 0,1 | "O site não sabe tua senha." | etiqueta "SÓ PONTINHOS" no campo da senha (1,5) |
| 2,3 | | câmera abre: Nibble apontando pro celular |
| 2,5 | "Então como ele sabe" | |
| 3,9 | "que você *errou*?" | volta pro celular; o botão fica vermelho, "Senha errada" (4,35) |
| 5,6 | "Ele guarda tua senha" | mergulho pro banco (corredor de memória); Nibble leva susto; a tela mostra "gato123" |
| 7,2 | "*moída*." | faíscas; "gato123" vira "9f2c 8a1e / 77b0 c3d4 / 51e6 0b9f" em âmbar (7,2); etiqueta "NÃO VOLTA" (7,6) |
| 8,3 | "Mas tem site" | corte seco pro Nibble em close (8,5) |
| 9,2 | "que nem mói." | volta pro celular: "site ruim guarda: gato123" em vermelho (8,6); etiqueta "SENHA INTEIRA" (9,6) |
| 10,5 | "Pra conferir, ele mói o que você digitou." | estúdio escuro; tela "guardado 9f2c 8a1e"; faíscas (11,9) e aparece "digitado 4b07 d3c9" (12,0) |
| 13,6 | "Não bateu?" | close no Nibble pensando |
| 14,8 | "*Errou*." | volta pro celular; o digitado fica vermelho (14,9); etiqueta "NÃO BATEU" (15,1) |
| 15,9 | "E joga *sal* antes:" | mergulho pro chip; grãos brancos caem sobre o celular (16,1); tela "gato123 + sal x7q2 = 1d9e 4a70"; etiqueta "SAL" (16,3) |
| 17,4 | "um tempero diferente pra cada pessoa." | tela troca: "ana · gato123 → 1d9e 4a70 / bia · gato123 → 7c42 e018" (17,9); etiqueta "MESMA SENHA" (18,4) |
| 20,2 | "Site bom não sabe tua senha." | sobe pra bancada; Nibble comemora; login certo, botão verde "Senha certa" (21,3) |
| 22,4 | | câmera vai pro celular |
| 22,8 | "Se ele te manda ela por e-mail," | tela troca pro e-mail: "Sua senha é: gato123" em vermelho (22,8) |
| 25,3 | "*não mói*." | etiqueta "ELE GUARDOU INTEIRA" (25,2) |
| 26,1 | "Foge." | rosto do Nibble; chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,4 s. Emenda: "...Foge. / O site não sabe tua senha."

## make retention

- Primeira versão: **100/100** (27,3 s estimados, sem áudio).
- Depois das correções: **100/100** (27,3 s).
- Correções vindas dos stills:
  1. título de 3 linhas cobrindo o topo do celular no quadro 0 → título de 2 linhas;
  2. a lista de senhas inteiras num terminal pequeno no fundo ficava ilegível → foi pra tela do próprio celular;
  3. ponta da garra do Nibble no canto do quadro 0 → ele aponta (em vez de gesticular) e a câmera do gancho
     desloca um pouco pra direita;
  4. o close da cena 2 vinha numa mistura de câmera borrada → virou corte seco.

## Depois do `make voice`

- Com o áudio real: **96/100** (26,6 s), ritmo 2,64 palavras/s. As cenas 3 e 4 tinham pausas marcadas demais (a 4
  ficou com 1,4 s de silêncio depois de "antes:").
- Tirei a pausa marcada depois de "antes:" (cena 4) e depois de "digitou." (cena 3), mantendo a do "Não bateu? …
  Errou.": **100/100** (25,5 s, 2,72 p/s).
- Tempos da tela ajustados à fala real (senha errada no "errou", senha moída no "moída", close no "Mas tem site",
  vermelho no "Errou", etiqueta no "não mói", rosto no "Foge").

## Riscos

- **"Moída"** é a aposta: se a pessoa entende "triturada que não volta", o resto anda sozinho. Se não, a cena 3
  (comparar) fica abstrata. É onde eu esperaria queda.
- **Cena 4 (sal)**: duas linhas de texto miúdo na tela por 2 s. O que segura é a etiqueta "MESMA SENHA" e os grãos caindo.
- **"Foge."** no fim: é uma palavra só e a voz pode engolir. Se sair fraca, troque por "Foge dele."

## Pra ouvir depois do `make voice`

- **"e-mail"**: "imeiu".
- **"Errou."** sozinho depois da pausa: confira se não sai como pergunta.
- **"Foge."** no fim: precisa de peso (ver Riscos).

## Publicação

- **Título do YouTube:** Como o site confere tua senha sem saber ela?
- **`thumb_title`:** O site *não sabe* tua senha
- **Descrição:**
  Site bem feito não guarda tua senha: guarda ela "moída" (um hash, com sal), e pra conferir mói de novo o que
  você digitou e compara. Se um site já te mandou a tua senha por e-mail, ele guarda ela inteira: troca essa
  senha e não usa ela em mais nenhum lugar.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Algum site já te mandou tua senha por e-mail?
