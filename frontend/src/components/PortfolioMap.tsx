import { lazy, Suspense, useCallback, useRef, useState, type MouseEvent } from 'react'
import { sections, type SectionId } from '../sections'

const KartScene = lazy(() => import('./KartScene'))

export default function PortfolioMap({ section }: { section: SectionId | undefined }) {
  const [ready, setReady] = useState(false)
  const [destination, setDestination] = useState<SectionId>()
  const pending = useRef<SectionId>(undefined)

  const arrive = useCallback((id: SectionId) => {
    if (pending.current !== id) return

    pending.current = undefined
    setDestination(undefined)
    const heading = document.getElementById(id)
    heading?.focus({ preventScroll: true })
    if (window.location.hash === `#${id}`) {
      heading?.scrollIntoView()
    } else {
      window.location.hash = id
    }
  }, [])

  const enableKart = useCallback(() => setReady(true), [])

  const useFallback = useCallback(() => {
    setReady(false)
    if (pending.current) arrive(pending.current)
  }, [arrive])

  function chooseStop(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (!ready || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return

    event.preventDefault()
    pending.current = id
    setDestination(id)
  }

  return (
    <header id="map" className="portfolio-map" aria-labelledby="map-title" tabIndex={-1}>
      <Suspense fallback={null}>
        <KartScene destination={destination} onReady={enableKart} onArrival={arrive} onUnavailable={useFallback} />
      </Suspense>
      <div className="map-identity">
        <h1 id="map-title">Cyril Salamite</h1>
        <p>Data analyst &amp; full-stack developer</p>
      </div>
      <div className="map-controls">
        <nav aria-label="Portfolio" className="map-navigation">
          <ul>
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={section === id ? 'location' : undefined}
                  data-destination={destination === id ? '' : undefined}
                  onClick={(event) => chooseStop(event, id)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {ready && (
          <p className="map-instruction" role="status">
            {destination ? `Driving to ${sections.find(({ id }) => id === destination)?.label}` : 'Choose a destination'}
          </p>
        )}
      </div>
    </header>
  )
}
