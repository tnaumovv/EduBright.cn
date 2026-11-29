import * as Tabs from '@radix-ui/react-tabs'
import * as Accordion from '@radix-ui/react-accordion'
import { faqCategories } from '../../data/content'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'
import useMobileTabScroll from '../../hooks/useMobileTabScroll'

export default function FAQ() {
  const scrollToPanel = useMobileTabScroll()
  return (
    <section
      className="screen-section landing-faq"
      id="faq"
      aria-labelledby="faq-title"
    >
      <div className="container">
        <Reveal>
          <Tabs.Root className="landing-faq-shell" defaultValue={faqCategories[0].id}>
            <div className="landing-faq-top">
              <h2 id="faq-title">Частые вопросы</h2>
              <p className="landing-faq-intro">
                Что нужно знать о поступлении, языке и переезде.
              </p>
              <Tabs.List className="landing-faq-categories" aria-label="Темы вопросов">
                {faqCategories.map((category) => (
                  <Tabs.Trigger
                    key={category.id}
                    value={category.id}
                    className="landing-faq-category"
                    onClick={scrollToPanel}
                  >
                    {category.label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
            </div>
            {faqCategories.map((category) => (
              <Tabs.Content
                key={category.id}
                value={category.id}
                className="landing-faq-panel"
              >
                <div className="landing-faq-category-summary">
                  <h3>{category.label}</h3>
                  <p>{category.description}</p>
                  <Button
                    as="a"
                    href="#consultation"
                    variant="outline"
                    className="landing-faq-contact-button"
                  >
                    Задать свой вопрос
                  </Button>
                </div>
                <Accordion.Root
                  className="landing-faq-questions"
                  type="single"
                  collapsible
                  defaultValue={category.questions[0].id}
                >
                  {category.questions.map((item) => (
                    <Accordion.Item
                      className="landing-faq-item"
                      key={item.id}
                      value={item.id}
                    >
                      <Accordion.Header asChild>
                        <h4 className="landing-faq-question-heading">
                          <Accordion.Trigger className="landing-faq-question">
                            <span>{item.question}</span>
                            <span className="landing-faq-toggle" aria-hidden="true" />
                          </Accordion.Trigger>
                        </h4>
                      </Accordion.Header>
                      <Accordion.Content className="landing-faq-answer">
                        <p>{item.answer}</p>
                      </Accordion.Content>
                    </Accordion.Item>
                  ))}
                </Accordion.Root>
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </Reveal>
      </div>
    </section>
  )
}
