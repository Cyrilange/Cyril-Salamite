import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import KartPanel from './KartPanel'
import { kartStops, type KartStopId } from './kart-stops'

const KartScene = lazy(() => import('./KartScene'))

export default function PortfolioMap() {
  const dialog = useRef<HTMLDialogElement>(null)
  const navigation = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)
  const [destination, setDestination] = useState<KartStopId>()
  const [stop, setStop] = useState<KartStopId>()
  const pending = useRef<KartStopId>(undefined)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const arrive = useCallback((id: KartStopId) => {
    if (pending.current !== id) return

    pending.current = undefined
    setDestination(undefined)
    setStop(id)
  }, [])

  const enableKart = useCallback(() => setReady(true), [])

  const useFallback = useCallback(() => {
    setReady(false)
    if (pending.current) arrive(pending.current)
  }, [arrive])

  function chooseStop(id: KartStopId) {
    setStop(undefined)
    pending.current = id
    if (ready) setDestination(id)
    else arrive(id)
  }

  function resumeCircuit() {
    navigation.current?.querySelector<HTMLButtonElement>(`button[data-stop="${stop}"]`)?.focus()
    setStop(undefined)
  }

  function closeMap() {
    pending.current = undefined
    dialog.current?.close()
    window.location.hash = 'top'
  }

  return (
    <dialog
      ref={dialog}
      id="map"
      className="portfolio-map"
      aria-labelledby="map-title"
      onKeyDown={(event) => {
        // Browsers can make repeated dialog cancel events non-cancelable.
        if (event.key === 'Escape' && stop) {
          event.preventDefault()
          resumeCircuit()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        if (stop && event.cancelable) resumeCircuit()
        else closeMap()
      }}
    >
      <Suspense fallback={null}>
        <KartScene destination={destination} stop={stop} onReady={enableKart} onArrival={arrive} onUnavailable={useFallback} />
      </Suspense>
      <h2 id="map-title" className="sr-only">Explore the portfolio by kart</h2>
      <button className="map-exit" type="button" aria-label="Return to Portfolio" onClick={closeMap}>
        <span>Return to Portfolio</span>
      </button>
      {stop && <KartPanel key={stop} stop={stop} roadside={ready} onResume={resumeCircuit} />}
      <div className="map-controls">
        <nav ref={navigation} aria-label="Kart destinations" className="map-navigation">
          <ul>
            {kartStops.map(({ id, label }) => (
              <li key={id}>
                <button
                  type="button"
                  data-stop={id}
                  data-destination={destination === id ? '' : undefined}
                  aria-current={stop === id ? 'location' : undefined}
                  onClick={() => chooseStop(id)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {ready && (
          <p className="map-instruction" role="status">
            {destination ? `Driving to ${kartStops.find(({ id }) => id === destination)?.label}` : !stop && 'Choose a destination'}
          </p>
        )}
      </div>
    </dialog>
  )
}
