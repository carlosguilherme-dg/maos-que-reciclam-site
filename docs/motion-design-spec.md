# Especificação de motion

Tecnologia: GSAP + ScrollTrigger, carregados sob demanda apenas para as duas cenas (nenhum outro plugin). Arquitetura, lifecycle e fallback: seção "Princípios de motion" de `CLAUDE.md`.

Estado: as duas cenas estão implementadas em dois modos animados, ambos com `prefers-reduced-motion: no-preference` e JS funcional:
- **desktop (>= 860px)**: pin + scrub (seções A e B abaixo);
- **mobile (< 860px)**: motion leve, **sem pin**, ligado à passagem de cada quadro pela tela (ver "Mobile").

Com `reduce`, sem JS ou falha do GSAP vale a sequência estática (`HowWeWork.astro`, `Awareness.astro`), que é também a fonte semântica dos dois modos. Quadros gerados por `src/lib/scenes.ts`, a mesma geometria usada nas animações.

## Regras gerais
- Scroll reversível: voltar ao topo desfaz a animação.
- Respeitar `prefers-reduced-motion`: sem pin/scrub; apresentar o conteúdo estático, em sequência legível. Usar `gsap.matchMedia()` para separar os casos (`no-preference` / `reduce`) e viewports.
- Abaixo de 860px: nunca há pin, snap nem captura de toque/roda; o scroll é o nativo.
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

## Mobile (< 860px, `no-preference`)
Progressive enhancement da sequência estática, sem mudar o layout (`src/scripts/scrollytelling/mobile.ts`). Cada quadro estático (`[data-motion-frame]`) traz uma camada `overlay` aria-hidden; com `data-motion="mobile"` ela cobre o quadro e um ScrollTrigger local (sem pin, scrub 0,3 s, do topo do quadro a 85% da tela até a base a 35%) a desenha numa faixa de progresso da cena. Capítulos independentes: o estado depende só da posição do scroll.
- **O que fazemos**: quatro capítulos locais, um por etapa (`flowScene` 0,02–0,25 · 0,25–0,50 · 0,50–0,72 · 0,72–0,90), e o quadro final fecha o anel (0,90–1).
- **Conscientização**: três momentos locais, A acúmulo (`awarenessScene` 0,05–0,36), B "Fora é apenas outro lugar." (0,37–0,53; o escuro é o do bloco estático, a frase entra com opacity/escala leves) e C reorganização (0,53–0,80). Os dados reais só ganham entrada (sem contador); D segue HTML normal.
- Sem "Pular animação" (não há região presa). Âncoras, scroll-spy e carrossel não mudam.

## Fora de escopo por ora
Assets de fotografia e roteiro operacional final de cada etapa (a mecânica não depende deles). Os dados ambientais nacionais já vêm de `src/data/verified.ts` (mesma fonte do fallback estático e do palco).
