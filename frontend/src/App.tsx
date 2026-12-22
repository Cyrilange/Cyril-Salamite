import { lazy, Suspense, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Home from './page/Home'
import Footer from './components/Footer'
import Resume from './components/Resume'
import { sectionFromHash } from './sections'

const KartScene = lazy(() => import('./components/KartScene'))

function App() {
  const [section, setSection] = useState(sectionFromHash)

  useEffect(() => {
    const updateSection = () => setSection(sectionFromHash())
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: 'instant' })
    window.addEventListener('hashchange', updateSection)
    return () => window.removeEventListener('hashchange', updateSection)
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar section={section} />
      <main id="main" className="portfolio-layout frame" tabIndex={-1}>
        <div className="portfolio-intro">
          <p className="mb-4 text-lg font-semibold text-blue md:text-xl">Data analyst &amp; full-stack developer</p>
          <h1 className="hero-name">Cyril <span>Salamite</span></h1>
          <p className="mt-7 max-w-[36ch] text-lg leading-relaxed text-muted md:text-xl">
            I build tools that make data easier to work with, from automated reporting to applications powered by AI.
          </p>
          <a className="inline-link mt-7 w-fit" href="#projects">View projects <span aria-hidden="true">↘</span></a>
        </div>
        <div className="portfolio-illustration" aria-hidden="true">
          <div className="kart-stage">
            <Suspense fallback={null}>
              <KartScene section={section ?? 'about'} />
            </Suspense>
          </div>
        </div>
        <div className="portfolio-content">
          <Home />
          <Resume />
        </div>
      </main>
      <Footer />
    </>
  )
}

export default App
