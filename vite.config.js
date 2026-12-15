import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'privacy-html',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        // Direct visits need the privacy URL before React runs.
        const source = bundle['index.html'].source
          .replace(/(rel="canonical" href="[^"]+\/)"/, '$1privacy"')
          .replace(/(property="og:url" content="[^"]+\/)"/, '$1privacy"')
        this.emitFile({ type: 'asset', fileName: 'privacy.html', source })
      },
    },
  ],
})
