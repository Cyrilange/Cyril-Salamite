export default function Home() {
  return (
    <section className="portfolio-section" aria-labelledby="about">
      <h2 id="about" className="section-title" tabIndex={-1}>About</h2>
      <div className="space-y-4 text-lg leading-relaxed text-muted">
        <p>
          I work as a data analyst at Venty, where I automate data processing and reporting and build AI applications with local models and APIs.
        </p>
        <p>
          I studied software engineering at 42 Málaga and spent six months at Aispoken building features for React Native applications. Before moving into tech, I worked in commercial roles, which taught me to listen to users and understand what they need from a product.
        </p>
      </div>
    </section>
  )
}
