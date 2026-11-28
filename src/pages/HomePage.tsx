import { useState } from 'react'
import { Link } from 'react-router-dom'
import BookingModal from '../components/BookingModal'

function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false)

  return (
    <main className="hero">
      <p className="hero__tag">Salón de uñas</p>
      <h1 className="hero__title">
        Tus uñas, <span>tu estilo</span>
      </h1>
      <p className="hero__text">
        Manicura, diseños y acrílicas con el cuidado que mereces. Reserva tu
        cita y brilla.
      </p>
      <div className="hero__actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setBookingOpen(true)}
        >
          Reservar cita
        </button>
        <Link className="btn btn--ghost" to="/servicios">
          Ver servicios
        </Link>
      </div>

      {bookingOpen && <BookingModal onClose={() => setBookingOpen(false)} />}
    </main>
  )
}

export default HomePage
