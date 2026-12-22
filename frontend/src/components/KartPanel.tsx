import { useEffect, useRef } from 'react'
import type { KartStopId } from './kart-stops'

export default function KartPanel({ stop, onResume }: { stop: KartStopId; onResume: () => void }) {
  const content = useRef<HTMLDivElement>(null)
  const headingId = `kart-${stop}`

  useEffect(() => {
    const container = content.current
    const source = document.getElementById(stop)?.closest('section, footer')
    if (!container || !source) return

    // The circuit shares the live portfolio copy while keeping its anchors separate.
    const copy = source.cloneNode(true) as HTMLElement
    const heading = copy.querySelector('h2')
    if (heading) {
      heading.id = headingId
      copy.setAttribute('aria-labelledby', headingId)
    }
    container.replaceChildren(copy)
    heading?.focus({ preventScroll: true })
    return () => container.replaceChildren()
  }, [stop, headingId])

  return (
    <aside className="map-stop" aria-labelledby={headingId}>
      <div className="map-stop-toolbar">
        <button type="button" onClick={onResume}>Back to circuit</button>
      </div>
      <div ref={content} className="map-stop-content" />
    </aside>
  )
}
