# CLAUDE.md — Mãos que Reciclam

Memória operacional do projeto. Detalhes de produto: `docs/product-spec.md`. Motion: `docs/motion-design-spec.md`. Não duplique o conteúdo deles aqui.

## Propósito
Site institucional single-page, sem login, da ONG **Mãos que Reciclam** (associação de catadores e recicladores, Uberlândia/MG, formalizada em 2025). Este repositório é o código-fonte definitivo e será transferido à ONG: priorize manutenção simples e legibilidade.

## Arquitetura técnica
- Astro (site **estático**, sem SSR), TypeScript `strict`, npm, CSS puro com custom properties.
- GSAP + ScrollTrigger: dependência prevista para as duas seções de scrollytelling (ainda não usada).
- JS cliente somente onde houver necessidade real. Sem framework de UI (React/Vue/Svelte).
- Node >= 22.22.0 (exigência do Astro 7).
- `src/data/site.ts`: fonte única da lista/ordem de seções e dados do site.
- `src/styles/tokens.css`: design tokens (provisórios). `src/styles/global.css`: base e utilitários (`.container`, `.section`, `.button`, `.pending`).
- Componentes só quando há responsabilidade clara (hoje: `SiteHeader`, `SiteFooter`). Seções vivem em `src/pages/index.astro`; extraia uma seção para componente quando ela ganhar lógica/markup substancial (ex.: scrollytelling).

## Estrutura da página
Ordem e âncoras fixas: `#inicio`, `#quem-somos`, `#o-que-fazemos`, `#catadores`, `#conscientizacao`, `#como-ajudar`, `#contato`, mais footer institucional. Header fixo com navegação (smooth scroll, seção ativa via scroll futuro; mobile compacto futuro). Vídeo institucional opcional entre Quem somos e O que fazemos (preview + lazy loading, sem player pesado).

## Princípios visuais
- Parte da logo atual: verdes profundos (principal), turquesa (secundária/circularidade), verde folha, amarelo/dourado com moderação (destaque/CTA).
- Muito espaço branco; fotografia humana real é central no produto final.
- Evitar estética genérica de "site ecológico verde com folhas". Pode explorar mãos, circularidade, setas da identidade.
- A paleta em `tokens.css` é **provisória**: mudar sempre pelos tokens. Não vetorizar nem redesenhar a logo.

## Princípios de motion
- Só duas áreas com animação avançada: **O que fazemos** e **Conscientização** (GSAP + ScrollTrigger, pinned + scrub, reversível).
- Resto do site: motion discreto, sem competir com essas duas.
- `prefers-reduced-motion` respeitado desde a fundação (tokens zeram durações; smooth scroll só em `no-preference`); versão simplificada no mobile quando necessário. Ver `docs/motion-design-spec.md`.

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

Ao lançar: remover `noindex` de `src/layouts/BaseLayout.astro` e definir `site` em `astro.config.mjs`.
