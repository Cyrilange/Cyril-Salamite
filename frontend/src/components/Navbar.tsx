import './navbar.css'

function Navbar() {
	return (
		<header className="contain">
		<div className="container-port hidden sm:flex">
		<div className="hero-card">
			<h1 className="hero-title">Cyril Salamite</h1>
			<h4 className="hero-subtitle">Full stack Developer</h4>
			<h6 className="gitLink">
			<a
				href="https://github.com/Cyrilange"
				target="_blank"
				rel="noopener noreferrer"
			>
				Github
			</a>
			</h6>
		</div>
		</div>
			<nav aria-label="Portfolio">
				<ul className="list">
					<li><a href="#about">About</a></li>
					<li><a href="#projects">Projects</a></li>
					<li><a href="#experience">Work Experience</a></li>
				</ul>
			</nav>
		</header>
	)
}

export default Navbar
