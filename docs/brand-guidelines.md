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
Só o elemento gráfico, quadrado (viewBox 120 × 120, anel centrado). Avatar, ícone, selos e base para um futuro favicon. Reconhecível a partir de 24 px.

Construção: anel de raio externo 52 e interno 41,5 (unidades do viewBox), com faixa turquesa central; três setas a cada 120° (pontas em −80°, 40° e 160°), cauda com entalhe paralelo à ponta seguinte. Mãos espelhadas no eixo vertical, contorno de 2 unidades; folha simétrica com nervura curva.

## 6. Paleta
Mesmos valores dos tokens do site (`src/styles/tokens.css`); a logo não tem paleta própria.

| Nome | HEX | Token | Função na marca |
| --- | --- | --- | --- |
| Verde profundo | `#0E3E27` | `--color-green-900` | Nome, contornos; fundo escuro institucional |
| Verde de apoio | `#1A6B3C` | `--color-green-700` | Anel (setas) sobre fundo claro |
| Turquesa | `#1FA99B` | `--color-teal-500` | Faixa central do anel (só gráfico, nunca texto) |
| Dourado | `#F6BE2C` | `--color-gold-500` | Mãos (ação humana); CTA no site |
| Verde folha | `#6CB33F` | `--color-leaf-500` | Folha e lateral das mãos (uso mínimo fora da logo) |
| Branco | `#FFFFFF` | `--color-white` | Fundo; anel e nome na versão para fundo escuro |

Apoio do site (não entram na logo): papel `#F7F5EF`, texto secundário `#3E4E47`, divisórias `#E2DED3`, turquesa de texto `#0B6E64`.

Contraste (WCAG): nome verde profundo/branco 12,1:1 (papel 11,1:1); nome branco/verde profundo 12,1:1; anel verde de apoio/branco 6,5:1; dourado/verde profundo 7,1:1; turquesa de texto/branco 6,1:1. Dourado/branco (1,7:1) e turquesa/branco (2,9:1) só aparecem dentro de contorno ou faixa escura.

## 7. Tipografia
**Bricolage Grotesque** (OFL, hospedada em `src/assets/fonts`), família única da marca e do site.
- Nome na logo: peso **800**, eixo óptico **48**, tracking −0,01 em, convertido em contornos (paths): o SVG não depende da fonte instalada. Espaçamento pelo avanço padrão da fonte, sem kerning de pares, revisado visualmente.
- Títulos: 750 (`--weight-display`); subtítulos 700; botões 650; texto 400; rótulos 500–600.

## 8. Fundos claros e escuros
- **Claros** (branco, papel, fotos claras e calmas): `logo-horizontal.svg`, `logo-primary.svg`, `symbol.svg`.
- **Escuros** (verde profundo `#0E3E27`): `logo-horizontal-light.svg` (anel e nome brancos; os contornos das mãos se fundem ao fundo de propósito). Não aplicar sobre o claro.
- Nunca usar filtro, inversão ou retângulo branco atrás da logo para "resolver" fundo escuro.
- Precisando de principal ou símbolo em fundo escuro, derivar dos masters trocando só o anel (`#1A6B3C` → `#FFFFFF`) e o nome (`#0E3E27` → `#FFFFFF`), como na versão horizontal clara.

## 9. Área de respiro
Mínimo de **¼ da altura do símbolo** livre em todos os lados (ex.: logo horizontal com 48 px de altura → 12 px). Nada de texto, borda ou foto movimentada nessa área.

## 10. Tamanho mínimo recomendado
| Versão | Tela | Impresso |
| --- | --- | --- |
| Horizontal | 36 px de altura | 12 mm de altura |
| Principal | 80 px de altura | 25 mm de altura |
| Símbolo | 24 px | 8 mm |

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
| `src/assets/brand/symbol.svg` | Símbolo isolado |

SVGs com `viewBox`, sem raster, sem fontes nem recursos externos. Editar só em editor vetorial, mantendo cores e proporções acima; nunca reexportar a partir do PNG.

## Reconstrução (registro)
Vetor redesenhado a partir do PNG, sem autotrace. Preservados: anel de três setas verde com faixa turquesa, mãos douradas em concha com lateral verde e contorno escuro, folha verde central. Corrigidos/simplificados: setas desiguais (ficaram a cada 120°), espessuras irregulares, brilhos brancos e borrões do raster, folha bicolor (um tom, com nervura), mãos e folha recentralizadas no anel após a saída do texto. Removidos: "ONG", "BRASIL", o texto curvo sobre as mãos e a marca d'água "Gemini Notebook".
