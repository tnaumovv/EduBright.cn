import { useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import Button from '../ui/Button'

export default function Hero() {
  const heroRef = useRef(null)
  const inView = useInView(heroRef, { amount: 0.5 })
  const reducedMotion = useReducedMotion()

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
      {inView && !reducedMotion && (
        <div className="landing-hero-leaves" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
        </div>
      )}
      <div className="container landing-hero-content">
        <h1 id="hero-title">
          Учёба в Китае.<br />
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
