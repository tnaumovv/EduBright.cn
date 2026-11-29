import Button from '../ui/Button'

export default function Hero() {
  return (
    <section className="screen-section landing-hero" id="home" aria-labelledby="hero-title">
      <div className="landing-hero-background" aria-hidden="true">
        <img
          src="/assets/hero-campus-morning.webp"
          alt=""
          width="1672"
          height="941"
          fetchpriority="high"
        />
      </div>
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
