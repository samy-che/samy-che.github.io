// Pré-rendu des pages après `vite build` (lancé par `npm run build`).
//
// Le site est une application React : sans ce script, le HTML ne contient qu'un <div> vide et
// les moteurs de recherche n'y trouvent presque aucun texte. Ici, on écrit dans le HTML :
//   - dist/index.html         → l'accueil (/) : écran d'introduction de la 3D
//   - dist/rapide/index.html  → la version rapide (/rapide/) : tout le parcours, en texte
// avec, pour chaque page, son titre, sa description, son adresse canonique et ses données
// structurées (schema.org). Le rendu React vient de dist-ssr/ (build « SSR » de src/entry-server.tsx).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const { render, seo, jsonLd, SITE_URL } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)
const template = readFileSync(path.join(dist, 'index.html'), 'utf8')

const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function buildPage(page) {
  const meta = seo[page]
  const url = SITE_URL + meta.path
  let html = template

  // Remplace une balise du modèle ; s'arrête net si elle a disparu, plutôt que de publier une page incomplète.
  const replace = (pattern, value) => {
    if (!pattern.test(html)) throw new Error(`Balise introuvable dans dist/index.html : ${pattern}`)
    html = html.replace(pattern, () => value)
  }
  const title = escapeAttr(meta.title)
  const description = escapeAttr(meta.description)
  replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
  replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
  replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
  replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
  replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
  replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
  replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`)
  replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`)

  // Données structurées : bloc JSON (non exécuté) ; « < » échappé pour ne jamais fermer la balise
  const data = JSON.stringify(jsonLd(page)).replace(/</g, '\\u003c')
  replace(/<\/head>/, `  <script type="application/ld+json">${data}</script>\n  </head>`)

  replace(/<div id="root"><\/div>/, `<div id="root">${render(page)}</div>`)
  return html
}

writeFileSync(path.join(dist, 'index.html'), buildPage('home'))
mkdirSync(path.join(dist, 'rapide'), { recursive: true })
writeFileSync(path.join(dist, 'rapide', 'index.html'), buildPage('quick'))
rmSync(ssrDir, { recursive: true, force: true })

console.log('Pré-rendu : dist/index.html (/) et dist/rapide/index.html (/rapide/)')
