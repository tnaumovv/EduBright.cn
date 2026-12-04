import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'

const FAST_SCROLL_PX_PER_MS = 2.6
const MAX_SCROLL_SAMPLE_GAP_MS = 120
const LEAF_BURST_MS = 4800

export default function Hero() {
  const heroRef = useRef(null)
  const [leafBurst, setLeafBurst] = useState(null)

  useEffect(() => {
    const hero = heroRef.current
    const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let lastY = Math.max(0, window.scrollY)
    let lastTime = performance.now()
    let upwardSpeed = 0
    let activeBurst = null
    let burstTimer = null

    function isHeroVisible() {
      return hero.getBoundingClientRect().bottom >= window.innerHeight / 2
    }

    function startLeafBurst(trigger) {
      window.clearTimeout(burstTimer)
      activeBurst = trigger
      setLeafBurst(trigger)
      burstTimer = window.setTimeout(() => {
        activeBurst = null
        burstTimer = null
        setLeafBurst(null)
      }, LEAF_BURST_MS)
    }

    function onScroll() {
      const now = performance.now()
      const y = Math.max(0, window.scrollY)
      const distanceUp = lastY - y
      const elapsed = now - lastTime
      lastY = y
      lastTime = now

      // An isolated jump or a change of direction is not a fast scroll.
      if (distanceUp <= 0 || elapsed > MAX_SCROLL_SAMPLE_GAP_MS) {
        upwardSpeed = 0
        return
      }

      upwardSpeed = (upwardSpeed + distanceUp / Math.max(8, elapsed)) / 2
      if (!motionAllowed.matches || activeBurst === 'scroll' || upwardSpeed < FAST_SCROLL_PX_PER_MS) return
      if (isHeroVisible()) startLeafBurst('scroll')
    }

    // The landing page positions deep links before the first frame.
    const openingFrame = window.requestAnimationFrame(() => {
      if (motionAllowed.matches && isHeroVisible()) startLeafBurst('opening')
    })

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.cancelAnimationFrame(openingFrame)
      window.clearTimeout(burstTimer)
    }
  }, [])

  return (
    <section ref={heroRef} className="screen-section landing-hero" id="home" aria-labelledby="hero-title">
      <div className="landing-hero-background" aria-hidden="true">
        <img
          src="/assets/hero-campus-morning.webp"
          alt=""
          width="1672"
          height="941"
          fetchpriority="high"
        />
      </div>
      {leafBurst && (
        <div key={leafBurst} className="landing-hero-leaves" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
        </div>
      )}
      <div className="container landing-hero-content">
        <h1 id="hero-title">
          Учёба <em className="heading-accent">в Китае</em>.<br />
          <span>От выбора до поступления.</span>
        </h1>
        <p className="landing-hero-lead">
          Подберём университет или языковую программу, проверим требования и
          поможем подать документы.
        </p>
        <div className="landing-hero-actions">
          <Button as="a" href="#consultation" arrow={false}>
            Получить консультацию
          </Button>
          <Button as="a" href="#universities" variant="outline" arrow={false}>
            Смотреть программы
          </Button>
        </div>
      </div>
    </section>
  )
}
