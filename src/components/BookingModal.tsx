import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Calendar from './Calendar'
import { useAuth } from '../auth/useAuth'
import { addAppointment, getBookedSlots, toDateKey } from '../appointments/appointmentService'
import './BookingModal.css'

interface BookingModalProps {
  onClose: () => void
}

const MORNING_SLOTS = ['09:00', '10:00', '11:00', '12:00']
const AFTERNOON_SLOTS = ['14:00', '15:00', '16:00', '17:00', '18:00']

interface Errors {
  nombre?: string
  apellidos?: string
  telefono?: string
  fecha?: string
  hora?: string
  general?: string
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function BookingModal({ onClose }: BookingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { user } = useAuth()
  const [nombre, setNombre] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [telefono, setTelefono] = useState('')
  const [fecha, setFecha] = useState<Date | null>(null)
  const [hora, setHora] = useState<string | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const validate = (): Errors => {
    const result: Errors = {}
    if (!nombre.trim()) result.nombre = 'Ingresa tu nombre.'
    if (!apellidos.trim()) result.apellidos = 'Ingresa tus apellidos.'
    const digits = telefono.replace(/\D/g, '')
    if (digits.length < 8 || digits.length > 15) {
      result.telefono = 'Ingresa un número de teléfono válido.'
    }
    if (!fecha) result.fecha = 'Elige una fecha.'
    if (!hora) result.hora = 'Elige un horario.'
    return result
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0 || !fecha || !hora) return

    try {
      addAppointment({
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        telefono: telefono.trim(),
        fecha: toDateKey(fecha),
        hora,
        userEmail: user?.email,
      })
      setConfirmed(true)
    } catch (err) {
      setHora(null)
      setErrors({
        general: err instanceof Error ? err.message : 'No se pudo agendar.',
      })
    }
  }

  const bookedSlots = fecha ? getBookedSlots(toDateKey(fecha)) : []

  const renderSlots = (slots: string[]) =>
    slots.map((slot) => {
      const taken = bookedSlots.includes(slot)
      return (
        <button
          key={slot}
          type="button"
          className={'slot' + (hora === slot ? ' slot--selected' : '')}
          aria-pressed={hora === slot}
          disabled={taken}
          title={taken ? 'Horario ocupado' : undefined}
          onClick={() => setHora(slot)}
        >
          {slot}
        </button>
      )
    })

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="booking-title"
      onClose={onClose}
      onClick={(event) => {
        // Cierra al hacer clic en el fondo oscuro
        if (event.target === dialogRef.current) dialogRef.current?.close()
      }}
    >
      <div className="modal__content">
        <button
          type="button"
          className="modal__close"
          aria-label="Cerrar"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>

        {confirmed && fecha && hora ? (
          <div className="confirmation">
            <h2 id="booking-title">¡Cita agendada!</h2>
            <p>
              Gracias, {nombre.trim()} {apellidos.trim()}. Te esperamos el{' '}
              <strong>{formatDate(fecha)}</strong> a las{' '}
              <strong>{hora}</strong>.
            </p>
            <p className="confirmation__note">
              Te contactaremos al {telefono.trim()} para confirmar.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => dialogRef.current?.close()}
            >
              Listo
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2 id="booking-title">Agendar cita</h2>

            <div className="field">
              <label htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                type="text"
                autoComplete="given-name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                aria-invalid={Boolean(errors.nombre)}
              />
              {errors.nombre && <span className="error">{errors.nombre}</span>}
            </div>

            <div className="field">
              <label htmlFor="apellidos">Apellidos</label>
              <input
                id="apellidos"
                type="text"
                autoComplete="family-name"
                value={apellidos}
                onChange={(e) => setApellidos(e.target.value)}
                aria-invalid={Boolean(errors.apellidos)}
              />
              {errors.apellidos && (
                <span className="error">{errors.apellidos}</span>
              )}
            </div>

            <div className="field">
              <label htmlFor="telefono">Número de teléfono</label>
              <input
                id="telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                aria-invalid={Boolean(errors.telefono)}
              />
              {errors.telefono && (
                <span className="error">{errors.telefono}</span>
              )}
            </div>

            <div className="field">
              <span className="label">Fecha</span>
              <Calendar value={fecha} onChange={setFecha} />
              {errors.fecha && <span className="error">{errors.fecha}</span>}
            </div>

            {fecha && (
              <div className="field">
                <span className="label">
                  Horario para el {formatDate(fecha)}
                </span>
                <p className="slots__group-title">Mañana</p>
                <div className="slots">{renderSlots(MORNING_SLOTS)}</div>
                <p className="slots__group-title">Tarde</p>
                <div className="slots">{renderSlots(AFTERNOON_SLOTS)}</div>
                {errors.hora && <span className="error">{errors.hora}</span>}
              </div>
            )}

            {errors.general && (
              <p className="error" role="alert">
                {errors.general}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--block">
              Confirmar cita
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}

export default BookingModal
