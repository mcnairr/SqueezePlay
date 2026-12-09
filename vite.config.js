import { defineConfig } from 'vite';
import { campaign } from './site.config.js';
import { renderPage } from './src/layout.js';

const pages = ['index', 'how-it-works', 'faq', 'waitlist', 'privacy'];

export default defineConfig({
  base: './',
  plugins: [{
    name: 'squeeze-play-static-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const page = context.filename.split(/[\\/]/).pop().replace('.html', '');
        return renderPage(html, page, campaign);
      },
    },
  }],
  build: { rollupOptions: { input: Object.fromEntries(pages.map(page => [page, page + '.html'])) } },
});
