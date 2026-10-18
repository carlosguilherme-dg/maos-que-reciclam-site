# CLAUDE.md — Mãos que Reciclam

Memória operacional do projeto. Detalhes de produto: `docs/product-spec.md`. Motion: `docs/motion-design-spec.md`. Não duplique o conteúdo deles aqui.

## Propósito
Site institucional single-page, sem login, da ONG **Mãos que Reciclam** (associação de catadores e recicladores, Uberlândia/MG, formalizada em 2025). Este repositório é o código-fonte definitivo e será transferido à ONG: priorize manutenção simples e legibilidade.

## Arquitetura técnica
- Astro (site **estático**, sem SSR), TypeScript `strict`, npm, CSS puro com custom properties.
- GSAP + ScrollTrigger: dependência prevista para as duas seções de scrollytelling (instalada, ainda não importada: não entra no bundle).
- JS cliente somente onde houver necessidade real (hoje: menu compacto + scroll-spy em `SiteHeader`, carrossel em `Catadores`; JS nativo, sem biblioteca). Sem framework de UI (React/Vue/Svelte).
- Node >= 22.22.0 (exigência do Astro 7).
- `src/data/site.ts`: fonte única da lista/ordem de seções e dados do site. `src/data/content.ts`: conteúdo estrutural e mocks (timeline, etapas, pessoas mock, pontos de coleta, canais). Canal/ponto sem `href`/`mapUrl` renderiza como pendente (sem link); preencher o dado o transforma em link real.
- `src/styles/tokens.css`: design tokens (paleta aprovada). `src/styles/global.css`: base e utilitários (`.container`, `.section`, `.eyebrow`, `.button`, `.pending`, `.pending-value`, `.placeholder`).
- Uma seção = um componente em `src/components/` (CSS escopado no próprio arquivo); `src/pages/index.astro` só os compõe. `Lockup` (provisório) e `Placeholder` são compartilhados. `src/lib/scenes.ts`: geometria pura das duas cenas ilustrativas (gera os quadros estáticos no build; reaproveitável pelo GSAP).

## Estrutura da página
Ordem e âncoras fixas: `#inicio`, `#quem-somos`, `#o-que-fazemos`, `#catadores`, `#conscientizacao`, `#como-ajudar`, `#contato`, mais footer institucional. Header fixo: menu completo (7 links + CTA "Quero ajudar" → `#como-ajudar`) a partir de **1280px**; abaixo, lockup + CTA + botão Menu (`<dialog>` modal). Seção ativa via IntersectionObserver (`aria-current`). Layout de duas colunas a partir de 860px. Bloco de vídeo institucional entre Quem somos e O que fazemos (hoje só visual: sem iframe nem script de terceiros; o player entra sob demanda, após clique).

## Princípios visuais
- Conceito aprovado: **"O ciclo tem mãos."** Fundo branco/editorial, fotografia humana real como protagonista, arcos/linhas/círculos de ciclo, poucas caixas, composição editorial (não "dashboard").
- Paleta aprovada (em `tokens.css`): verde profundo `#0E3E27` (tinta), verde de apoio/hover `#1A6B3C`, turquesa gráfico `#1FA99B` (nunca texto), turquesa de texto `#0B6E64`, dourado `#F6BE2C` (CTA/ações humanas), verde folha `#6CB33F` (uso mínimo), papel `#F7F5EF`, texto secundário `#3E4E47`, divisórias `#E2DED3`. Mudar sempre pelos tokens.
- Tipografia: **Bricolage Grotesque** (variável, eixo óptico), hospedada em `src/assets/fonts` (OFL; licença no mesmo diretório). Família única; sem fontes de terceiros em runtime.
- Evitar estética genérica de "site ecológico verde com folhas". Não vetorizar nem redesenhar a logo: o `Lockup` é provisório e deve ser substituído pelo SVG oficial. A palavra "Brasil" da imagem de referência da marca não faz parte do nome público.

## Princípios de motion
- Só duas áreas com animação avançada: **O que fazemos** e **Conscientização** (GSAP + ScrollTrigger, pinned + scrub, reversível).
- Resto do site: motion discreto, sem competir com essas duas.
- `prefers-reduced-motion` respeitado desde a fundação (tokens zeram durações; smooth scroll só em `no-preference`; carrossel nunca inicia autoplay).
- **As duas cenas já existem em versão estática** (`HowWeWork`, `Awareness`): ela é o fallback obrigatório (mobile, reduced-motion, sem JS) e a base semântica do GSAP, que deve apenas melhorá-la (ganchos `data-scene`, `data-flow-*`, `data-awareness-step`). Conteúdo nunca depende do GSAP. Ver `docs/motion-design-spec.md`.

## Acessibilidade e performance
- HTML semântico; uma `h1`; cada `section` com `aria-labelledby`; skip link; foco visível; tudo operável por teclado.
- Imagens com `alt` significativo; contraste adequado; nada que dependa só de cor.
- Sem dados/fontes/scripts de terceiros em runtime (fontes de sistema por ora). Vídeo/YouTube só sob demanda. JS mínimo, imagens otimizadas, sem layout shift.

## Não adicionar sem decisão explícita
Backend, banco de dados, autenticação, CMS, formulário persistente, meios de pagamento, SSR, framework de UI, analytics, GitHub Actions/CI, deploy/Cloudflare/domínio, novas dependências sem necessidade concreta, abstrações prematuras. Não abrir PR sem pedido do usuário; não commitar em `main`.

## Validação e testes
Sem suíte extensa nem ciclos repetidos de teste. Ao fim de uma tarefa, rodar uma vez cada: `npm run check` e `npm run build`. Corrigir e repetir só o comando que falhou.

## Pendências de confirmação da ONG
Conteúdo abaixo **não** pode aparecer como fato; deve estar marcado com `.pending`/mock:
- razão social, CNPJ, endereço, dados jurídicos, área de transparência;
- história, linha do tempo e indicadores de impacto;
- fotos, nomes e histórias dos catadores (exige autorização);
- pontos de coleta, materiais aceitos, regras de solicitação de coleta, detalhes operacionais;
- parceiros;
- WhatsApp, Instagram, e-mail; chave PIX;
- dados ambientais (cada um com fonte e ano explícitos);
- vídeo institucional, logo em formato utilizável, paleta final, domínio.

Nesta etapa, nada acima é apresentado como fato: logo é lockup provisório, fotos são placeholders (`Placeholder`), pessoas são "Pessoa 0N", números são "XX", botões sem destino confirmado ficam `disabled`.

Ao lançar: remover `noindex` de `src/layouts/BaseLayout.astro` e definir `site` em `astro.config.mjs`.
