import ConsultationForm from '../ConsultationForm'
import Reveal from '../ui/Reveal'

export default function Consultation() {
  return (
    <section
      className="screen-section landing-consultation"
      id="consultation"
      aria-labelledby="consultation-title"
    >
      <div className="landing-consultation-decoration" aria-hidden="true">
        <img
          src="/assets/education-library.webp"
          alt=""
          width="1400"
          height="1050"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="container landing-consultation-layout">
        <Reveal className="landing-consultation-copy">
          <h2 id="consultation-title">
            Обсудим ваше <span>поступление.</span>
          </h2>
          <p className="landing-consultation-lead">
            Расскажите, что хотите изучать. Подскажем подходящие программы и
            поможем понять, с чего начать.
          </p>
        </Reveal>
        <Reveal className="landing-consultation-form-wrap" delay={0.08}>
          <ConsultationForm />
        </Reveal>
      </div>
    </section>
  )
}
