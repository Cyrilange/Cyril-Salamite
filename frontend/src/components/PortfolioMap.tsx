import { lazy, Suspense, useCallback, useRef, useState, type MouseEvent } from 'react'
import { sections, type MapPositions, type SectionId } from '../sections'

const KartScene = lazy(() => import('./KartScene'))

export default function PortfolioMap({ section }: { section: SectionId | undefined }) {
  const [positions, setPositions] = useState<MapPositions | null>(null)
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

  const useFallback = useCallback(() => {
    setPositions(null)
    if (pending.current) arrive(pending.current)
  }, [arrive])

  function chooseStop(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (!positions || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return

    event.preventDefault()
    pending.current = id
    setDestination(id)
  }

  return (
    <header id="map" className="portfolio-map" aria-labelledby="map-title" tabIndex={-1}>
      <Suspense fallback={null}>
        <KartScene destination={destination} onPositions={setPositions} onArrival={arrive} onUnavailable={useFallback} />
      </Suspense>
      <div className="map-identity">
        <h1 id="map-title">Cyril Salamite</h1>
        <p>Data analyst &amp; full-stack developer</p>
      </div>
      <nav aria-label="Portfolio" className="map-navigation" data-placed={Boolean(positions)}>
        <ul>
          {sections.map(({ id, label }) => {
            const point = positions?.[id]
            return (
              <li key={id} style={point ? { left: `${point.x}%`, top: `${point.y}%` } : undefined}>
                <a
                  href={`#${id}`}
                  aria-current={section === id ? 'location' : undefined}
                  onClick={(event) => chooseStop(event, id)}
                >
                  {label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      {positions && (
        <p className="map-instruction" role="status">
          {destination ? `Driving to ${sections.find(({ id }) => id === destination)?.label}` : 'Choose a stop to explore'}
        </p>
      )}
    </header>
  )
}
