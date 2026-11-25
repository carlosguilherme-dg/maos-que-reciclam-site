# CLAUDE.md — Mãos que Reciclam

Memória operacional do projeto. Detalhes de produto: `docs/product-spec.md`. Motion: `docs/motion-design-spec.md`. Não duplique o conteúdo deles aqui.

## Propósito
Site institucional single-page, sem login, da ONG **Mãos que Reciclam** (associação de catadores e recicladores, Uberlândia/MG, formalizada em 09/09/2025). Este repositório é o código-fonte definitivo e será transferido à ONG: priorize manutenção simples e legibilidade.

## Arquitetura técnica
- Astro (site **estático**, sem SSR), TypeScript `strict`, npm, CSS puro com custom properties.
- GSAP + ScrollTrigger: usados somente nas duas seções de scrollytelling, carregados sob demanda (ver "Princípios de motion").
- JS cliente somente onde houver necessidade real (hoje: menu compacto + scroll-spy em `SiteHeader`, carrossel em `Catadores` (rolagem nativa + scroll-snap, sem autoplay), scrollytelling em `src/scripts/scrollytelling/`; menu e carrossel em JS nativo, sem biblioteca). Sem framework de UI (React/Vue/Svelte).
- Node >= 22.22.0 (exigência do Astro 7); `.node-version` fixa o major 22 para o build da Cloudflare.
- Publicação (decidida): Cloudflare Workers só com arquivos estáticos. `wrangler.jsonc` serve a pasta `dist` (sem código de servidor); no painel: build command `npm run build`, deploy command `npx wrangler deploy`, e o nome do projeto deve ser `maos-que-reciclam-site`. Domínio próprio continua pendente.
- `src/data/site.ts`: fonte única da lista/ordem de seções e dados do site. `src/data/content.ts`: conteúdo estrutural e mocks (timeline, etapas, pessoas mock, pontos de coleta, canais). Canal/ponto sem `href`/`mapUrl` renderiza como pendente (sem link); preencher o dado o transforma em link real.
- **Dados em três camadas** (`src/data/`): `verified.ts` (dados reais: `institution`, os fatos institucionais confirmados, e os números nacionais de Conscientização, com valor, ano-base e fonte; nunca levam marca de demo nem `.pending`), `demo.ts` (conteúdo FICTÍCIO: perfis, pontos de coleta, indicadores) e `content.ts` (estrutura e pendências da ONG). `active.ts` escolhe entre demo e pendente; os componentes leem `active`. **Modo demonstração**: a chave única é `demoMode` em `site.ts`; ligado, o site exibe `demo.ts` e o selo fixo "Protótipo · conteúdo demonstrativo" (`DemoBadge`). Desligar antes de publicar. Fotos: `media.ts` + `Photo.astro` (placeholder até haver `image` local de `src/assets`). Com `demoMode`, os espaços usam as imagens FICTÍCIAS geradas por IA de `src/assets/demo/` (ligadas em `demoAssets.ts`); apagar a pasta e o arquivo antes de publicar. Coleta de fotos/vídeos com a ONG: `docs/media-shot-list.md`.
- `src/styles/tokens.css`: design tokens (paleta aprovada). `src/styles/global.css`: base e utilitários (`.container`, `.section`, `.eyebrow`, `.button`, `.pending`, `.pending-value`, `.placeholder`).
- Uma seção = um componente em `src/components/` (CSS escopado no próprio arquivo); `src/pages/index.astro` só os compõe. `Lockup` (marca oficial) e `Placeholder` são compartilhados. `src/lib/scenes.ts`: geometria pura e determinística das duas cenas (única fonte: gera os quadros estáticos no build e alimenta a animação no navegador).

## Estrutura da página
Ordem e âncoras fixas: `#inicio`, `#quem-somos`, `#o-que-fazemos`, `#catadores`, `#conscientizacao`, `#como-ajudar`, `#contato`, mais footer institucional. Header fixo: menu completo (7 links + CTA "Quero ajudar" → `#como-ajudar`) a partir de **1280px**; abaixo, logo + CTA + botão Menu (`<dialog>` modal). Seção ativa via IntersectionObserver (`aria-current`). Layout de duas colunas a partir de 860px. Bloco de vídeo institucional entre Quem somos e O que fazemos (hoje só visual: sem iframe nem script de terceiros; o player entra sob demanda, após clique).

## Princípios visuais
- Conceito aprovado: **"O ciclo tem mãos."** Fundo branco/editorial, fotografia humana real como protagonista, arcos/linhas/círculos de ciclo, poucas caixas, composição editorial (não "dashboard").
- Paleta aprovada (em `tokens.css`): verde profundo `#0E3E27` (tinta), verde de apoio/hover `#1A6B3C`, turquesa gráfico `#1FA99B` (nunca texto), turquesa de texto `#0B6E64`, dourado `#F6BE2C` (CTA/ações humanas), verde folha `#6CB33F` (uso mínimo), papel `#F7F5EF`, texto secundário `#3E4E47`, divisórias `#E2DED3`. Mudar sempre pelos tokens.
- Tipografia: **Bricolage Grotesque** (variável, eixo óptico), hospedada em `src/assets/fonts` (OFL; licença no mesmo diretório). Família única; sem fontes de terceiros em runtime.
- Evitar estética genérica de "site ecológico verde com folhas".
- **Marca**: reconstrução vetorial do PNG de referência concluída ("Brasil", "ONG" e marca d'água removidos). Masters em `src/assets/brand/` (`logo-primary`, `logo-horizontal`, `logo-horizontal-light` para fundo escuro, `symbol`); regras em `docs/brand-guidelines.md`. Símbolo: anel com setas a 120° (única mudança geométrica) + mãos e folha do desenho original (trace do PNG); as cores da logo vêm do original e ficam só nos SVGs, os tokens do site não mudam. Tipografia oficial = Bricolage Grotesque (nome da logo em 800, convertido em paths). `Lockup` insere o SVG inline (`decorative` dentro de link já nomeado). Não redesenhar a marca nem usar o PNG; é dado real, aparece com ou sem `demoMode`.

## Princípios de motion
- Só duas áreas com animação avançada: **O que fazemos** (~4 telas de scroll) e **Conscientização** (~6 telas), GSAP + ScrollTrigger, pinned + scrub, reversíveis.
- Resto do site: motion discreto, sem competir com essas duas.
- `prefers-reduced-motion` respeitado desde a fundação (tokens zeram durações; smooth scroll só em `no-preference`; carrossel nunca inicia autoplay).
- **Modo animado = `prefers-reduced-motion: no-preference` + JS funcional**, em duas versões: desktop (>= 860px, pin + scrub) e mobile (< 860px, **sem pin**: "O que fazemos" por quadro; Conscientização como narrativa única com palco `sticky`, `story.ts`, só com altura >= 521px). Em qualquer outro caso (reduced-motion, sem JS, falha ao carregar/inicializar o GSAP) vale a **versão estática**, que é o fallback obrigatório e a fonte semântica. Conteúdo nunca depende do GSAP.
- Arquitetura em camadas (cada seção): `[data-motion-static]` (HTML estático completo, sempre no DOM) + palco `.motion` (`FlowMotionStage`, `AwarenessMotionStage`; `aria-hidden`, sem texto novo, invisível por padrão). O script só marca a seção com `data-motion="on"` depois de inicializar; aí o palco aparece e a camada estática sai da vista (continua lida por leitores de tela). No mobile, "O que fazemos" usa `data-motion="mobile"`: o palco fica oculto e a camada `overlay` (aria-hidden) de cada quadro estático (`[data-motion-frame]`) o cobre, sem mudar o layout; Conscientização usa `data-motion="story"`: a camada estática sai da vista e entra `AwarenessStory` (palco sticky único + texto em fluxo normal). "O que você pode fazer hoje" (Conscientização) é HTML normal em todos os modos; o palco termina com a transição curta "Agora é sua vez de agir.", sem etapa de scroll própria. Ritmo, marcos e geometria: `docs/motion-design-spec.md`.
- Carregamento: `src/scripts/scrollytelling/index.ts` (leve) só faz `import()` dinâmico do motor (`motion.ts`, com GSAP + ScrollTrigger) quando o modo animado se aplica; com reduced-motion o GSAP nem é baixado. Lifecycle e cleanup por `gsap.matchMedia()`, um ramo por modo (desktop: `flow.ts`/`awareness.ts`/`pin.ts`; mobile: `mobile.ts` e `story.ts`), trocados sem reload no resize pelos 860px e na mudança de reduced-motion: mata triggers, remove pin-spacers, limpa estilos inline e devolve o estático.
- Cada cena: ScrollTrigger → proxy de progresso 0–1 → `flowScene()`/`awarenessScene()` (`src/lib/scenes.ts`, `round: false`) → `transform`/`opacity` em elementos que já existem (`FlowScene` com `live` ou `overlay`; `AwarenessScene` com `live`). Nada de montar/desmontar DOM nem ler layout por frame.
- Cada palco tem o link "Pular animação" (âncora real para depois do pin; não existe no mobile, que não prende nada). No desktop, ao ligar/desligar a animação o scroll é compensado (`keepAnchored`) e em carga com `#hash` o destino é reaplicado.

## Acessibilidade e performance
- HTML semântico; uma `h1`; cada `section` com `aria-labelledby`; skip link; foco visível; tudo operável por teclado.
- Imagens com `alt` significativo; contraste adequado; nada que dependa só de cor.
- Sem dados/fontes/scripts de terceiros em runtime (Bricolage Grotesque é hospedada localmente). Vídeo/YouTube só sob demanda. JS mínimo, imagens otimizadas, sem layout shift.

## Não adicionar sem decisão explícita
Backend, banco de dados, autenticação, CMS, formulário persistente, meios de pagamento, SSR, framework de UI, analytics, GitHub Actions/CI, deploy/Cloudflare/domínio, novas dependências sem necessidade concreta, abstrações prematuras. Não abrir PR sem pedido do usuário; não commitar em `main`.

## Validação e testes
Sem suíte extensa nem ciclos repetidos de teste. Ao fim de uma tarefa, rodar uma vez cada: `npm run check` e `npm run build`. Corrigir e repetir só o comando que falhou.

## Fatos confirmados (fonte única: `institution` em `src/data/verified.ts`)
Nome público **Mãos que Reciclam** (sem "ONG" nem "Brasil" no nome); comunicação como **ONG**; razão social Associação dos Catadores e Recicladores Mãos que Reciclam; CNPJ 62.629.333/0001-31; formalização em 09/09/2025; Uberlândia/MG. O nome da presidência está oculto de propósito (`presidentName: null`, aguardando autorização); preencher em `verified.ts` o devolve ao rodapé. Aparecem como reais, com ou sem `demoMode`. Não duplicar esses valores em outros arquivos; endereço, telefone, e-mail e natureza jurídica continuam não confirmados.

## Pendências de confirmação da ONG
Conteúdo abaixo **não** pode aparecer como fato; deve estar marcado com `.pending`/mock:
- endereço, natureza jurídica e demais dados jurídicos, área de transparência;
- história, demais marcos da linha do tempo e indicadores de impacto;
- fotos, nomes e histórias dos catadores (exige autorização);
- pontos de coleta, materiais aceitos, regras de solicitação de coleta, detalhes operacionais;
- parceiros;
- WhatsApp, Instagram, e-mail; chave PIX;
- vídeo institucional, domínio;

Nada acima é apresentado como fato: fotos são placeholders (`Photo`/`Placeholder`), pessoas, pontos e indicadores são mocks ("Pessoa 0N", "XX") ou, com `demoMode`, conteúdo fictício etiquetado; WhatsApp, Instagram, e-mail e PIX aparecem como "a confirmar"; botões sem destino confirmado ficam `disabled`. Já são dados reais e verificados (em `verified.ts`): os fatos institucionais acima e os três números nacionais de Conscientização (SINISA 2024, ano-base 2023).

Ao lançar: remover `noindex` de `src/layouts/BaseLayout.astro` e definir `site` em `astro.config.mjs`.
