import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { svelteInspector } from '@sveltejs/vite-plugin-svelte-inspector';
import { NodePackageImporter } from 'sass';
import { mdsvex, type MdsvexOptions } from 'mdsvex';

const mdsvexOptions: MdsvexOptions = {
  extensions: ['.md', '.svx', '.svelte'],
}

export default defineConfig({
  plugins: [
    sveltekit(),
    svelteInspector(),
    mdsvex(mdsvexOptions)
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