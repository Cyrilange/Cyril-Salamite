const experiences = [
  {
    title: "Blockchain Support Service",
    company: "Binance",
    period: "Dec 2022 – Dec 2023",
    desc: "Investigated system and API issues in a high-volume support environment and explained technical solutions to non-technical users.",
    tags: ["Blockchain", "Web3", "Support"],
  },
  {
    title: "Mobile Frontend Developer",
    company: "Aispoken",
    period: "Apr 2025 – Sep 2025",
    desc: "Built reusable React Native components alongside the design team, wrote automated tests with Jest, and resolved issues affecting the mobile experience.",
    tags: ["React Native", "Mobile", "UI/UX"],
  },
  {
    title: "Data Annotation",
    company: "TransPerfect",
    period: "Jun 2025 – Jul 2026",
    desc: "Worked on data labeling and analysis tasks to support AI model training and improvement.",
    tags: ["AI", "Data", "Analysis"],
  },
  {
    title: "Data Analyst",
    company: "Venty",
    period: "Nov 16, 2026 – Present",
    desc: "Analyze and consolidate data from databases and Excel files, automate data processing and reporting, and build AI applications using locally run models and AI APIs.",
    tags: ["Python", "SQL", "Automation", "Applied AI"],
  },
]

const projects = [
  {
    title: "RAG Against the Machine",
    company: "42 Project",
    period: "Applied AI",
    desc: "Built a question-answering tool for vLLM documentation and source code. It retrieves passages with SQLite FTS5 and generates answers grounded in those sources with a local Qwen3 model on CPU.",
    tags: ["Python", "RAG", "SQLite FTS5", "Qwen3"],
    link: "https://github.com/Cyrilange/RAG-against-the-machine",
  },
  {
    title: "TokenZswap",
    company: "42 Project",
    period: "Full-Stack Web3",
    desc: "A decentralized exchange with token swaps, a liquidity pool, and a fixed-price NFT marketplace. Built with Solidity and a React interface, with a local Anvil setup and a Sepolia testnet demo.",
    tags: ["Solidity", "Foundry", "React", "Ethereum"],
    link: "https://github.com/Cyrilange/TokenZswap",
  },
  {
    title: "Camagru",
    company: "42 Project",
    period: "Full-Stack",
    desc: "Built a photo-editing and sharing app with webcam capture, PNG overlays, server-side image rendering, and an email-verified public gallery.",
    tags: ["JavaScript", "Node.js", "MariaDB", "Docker"],
    link: "https://github.com/Cyrilange/Camagru",
  },
  {
    title: "Kamachasi Invercion",
    company: "Kamachasi",
    period: "Frontend",
    desc: "A single-page site that collects microcredit enquiries and sends applicants’ details to the business by email.",
    tags: ["Mail", "javascript", "vercel"],
    link: "https://kamachasi-inversionnes.vercel.app/",
  },
  {
    title: "Transcendence",
    company: "42 Project",
    period: "Full-Stack",
    desc: "Full-stack web application built with React, Node.js (Express), and Docker, featuring real-time interactions.",
    tags: ["React", "Node.js", "Docker"],
    link: "https://github.com/Cyrilange/Transcendence",
  },
  {
    title: "Minishell",
    company: "42 Project",
    period: "C",
    desc: "Built a Unix shell in C, implementing command parsing, process management, and built-in commands.",
    tags: ["C", "Unix", "Shell"],
    link: "https://github.com/Cyrilange/minishell",
  },
  {
    title: "Tokenizer",
    company: "42 Project",
    period: "Solidity",
    desc: "Implemented an ERC-20 token in Solidity.",
    tags: ["Solidity", "Foundry", "React"],
    link: "https://github.com/Cyrilange/Tokenizer",
  },
  {
    title: "ft_irc",
    company: "42 Project",
    period: "C++",
    desc: "Implemented an IRC server in C++ following RFC standards, handling multiple clients and command parsing.",
    tags: ["C++", "Networking", "RFC"],
    link: "https://github.com/Cyrilange/ft_irc",
  },
]

function Tags({ tags }: { tags: string[] }) {
  return <p className="mt-3 text-sm font-medium text-blue">{tags.join(' · ')}</p>
}

export default function Resume() {
  return (
    <>
      <section className="portfolio-section" aria-labelledby="projects">
        <h2 id="projects" className="section-title" tabIndex={-1}>Selected projects</h2>
        <ul className="divide-y divide-line border-t border-line">
          {projects.map(({ title, company, period, desc, tags, link }) => (
            <li className="work-entry" key={title}>
              <div>
                <h3 className="entry-title">
                  <a className="project-link" href={link} target="_blank" rel="noopener noreferrer">
                    {title}
                  </a>
                </h3>
                <p className="mt-1 text-sm font-medium text-muted">{company} · {period}</p>
              </div>
              <div>
                <p className="leading-relaxed text-muted">{desc}</p>
                <Tags tags={tags} />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="portfolio-section" aria-labelledby="experience">
        <h2 id="experience" className="section-title" tabIndex={-1}>Experience</h2>
        <ol className="divide-y divide-line border-t border-line">
          {experiences.map(({ title, company, period, desc, tags }) => (
            <li className="resume-entry" key={title}>
              <p className="entry-date">{period}</p>
              <div>
                <h3 className="entry-title">{title}</h3>
                <p className="mt-1 font-medium text-blue">{company}</p>
                <p className="mt-3 leading-relaxed text-muted">{desc}</p>
                <Tags tags={tags} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
