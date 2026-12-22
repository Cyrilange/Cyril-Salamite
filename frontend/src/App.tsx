import { useEffect, useState } from 'react'
import Home from './page/Home'
import Footer from './components/Footer'
import Resume from './components/Resume'
import PortfolioMap from './components/PortfolioMap'
import { sectionFromHash } from './sections'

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
      <a href="#about" className="skip-link">Skip to content</a>
      <PortfolioMap section={section} />
      <main className="portfolio-content frame">
        <div className="portfolio-return">
          <a className="inline-link" href="#map">Back to map</a>
        </div>
        <Home />
        <Resume />
      </main>
      <Footer />
    </>
  )
}

export default App
