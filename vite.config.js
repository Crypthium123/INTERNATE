import { defineConfig } from 'vite';
import { resolve, relative } from 'node:path';
import { readdirSync } from 'node:fs';

const root = resolve(import.meta.dirname, 'src');
const pages = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));

// En-tête commun à toutes les pages : chaque fichier HTML ne contient que son titre et son script.
const HEAD = `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#09090b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icone-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<script src="/theme.js"></script>`;

export default defineConfig({
  root,
  appType: 'mpa',
  publicDir: resolve(import.meta.dirname, 'static'),
  plugins: [{ name: 'entete', transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--entete-->', HEAD) } }],
  build: {
    outDir: resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: Object.fromEntries(pages.map((f) => [relative('.', f).replace(/\\/g, '/').replace(/\.html$/, '').replace(/\//g, '-'), resolve(root, f)])) },
  },
  server: { port: 5210, strictPort: true, proxy: { '/api': { target: 'http://localhost:3210', changeOrigin: false } } },
});
