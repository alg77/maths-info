import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Build « fichier unique » : un seul index.html autonome (JS, CSS, polices intégrés), déployable partout,
// y compris dans un sous-répertoire (aucun chemin absolu).
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { target: 'es2019', assetsInlineLimit: 100000000, chunkSizeWarningLimit: 4000, cssCodeSplit: false, outDir: 'dist' },
});
