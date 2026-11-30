---
name: fala-elevenlabs
description: Faz a voz do Nibble (ElevenLabs) falar cada termo técnico, sigla, número e unidade exatamente como um brasileiro fala, sem estragar a legenda. Use ao revisar a narração de um roteiro antes do make voice, quando a voz ler algo errado, ou pra mexer no dicionário de pronúncia.
---

# Fala certa na ElevenLabs

A legenda mostra o que está escrito; a voz fala o que a ElevenLabs entende. Um "GB" lido como "gê bê", um
"2,4" lido como "dois quatro" ou um "Wi-Fi" com sotaque americano tira a pessoa do vídeo na hora, e cada erro
descoberto depois da voz gerada custa crédito pra refazer.

## Como o motor resolve

- O modelo da voz (`eleven_multilingual_v2`) **não aceita fonema nem IPA**: o único controle é reescrever o
  texto do jeito que se fala.
- Por isso existe o **dicionário de pronúncia**: `voice/pronuncia.json`, no formato `{ "escrito": "falado" }`.
  O `pipeline/pronuncia.mjs` troca o escrito pelo falado **só no texto que vai pra voz**, e remapeia o tempo
  de cada caractere de volta pro texto escrito. A legenda continua "GPS", no instante exato em que a voz diz
  "gê pê ésse".
- **Um caso de um episódio só** vai no próprio `script.json`: `"pronuncia": { "107": "cento e sete" }`.
  Ele ganha do dicionário do canal.
- A chave é exata (maiúscula importa) e só casa palavra inteira: "GPS" não pega "GPSs".
- O cache da voz percebe a mudança: só a cena que contém o termo é gerada de novo.

**Nunca escreva a forma falada direto na narração** ("gê pê ésse"): ela apareceria assim na legenda.
A exceção é quando a forma por extenso também é melhor na tela ("cento e sete teclas" não precisa, "107" lê
melhor; "dois vírgula quatro" não precisa, "2,4 GHz" lê melhor).

## Comandos

```bash
make fala EP=ep03_gps                     # o texto exato que a voz vai receber, cena por cena. Grátis.
make fala-teste TEXTO="O GPS do celular"  # gera só essa frase em voice/teste.mp3 e toca. ~1 crédito por caractere.
make voice EP=ep03_gps                    # a narração de verdade
```

## O processo, em todo roteiro novo

1. **Liste os riscos** da narração, antes de gerar a voz:
   - siglas (GPS, QR, USB, SSD, NFC);
   - número com vírgula, número grande, porcentagem, data e hora;
   - unidades (GHz, GB, mAh, km/h);
   - palavras em inglês (bluetooth, download, firmware) e nomes de produto;
   - símbolos (×, →, %, ;), letras soltas ("o A", "o Ç") e sinais ("ponto e vírgula").
2. **Rode `make fala`** e leia o que vai pra voz. Tudo que já está no dicionário aparece trocado.
3. **Pra cada risco que não está no dicionário**, decida:
   - já está em `references/termos.md` como **testado**? Use a forma de lá;
   - senão, teste **dentro de uma frase parecida com a do roteiro** (a pronúncia muda com o contexto):
     `make fala-teste TEXTO="..."`. Junte vários termos numa frase só pra gastar menos.
4. **Só entra no dicionário o que saiu errado sem regra.** Regra desnecessária pode piorar o que a voz já
   falava bem. Teste a versão com a regra e confirme que ficou melhor.
5. **Registre** em `references/termos.md`: o termo, a forma falada e "testado em <data>, <frase>". Se a forma
   sem regra já sai certa, registre também ("sem regra: sai certo"), pra ninguém testar de novo.
6. **Depois do `make voice`**, ouça as cenas que têm termo de risco (`mpv episodes/<ep>/audio/<cena>.mp3`).
   Errou? Ajuste a regra e rode `make voice` de novo: só aquela cena gasta crédito.

## Como escrever a forma falada (pt-BR)

- **Do jeito que um brasileiro de tecnologia fala em voz alta**, não do jeito do dicionário. "uái fái",
  não "uí-fi". Quando existem dois jeitos comuns, use o mais comum em vídeo brasileiro de tecnologia.
- **Acento marca a sílaba forte**: "ésse", "blutúf", "andróide". Sem acento a voz pode tonicizar errado.
- **Sigla soletrada**: letras separadas por espaço, com o nome da letra em português ("ésse ésse dê").
  Sigla que se fala como palavra fica como palavra ("RAM", "LED" → "léd").
- **Palavra inglesa**: aportuguese a grafia pra a voz não trocar de sotaque no meio da frase
  ("báite", "fírmuer", "dáunloud"). Palavra inglesa demais numa frase faz a voz "virar americana".
- **Números**: o modelo costuma escrever números por extenso sozinho, mas decimal, faixa ("2,4 a 5"),
  versão ("5.0") e número com unidade colada erram mais. Na dúvida, teste.
- **Símbolos**: "%" → "por cento", "×" → "vezes", "→" some da fala. Se o símbolo está na narração só pra
  legenda, ponha a forma falada no dicionário do episódio.

## Ritmo e entonação (o que não é pronúncia, mas soa errado)

- **Pontuação é a única direção de entonação** que esse modelo entende: vírgula é fôlego curto, ponto fecha,
  "?" sobe, "…" hesita. Frase sem pontuação sai corrida.
- **`||` vira pausa** de tamanho pela pontuação (ver `pauseAfter` em `shared/timeline.js`). Pausa demais
  numa cena deixa a fala travada; use onde a pausa cria expectativa.
- **Ênfase não existe na API**: o `*palavra*` do roteiro é só pra legenda e câmera. Pra voz enfatizar,
  ponha a palavra no fim da frase curta: "Quem escreve é *o PC*." enfatiza mais que "O PC é quem escreve".
- **Mesmo termo, mesma forma, em todo episódio.** O dicionário é a única fonte; não invente variação.

## O que não fazer

- Trocar o modelo da voz pra ganhar suporte a fonema (o v3 e o v4 aceitam IPA) sem testar o David nele antes:
  a voz é a identidade do canal. Se um dia valer a pena, teste numa cena e compare.
- Pôr regra no dicionário sem ter ouvido o erro.
- Colocar a forma falada na narração e estragar a legenda.
