import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/500.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import './styles.css'
import App from './App'

// Outils de test, uniquement en développement (absents du site publié)
if (import.meta.env.DEV) {
  void Promise.all([import('./store'), import('./world/shared')]).then(([{ useStore }, { player }]) => {
    Object.assign(window, { __pf: { useStore, player } })
  })
}

const root = createRoot(document.getElementById('root')!)

// `?portrait` (développement seulement) : rend l'avatar seul pour produire public/portrait.png
if (import.meta.env.DEV && new URLSearchParams(location.search).has('portrait')) {
  void import('./portrait').then(({ Portrait }) => root.render(<Portrait />))
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
