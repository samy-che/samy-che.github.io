import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Politique de sécurité du contenu (CSP) : le site ne charge que ses propres fichiers.
 * GitHub Pages ne permet pas d'en-têtes HTTP personnalisés, d'où la balise <meta>.
 * blob: et 'unsafe-eval' sont nécessaires à la bibliothèque des textes 3D (troika),
 * qui exécute son code dans un worker créé à la volée.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' blob: 'unsafe-eval'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob:",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests',
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    // en développement, Vite injecte des scripts en ligne que cette politique bloquerait
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
  }
}

/**
 * Outil de développement : `POST /__dev/save?name=portrait.png` enregistre le corps de la requête
 * dans public/. Sert à produire le portrait de l'avatar depuis la scène 3D (voir src/portrait.tsx).
 * Absent du site publié (apply: 'serve') et limité à quelques noms de fichiers.
 */
function devSaveEndpoint(): Plugin {
  return {
    name: 'dev-save-endpoint',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/save', (req, res) => {
        const name = new URL(req.url ?? '', 'http://localhost').searchParams.get('name') ?? ''
        if (req.method !== 'POST' || !/^[a-z0-9-]+\.(png|webp)$/.test(name)) {
          res.statusCode = 400
          res.end('requête refusée')
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (chunk: Buffer) => chunks.push(chunk))
        req.on('end', () => {
          const dir = path.resolve('public')
          mkdirSync(dir, { recursive: true })
          writeFileSync(path.join(dir, name), Buffer.concat(chunks))
          res.end(`enregistré : public/${name}`)
        })
      })
    },
  }
}

// base '/' : le site est servi à la racine de samycherief.me, et la page /rapide/ partage
// les mêmes fichiers (des chemins relatifs y pointeraient vers /rapide/assets/…).
export default defineConfig({
  plugins: [react(), contentSecurityPolicy(), devSaveEndpoint()],
  base: '/',
})
