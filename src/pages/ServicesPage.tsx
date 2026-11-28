import { useState } from 'react'
import BookingModal from '../components/BookingModal'
import { SERVICES } from '../data/services'
import './ServicesPage.css'

function ServicesPage() {
  const [bookingOpen, setBookingOpen] = useState(false)

  return (
    <main className="services">
      <h1 className="services__title">
        Nuestros <span>servicios</span>
      </h1>
      <p className="services__intro">
        Elige el servicio que más te guste y agenda tu cita.
      </p>

      <ul className="services__grid">
        {SERVICES.map((service) => (
          <li key={service.id} className="service-card">
            <h2 className="service-card__name">{service.name}</h2>
            {service.description && (
              <p className="service-card__text">{service.description}</p>
            )}
            {service.price && (
              <p className="service-card__price">{service.price}</p>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="btn btn--primary"
        onClick={() => setBookingOpen(true)}
      >
        Reservar cita
      </button>

      {bookingOpen && <BookingModal onClose={() => setBookingOpen(false)} />}
    </main>
  )
}

export default ServicesPage
