import { ArrowRight, Mail } from 'lucide-react'
import { useEffect, useRef } from 'react'

export function CardHeader({ icon: Icon, title, description, step }) {
  return (
    <header className="auth-card-heading">
      <span className="auth-mark" aria-hidden="true"><Icon size={23} /></span>
      {step && <div className="auth-step">{step}</div>}
      <h1 id="auth-title">{title}</h1>
      {description && <p>{description}</p>}
    </header>
  )
}

export function AuthStatus({ icon = Mail, title, description, href, action }) {
  const heading = useRef(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div ref={heading} tabIndex={-1} className="auth-status" aria-labelledby="auth-title" aria-live="polite">
      <CardHeader icon={icon} title={title} description={description} />
      {href && <a className="auth-primary" href={href}>{action} <ArrowRight size={17} aria-hidden="true" /></a>}
    </div>
  )
}
