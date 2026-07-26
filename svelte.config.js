import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('mdsvex').MdsvexOptions} */
const mdsvexOptions = {
  extensions: ['.md', '.svx'],
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
  extensions: ['.svelte', '.md', '.svx'],
  preprocess: [
    vitePreprocess({
      style: {
        css: {
          transformer: 'lightningcss',
        },
      }
    }),
  ],
  kit: {
    adapter: adapter(),
    alias: {
      '$styles': './src/styles',
      '$components': './src/components',
      '$lib': './src/lib',
      '$media': './src/media',
      '$db': './src/database',
    }
  }
};

export default config;