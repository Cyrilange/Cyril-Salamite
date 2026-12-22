import { useEffect } from 'react'
import './App.css'

import Navbar from './components/Navbar';
import Home from './page/Home';
import Footer from './components/Footer';
import Resume from './components/Resume';



function App() {
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1))
    section?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <Navbar />
      <Home />
      <Resume />
      <Footer />
    </>
  )
}

export default App

