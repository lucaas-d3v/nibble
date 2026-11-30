# Ciclo de produção (a cada 48 h)

Tarefa recorrente pro Claude Code. Pra rodar: `claude`, e "lê docs/producao/ciclo.md e executa".
O Lucas cola junto os números do YouTube Studio dos vídeos que completaram 48 h desde o último ciclo.

## 1. Aprender com o que foi publicado

1. Com os números que o Lucas colou (e o CSV da curva de retenção, se veio), siga a seção 9 ("Depois de publicar") da skill
   `roteiro-retencao`.
2. Atualize `docs/aprendizados.md` (hipótese de 1 vídeo; confirmado com 2 ou mais).
3. Atualize a tabela "Publicados" do `docs/ideias.md`.
4. Compare sempre a mesma janela (48 h) entre vídeos. Número de 22 h e de 48 h não se misturam.
5. Se um padrão foi confirmado, proponha a mudança na skill ou no `pipeline/retention.mjs`, num commit separado,
   e diga ao Lucas o que mudou e por quê.

## 2. Escrever os próximos 4 roteiros

1. Pegue os 4 próximos da tabela "Na fila" do `docs/ideias.md` (2 dias de publicação, 12h e 19h).
   Se a fila tiver menos de 8, avise o Lucas que está na hora de rodar `docs/producao/ideias-do-mes.md`.
2. Pra cada um, use as skills nesta ordem:
   - `roteiro-retencao`: o roteiro inteiro, aplicando o que acabou de entrar no `aprendizados.md`;
   - `objetos-3d`: pra cada objeto da "Lista de modelos" do roteiro que não existe ou está `melhorar`/`refazer`
     (a biblioteca `docs/modelos.md` cresce a cada ciclo; diga ao Lucas quais modelos entraram);
   - `fala-elevenlabs`: `make fala`, lista de riscos e testes de pronúncia antes de entregar.
3. Não rode `make voice` nem `make episodio`: o Lucas roda.
4. Um commit por episódio. A cada um pronto, avise em uma linha ("ep05_senha pronto: nota 95, ~30 s").
5. Atualize o estado na fila (`roteiro`) e preencha a coluna "Quando".

## 3. Fechar o ciclo

Mande ao Lucas, curto:
- o que os números mostraram (1 a 3 frases, com os números);
- o que mudou nos roteiros por causa disso;
- uma linha por episódio novo: nota, duração, maior risco, termos de pronúncia a conferir;
- quantas ideias ainda tem na fila.
