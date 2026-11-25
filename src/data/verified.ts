/**
 * Dados VERIFICADOS (reais, nunca demonstrativos): institucionais confirmados pela ONG
 * (`institution`) e públicos verificáveis (números nacionais, abaixo).
 *
 * Cada estatística traz valor, significado, ano-base e fonte juntos, para que uma atualização futura troque
 * um único objeto. Os significados abaixo seguem a definição da fonte: não os reescreva de modo que
 * mudem o que o número mede. Os componentes só leem este arquivo (fallback estático e palco animado
 * usam exatamente os mesmos objetos): nada é buscado em tempo de execução.
 *
 * `sourceUrl`: só páginas ou documentos oficiais em domínio gov.br.
 */

/**
 * Dados institucionais CONFIRMADOS pela organização. Fonte única: razão social, CNPJ, formalização,
 * presidente e município vêm só daqui (rodapé, "Quem somos", linha do tempo). Aparecem como reais
 * com ou sem `demoMode` e nunca levam `.pending` nem marca de demo.
 *
 * `publicName` é a marca e continua exatamente "Mãos que Reciclam" ("ONG" qualifica a organização,
 * não faz parte do nome; "Brasil" também não). Não inclua aqui endereço, telefone, e-mail ou
 * natureza jurídica enquanto não forem confirmados.
 */
export const institution = {
  publicName: 'Mãos que Reciclam',
  /** Como a organização se apresenta ao público. */
  organizationType: 'ONG',
  legalName: 'Associação dos Catadores e Recicladores Mãos que Reciclam',
  cnpj: '62.629.333/0001-31',
  /** Data oficial de formalização: ISO, exibição curta (rodapé, linha do tempo) e por extenso (texto corrido). */
  formalizedAt: '2025-09-09',
  formalizedDisplay: '09/09/2025',
  formalizedLong: '9 de setembro de 2025',
  /**
   * Nome da presidência: OCULTO por ora (`null`) até haver autorização para divulgar. Para voltar a
   * exibir, preencha com o nome completo (ex.: 'Nome Sobrenome'); o rodapé mostra a linha sozinho.
   */
  presidentName: null as string | null,
  presidentRole: 'Presidente',
  city: 'Uberlândia',
  state: 'MG',
  /** Município como exibido no site (mesma grafia do eyebrow e do rodapé). */
  locationDisplay: 'Uberlândia — MG',
} as const;

export interface VerifiedStat {
  /** Valor em destaque, já formatado em pt-BR (ex.: "78,2"). */
  value: string;
  /** Unidade exibida ao lado do valor (ex.: "milhões t/ano"). Vazia quando já faz parte de `value`. */
  unit?: string;
  /** O que o número mede, nos termos da fonte. */
  meaning: string;
  /** Ano-base dos dados. */
  year: number;
  /** Fonte, como deve aparecer na página. */
  source: string;
  /** Documento oficial (gov.br) que contém o dado. Opcional. */
  sourceUrl?: string;
}

const SINISA_RESIDUOS_2024 =
  'https://www.gov.br/cidades/pt-br/acesso-a-informacao/acoes-e-programas/saneamento/sinisa/resultados-sinisa/RELATORIO_SINISA_RESIDUOS_SOLIDOS_2024.pdf';

/** Brasil · ano-base 2023 · SINISA 2024. A ordem é a da cena de Conscientização (painéis stat-1..3). */
export const awarenessStats: readonly VerifiedStat[] = [
  {
    value: '78,2',
    unit: 'milhões t/ano',
    meaning: 'Massa total estimada de resíduos sólidos urbanos coletados no Brasil.',
    year: 2023,
    source: 'Ministério das Cidades — SINISA 2024, Resíduos Sólidos',
    sourceUrl: SINISA_RESIDUOS_2024,
  },
  {
    value: '1,82%',
    meaning:
      'Taxa de recuperação de resíduos recicláveis secos e orgânicos em relação à quantidade total coletada.',
    year: 2023,
    source: 'Ministério das Cidades — SINISA 2024, Resíduos Sólidos',
    sourceUrl: SINISA_RESIDUOS_2024,
  },
  {
    value: '1,17',
    unit: 'milhão t/ano',
    meaning: 'Materiais recicláveis secos recuperados.',
    year: 2023,
    source: 'Ministério das Cidades — SINISA 2024, Resíduos Sólidos',
    sourceUrl: SINISA_RESIDUOS_2024,
  },
];
