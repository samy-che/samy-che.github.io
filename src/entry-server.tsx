import { renderToString } from 'react-dom/server'
import { jsonLd, seo, SITE_URL, type Page } from './seo'
import { Intro } from './ui/Intro'
import { QuickView } from './ui/QuickView'

/**
 * Pré-rendu au build (scripts/prerender.mjs) : le HTML de chaque page contient déjà son texte,
 * lisible par tous les moteurs de recherche et par les aperçus de liens, même sans JavaScript.
 * Dans le navigateur, l'application remplace ce HTML par la version interactive, identique à l'écran.
 */
export function render(page: Page) {
  if (page === 'quick') return renderToString(<QuickView />)
  // Accueil : l'écran d'introduction de la 3D, tel qu'il s'affiche pendant le chargement de la ville
  return renderToString(
    <div className="app">
      <Intro ready={false} onStart={() => {}} />
    </div>,
  )
}

export { jsonLd, seo, SITE_URL }
