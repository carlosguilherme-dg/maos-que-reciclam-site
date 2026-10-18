# Especificação de motion

Tecnologia: GSAP + ScrollTrigger (instalados; ainda não utilizados). Carregar somente onde necessário.

Estado: as duas cenas existem como **sequências estáticas** em `HowWeWork.astro` e `Awareness.astro` (quadros gerados no build por `src/lib/scenes.ts`). Elas são a referência de `reduce`/mobile/sem JS; o scrollytelling deve melhorar esse HTML, não substituí-lo.

## Regras gerais
- Scroll reversível: voltar ao topo desfaz a animação.
- Respeitar `prefers-reduced-motion`: sem pin/scrub; apresentar o conteúdo estático, em sequência legível. Usar `gsap.matchMedia()` para separar os casos (`no-preference` / `reduce`) e viewports.
- Mobile: versão simplificada (menos camadas, pin curto ou ausente) quando necessário para desempenho e usabilidade.
- Animar `transform`/`opacity`; evitar layout thrash. Conteúdo essencial deve existir no HTML (não depender do JS para ser lido).
- Restante do site: motion discreto (transições curtas, revelações sutis) via tokens `--duration-*`/`--ease-standard`, sem competir com as duas seções abaixo.
- Header: clique nos links faz smooth scroll (CSS, só em `no-preference`) e a seção ativa é destacada via `aria-current` (IntersectionObserver, em `SiteHeader`).

## A) O que fazemos (`#o-que-fazemos`)
Cena temporariamente **pinned**, progresso ligado ao scroll (**scrub**), contando aproximadamente:

coleta → triagem/separação → preparação/organização → destinação/encaminhamento.

Reversível. Conteúdo operacional real depende da ONG.

## B) Conscientização (`#conscientizacao`)
Scrollytelling:

acúmulo visual de resíduos → dados ambientais brasileiros → "jogar fora" não significa desaparecer → separação correta dos materiais → ações práticas do usuário.

Cada dado exibido deve ter fonte e ano explícitos.

## Fora de escopo por ora
Animação (pin/scrub) das duas cenas, assets de fotografia e roteiro final de cada etapa.
