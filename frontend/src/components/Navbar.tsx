import { sections, type SectionId } from '../sections'

export default function Navbar({ section }: { section: SectionId | undefined }) {
  return (
    <header className="site-header">
      <div className="frame flex min-h-16 items-center justify-between gap-3">
        <a className="wordmark" href="#main" aria-label="Cyril Salamite, home">CS<span aria-hidden="true">.</span></a>
        <nav aria-label="Portfolio">
          <ul className="flex items-center gap-3 sm:gap-7">
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a className="nav-link" href={`#${id}`} aria-current={section === id ? 'location' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
