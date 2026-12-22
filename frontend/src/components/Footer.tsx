export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="frame flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4 py-9">
        <p className="text-xl font-semibold">Get in touch</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          <li><a className="inline-link" href="mailto:cyril.r.a.salamite@gmail.com">Email</a></li>
          <li><a className="inline-link" href="https://www.linkedin.com/in/cyril-salamite/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a className="inline-link" href="https://github.com/Cyrilange" target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </div>
    </footer>
  )
}
