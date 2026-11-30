# Remodelagem dos modelos fracos

Tarefa pro Claude Code. Pra rodar: `claude`, e "lê docs/producao/remodelagem.md e executa".
Pode rodar em paralelo com a produção de roteiros (não mexe em roteiro).

## Regras

1. **Use a skill `objetos-3d` em cada modelo**, do jeito que ela manda, incluindo a seção "Melhorar um modelo
   que já existe": os campos de hoje continuam funcionando (ep00 e ep01 têm que renderizar sem mudar o roteiro).
2. **Antes e depois lado a lado:** `make modelos TIPO=<tipo>` antes de começar (copie a foto antiga) e depois.
   Mostre as duas pro Lucas.
3. **Atualize a linha do modelo em `docs/modelos.md`** (nota, estado, problema) e a foto.
4. **Um commit por modelo**, com a nota antes e depois.
5. Ao mexer em modelo usado no ep00 ou ep01, rode `node pipeline/golden.mjs --update` só depois de conferir
   os stills (no CI ele confere).

## Ordem

Do mais visto e mais quebrado pro menos:

1. **Ajuste de brilho geral (rápido).** `transistor`, `ram`, `gpu`, `mem_cells`, `packet` e o anel do `fan`:
   área grande emissiva abaixo de 1,2; só ponto pequeno acima. Confira no catálogo que nada mais vira mancha.
2. **`key`:** tecla de verdade. Tampa esculpida (topo levemente côncavo, laterais inclinadas e arredondadas,
   legenda impressa), carcaça do switch com encaixe, haste em cruz visível no corte. É o quadro 0 do ep01 e
   volta em qualquer episódio de teclado.
3. **`phone`:** se ainda não existe (semana 1, fase 0), faça agora; se existe, confira a nota.
4. **`screen`:** monitor com moldura fina, aresta chanfrada, pé de metal com base oval, e o conteúdo atual
   da tela intacto.
5. **`cable`:** cabo USB de verdade: capa de borracha mais grossa, conector com capa plástica e ponta
   metálica (USB-C por padrão, campo `plug` pra trocar), pulsos correndo por dentro.
6. **`fan`:** moldura quadrada com furos nos cantos, 7 pás curvas, cubo central com adesivo, anel de luz
   opcional e sutil.
7. **`hdd`:** carcaça de alumínio com tampa, prato espelhado, braço triangular com cabeça na ponta, ímã do
   atuador; `cutaway` tira a tampa.
8. **`chip`:** pernas em asa de gaivota (dobradas pra baixo e pra fora), corpo com chanfro, marca do pino 1.
9. **`gate`:** símbolo clássico (E em formato D, OU curvo, bolinha do NÃO) em relevo, com fios de entrada e
   saída que acendem.
10. **`terminal`, `packet`, `bit_grid`, `gpu`, `ram`:** acabamento (chanfro, moldura, relevo).

Depois de cada modelo, regenere o catálogo dele. No fim, regenere tudo (`make modelos`) e mande ao Lucas a
folha de contato com o antes e depois de cada um.
