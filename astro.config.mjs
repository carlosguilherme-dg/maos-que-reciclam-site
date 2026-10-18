// @ts-check
import { defineConfig } from 'astro/config';

// Site estático. `site` (URL canônica) fica de fora até o domínio ser definido pela ONG.
export default defineConfig({
  output: 'static',
});
