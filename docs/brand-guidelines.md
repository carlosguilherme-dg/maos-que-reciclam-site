# Guia de marca — Mãos que Reciclam

Guia técnico curto. Os arquivos em `src/assets/brand/` são os **masters digitais** da marca.

## 1. Nome da marca
**Mãos que Reciclam**, exatamente assim (M e R maiúsculos, "que" minúsculo).
"ONG" qualifica a organização na comunicação ("a ONG Mãos que Reciclam"), mas não faz parte da logo.

## 2. Conceito
**"O ciclo tem mãos."** Princípio visual, não slogan (não aparece na logo).
- O anel de três setas é o ciclo da reciclagem.
- As mãos em concha são catadoras e catadores: o ciclo depende do trabalho humano.
- A folha é recuperação e continuidade.
- Tom: dignidade e trabalho, não assistencialismo.

## 3. Logo principal — `logo-primary.svg`
Símbolo centrado acima do nome em duas linhas ("Mãos que" / "Reciclam"), centralizadas. Versão mais completa e compacta: capas, documentos, cartazes, posts.

## 4. Logo horizontal — `logo-horizontal.svg`
Símbolo à esquerda, nome em duas linhas à direita, alinhado à esquerda e centrado verticalmente no anel. Usos com pouca altura: header do site, documentos, assinaturas de e-mail. É a versão do site (`src/components/Lockup.astro`).

## 5. Símbolo — `symbol.svg`
Só o elemento gráfico, quadrado (viewBox 120 × 120, anel centrado). Avatar, ícone, selos e base para um futuro favicon. Recomendado a partir de 32 px (em 24 px ainda é reconhecível, mas os detalhes das mãos se perdem).

Construção:
- **Anel** (geometria nova, única mudança deliberada em relação ao original): raio externo 52 e interno 41,5 (unidades do viewBox), faixa turquesa central, três setas igualmente espaçadas a cada 120° (pontas em −80°, 40° e 160°), cauda com entalhe paralelo à ponta seguinte.
- **Mãos e folha**: geometria do desenho original, vinda do trace vetorial do PNG (Adobe Express), na mesma posição e escala em relação ao anel. Cada mão tem o seu próprio desenho (não são espelhadas); a folha mantém as duas metades (verde claro e verde médio), a nervura, o talo e o realce claro.

## 6. Paleta
A logo usa as cores do próprio desenho original (consolidadas do trace do PNG). Onde a diferença para os tokens do site é irrelevante, vale o token.

| Nome | HEX | Token do site | Função na marca |
| --- | --- | --- | --- |
| Verde do anel | `#0F5C36` | — (próximo de `--color-green-700` `#1A6B3C`) | Setas do anel sobre fundo claro |
| Verde de contorno | `#14502D` | — (próximo de `--color-green-900` `#0E3E27`) | Contornos de mãos e folha, nervura e talo |
| Verde profundo | `#0E3E27` | `--color-green-900` | Nome; fundo escuro institucional |
| Turquesa | `#1FA99B` | `--color-teal-500` | Faixa central do anel (só gráfico, nunca texto) |
| Dourado das mãos | `#F6C54E` | — (próximo de `--color-gold-500` `#F6BE2C`) | Mãos |
| Verde médio | `#2E9448` | — | Lateral das mãos e metade escura da folha |
| Verde folha | `#63B74D` | — (próximo de `--color-leaf-500` `#6CB33F`) | Metade clara da folha |
| Realce | `#F5F8E7` | — | Brilhos claros das mãos e da folha (existem no original) |
| Branco | `#FFFFFF` | `--color-white` | Fundo; anel e nome na versão para fundo escuro |

Os valores sem token vêm do original e ficam só nos SVGs; os tokens do site não mudaram. No site, CTA e demais elementos continuam usando os tokens (`--color-gold-500` etc.).

Apoio do site (não entram na logo): papel `#F7F5EF`, texto secundário `#3E4E47`, divisórias `#E2DED3`, turquesa de texto `#0B6E64`.

Contraste (WCAG): nome verde profundo/branco 12,1:1 (papel 11,1:1); nome branco/verde profundo 12,1:1; anel `#0F5C36`/branco 8,1:1; contorno/branco 9,5:1; dourado/contorno 5,9:1; dourado/verde profundo 7,5:1. Dourado, verde folha e turquesa sobre branco só aparecem dentro de contorno ou faixa escura.

## 7. Tipografia
**Bricolage Grotesque** (OFL, hospedada em `src/assets/fonts`), família única da marca e do site.
- Nome na logo: peso **800**, eixo óptico **48**, tracking −0,01 em, convertido em contornos (paths): o SVG não depende da fonte instalada. Espaçamento pelo avanço padrão da fonte, sem kerning de pares, revisado visualmente.
- Títulos: 750 (`--weight-display`); subtítulos 700; botões 650; texto 400; rótulos 500–600.

## 8. Fundos claros e escuros
- **Claros** (branco, papel, fotos claras e calmas): `logo-horizontal.svg`, `logo-primary.svg`, `symbol.svg`.
- **Escuros** (verde profundo `#0E3E27`): `logo-horizontal-light.svg` (anel e nome brancos; mãos e folha idênticas à versão clara: o contorno `#14502D` fica discreto sobre o verde profundo, sem detalhes convertidos em branco). Não aplicar sobre o claro.
- Nunca usar filtro, inversão ou retângulo branco atrás da logo para "resolver" fundo escuro.
- Precisando de principal ou símbolo em fundo escuro, derivar dos masters trocando só o anel (`#0F5C36` → `#FFFFFF`) e o nome (`#0E3E27` → `#FFFFFF`), como na versão horizontal clara.

## 9. Área de respiro
Mínimo de **¼ da altura do símbolo** livre em todos os lados (ex.: logo horizontal com 48 px de altura → 12 px). Nada de texto, borda ou foto movimentada nessa área.

## 10. Tamanho mínimo recomendado
| Versão | Tela | Impresso |
| --- | --- | --- |
| Horizontal | 36 px de altura | 12 mm de altura |
| Principal | 80 px de altura | 25 mm de altura |
| Símbolo | 32 px (limite 24 px) | 10 mm |

No site: header 44 px (< 860 px) e 52 px (≥ 860 px), footer 64 px.

## 11. Usos incorretos
- Distorcer, girar, inclinar ou mudar a proporção.
- Trocar cores fora da paleta, aplicar degradê, sombra, contorno extra ou filtro.
- Redesenhar ou "corrigir" o símbolo; reescrever o nome com outra fonte ou peso.
- Acrescentar "ONG", "Brasil", slogan ou qualquer texto à logo.
- Separar o nome do símbolo em outra composição que não as três oficiais.
- Usar a versão clara sobre fundo claro, ou a escura sobre fundo escuro.
- Usar o PNG gerado por IA (referência histórica) no lugar dos masters.

## 12. "Brasil" não integra a marca
A imagem de referência (PNG gerado por IA) trazia "ONG" e "BRASIL" e uma marca d'água de ferramenta. Nenhum desses elementos faz parte da marca oficial.

## 13. Arquivos oficiais
| Arquivo | Uso |
| --- | --- |
| `src/assets/brand/logo-primary.svg` | Logo principal (vertical) |
| `src/assets/brand/logo-horizontal.svg` | Logo horizontal, fundo claro (header) |
| `src/assets/brand/logo-horizontal-light.svg` | Logo horizontal, fundo escuro (menu, footer) |
| `src/assets/brand/symbol.svg` | Símbolo isolado. O favicon (`/favicon.svg`) é este mesmo arquivo, servido por `src/pages/favicon.svg.ts` (sem cópia nem geometria própria) |

SVGs com `viewBox`, sem raster, sem fontes nem recursos externos. Editar só em editor vetorial, mantendo cores e proporções acima; nunca reexportar a partir do PNG.

## Reconstrução (registro)
- **Mãos e folha**: extraídas do trace vetorial do PNG feito no Adobe Express (fonte geométrica), com as curvas originais apenas reposicionadas para o anel novo e arredondadas a 0,01 unidade. Nada foi redesenhado, espelhado ou simplificado; a folha segue bicolor.
- **Limpeza**: descartados fundo, anel antigo, textos, "BRASIL", marca d'água e micro-paths de antialias; cores quase idênticas unificadas (um tom por papel); anéis oliva de antialias dos dedos absorvidos pelo dourado; no contorno da folha, mantida só a borda externa (sem a borda interna serrilhada e sem a fresta do talo), com as camadas internas originais por cima.
- **Única mudança geométrica deliberada**: setas igualmente espaçadas a cada 120° (no PNG, cerca de 86°/187°/87°), com anel de espessura uniforme.
- **Removidos**: "ONG", "BRASIL", o texto curvo sobre as mãos e a marca d'água "Gemini Notebook". Nome da marca: "Mãos que Reciclam", em Bricolage Grotesque 800 convertida em paths.
