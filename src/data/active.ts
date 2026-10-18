import { demoMode } from './site';
import { pendingContent, type ContentSet } from './content';
import { demoContent } from './demo';

/**
 * Único ponto em que o site escolhe entre conteúdo demonstrativo e conteúdo pendente, conforme
 * `demoMode` (src/data/site.ts). Os componentes importam `active` e não sabem de qual conjunto vêm
 * os dados. Dados verificados (`verified.ts`) e estruturais (timeline, etapas, guia, canais) não
 * passam por aqui: valem nos dois modos.
 */
export const active: ContentSet = demoMode ? demoContent : pendingContent;
