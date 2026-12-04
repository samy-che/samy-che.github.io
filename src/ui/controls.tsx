import type { ReactNode } from 'react'
import { ui } from '../content/ui'
import { QUICK_PATH } from '../seo'
import { useStore, type View } from '../store'
import { useTr } from './common'
import { IconMute, IconSound } from './icons'

/**
 * Lien vers l'autre vue : un vrai <a href> que les moteurs de recherche suivent,
 * qui bascule sans recharger la page (sauf clic avec Ctrl/Cmd pour un nouvel onglet).
 */
export function ViewLink({ view, className, label, children }: { view: View; className?: string; label?: string; children: ReactNode }) {
  const setView = useStore((s) => s.setView)
  return (
    <a
      href={view === 'quick' ? QUICK_PATH : '/'}
      className={className}
      aria-label={label}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        setView(view)
      }}
    >
      {children}
    </a>
  )
}

export function LangSwitch() {
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  return (
    <div className="seg" role="group" aria-label="Langue / Language">
      {(['fr', 'en'] as const).map((l) => (
        <button key={l} className={lang === l ? 'is-on' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function SoundSwitch() {
  const tr = useTr()
  const on = useStore((s) => s.sound)
  const toggle = useStore((s) => s.toggleSound)
  return (
    <button className="icon-btn" onClick={toggle} aria-pressed={on} aria-label={tr(on ? ui.soundOn : ui.soundOff)} title={tr(on ? ui.soundOn : ui.soundOff)}>
      {on ? <IconSound /> : <IconMute />}
    </button>
  )
}
