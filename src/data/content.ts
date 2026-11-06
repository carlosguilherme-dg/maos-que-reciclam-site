import type { ImageMetadata } from 'astro';
import { institution } from './verified';

/**
 * Conteúdo estrutural e PENDENTE de confirmação da ONG.
 *
 * Os dados do site vivem em três camadas:
 *  - `verified.ts`: dados verificados e reais: institucionais confirmados pela ONG (`institution`:
 *    razão social, CNPJ, formalização, presidente) e públicos (números nacionais, com fonte e ano);
 *  - `demo.ts`: conteúdo FICTÍCIO de demonstração, usado só com `demoMode` ligado (ver `site.ts`);
 *  - este arquivo: estrutura e placeholders ainda pendentes. `pendingContent` (no fim) é o que o
 *    site exibe com `demoMode` desligado.
 * Os componentes não escolhem entre elas: leem `active` (`active.ts`).
 *
 * Nada aqui é informação confirmada pela ONG além dos fatos de `institution` (`verified.ts`) que a
 * linha do tempo e as notas abaixo citam. Valores entre
 * colchetes, "XX", "Pessoa 0N" e textos "provisórios" são placeholders: substitua-os quando a ONG
 * confirmar. Onde um destino real (URL) ainda não existe, o campo fica `undefined` e a interface
 * mostra o item como pendente em vez de um link.
 */

/** Perfil exibido no carrossel de Catadores. `demo: true` = pessoa FICTÍCIA de demonstração. */
export interface Person {
  /** Somente o primeiro nome. */
  name: string;
  role: string;
  /** Frase em primeira pessoa, nas palavras da própria pessoa. */
  quote: string;
  /** Pequena história (2–3 frases). Opcional. */
  story?: string;
  /** Retrato local (src/assets). Enquanto ausente, o carrossel mostra o placeholder. */
  image?: ImageMetadata;
  /** Texto alternativo do retrato (obrigatório ao preencher `image`). */
  imageAlt?: string;
  /** `object-position` do recorte do retrato (padrão definido em Catadores.astro). */
  imagePosition?: string;
  demo?: boolean;
}

/** Indicador de impacto da ONG. Sem `value`, a interface mostra "XX" (pendente). */
export interface Indicator {
  label: string;
  value?: string;
  /** `true` = número de exemplo, não é da ONG. */
  demo?: boolean;
}

export const timeline = [
  { when: 'Antes de 2025', what: 'Trabalho coletivo entre catadores.', mark: 'past' },
  { when: institution.formalizedDisplay, what: 'Formalização da associação.', mark: 'now' },
  { when: 'Hoje', what: 'Rede de catadores e famílias apoiadas.', mark: 'past' },
  { when: 'O futuro', what: 'Mais reconhecimento, estrutura e oportunidades.', mark: 'future' },
] as const;

export const pillars = [
  { title: 'Valorização profissional', text: 'Reconhecer a catação como um trabalho essencial para a cidade.' },
  { title: 'Formalização', text: 'Uma associação formal abre caminho para contratos, parcerias e direitos.' },
  { title: 'Geração de renda', text: 'Mais organização do trabalho para fortalecer a renda das famílias.' },
  { title: 'Segurança alimentar', text: 'Apoio às famílias associadas para que ninguém fique para trás.' },
  { title: 'Combate ao preconceito', text: 'Quem trabalha com resíduos merece respeito, não invisibilidade.' },
] as const;

/**
 * Etapas ilustrativas. `progress` indica o quadro da cena de fluxo usado na versão estática
 * (ver src/lib/scenes.ts). Descrições são conceituais: o processo operacional real é pendência.
 */
export const flowSteps = [
  {
    num: '01',
    title: 'Coleta',
    text: 'Os materiais recicláveis são recolhidos e chegam misturados.',
    progress: 0.2,
    label: 'Coleta: materiais misturados chegam',
  },
  {
    num: '02',
    title: 'Triagem e separação',
    text: 'Cada material é separado por tipo; o que não é reciclável sai do fluxo.',
    progress: 0.44,
    label: 'Triagem: materiais separados por tipo',
  },
  {
    num: '03',
    title: 'Preparação e organização',
    text: 'Os materiais separados são organizados em lotes, prontos para seguir adiante.',
    progress: 0.66,
    label: 'Preparação: materiais organizados em lotes',
  },
  {
    num: '04',
    title: 'Destinação e encaminhamento',
    text: 'Os lotes seguem para a destinação adequada e voltam a ser matéria-prima.',
    progress: 0.84,
    label: 'Destinação: lotes seguem para reciclagem',
  },
] as const;

/** Carrossel de Catadores (pendente): mocks neutros. Nenhuma pessoa, nome, função ou fala aqui é real. */
const pendingPeople: readonly Person[] = [
  { name: 'Pessoa 01', role: 'Função na associação · a confirmar', quote: 'Espaço reservado para uma frase dita pela própria pessoa sobre o seu trabalho.' },
  { name: 'Pessoa 02', role: 'Função na associação · a confirmar', quote: 'Aqui entrará um depoimento curto, nas palavras de quem fala, registrado com autorização.' },
  { name: 'Pessoa 03', role: 'Função na associação · a confirmar', quote: 'Um trecho sobre a rotina, o orgulho do ofício ou o que mudou com a formalização.' },
  { name: 'Pessoa 04', role: 'Função na associação · a confirmar', quote: 'Uma lembrança, um desejo para o futuro ou algo que a pessoa gostaria que a cidade soubesse.' },
  { name: 'Pessoa 05', role: 'Função na associação · a confirmar', quote: 'Uma fala sobre o trabalho coletivo antes de 2025 e o que a associação quer construir.' },
];

/** Indicadores de impacto (pendente): SEM valores. Cada um aparece como "XX" até haver número, fonte e ano. */
const pendingIndicators: readonly Indicator[] = [
  { label: 'catadoras e catadores associados' },
  { label: 'famílias apoiadas' },
  { label: 'toneladas encaminhadas por ano' },
  { label: 'pontos de coleta atendidos' },
];

/** Texto do guia de descarte, compartilhado pela versão estática e pela cena animada. */
export const guide = {
  eyebrow: 'Guia geral de descarte',
  title: 'Separar muda o destino.',
  lead: 'Cada tipo de resíduo tem um caminho. Separados, mais materiais voltam a ser recurso — e a triagem fica mais segura.',
  inhouse: {
    title: 'Na Mãos que Reciclam',
    text: 'A lista real de materiais aceitos pela associação ainda será confirmada e informada em Como ajudar.',
    pending: 'Lista de materiais a confirmar',
  },
  pending: 'Orientações gerais — validar com a associação e com a coleta local',
} as const;

/** Frase curta que fecha a cena de Conscientização e leva ao bloco "O que você pode fazer hoje". */
export const awarenessHandoff = 'Agora é sua vez de agir.';

/** Capítulos da cena animada de Conscientização (rótulos visuais). */
export const awarenessChapters = ['O problema', 'Fora', 'Separar', 'Agir'] as const;

/** Guia geral de descarte. Orgânicos e rejeitos NÃO são recebidos pela associação. */
export const disposalGroups = [
  {
    kind: 'dry',
    title: 'Recicláveis secos',
    items: 'Papel, plástico, metal e vidro.',
    text: 'Separe-os do restante e encaminhe-os à reciclagem.',
  },
  {
    kind: 'organic',
    title: 'Orgânicos',
    items: 'Restos de alimentos.',
    text: 'Compostagem ou coleta comum, conforme a realidade local.',
  },
  {
    kind: 'waste',
    title: 'Rejeitos',
    items: 'O que não se recicla.',
    text: 'Coleta comum.',
  },
] as const;

export const actions = [
  { title: 'Separe os recicláveis.', text: 'Mantenha papel, plástico, metal e vidro à parte dos orgânicos e dos rejeitos.' },
  { title: 'Acondicione bem.', text: 'Guarde-os em recipiente ou sacola adequados, protegidos da umidade.' },
  { title: 'Evite contaminar.', text: 'Restos de comida e líquidos podem comprometer materiais recicláveis.' },
  { title: 'Leve a um ponto adequado.', text: 'Entregue os recicláveis em um ponto de entrega apropriado.' },
] as const;

/**
 * Pontos de coleta. A estrutura aceita vários; todos os valores abaixo são placeholders.
 * `mapUrl` só deve ser preenchido com o endereço real confirmado (não use um local inventado).
 * `image`: foto local do ponto (src/assets, 4:3). Sem ela, o cartão mostra um placeholder.
 */
export interface CollectionPoint {
  id: string;
  name: string;
  address: string;
  hours: string;
  materials: readonly string[];
  mapUrl?: string;
  image?: ImageMetadata;
  imageAlt?: string;
  /** `object-position` do recorte da foto (padrão: centro). */
  imagePosition?: string;
  /** `true` = ponto FICTÍCIO de demonstração. */
  demo?: boolean;
}

const pendingCollectionPoints: readonly CollectionPoint[] = [
  {
    id: 'ponto-1',
    name: '[Nome do ponto de coleta]',
    address: '[Rua, nº — Bairro], Uberlândia — MG',
    hours: '[Dias e horários de recebimento]',
    materials: ['[material a confirmar]', '[material a confirmar]', '[material a confirmar]'],
    mapUrl: undefined,
  },
];

/** Públicos que podem vir a pedir coleta (grandes geradores). Exemplos: o atendimento ainda não foi confirmado. */
export const collectionRequesters = ['Condomínios', 'Empresas', 'Eventos', 'Grandes geradores'] as const;

/**
 * Canais de contato. `href` indefinido = ainda não confirmado: a interface não renderiza link.
 * Quando a ONG confirmar, preencha `href` (ex.: `https://wa.me/55…`, `https://instagram.com/…`, `mailto:…`)
 * e troque `display` pelo valor real.
 */
export interface Channel {
  id: 'whatsapp' | 'instagram' | 'email';
  label: string;
  display: string;
  href?: string;
}

export const channels: readonly Channel[] = [
  { id: 'whatsapp', label: 'WhatsApp', display: 'Contato a confirmar', href: undefined },
  { id: 'instagram', label: 'Instagram', display: 'Perfil a confirmar', href: undefined },
  { id: 'email', label: 'E-mail', display: 'Contato a confirmar', href: undefined },
];

/**
 * Blocos que mudam entre o modo pendente (este arquivo) e o modo demonstração (`demo.ts`).
 * Só `active.ts` escolhe entre os dois conjuntos; os componentes leem `active`.
 */
export interface ContentSet {
  people: readonly Person[];
  /** Nome acessível do carrossel de pessoas (lido uma única vez). */
  peopleLabel: string;
  collectionPoints: readonly CollectionPoint[];
  indicators: readonly Indicator[];
  /** Avisos exibidos junto de cada bloco. */
  notes: { points: string; indicators: string; timeline: string };
}

/** Conteúdo exibido com `demoMode` desligado: tudo pendente de confirmação da ONG. */
export const pendingContent: ContentSet = {
  people: pendingPeople,
  peopleLabel: 'Pessoas da associação',
  collectionPoints: pendingCollectionPoints,
  indicators: pendingIndicators,
  notes: {
    points: 'Pontos, endereços e materiais a confirmar',
    indicators: 'Números a confirmar — nenhum valor foi estimado',
    timeline: `Formalização em ${institution.formalizedDisplay} confirmada · demais marcos a validar`,
  },
};
