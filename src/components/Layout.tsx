import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

const CURRENT_YEAR = new Date().getFullYear()

function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="page">
      <div className="glow glow--pink" aria-hidden="true" />
      <div className="glow glow--sky" aria-hidden="true" />
      <div className="glow glow--pink-small" aria-hidden="true" />
      <div className="glow glow--sky-small" aria-hidden="true" />

      <header className="header">
        <Link to="/" className="brand">
          Nails Sheyla
        </Link>
        <nav className="nav" aria-label="Principal">
          <Link to="/servicios">Servicios</Link>
          <a href="/#galeria">Galería</a>
          <a href="/#contacto">Contacto</a>
          {user?.role === 'admin' && <Link to="/admin">Citas</Link>}
          {user ? (
            <>
              <span className="nav__user" title={user.email}>
                {user.email}
              </span>
              <button
                type="button"
                className="nav__button"
                onClick={handleSignOut}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link to="/login">Ingresar</Link>
          )}
        </nav>
      </header>

      <Outlet />

      <footer className="footer">© {CURRENT_YEAR} Nails Sheyla</footer>
    </div>
  )
}

export default Layout
