# Especificação de produto

## Visão
Site institucional single-page da ONG Mãos que Reciclam (Uberlândia/MG), associação de catadores e recicladores formalizada em 09/09/2025 (o trabalho coletivo é anterior). Dados institucionais confirmados: ver `CLAUDE.md`. Sem login.

## Duas dimensões da proposta
1. **Ambiental**: coleta de recicláveis, triagem/separação, preparação/organização, encaminhamento/destinação adequada, educação sobre reciclagem.
2. **Social e profissional**: valorização dos catadores, formalização profissional, geração de renda, apoio e segurança alimentar, combate ao preconceito contra quem trabalha com resíduos.

## Narrativa
Impacto humano inicial → história da organização → como funciona o trabalho → quem são os catadores → dimensão ambiental e conscientização → como ajudar → contato.

## Seções (ordem e âncoras)
| Âncora | Conteúdo previsto |
| --- | --- |
| `#inicio` | Hero com mensagem forte, fotografia real e CTAs "Conheça nosso trabalho" e "Quero ajudar" |
| `#quem-somos` | História breve, propósito, timeline, indicadores de impacto. Vídeo institucional opcional ao final (preview/lazy do YouTube) |
| `#o-que-fazemos` | Scrollytelling 1 (ver `motion-design-spec.md`) |
| `#catadores` | Carrossel com foto, nome e breve história (somente mocks até haver autorização e material definitivo) |
| `#conscientizacao` | Scrollytelling 2, dados brasileiros com fonte e ano explícitos |
| `#como-ajudar` | Quatro caminhos: entregar recicláveis/pontos de coleta; solicitar coleta; parceria; doação via PIX |
| `#contato` | WhatsApp, Instagram, eventualmente e-mail |
| footer | Informações jurídicas e futura área de transparência |

Header fixo; menu completo a partir de 1280px e menu compacto (overlay) abaixo disso.

## Direção visual
Ver "Princípios visuais" em `CLAUDE.md`. Paleta e tipografia aprovadas, em `src/styles/tokens.css`. Marca oficial (logo vetorial, paleta e tipografia formalizadas): `docs/brand-guidelines.md`.

## Regra de conteúdo
Nenhum número, endereço, ponto de coleta, telefone, PIX, parceiro, material aceito ou detalhe operacional pode ser apresentado como definitivo sem confirmação da ONG. A lista de pendências está em `CLAUDE.md`. No código, usar a classe `.pending` para sinalizar.

## Estado atual
Todas as seções implementadas visualmente (desktop e mobile) a partir do protótipo aprovado, com conteúdo estrutural/mocks marcados como pendentes. Scrollytelling de "O que fazemos" e "Conscientização" implementado (GSAP pin + scrub no desktop >= 860px; motion leve sem pin abaixo disso), com a versão estática como fallback obrigatório (reduced-motion, sem JS). Sem imagens reais, vídeo real, backend ou integrações.
