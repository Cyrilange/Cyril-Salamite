export default function Footer() {
  return (
    <footer className="contact-band">
      <div className="frame contact-layout">
        <div>
          <h2 id="contact" className="section-title" tabIndex={-1}>Let’s work together</h2>
          <p>Tell me what you’re building and where you need help.</p>
        </div>
        <div className="contact-links">
          <a className="contact-button" href="mailto:cyril.r.a.salamite@gmail.com">Email me</a>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><a className="inline-link" href="https://www.linkedin.com/in/cyril-salamite/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a className="inline-link" href="https://github.com/Cyrilange" target="_blank" rel="noopener noreferrer">GitHub</a></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
