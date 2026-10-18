import type { ContentSet, CollectionPoint, Indicator, Person } from './content';

/**
 * CONTEÚDO DEMONSTRATIVO — TUDO AQUI É FICTÍCIO.
 *
 * Existe só para a apresentação do protótipo (ver `demoMode` em `site.ts`). Nenhuma pessoa, história,
 * endereço, horário ou número abaixo é real, e nada daqui deve ser publicado. Quando a ONG fornecer
 * o material verdadeiro, substitua os registros em `content.ts` e desligue `demoMode`: os componentes
 * não mudam.
 *
 * Regras deste arquivo: sem números atribuídos a pessoas, sem bairros, empresas ou familiares reais,
 * sem episódios dramáticos; linguagem simples e digna.
 */

/**
 * Perfis fictícios. Só o primeiro nome, sempre com `demo: true`.
 * Para exibir retrato, importe o arquivo de `src/assets` (ex.: `import maria from
 * '../assets/images/maria.jpg'`) e preencha `image` + `imageAlt`; nada mais precisa mudar.
 */
const demoPeople: readonly Person[] = [
  {
    name: 'Maria',
    role: 'Catadora · triagem',
    quote: 'Trabalho com reciclagem há muito tempo e ainda aprendo algo novo em cada material que passa pelas minhas mãos.',
    story:
      'Maria começou separando materiais por conta própria e hoje divide a rotina com outros catadores. Reconhece cada tipo de material pelo toque e gosta de ensinar quem está começando.',
    demo: true,
  },
  {
    name: 'José',
    role: 'Catador · coleta',
    quote: 'A renda que vem do meu trabalho me deixa planejar o mês com mais tranquilidade.',
    story:
      'Para José, trabalhar de forma organizada significa saber o que esperar de cada semana. Ele conta que ter uma renda do próprio trabalho dá segurança para pensar com calma no que vem depois.',
    demo: true,
  },
  {
    name: 'Lúcia',
    role: 'Catadora · organização dos lotes',
    quote: 'Tenho orgulho do que faço. Sem o nosso trabalho, muita coisa simplesmente não voltaria a ser útil.',
    story:
      'Lúcia gosta de explicar o que faz quando alguém pergunta. Para ela, cada material bem separado é um gesto de cuidado com a cidade.',
    demo: true,
  },
  {
    name: 'Antônio',
    role: 'Catador · associado',
    quote: 'Trabalhando junto, a gente faz mais e se sente mais respeitado.',
    story:
      'Antes, Antônio trabalhava quase sempre sozinho. Ao somar forças com outros catadores, passou a dividir tarefas, ideias e conquistas.',
    demo: true,
  },
  {
    name: 'Rosângela',
    role: 'Catadora · associada',
    quote: 'Meu desejo é que mais gente conheça o nosso trabalho e olhe para ele com respeito.',
    story:
      'Rosângela sonha com um espaço de trabalho cada vez melhor e com mais oportunidades para quem está chegando. Quer que a reciclagem seja reconhecida como a profissão que é.',
    demo: true,
  },
];

/**
 * Pontos de coleta fictícios, com endereços obviamente ilustrativos. Sem `mapUrl` de propósito: o
 * botão "Abrir no mapa" continua indisponível. Os materiais aceitos seguem "a confirmar" para não
 * simular que a associação recebe determinados materiais.
 */
const demoCollectionPoints: readonly CollectionPoint[] = [
  {
    id: 'ponto-demo-centro',
    name: 'Ponto demonstrativo — Centro',
    address: 'Rua Exemplo, 100 — Centro, Uberlândia — MG',
    hours: 'Seg–Sex · 8h–17h',
    materials: ['a confirmar'],
    mapUrl: undefined,
    demo: true,
  },
  {
    id: 'ponto-demo-zona-sul',
    name: 'Ponto demonstrativo — Zona Sul',
    address: 'Av. Modelo, 500 — Bairro Demonstrativo, Uberlândia — MG',
    hours: 'Sáb · 8h–12h',
    materials: ['a confirmar'],
    mapUrl: undefined,
    demo: true,
  },
];

/** Números de EXEMPLO (redondos de propósito). Não são estimativa nem dado da ONG. */
const demoIndicators: readonly Indicator[] = [
  { value: '12', label: 'catadoras e catadores', demo: true },
  { value: '20', label: 'famílias alcançadas', demo: true },
  { value: '8 t', label: 'materiais/mês', demo: true },
  { value: '4', label: 'pontos parceiros', demo: true },
];

/** Conteúdo exibido com `demoMode` ligado. */
export const demoContent: ContentSet = {
  people: demoPeople,
  peopleLabel: 'Perfis fictícios de demonstração',
  collectionPoints: demoCollectionPoints,
  indicators: demoIndicators,
  notes: {
    points: 'Pontos demonstrativos · endereços fictícios, materiais a confirmar',
    indicators: 'Dados demonstrativos · exemplo visual, não são números da ONG',
    timeline: 'Linha do tempo demonstrativa · marcos a validar com a associação (só a formalização em 2025 foi informada)',
  },
};
