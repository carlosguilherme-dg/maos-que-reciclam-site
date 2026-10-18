/**
 * Favicon do site: o próprio master do símbolo, servido em `/favicon.svg` (gerado no build).
 * Não há segunda geometria: editar a marca é editar só `src/assets/brand/symbol.svg`.
 */
import symbol from '../assets/brand/symbol.svg?raw';

export const GET = () => new Response(symbol, { headers: { 'Content-Type': 'image/svg+xml' } });
