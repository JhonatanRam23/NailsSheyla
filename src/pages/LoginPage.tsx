import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MIN_PASSWORD_LENGTH } from '../auth/authService'
import './AuthPages.css'

type Mode = 'login' | 'register' | 'setup'

const TITLES: Record<Mode, string> = {
  login: 'Iniciar sesión',
  register: 'Crear cuenta',
  setup: 'Configurar propietario',
}

function LoginPage() {
  const { user, adminExists, signIn, signUp } = useAuth()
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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result =
        mode === 'login'
          ? await signIn(email, password)
          : await signUp(email, password, mode === 'setup' ? 'admin' : 'user')
      navigate(result.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth">
      <div className="auth__card">
        <h1 className="auth__title">{TITLES[mode]}</h1>

        {mode === 'setup' && (
          <p className="auth__hint">
            Crea la cuenta de la propietaria. Tendrá acceso al listado de
            citas.
          </p>
        )}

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
            {mode !== 'login' && (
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
          {!adminExists && mode !== 'setup' && (
            <button type="button" onClick={() => changeMode('setup')}>
              Soy la propietaria (primera configuración)
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

export default LoginPage
