import { useEffect, useState } from 'react'
import { faShare } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import kartPreview from './assets/kart-preview.webp'
import Home from './page/Home'
import Footer from './components/Footer'
import Resume from './components/Resume'
import PortfolioMap from './components/PortfolioMap'

const navigation = [
  { href: '#projects', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]

function App() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash)
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: 'instant' })
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])

  return (
    <div id="top">
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="frame site-bar">
          <a className="site-mark" href="#top" aria-label="Cyril Salamite, home">C<span>S</span></a>
          <nav aria-label="Main">
            <ul>
              {navigation.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} aria-current={hash === href ? 'location' : undefined}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section className="frame profile-intro" aria-labelledby="profile-name">
          <div className="profile-summary">
            <p className="profile-role">Data analyst &amp; full-stack developer</p>
            <h1 id="profile-name">Cyril Salamite</h1>
            <p className="profile-description">
              I help you automate reporting, build AI tools for your data, and develop web and mobile applications.
            </p>
            <div className="profile-actions">
              <a className="contact-button" href="#contact">Get in touch</a>
              <a className="work-button" href="#projects">View work</a>
            </div>
            <a className="kart-link" href="#map">
              <img src={kartPreview} alt="" width="560" height="400" />
              Explore by kart
              <span aria-hidden="true"><FontAwesomeIcon icon={faShare} /></span>
            </a>
          </div>
          <div className="profile-services">
            <h2>How I can help</h2>
            <dl>
              <div><dt>Data and reporting</dt><dd>Automate recurring reports and consolidate data from spreadsheets and databases.</dd></div>
              <div><dt>Applied AI</dt><dd>Build tools around your data using local models or AI APIs.</dd></div>
              <div><dt>Web and mobile development</dt><dd>Build web apps and add features to React Native applications.</dd></div>
            </dl>
          </div>
        </section>
        <div className="portfolio-content frame">
          <Resume />
          <Home />
        </div>
      </main>
      <Footer />
      {hash === '#map' && <PortfolioMap />}
    </div>
  )
}

export default App
