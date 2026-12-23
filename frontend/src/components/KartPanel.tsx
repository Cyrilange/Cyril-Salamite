import { useEffect, useRef } from 'react'
import type { KartStopId } from './kart-stops'

export default function KartPanel({ stop, roadside, onResume }: {
  stop: KartStopId
  roadside: boolean
  onResume: () => void
}) {
  const content = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const headingId = `kart-${stop}`

  useEffect(() => {
    const container = content.current
    const toolbarTitle = title.current
    const source = document.getElementById(stop)?.closest('section, footer')
    if (!container || !toolbarTitle || !source) return

    // The circuit shares the live portfolio copy while keeping its anchors separate.
    const copy = source.cloneNode(true) as HTMLElement
    const heading = copy.querySelector('h2')
    if (heading) {
      heading.id = headingId
      toolbarTitle.replaceChildren(heading)
      copy.setAttribute('aria-labelledby', headingId)
    }
    container.replaceChildren(copy)
    heading?.focus({ preventScroll: true })
    return () => {
      toolbarTitle.replaceChildren()
      container.replaceChildren()
    }
  }, [stop, headingId])

  return (
    <aside className="map-stop" data-roadside={roadside ? '' : undefined} aria-labelledby={headingId}>
      <div className="map-stop-toolbar">
        <div ref={title} />
        <button type="button" onClick={onResume} title="Back to circuit">
          <span aria-hidden="true">←</span>
          <span>Back to circuit</span>
        </button>
      </div>
      <div ref={content} className="map-stop-content" tabIndex={0} role="group" aria-labelledby={headingId} />
    </aside>
  )
}
