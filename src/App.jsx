import { MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect } from 'react'
import Header from './components/Header'
import Hero from './components/sections/Hero'
import Programs from './components/sections/Programs'
import Journey from './components/sections/Journey'
import ChinaGallery from './components/sections/ChinaGallery'
import FAQ from './components/sections/FAQ'
import Consultation from './components/sections/Consultation'
import Footer from './components/Footer'
import Universities from './components/sections/Universities'
import StudentStory from './components/sections/StudentStory'
import { getAuthScreen } from './lib/auth'

const AuthPage = lazy(() => import('./components/AuthPage'))

function LandingPage() {
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1))
    section?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main id="main-content">
        <Hero />
        <Universities />
        <Programs />
        <ChinaGallery />
        <Journey />
        <StudentStory />
        <FAQ />
        <Consultation />
      </main>
      <Footer />
    </MotionConfig>
  )
}

export default function App() {
  const authScreen = getAuthScreen(window.location.pathname)
  if (!authScreen) return <LandingPage />

  return (
    <Suspense fallback={<main className="auth-loading" role="status">Загрузка…</main>}>
      <AuthPage screen={authScreen} />
    </Suspense>
  )
}
