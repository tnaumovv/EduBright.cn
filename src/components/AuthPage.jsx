import { createClient } from '@supabase/supabase-js'
import {
  ArrowRight, Eye, EyeOff, GraduationCap, KeyRound,
  LockKeyhole, Mail, UserRoundPlus,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AUTH_PATHS, completeAuthReturn, getPublicAuthConfig } from '../lib/auth'
import { AuthStatus, CardHeader } from './AuthCardContent'
import { Brand } from './Header'
import StudentOnboarding from './StudentOnboarding'
import './AuthPage.css'

const config = getPublicAuthConfig(import.meta.env)
function createAuthClient(options = {}) {
  if (!config.supabaseUrl || !config.publishableKey) return null

  return createClient(config.supabaseUrl, config.publishableKey, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: false,
      experimental: { appendPkceFlowIdToRedirects: true },
      ...options,
    },
  })
}

const client = createAuthClient()
const auth = client?.auth
let recoveryAuth

function getRecoveryAuth() {
  if (recoveryAuth) return recoveryAuth

  const tabSession = new Map()
  // The email can open in another tab. Share the verifier, but bind password updates to this tab's session.
  const shared = (key) => key.endsWith('-code-verifier')
  recoveryAuth = createAuthClient({
    storageKey: 'edubright-password-recovery',
    autoRefreshToken: false,
    storage: {
      getItem: (key) => shared(key) ? window.localStorage.getItem(key) : tabSession.get(key) ?? null,
      setItem: (key, value) => {
        if (shared(key)) window.localStorage.setItem(key, value)
        else tabSession.set(key, value)
      },
      removeItem: (key) => {
        if (shared(key)) window.localStorage.removeItem(key)
        else tabSession.delete(key)
      },
    },
  }).auth
  return recoveryAuth
}

const forms = {
  login: {
    icon: GraduationCap,
    title: 'Вход в аккаунт',
    description: 'Войдите, чтобы перейти на учебную платформу.',
    submit: 'Войти',
  },
  register: {
    icon: UserRoundPlus,
    title: 'Создать аккаунт',
    description: 'Укажите электронную почту и придумайте пароль.',
    step: 'Шаг 1 из 2',
    submit: 'Продолжить',
  },
  recovery: {
    icon: KeyRound,
    title: 'Сброс пароля',
    description: 'Укажите почту, с которой вы зарегистрировались.',
    submit: 'Получить ссылку',
  },
  reset: {
    icon: KeyRound,
    title: 'Новый пароль',
    description: 'Придумайте пароль для своего аккаунта.',
    submit: 'Сохранить пароль',
  },
}

const notices = {
  unavailable: 'Вход пока недоступен. Попробуйте позже.',
  confirm: 'Если на эту почту можно зарегистрировать аккаунт, мы отправим ссылку для подтверждения. Откройте её в этом же браузере, чтобы заполнить профиль.',
  recovery: 'Если к этой почте привязан аккаунт, мы отправим ссылку для сброса пароля. Откройте её в этом же браузере.',
}

function authErrorMessage(error, action) {
  const generic = 'Не удалось выполнить действие. Попробуйте ещё раз.'
  switch (error?.code) {
    case 'invalid_credentials':
      return 'Проверьте почту и пароль и попробуйте снова.'
    case 'email_not_confirmed':
      return 'Подтвердите почту по ссылке из письма и попробуйте войти снова.'
    case 'email_address_invalid':
      return 'Проверьте адрес электронной почты.'
    case 'weak_password':
      return 'Выберите более надёжный пароль.'
    case 'same_password':
      return 'Новый пароль должен отличаться от предыдущего.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Слишком много попыток. Повторите через несколько минут.'
    default:
      return action === 'google' ? 'Не удалось открыть вход через Google. Попробуйте снова.' : generic
  }
}

function openLearningPlatform() {
  if (!config.platformUrl) return false
  window.location.replace(config.platformUrl)
  return true
}

function EmailField({ inputId }) {
  return (
    <div className="auth-field">
      <label htmlFor={inputId}>Электронная почта</label>
      <div className="auth-input-wrap">
        <Mail size={17} className="auth-field-icon" aria-hidden="true" />
        <input
          id={inputId}
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="name@example.com"
          required
        />
      </div>
    </div>
  )
}

function PasswordField({ screen, confirmation = false }) {
  const [visible, setVisible] = useState(false)
  const fieldName = confirmation ? 'passwordConfirmation' : 'password'
  const inputId = `auth-${screen}-${fieldName}`
  const isLogin = screen === 'login'
  const hasHint = !isLogin && !confirmation
  const label = confirmation ? 'Повторите пароль' : screen === 'reset' ? 'Новый пароль' : 'Пароль'
  const visibilityLabel = confirmation ? 'повтор пароля' : 'пароль'
  const EyeIcon = visible ? EyeOff : Eye

  return (
    <div className="auth-field">
      <div className="auth-field-heading">
        <label htmlFor={inputId}>{label}</label>
        {isLogin && <a href={AUTH_PATHS.recovery}>Забыли пароль?</a>}
      </div>
      <div className="auth-input-wrap auth-password">
        <LockKeyhole size={17} className="auth-field-icon" aria-hidden="true" />
        <input
          id={inputId}
          name={fieldName}
          type={visible ? 'text' : 'password'}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          minLength={hasHint ? 8 : undefined}
          aria-describedby={hasHint ? 'auth-password-hint' : undefined}
          placeholder={isLogin ? 'Введите пароль' : confirmation ? undefined : 'Придумайте пароль'}
          required
        />
        <button
          className="auth-eye"
          type="button"
          aria-controls={inputId}
          aria-label={`${visible ? 'Скрыть' : 'Показать'} ${visibilityLabel}`}
          onClick={() => setVisible(!visible)}
        >
          <EyeIcon size={17} aria-hidden="true" />
        </button>
      </div>
      {hasHint && <small id="auth-password-hint">Не менее 8 символов</small>}
    </div>
  )
}

async function submitCredentials(screen, form) {
  const values = new FormData(form)
  const email = values.get('email')?.trim()
  const password = values.get('password')
  const callback = new URL(AUTH_PATHS.callback, window.location.origin).href

  if (screen === 'login') {
    const { data, error } = await auth.signInWithPassword({ email, password })
    if (error) throw error
    if (!data.session?.user) throw new Error('Missing sign-in session')
    return 'signed-in'
  }

  if (screen === 'register') {
    const { data, error } = await auth.signUp({
      email, password, options: { emailRedirectTo: callback },
    })
    if (error) throw error
    return data.session?.user ? 'signed-in' : 'confirm'
  }

  if (screen === 'recovery') {
    const redirectTo = new URL(AUTH_PATHS.reset, window.location.origin).href
    const { error } = await getRecoveryAuth().resetPasswordForEmail(email, { redirectTo })
    if (error) throw error
    return 'recovery'
  }

  const { error } = await getRecoveryAuth().updateUser({ password })
  if (error) throw error
  return 'password-changed'
}

function AuthForm({ screen }) {
  const [pending, setPending] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [outcome, setOutcome] = useState(null)

  async function run(action, operation) {
    if (!auth || pending) return
    setPending(action)
    setFeedback(null)

    try {
      const result = await operation()
      if (result === 'signed-in') {
        window.location.replace(AUTH_PATHS.onboarding)
        return
      }
      if (result) setOutcome(result)
    } catch (error) {
      setFeedback(authErrorMessage(error, action))
    } finally {
      setPending(null)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (screen === 'register') {
      const { password, passwordConfirmation } = form.elements
      passwordConfirmation.setCustomValidity(password.value === passwordConfirmation.value ? '' : 'Пароли не совпадают.')
      if (!passwordConfirmation.reportValidity()) return
    }
    void run('credentials', () => submitCredentials(screen, form))
  }

  function clearPasswordMismatch(event) {
    if (event.target.name === 'password' || event.target.name === 'passwordConfirmation') {
      event.currentTarget.elements.passwordConfirmation.setCustomValidity('')
    }
  }

  function handleGoogle() {
    void run('google', async () => {
      const redirectTo = new URL(AUTH_PATHS.callback, window.location.origin).href
      const { error } = await auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
      if (error) throw error
    })
  }

  if (outcome === 'password-changed') {
    return (
      <AuthStatus
        icon={KeyRound}
        title="Пароль обновлён"
        description="Теперь можно войти с новым паролем."
        href={AUTH_PATHS.login}
        action="Войти"
      />
    )
  }
  if (outcome) {
    return (
      <AuthStatus
        title="Проверьте почту"
        description={notices[outcome]}
        href={AUTH_PATHS.login}
        action="Ко входу"
      />
    )
  }

  const { submit, ...heading } = forms[screen]
  const showGoogle = screen === 'login' || screen === 'register'

  return (
    <>
      <CardHeader {...heading} />
      <form method="post" className="auth-form" onSubmit={handleSubmit}
        onInput={screen === 'register' ? clearPasswordMismatch : undefined}>
        <fieldset disabled={!auth || Boolean(pending)}>
          {screen !== 'reset' && <EmailField inputId={`auth-${screen}-email`} />}
          {screen !== 'recovery' && <PasswordField screen={screen} />}
          {screen === 'register' && <PasswordField screen={screen} confirmation />}
          <button className="auth-primary" type="submit">
            {pending === 'credentials' ? 'Подождите…' : submit}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </fieldset>
      </form>
      {showGoogle && (
        <div className="auth-providers">
          <div className="auth-separator"><span>или</span></div>
          <button
            className="auth-google"
            type="button"
            disabled={!auth || Boolean(pending)}
            onClick={handleGoogle}
          >
            <img src="/assets/auth-google-g.png" alt="" width="18" height="18" />
            {pending === 'google'
              ? 'Открываем Google…'
              : screen === 'login' ? 'Войти через Google' : 'Продолжить через Google'}
          </button>
        </div>
      )}
      {feedback && <p className="auth-message auth-error" role="alert">{feedback}</p>}
      {!auth && <p className="auth-message" role="status">{notices.unavailable}</p>}
      <div className="auth-alternate">
        {screen === 'login' && <>Нет аккаунта? <a href={AUTH_PATHS.register}>Зарегистрироваться</a></>}
        {screen === 'register' && <>Уже есть аккаунт? <a href={AUTH_PATHS.login}>Войти</a></>}
        {!showGoogle && <a href={AUTH_PATHS.login}>Вернуться ко входу</a>}
      </div>
    </>
  )
}

function AuthReturn({ screen }) {
  const exchange = useRef(null)
  const [result, setResult] = useState('pending')

  useEffect(() => {
    let active = true
    if (!exchange.current) {
      const href = window.location.href
      window.history.replaceState(window.history.state, '', window.location.pathname)
      const client = screen === 'reset' ? getRecoveryAuth() : auth
      exchange.current = completeAuthReturn(client, href, screen).catch(() => 'invalid')
    }

    exchange.current.then((outcome) => {
      if (!active) return
      if (outcome === 'signed-in') {
        window.location.replace(AUTH_PATHS.onboarding)
        return
      }
      setResult(outcome)
    })

    return () => { active = false }
  }, [screen])

  if (result === 'reset-ready') return <AuthForm screen="reset" />
  if (result === 'pending') {
    return (
      <AuthStatus icon={KeyRound} title="Проверяем вход" description="Подождите немного." />
    )
  }

  if (screen === 'reset') {
    return (
      <AuthStatus
        icon={KeyRound}
        title="Ссылка недействительна"
        description="Запросите новую ссылку для сброса пароля."
        href={AUTH_PATHS.recovery}
        action="Запросить ссылку"
      />
    )
  }

  if (result === 'expired') {
    return (
      <AuthStatus
        icon={Mail}
        title="Срок действия ссылки истёк"
        description="Запросите новую ссылку на странице регистрации."
        href={AUTH_PATHS.register}
        action="К регистрации"
      />
    )
  }

  return (
    <AuthStatus
      icon={KeyRound}
      title={result === 'cancelled' ? 'Вход отменён' : 'Не удалось завершить вход'}
      description="Вернитесь к форме входа и попробуйте снова."
      href={AUTH_PATHS.login}
      action="Ко входу"
    />
  )
}

export default function AuthPage({ screen }) {
  const returning = screen === 'callback' || screen === 'reset'

  useEffect(() => {
    const title = screen === 'onboarding' ? 'Профиль ученика' : forms[screen]?.title ?? 'Вход'
    document.title = `${title} · EduBright`
  }, [screen])

  let content
  if (screen === 'onboarding') {
    content = <StudentOnboarding client={client} onComplete={openLearningPlatform} />
  } else if (!returning) {
    content = <AuthForm screen={screen} />
  } else if (auth) {
    content = <AuthReturn screen={screen} />
  } else {
    content = (
      <AuthStatus
        icon={KeyRound}
        title="Вход недоступен"
        description={notices.unavailable}
        href={AUTH_PATHS.login}
        action="Ко входу"
      />
    )
  }

  return (
    <div className="auth-screen">
      <img
        className="auth-scene"
        src="/assets/auth-shanghai.jpg"
        alt=""
        width="1500"
        height="938"
        fetchPriority="high"
      />
      <header className="auth-site-header">
        <Brand href="/" />
      </header>
      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-title">
          {content}
        </section>
      </main>
    </div>
  )
}
