import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// The site is served by GitHub Pages at https://jadia.dev/learn/
export default defineConfig({
  site: 'https://jadia.dev',
  base: '/learn',
  trailingSlash: 'always',
  integrations: [mdx()],
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
      defaultColor: 'light',
    },
  },
});
