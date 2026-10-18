# Checklist de fotos e vídeos

Roteiro curto para a coleta de material com a ONG. Cada foto abaixo tem um espaço reservado no site (ver "Onde entra"). Se estiver em dúvida entre qualidade e rapidez, priorize **originais sem edição**.

## Fotos

### Hero (primeira dobra)
- Horizontal, de preferência **3:2**; arquivo original.
- Mínimo recomendado: **~2400×1600**.
- Pessoa trabalhando, com o contexto do trabalho visível.
- Deixar **espaço vazio** em um lado da imagem (para recorte e composição).

### Retrato de catador (carrossel)
- Vertical **4:5**; mínimo **~1600×2000**.
- Câmera na **altura dos olhos**; contexto real do trabalho ao fundo.
- Deixar folga nas bordas para recorte.

### Grupo
- Horizontal **3:2**; **~2400×1600** ou maior.
- Todas e todos visíveis e ao ar livre, de preferência.

### Trabalho, coleta e triagem
- Horizontal **3:2**; mínimo **~2000×1333**.
- Mostrar a ação acontecendo (separar, carregar, organizar).

### Detalhes e mãos
- **4:3** ou **1:1**; lado maior **≥ 1600 px**.
- Foco nas mãos e nos materiais; fundo simples.

### Ponto de coleta
- **4:3**; mínimo **~1600×1200**.
- Fachada ou entrada do local, com o acesso identificável.

### Thumbnail do vídeo
- **16:9**; **1920×1080**.
- Um quadro forte, com pessoa ou ação clara.

### Orientações gerais (fotos)
- Enviar os **originais**, sem filtros.
- Evitar zoom digital e **prints** de tela.
- Não comprimir pelo WhatsApp: preferir **Drive** ou envio como **arquivo/documento**.
- Fazer **2–3 variações** de cada situação.
- Confirmar a **autorização de uso de imagem** antes de enviar (ver abaixo).

## Vídeo

### Formato
- Preferido: **4K, 30 fps**, horizontal **16:9**.
- Aceitável: **1080p, 30 fps**.

### Orientações
- Usar a **câmera traseira** e limpar a lente antes.
- Manter o aparelho **firme** (de preferência com tripé).
- **Sem zoom digital.**
- Planos de **8–12 segundos**.
- Gravar alguns segundos **antes e depois** da ação.
- Movimentos **lentos**.
- Priorizar **luz natural**.
- Entrevistas: **o áudio importa mais que a resolução**; se possível, usar microfone de lapela.
- Captar bastante **B-roll** (imagens de apoio: mãos, materiais, ambiente, rotina).

## Autorização

Sem complicação jurídica nesta etapa, mas é obrigatório:
- Toda **pessoa identificável** precisa autorizar o uso de **nome, foto e depoimento**.
- Fotos feitas por **terceiros**: confirmar que a ONG tem o **direito de uso**.
- Sem autorização confirmada, a foto não entra no site.

## Onde entra no site

Arquivos novos vão em `src/assets/images/` e são ligados nos dados; o componente não muda.

| Material | Onde ligar |
| --- | --- |
| Hero, Quem somos, mãos, grupo, capa do vídeo | `src/data/media.ts` (campos `image` e `alt`) |
| Retrato de cada pessoa | `src/data/content.ts` ou `src/data/demo.ts` (`image` e `imageAlt` do registro) |
| Foto de cada ponto de coleta | `image` e `imageAlt` do ponto, nos mesmos arquivos |

Antes de publicar, confira que `demoMode` em `src/data/site.ts` está **desligado** e que nenhum perfil ou ponto fictício restou.

> As imagens de `src/assets/demo/` são **temporárias** (geradas por IA, só para a demonstração) e serão substituídas pelas fotografias coletadas conforme este checklist. Apague a pasta antes de publicar.

## Checklist rápido

- [ ] Hero (3:2)
- [ ] Retratos (4:5), um por pessoa autorizada
- [ ] Grupo (3:2)
- [ ] Trabalho/coleta/triagem (3:2)
- [ ] Detalhes/mãos (4:3 ou 1:1)
- [ ] Pontos de coleta (4:3), um por ponto
- [ ] Thumbnail do vídeo (16:9)
- [ ] Vídeo institucional, com B-roll
- [ ] Autorizações de imagem e depoimento confirmadas
