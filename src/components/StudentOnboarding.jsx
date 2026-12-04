import { ArrowRight, GraduationCap, Phone, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AUTH_PATHS } from '../lib/auth'
import { normalizeStudentProfile } from '../lib/student-profile'
import { AuthStatus, CardHeader } from './AuthCardContent'

const fields = [
  { name: 'firstName', label: 'Имя', autoComplete: 'given-name', icon: UserRound, maxLength: 80 },
  { name: 'lastName', label: 'Фамилия', autoComplete: 'family-name', icon: UserRound, maxLength: 80 },
  { name: 'phone', label: 'Номер телефона', autoComplete: 'tel', icon: Phone, type: 'tel', placeholder: '+7 700 123 45 67', maxLength: 40 },
]

async function loadProfile(client) {
  const { data, error } = await client.auth.getUser()
  if (error && error.name !== 'AuthSessionMissingError') throw error
  if (!data.user) return { status: 'sign-in' }

  const { data: profile, error: profileError } = await client.from('student_profiles')
    .select('id')
    .eq('id', data.user.id)
    .maybeSingle()

  if (profileError) throw profileError
  return profile ? { status: 'complete' } : { status: 'form', userId: data.user.id }
}

function ProfileField({ name, label, autoComplete, icon: Icon, type = 'text', placeholder, maxLength }) {
  const id = `student-${name}`
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <Icon size={17} className="auth-field-icon" aria-hidden="true" />
        <input id={id} name={name} type={type} autoComplete={autoComplete} placeholder={placeholder} maxLength={maxLength} required />
      </div>
    </div>
  )
}

export default function StudentOnboarding({ client, onComplete }) {
  const loading = useRef(null)
  const [state, setState] = useState({ status: client ? 'loading' : 'unavailable' })
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (!client) return
    let active = true
    loading.current ??= loadProfile(client).catch(() => ({ status: 'error' }))
    loading.current.then((result) => {
      if (!active) return
      if (result.status === 'complete' && onComplete()) return
      setState(result)
    })
    return () => { active = false }
  }, [client, onComplete])

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const values = new FormData(event.currentTarget)
    const profile = normalizeStudentProfile({
      firstName: values.get('firstName'),
      lastName: values.get('lastName'),
      phone: values.get('phone'),
    })
    if (!profile) {
      setFeedback('Проверьте имя, фамилию и номер телефона. Укажите телефон с кодом страны.')
      return
    }

    setFeedback(null)
    setSubmitting(true)
    try {
      const { error } = await client.from('student_profiles')
        .upsert({ id: state.userId, ...profile }, { onConflict: 'id', ignoreDuplicates: true })

      if (error) throw error
      if (!onComplete()) setState({ status: 'complete' })
    } catch {
      setFeedback('Не удалось сохранить профиль. Попробуйте ещё раз.')
    } finally {
      setSubmitting(false)
    }
  }

  if (state.status === 'loading') {
    return <AuthStatus icon={UserRound} title="Открываем профиль" description="Подождите немного." />
  }

  if (state.status === 'sign-in' || state.status === 'unavailable') {
    return (
      <AuthStatus
        icon={UserRound}
        title={state.status === 'sign-in' ? 'Войдите в аккаунт' : 'Вход недоступен'}
        description={state.status === 'sign-in' ? 'Войдите, чтобы заполнить профиль ученика.' : 'Попробуйте позже.'}
        href={AUTH_PATHS.login}
        action="Ко входу"
      />
    )
  }

  if (state.status === 'error') {
    return (
      <AuthStatus icon={UserRound} title="Не удалось открыть профиль" description="Попробуйте загрузить страницу снова."
        href={AUTH_PATHS.onboarding} action="Повторить" />
    )
  }

  if (state.status === 'complete') {
    return (
      <AuthStatus icon={GraduationCap} title="Профиль заполнен" description="Ссылка на учебную платформу пока недоступна."
        href="/" action="На главную" />
    )
  }

  return (
    <>
      <CardHeader
        icon={UserRound}
        step="Шаг 2 из 2"
        title={<>Профиль <em className="heading-accent">ученика</em></>}
        description="Имя и фамилия помогут преподавателю найти вас на учебной платформе."
      />
      <form method="post" className="auth-form" onSubmit={handleSubmit}>
        <fieldset disabled={submitting}>
          {fields.map((field) => <ProfileField key={field.name} {...field} />)}
          <button className="auth-primary" type="submit">
            {submitting ? 'Сохраняем…' : 'Продолжить'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </fieldset>
      </form>
      {feedback && <p className="auth-message auth-error" role="alert">{feedback}</p>}
    </>
  )
}
