import { useEffect, useRef } from 'react'
import type { SectionId } from '../sections'
import { createKartScene } from './kart-scene'

export default function KartScene({ section }: { section: SectionId }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof createKartScene>>(null)

  useEffect(() => {
    const element = canvas.current
    if (!element) return

    scene.current = createKartScene(element)
    element.dataset.status = scene.current ? 'ready' : 'unavailable'
    return () => {
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  useEffect(() => {
    scene.current?.moveTo(section)
  }, [section])

  return <canvas ref={canvas} data-kart-scene />
}
