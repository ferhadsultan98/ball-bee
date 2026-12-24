import { defineConfig } from 'astro/config';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// The page's own script draws the honey. The browser waits for it before the first paint (it is small and
// comes from the same place), so the honey never arrives after the page.
const together = {
  name: 'honey-with-the-first-paint',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      for (const f of await readdir(root, { recursive: true })) {
        if (!f.endsWith('.html')) continue;
        const html = await readFile(root + f, 'utf8');
        const src = html.match(/<script type="module" src="([^"]+)"><\/script>/)?.[1];
        if (!src) continue;
        await writeFile(root + f, html.replace(`<script type="module" src="${src}"></script>`, '').replace('</title>', `</title><script type="module" blocking="render" src="${src}"></script>`));
      }
    },
  },
};

export default defineConfig({
  site: 'https://balbee.az',
  // Addresses stay exactly as they were on the old site: /az/products, without a slash at the end.
  trailingSlash: 'never',
  integrations: [together],
  devToolbar: { enabled: false },
  build: { format: 'file', inlineStylesheets: 'auto' },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
