import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Avatar, type Motion } from './world/Avatar'

/**
 * Outil de développement : rend l'avatar seul, en pied et sur fond transparent, puis l'enregistre
 * dans public/portrait.png via le serveur Vite (voir devSaveEndpoint dans vite.config.ts).
 * Ouvrir http://localhost:5173/?portrait ; le titre de l'onglet confirme l'enregistrement.
 * Le portrait sert à la version rapide et à l'image de partage (scripts/social-image.py).
 */
const SIZE = 720

function Shoot() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    let frame = 0
    let raf = 0
    const tick = () => {
      // quelques images d'attente, le temps que le salut de la main soit en position
      if (++frame < 40) {
        raf = requestAnimationFrame(tick)
        return
      }
      gl.domElement.toBlob((blob) => {
        if (!blob) return
        fetch('/__dev/save?name=portrait.png', { method: 'POST', body: blob })
          .then((r) => r.text())
          .then((msg) => {
            document.title = msg
          })
      }, 'image/png')
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [gl])
  return null
}

export function Portrait() {
  // pose au repos : vu de trois quarts, le salut de la main passait derrière la tête
  const motion = useRef<Motion>({ speed: 0, phase: 0, hopAt: -10, waveUntil: 0 })
  return (
    // damier derrière le canvas, pour voir la transparence pendant le réglage ; il n'est pas dans l'image
    <div style={{ width: SIZE, height: SIZE, background: 'repeating-conic-gradient(#e4e4e4 0 25%, #fff 0 50%) 0 0 / 24px 24px' }}>
      <Canvas
        flat
        dpr={1}
        camera={{ fov: 40, near: 0.1, far: 50, position: [1.5, 2, 3.6] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ camera }) => camera.lookAt(0, 1.15, 0)}
      >
        <hemisphereLight args={['#FFF4E4', '#A9C493', 1.7]} />
        <directionalLight position={[3, 6, 4]} intensity={1.6} color="#FFE5C4" />
        <Avatar motion={motion} />
        <Shoot />
      </Canvas>
    </div>
  )
}
