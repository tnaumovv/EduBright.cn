import { useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { ArrowUpRight, Check } from 'lucide-react'
import useMobileTabScroll from '../../hooks/useMobileTabScroll'
import { journeySteps } from '../../data/content'
import Reveal from '../ui/Reveal'

export default function Journey() {
  const [step, setStep] = useState(journeySteps[0].id)
  const scrollToPanel = useMobileTabScroll()
  return (
    <section
      className="screen-section landing-journey"
      id="services"
      aria-labelledby="journey-title"
    >
      <div className="container">
        <Reveal className="landing-section-heading landing-section-heading--split">
          <h2 id="journey-title">Как мы помогаем с поступлением</h2>
          <p>От выбора программы до первых дней в Китае. Выберите этап, чтобы узнать, что мы сделаем вместе.</p>
        </Reveal>
        <Reveal delay={0.1}>
          <Tabs.Root
            className="landing-journey-layout"
            value={step}
            onValueChange={setStep}
            orientation="vertical"
          >
            <Tabs.List
              className="landing-journey-steps"
              aria-label="Этапы сопровождения"
            >
              {journeySteps.map((item, index) => (
                <Tabs.Trigger
                  key={item.id}
                  value={item.id}
                  className="landing-journey-step"
                  onClick={scrollToPanel}
                >
                  <span className="landing-step-number" aria-hidden="true">0{index + 1}</span>
                  <span className="landing-step-name">
                    <strong>{item.label}</strong>
                    <small>{item.subtitle}</small>
                  </span>
                  <ArrowUpRight className="landing-step-arrow" size={18} aria-hidden="true" />
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <div className="landing-journey-panels">
              {journeySteps.map((item) => (
                <Tabs.Content
                  key={item.id}
                  value={item.id}
                  className="landing-journey-panel"
                >
                  <div className="landing-journey-panel-inner">
                    <div className="landing-journey-detail">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <ul>
                        {item.details.map((text) => (
                          <li key={text}>
                            <Check size={18} aria-hidden="true" />
                            {text}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <figure className="landing-journey-photo">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        width="1200"
                        height="800"
                      />
                      <figcaption className="landing-journey-photo-tag">
                        <item.icon size={17} aria-hidden="true" />
                        {item.tag}
                      </figcaption>
                    </figure>
                  </div>
                </Tabs.Content>
              ))}
            </div>
          </Tabs.Root>
        </Reveal>
      </div>
    </section>
  )
}
