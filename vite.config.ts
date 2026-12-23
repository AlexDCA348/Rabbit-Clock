import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

function injectServiceWorkerPrecache(): Plugin {
  return {
    name: 'inject-service-worker-precache',
    apply: 'build',
    closeBundle() {
      const distDir = resolve('dist')
      const swPath = resolve(distDir, 'sw.js')
      const assetsDir = resolve(distDir, 'assets')
      const assets = readdirSync(assetsDir)
        .filter((name) => !name.endsWith('.map'))
        .map((name) => `./assets/${name}`)

      if (assets.length === 0) {
        throw new Error('Aucun fichier trouvé dans dist/assets pour le précache.')
      }

      const sw = readFileSync(swPath, 'utf8')
      if (!sw.includes('/* PRECACHE_ASSETS */')) {
        throw new Error('Le placeholder PRECACHE_ASSETS est absent de dist/sw.js.')
      }

      const injected = assets.map((asset) => `  '${asset}',`).join('\n')
      writeFileSync(swPath, sw.replace('  /* PRECACHE_ASSETS */', injected))
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [injectServiceWorkerPrecache()],
  build: {
    assetsDir: 'assets',
    sourcemap: false,
  },
})
