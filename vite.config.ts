import { enhancedImages } from '@sveltejs/enhanced-img';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

import { svelteInspector } from '@sveltejs/vite-plugin-svelte-inspector';
import { NodePackageImporter } from 'sass';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';

const mdsvexOptions = {
  extensions: ['.md', '.svx'],
};

export default defineConfig({
  plugins: [
    enhancedImages(),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) => filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
        experimental: { async: true }
      },
      adapter: adapter(),
      preprocess: [
        mdsvex(mdsvexOptions),
        vitePreprocess({
          style: {
            css: {
              transformer: 'lightningcss',
            },
          }
        }),
      ],
      extensions: ['.svelte', '.svx', '.md'],
      experimental: { remoteFunctions: true }
    }),
    svelteInspector(),
  ],
  assetsInclude: [
    '**/*.xml'
  ],
  css: {
    preprocessorOptions: {
      scss: {
        importers: [new NodePackageImporter()],
        verbose: true,
        loadPaths: ['node_modules'],
      }
    }
  }
});
