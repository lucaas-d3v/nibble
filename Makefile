EP ?= ep01_tecla
ZIG ?= zig

.PHONY: help install episodio fala fala-teste modelos dev gpu-check brand new schema thumb thumb-vertical retention validate stills preview render render60 smooth master voice voices video wasm

help:
	@echo "make install             instala dependências"
	@echo "make dev                 prévia no navegador: http://127.0.0.1:5173/?ep=$(EP)&fps=1"
	@echo "make new EP=ep02_x TITLE=\"...\"  cria um episódio válido para começar"
	@echo "make episodio EP=...      tudo: valida, voz, render 60 fps, thumbs, vídeo com e sem voz"
	@echo "make fala EP=...          mostra o texto que vai pra voz (com o dicionário), sem gastar"
	@echo "make fala-teste TEXTO=..  gera só a frase em voice/teste.mp3 pra ouvir a pronúncia"
	@echo "make modelos [TIPO=..]    foto de catálogo de cada modelo em docs/modelos/"
	@echo "make brand [PECA=perfil]  foto de perfil e banners (brand/out/)"
	@echo "make gpu-check           testa os caminhos até a GPU"
	@echo "make retention EP=...    nota de retenção do roteiro e o que corrigir"
	@echo "make validate EP=...     confere o roteiro"
	@echo "make thumb EP=... [SCENE=n AT=s TITLE=... FORMATO=wide|vertical]  thumbnails 16:9 e 9:16 Full HD (saem junto no make render)"
	@echo "make schema              regenera o esquema JSON do roteiro"
	@echo "make stills EP=... [SCENE=n]   3 PNGs por cena"
	@echo "make preview EP=... [SCENE=n]  vídeo rápido (540x960, 15 fps)"
	@echo "make render EP=...       vídeo final (1080x1920, 30 fps, 16 amostras)"
	@echo "make render60 EP=...     vídeo final a 60 fps (o dobro do tempo de render)"
	@echo "make smooth EP=...       procura trancos quadro a quadro a 30 e 60 fps"
	@echo "make master EP=...       master ProRes 4444"
	@echo "make voices              lista as vozes da ElevenLabs (precisa ELEVENLABS_API_KEY)"
	@echo "make voice EP=...        gera a narração de cada cena (ElevenLabs, com cache)"
	@echo "make video EP=...        mixa voz, efeitos, fundo e trilha, gera o mp4 final e o .srt"
	@echo "make wasm                recompila os módulos Zig (partículas e gerador de placas)"
	@echo "Usa a placa de vídeo por padrão (render no WebGL e vídeo no VAAPI); CZ_GPU=0 põe a CPU na frente (lento)."

install:
	npm install

dev:
	npx vite

brand:
	node pipeline/brand.mjs $(PECA) $(if $(GUIAS),--guides,) $(if $(RASCUNHO),--draft,)

gpu-check:
	node pipeline/browser.mjs

new:
	node pipeline/new.mjs $(EP) $(if $(TITLE),--title "$(TITLE)",)

schema:
	node pipeline/schema.mjs

thumb:
	node pipeline/thumb.mjs $(EP) $(if $(SCENE),--scene $(SCENE),) $(if $(AT),--at $(AT),) $(if $(TITLE),--title "$(TITLE)",) $(if $(FORMATO),--format $(FORMATO),)

thumb-vertical:
	node pipeline/render.mjs $(EP) --thumb --scene $(or $(SCENE),1) --at $(or $(AT),2)

retention:
	node pipeline/retention.mjs $(EP)

validate:
	node pipeline/validate.mjs $(EP)

stills:
	node pipeline/render.mjs $(EP) --stills $(if $(SCENE),--scene $(SCENE),)

preview:
	node pipeline/render.mjs $(EP) --preview $(if $(SCENE),--scene $(SCENE),)

render:
	node pipeline/render.mjs $(EP) $(if $(SCENE),--scene $(SCENE),)
	$(if $(SCENE),,node pipeline/thumb.mjs $(EP))

render60:
	node pipeline/render.mjs $(EP) --fps 60 $(if $(SCENE),--scene $(SCENE),)
	$(if $(SCENE),,node pipeline/thumb.mjs $(EP))

smooth:
	node pipeline/smoothness.mjs $(EP)

master:
	node pipeline/render.mjs $(EP) --codec prores

voices:
	@[ -f $(HOME)/.config/camada-zero/env ] && . $(HOME)/.config/camada-zero/env; \
	node pipeline/voice.mjs --voices

voice:
	@[ -f $(HOME)/.config/camada-zero/env ] && . $(HOME)/.config/camada-zero/env; \
	node pipeline/voice.mjs $(EP) $(if $(SCENE),--scene $(SCENE),) $(if $(VOICE),--voice $(VOICE),)

video:
	node pipeline/assemble.mjs $(EP) $(if $(VIDEO),--video $(VIDEO),) $(if $(PEAK),--peak $(PEAK),) $(if $(LUFS),--lufs $(LUFS),)

video-sem-voz:
	node pipeline/assemble.mjs $(EP) --no-voice $(if $(VIDEO),--video $(VIDEO),) $(if $(PEAK),--peak $(PEAK),) $(if $(LUFS),--lufs $(LUFS),)

wasm:
	$(ZIG) build-exe sim/sim.zig -target wasm32-freestanding -O ReleaseSmall -fno-entry -rdynamic -femit-bin=engine/public/sim.wasm
	$(ZIG) build-exe sim/gen.zig -target wasm32-freestanding -O ReleaseFast -fstrip -fno-entry -rdynamic -femit-bin=engine/public/gen.wasm

# Um episódio do roteiro ao vídeo pronto. A voz vem antes do render (as cenas duram o que a fala dura)
# e só gera de novo as cenas cujo texto mudou. Para no primeiro erro.
episodio:
	node pipeline/validate.mjs $(EP)
	$(MAKE) --no-print-directory voice EP=$(EP)
	node pipeline/retention.mjs $(EP)
	$(MAKE) --no-print-directory render60 EP=$(EP)
	$(MAKE) --no-print-directory video EP=$(EP)
	$(MAKE) --no-print-directory video-sem-voz EP=$(EP)
	@printf "\npronto: episodes/$(EP)/output/ ($(EP)_final.mp4, _sem_voz.mp4, _thumb.jpg, _thumb_9x16.jpg, .srt)\n"

# Pronúncia: o que a voz vai receber (grátis) e teste de uma frase (gasta ~1 crédito por caractere)
fala:
	node pipeline/voice.mjs $(EP) --dry

fala-teste:
	@[ -f $(HOME)/.config/camada-zero/env ] && . $(HOME)/.config/camada-zero/env; \
	node pipeline/voice.mjs --test "$(TEXTO)" && (command -v mpv >/dev/null && mpv --really-quiet voice/teste.mp3 || true)

# Catálogo visual dos modelos (docs/modelos/<tipo>.jpg); TIPO="key phone" faz só esses
modelos:
	node pipeline/modelos.mjs $(TIPO)
