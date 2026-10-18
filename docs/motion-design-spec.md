# Especificação de motion

Tecnologia: GSAP + ScrollTrigger, carregados sob demanda apenas para as duas cenas (nenhum outro plugin). Arquitetura, lifecycle e fallback: seção "Princípios de motion" de `CLAUDE.md`.

Estado: as duas cenas estão implementadas. Modo animado = viewport >= 860px, `prefers-reduced-motion: no-preference` e JS funcional; caso contrário, sequência estática (`HowWeWork.astro`, `Awareness.astro`), que é a referência de `reduce`, mobile e sem JS. Quadros gerados por `src/lib/scenes.ts`, a mesma geometria usada na animação.

## Regras gerais
- Scroll reversível: voltar ao topo desfaz a animação.
- Respeitar `prefers-reduced-motion`: sem pin/scrub; apresentar o conteúdo estático, em sequência legível. Usar `gsap.matchMedia()` para separar os casos (`no-preference` / `reduce`) e viewports.
- Abaixo de 860px: sequência estática, sem pin (decisão fechada).
- Animar `transform`/`opacity`; evitar layout thrash. Conteúdo essencial deve existir no HTML (não depender do JS para ser lido).
- Restante do site: motion discreto (transições curtas, revelações sutis) via tokens `--duration-*`/`--ease-standard`, sem competir com as duas seções abaixo.
- Header: clique nos links faz smooth scroll (CSS, só em `no-preference`) e a seção ativa é destacada via `aria-current` (IntersectionObserver, em `SiteHeader`).

## A) O que fazemos (`#o-que-fazemos`)
Cena temporariamente **pinned** (~3,2 alturas de palco de scroll + o palco, ~4 telas), progresso ligado ao scroll (**scrub**), contando aproximadamente:

coleta → triagem/separação → preparação/organização → destinação/encaminhamento.

Reversível. Conteúdo operacional real depende da ONG.

## B) Conscientização (`#conscientizacao`)
Scrollytelling pinned (~5,2 alturas de palco + o palco, ~6 telas); o bloco "O que você pode fazer hoje" segue como HTML normal depois do pin:

acúmulo visual de resíduos → dados ambientais brasileiros → "jogar fora" não significa desaparecer → separação correta dos materiais → ações práticas do usuário.

Cada dado exibido deve ter fonte e ano explícitos.

## Fora de escopo por ora
Assets de fotografia e roteiro operacional final de cada etapa (a mecânica não depende deles). Os dados ambientais nacionais já vêm de `src/data/verified.ts` (mesma fonte do fallback estático e do palco).
