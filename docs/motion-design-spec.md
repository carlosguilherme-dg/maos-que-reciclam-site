# Especificação de motion

Tecnologia: GSAP + ScrollTrigger, carregados sob demanda apenas para as duas cenas (nenhum outro plugin). Arquitetura, lifecycle e fallback: seção "Princípios de motion" de `CLAUDE.md`.

Estado: as duas cenas estão implementadas em modos animados, todos com `prefers-reduced-motion: no-preference` e JS funcional:
- **desktop (>= 860px)**: pin + scrub (seções A e B abaixo);
- **mobile (< 860px)**, sem pin: "O que fazemos" anima cada quadro localmente; "Conscientização" é **uma narrativa contínua com palco sticky** (ver "Mobile").

Com `reduce`, sem JS, falha do GSAP (ou, em Conscientização, celular deitado com altura < 521px) vale a sequência estática (`HowWeWork.astro`, `Awareness.astro`), que é também a fonte semântica de todos os modos. Quadros gerados por `src/lib/scenes.ts`, a mesma geometria usada nas animações.

## Regras gerais
- Scroll reversível: voltar ao topo desfaz a animação.
- Respeitar `prefers-reduced-motion`: sem pin/scrub; apresentar o conteúdo estático, em sequência legível. Usar `gsap.matchMedia()` para separar os casos (`no-preference` / `reduce`) e viewports.
- Abaixo de 860px: nunca há pin, snap nem captura de toque/roda; o scroll é o nativo.
- Animar `transform`/`opacity`; evitar layout thrash. Conteúdo essencial deve existir no HTML (não depender do JS para ser lido).
- Restante do site: motion discreto (transições curtas, revelações sutis) via tokens `--duration-*`/`--ease-standard`, sem competir com as duas seções abaixo.
- Header: clique nos links faz smooth scroll (CSS, só em `no-preference`) e a seção ativa é destacada via `aria-current` (IntersectionObserver, em `SiteHeader`).

## Geometria compartilhada (`src/lib/scenes.ts`)
Funções puras; posições em % da caixa. Regras que as cenas obedecem (não ajustar por offset em CSS):
- **Lotes de "O que fazemos"** (`FLOW_BALE`): recipiente aberto em cima. As peças esperam em duas colunas logo acima da boca do lote e **descem na vertical** (mesmo x) até posições finais calculadas a partir do fundo; o lote aparece antes de as peças descerem, e na saída lote e conteúdo usam a mesma curva e o mesmo fade (nunca se separam). Posição e tamanho do lote chegam ao CSS como `--x/--y/--w/--h` e, no modo animado, o GSAP escreve **x e y** do lote (escrever só `x` deixava uma translação residual do CSS e subia o lote em relação às peças).
- **Conscientização** (`AWARENESS_STOPS`, `AWARENESS_SHAPES`): a cena tem estados de repouso (cena vazia · pilha após o 1º/2º/3º lote · ponto escuro · início da separação · final). Os resíduos caem em **3 lotes** que terminam de pousar antes do repouso seguinte, então qualquer controlador pode segurar o progresso num repouso sem peça congelada no ar. Tamanho das peças (`AWARENESS_SHAPES`) é a única fonte (aplicado como `--k/--ar`); as pilhas ordenadas apoiam a **base** no chão, com passo vertical único entre colunas, e a proporção real do palco (`aspect`) entra no cálculo (peças medem % da largura, posições % da altura).
- **Rótulos finais**: legendas Papel/Plástico/Metal/Vidro na mesma linha (`labelY`); os três indicadores de grupo (RECICLÁVEIS, ORGÂNICOS, REJEITO) compartilham o mesmo `top` (`groupTop`); recicláveis seguem destacados (traço turquesa mais grosso) e separados de orgânicos e rejeito por um vão.

## A) O que fazemos (`#o-que-fazemos`)
Cena temporariamente **pinned** (~3,2 alturas de palco de scroll + o palco, ~4 telas), progresso ligado ao scroll (**scrub**), contando aproximadamente:

coleta → triagem/separação → preparação/organização (peças entram nos lotes) → destinação/encaminhamento.

Reversível. Conteúdo operacional real depende da ONG.

## B) Conscientização (`#conscientizacao`)
Scrollytelling pinned no desktop; o bloco "O que você pode fazer hoje" segue como HTML normal depois do pin:

acúmulo visual de resíduos → dados ambientais brasileiros → "jogar fora" não significa desaparecer → separação correta dos materiais → transição "Agora é sua vez de agir." → ações práticas (HTML normal).

Cada dado exibido deve ter fonte e ano explícitos.

### Ritmo no desktop (`src/scripts/scrollytelling/awareness.ts`)
O ritmo dos **textos** é desacoplado do dos **resíduos**. O scroll, medido em "telas" do palco (`SCREENS = 6,9`, antes 5,2, mas sem o antigo trecho de contagem 1–4), passa por `SCENE_KEYS`: o progresso da cena sobe de um repouso ao seguinte na velocidade aparente anterior (cada lote cai em ~0,5 tela) e depois **fica reto** enquanto o painel é lido. Cada painel (`WINDOWS`) entra, permanece inteiro à vista e só depois sai; as janelas não se sobrepõem.

| Tela do scroll | Cena | Texto |
| --- | --- | --- |
| 0 – 0,4 | vazia | intro (sai em 0,28–0,4) |
| 0,4 – 3,4 | 3 lotes de resíduos (queda 0,5 tela + repouso 0,5 tela cada) | 3 dados, ~1 tela cada, ~0,76 tela totalmente visível |
| 3,4 – 4,5 | escurece → repouso escuro → clareia | "Fora é apenas outro lugar." (inteira em 3,75–4,13) |
| 4,5 – 5,75 | separação por tipo | guia de descarte (entra 4,7–4,85) |
| 5,75 – 6,35 | final organizado (repouso) | guia inteiro, sem competir com a ilustração |
| 6,47 – 6,9 | final organizado | "Agora é sua vez de agir." ↓ (transição curta, sem contagem) |

Depois do pin, o bloco "O que você pode fazer hoje" (HTML normal, mesmos dados) aparece logo abaixo; o link "Pular animação" leva a ele. Não há etapa de scroll que exista só para avançar numeração.

## Mobile (< 860px, `no-preference`)
Sem pin, sem snap e sem captura de toque.

- **O que fazemos** (`mobile.ts`): progressive enhancement da sequência estática, sem mudar o layout. Cada quadro (`[data-motion-frame]`) traz uma camada `overlay` aria-hidden que um ScrollTrigger local (sem pin, scrub 0,3 s, do topo do quadro a 85% da tela até a base a 35%) desenha. Quatro capítulos locais, um por etapa (`flowScene` 0,02–0,25 · 0,25–0,50 · 0,50–0,72 · 0,72–0,90), e o quadro final fecha o anel (0,90–1).
- **Conscientização** (`story.ts`, `AwarenessStory.astro`; ativa com altura >= 521px): **uma única narrativa vertical**. Um palco (`position: sticky`, altura `clamp(13rem, 40svh, 22rem)`, uma só ilustração 4:3 que persiste) fica no topo, e os momentos de texto seguem o fluxo normal **por baixo** dele: intro → 3 dados → "Fora é apenas outro lugar." (banda verde) → guia de descarte → "Agora é sua vez de agir.". O palco só é sticky dentro da narrativa e sai da tela com ela; depois vem "O que você pode fazer hoje". Mecanismo: cada momento tem um ScrollTrigger (sem pin) que leva a cena de um repouso ao seguinte (`AWARENESS_STOPS`) enquanto o topo dele sobe da base da tela até a linha de leitura, logo abaixo do palco; quando o texto chega lá a cena já está no estado que ele descreve. Faixas contíguas: progresso contínuo, reversível e dependente só da posição do scroll (âncora, rolagem rápida e voltar levam direto ao estado certo). O escuro é a banda do momento "Fora" + camada de opacity no palco. Com `data-motion="story"` a camada estática sai da vista (continua lida por leitores de tela) e o scroll é compensado (`keepAnchored`/#hash) porque a altura da seção muda. Sticky foi escolhido em vez de cenas repetidas (como era) ou de pin longo: mantém continuidade espacial das peças e deixa o texto na rolagem natural.
- Em celular deitado (altura < 521px) o palco comeria a área de leitura: vale a versão estática.
- Sem "Pular animação" (não há região presa). Âncoras e scroll-spy não mudam.

## Catadores (carrossel)
Não é scrollytelling, mas faz parte da experiência: trilho horizontal com **rolagem nativa + `scroll-snap`** (`scroll-snap-stop: always`, um perfil por vez; o próximo aparece ~12–16% à direita), controles (contador, pontos, setas) **acima** dos perfis, sem autoplay e sem loop (setas ficam `aria-disabled` nas pontas). O script só sincroniza o indicador com a posição de rolagem; swipe, trackpad, teclado (setas/Home/End no trilho focável) e setas usam o mesmo mecanismo. O trilho só rola em x (o gesto vertical segue para a página). Com mais de 7 perfis os pontos somem e ficam contador + setas. Sem JS: perfis empilhados, sem controles.

## Fora de escopo por ora
Assets de fotografia e roteiro operacional final de cada etapa (a mecânica não depende deles). Os dados ambientais nacionais já vêm de `src/data/verified.ts` (mesma fonte do fallback estático e do palco).
