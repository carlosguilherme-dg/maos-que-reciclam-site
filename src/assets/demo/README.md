# Imagens demonstrativas

Os PNGs desta pasta foram **gerados por IA**, são **fictícios** e existem só para a apresentação do protótipo. Não mostram pessoas, instalações ou atividades reais da Mãos que Reciclam, e a relação nome ↔ retrato dos perfis é apenas ilustrativa. Não inferir materiais, parceiros, endereço, estrutura física ou equipe a partir delas.

- Aparecem no site somente com `demoMode` ligado (`src/data/site.ts`); com ele desligado os espaços voltam ao placeholder.
- Ligação: `src/data/demoAssets.ts` (imports, alt e recorte), exposta por `src/data/media.ts` e `src/data/demo.ts`.
- São temporárias: serão substituídas pelas fotografias autorizadas, conforme `docs/media-shot-list.md`.
- **Antes de publicar, apague esta pasta e `demoAssets.ts`**: o build copia para `dist/` qualquer arquivo importado, mesmo que `demoMode` esteja desligado.

| Arquivo | Proporção | Uso |
| --- | --- | --- |
| `hero-demo.png` | 3:2 (1536×1024) | Hero |
| `catador-{maria,jose,lucia,antonio,rosangela}-demo.png` | 4:5 | Retratos dos perfis fictícios do carrossel |
| `equipe-demo.png` | 3:2 | Quem somos (`media.about`) |
| `trabalho-demo.png` | 3:2 | Faixa do Contato (`media.group`) |
| `maos-demo.png` | 4:3 | Transição para Catadores (`media.hands`) |
| `ponto-coleta-demo.png` | 4:3 | Primeiro ponto de coleta demonstrativo |
