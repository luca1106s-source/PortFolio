import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Le site est « statique » : Astro fabrique de simples fichiers HTML dans dist/.
export default defineConfig({
  integrations: [react()],
});
