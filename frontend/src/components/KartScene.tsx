import { useEffect, useRef } from 'react'
import { createKartScene } from './kart-scene'
import type { KartStopId } from './kart-stops'

type KartSceneProps = {
  destination?: KartStopId
  stop?: KartStopId
  onReady: () => void
  onArrival: (section: KartStopId) => void
  onUnavailable: () => void
}

export default function KartScene({ destination, stop, onReady, onArrival, onUnavailable }: KartSceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof createKartScene>>(null)

  useEffect(() => {
    const element = canvas.current
    if (!element) return

    try {
      scene.current = createKartScene(element)
    } catch (error) {
      console.warn('Kart map could not start', error)
    }
    element.dataset.status = scene.current ? 'ready' : 'unavailable'
    if (scene.current) onReady()
    else onUnavailable()

    const handleContextLost = () => {
      scene.current?.dispose()
      scene.current = null
      element.dataset.status = 'unavailable'
      onUnavailable()
    }
    element.addEventListener('webglcontextlost', handleContextLost)
    return () => {
      element.removeEventListener('webglcontextlost', handleContextLost)
      scene.current?.dispose()
      scene.current = null
    }
  }, [onReady, onUnavailable])

  useEffect(() => {
    if (destination) scene.current?.moveTo(destination, onArrival)
    else if (!stop) scene.current?.dismissGuide()
  }, [destination, onArrival, stop])

  return <canvas ref={canvas} data-kart-scene aria-hidden="true" />
}
