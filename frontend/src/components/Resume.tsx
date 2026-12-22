const experiences = [
  {
    title: "Blockchain Support Service",
    company: "Binance",
    period: "Dec 2022 – Dec 2023",
    desc: "Resolved complex technical issues in high-volume environment, Investigated system and API-related problems, Communicated technical solutions to non-technical users ,Developed strong debugging and analytical skills",
    tags: ["Blockchain", "Web3", "Support"],
  },
  {
    title: "Mobile Frontend Developer",
    company: "AISpeak",
    period: "Apr 2025 – Sep 2025",
    desc: "Developing reusable components for large-scale React Native applications, Collaborating closely with UI/UX teams  to ensure seamless project management and delivery, Writing and maintaining automated tests using Jest to ensure code quality and reliability, Debugging and resolving issues promptly to enhance application performance and user experience",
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
    desc: "A question-answering tool for the vLLM documentation and source code. SQLite FTS5 retrieves relevant passages, and a local Qwen3 model generates answers grounded in those passages on CPU.",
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
    title: "Kamachasi Invercion",
    company: "Kamachasi",
    period: "Frontend",
    desc: "Single application page with input for receving email, it simulate a demand of a micro credit , once the mail is send the owner of the compagny can check the data of the user",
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
    title: "Camagru",
    company: "42 Project",
    period: "Full-Stack",
    desc: "Full-stack web application built with React, Node.js (Express), and Docker, social webcam photo like.",
    tags: ["javascript", "Css", "Html", "Node.js", "Docker"],
    link: "https://github.com/Cyrilange/Camagru",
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
    period: "solidity",
    desc: "Developed a token with the ERC20 standart protocole.",
    tags: ["solidity", "foundry", "wallet", "react"],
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
      <section className="portfolio-section" aria-labelledby="experience">
        <h2 id="experience" className="section-title">Experience</h2>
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
      <section className="portfolio-section" aria-labelledby="projects">
        <h2 id="projects" className="section-title">Projects</h2>
        <ul className="divide-y divide-line border-t border-line">
          {projects.map(({ title, company, period, desc, tags, link }) => (
            <li className="py-5" key={title}>
              <h3 className="entry-title">
                <a className="project-link" href={link} target="_blank" rel="noopener noreferrer">
                  {title} <span aria-hidden="true">↗</span>
                </a>
              </h3>
              <p className="mt-1 text-sm font-medium text-muted">{company} · {period}</p>
              <p className="mt-3 leading-relaxed text-muted">{desc}</p>
              <Tags tags={tags} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
