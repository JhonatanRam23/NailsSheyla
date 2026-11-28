import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MIN_PASSWORD_LENGTH } from '../auth/authService'
import type { User } from '../auth/authService'
import './AuthPages.css'

type Mode = 'login' | 'register'

const TITLES: Record<Mode, string> = {
  login: 'Iniciar sesión',
  register: 'Crear cuenta',
}

function LoginPage() {
  const { user, signIn, signUp, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  }

  const changeMode = (next: Mode) => {
    setMode(next)
    setError('')
  }

  const run = async (action: () => Promise<User>) => {
    setError('')
    setLoading(true)
    try {
      const result = await action()
      navigate(result.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    void run(() =>
      mode === 'login' ? signIn(email, password) : signUp(email, password),
    )
  }

  return (
    <main className="auth">
      <div className="auth__card">
        <h1 className="auth__title">{TITLES[mode]}</h1>
        <p className="auth__subtitle">
          {mode === 'login'
            ? 'Bienvenida de vuelta. Ingresa para reservar tu cita.'
            : 'Crea tu cuenta para reservar tus citas más rápido.'}
        </p>

        <button
          type="button"
          className="auth__google"
          onClick={() => void run(signInWithGoogle)}
          disabled={loading}
        >
          <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
            <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3.1-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
          </svg>
          Continuar con Google
        </button>

        <div className="auth__divider">
          <span>o con tu correo</span>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={MIN_PASSWORD_LENGTH}
              required
            />
            {mode === 'register' && (
              <span className="auth__hint">
                Mínimo {MIN_PASSWORD_LENGTH} caracteres.
              </span>
            )}
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn btn--primary btn--block"
            disabled={loading}
          >
            {loading ? 'Procesando…' : TITLES[mode]}
          </button>
        </form>

        <div className="auth__links">
          {mode === 'login' ? (
            <button type="button" onClick={() => changeMode('register')}>
              ¿No tienes cuenta? Regístrate
            </button>
          ) : (
            <button type="button" onClick={() => changeMode('login')}>
              Ya tengo cuenta, iniciar sesión
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

export default LoginPage

