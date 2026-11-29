import * as Dialog from '@radix-ui/react-dialog'
import { programs, universityPaths } from '../../data/content'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'
import ProgramDialog from '../ProgramDialog'

export default function Programs() {
  return (
    <section
      className="screen-section landing-programs"
      id="universities"
      aria-labelledby="programs-title"
    >
      <div className="container">
        <Reveal className="landing-section-heading">
          <h2 id="programs-title">Программы обучения</h2>
          <p>Китайский с нуля, подготовка к HSK и поступление в университет.</p>
        </Reveal>
        <div className="landing-program-grid">
          {programs.map((program, index) => {
            const Icon = program.icon
            return (
              <Reveal key={program.id} delay={index * 0.08}>
                <Dialog.Root>
                  <article
                    className={`landing-program-card landing-program-card--${program.id}`}
                  >
                    <div className="landing-program-media">
                      <img
                        src={program.image}
                        alt={program.alt}
                        className="landing-program-photo"
                        width={program.imageWidth}
                        height={program.imageHeight}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="landing-program-symbol" aria-hidden="true">
                        <Icon size={21} />
                      </span>
                    </div>
                    <div className="landing-program-card-content">
                      <p className="landing-program-category">{program.category}</p>
                      <h3>{program.title}</h3>
                      <p className="landing-program-summary">{program.summary}</p>
                      <ul className="landing-program-highlights" aria-label="Параметры программы">
                        {program.highlights.map((highlight) => (
                          <li key={highlight}>{highlight}</li>
                        ))}
                      </ul>
                      <Dialog.Trigger asChild>
                        <Button
                          variant="outline"
                          className="landing-program-button"
                          arrow={false}
                          aria-label={`Подробнее: ${program.title}`}
                        >
                          Подробнее
                        </Button>
                      </Dialog.Trigger>
                    </div>
                  </article>
                  <ProgramDialog program={program} />
                </Dialog.Root>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="landing-university-paths" delay={0.18}>
          {universityPaths.map((path) => (
            <div key={path.title}>
              <h3>{path.title}</h3>
              <p>{path.text}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
