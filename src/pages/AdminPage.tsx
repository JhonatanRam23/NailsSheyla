import { useState } from 'react'
import {
  listAppointments,
  removeAppointment,
} from '../appointments/appointmentService'
import type { Appointment } from '../appointments/appointmentService'
import './AuthPages.css'

function formatDate(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function AdminPage() {
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    listAppointments(),
  )

  const handleRemove = (item: Appointment) => {
    const confirmed = window.confirm(
      `¿Cancelar la cita de ${item.nombre} ${item.apellidos}?`,
    )
    if (!confirmed) return
    removeAppointment(item.id)
    setAppointments(listAppointments())
  }

  return (
    <main className="admin">
      <h1 className="auth__title">Citas agendadas</h1>
      <p className="auth__hint">
        {appointments.length === 0
          ? 'Todavía no hay citas.'
          : `${appointments.length} cita(s) en total.`}
      </p>

      {appointments.length > 0 && (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Hora</th>
                <th scope="col">Cliente</th>
                <th scope="col">Teléfono</th>
                <th scope="col">Cuenta</th>
                <th scope="col">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.fecha)}</td>
                  <td>{item.hora}</td>
                  <td>
                    {item.nombre} {item.apellidos}
                  </td>
                  <td>{item.telefono}</td>
                  <td>{item.userEmail ?? 'Sin cuenta'}</td>
                  <td>
                    <button
                      type="button"
                      className="admin__remove"
                      onClick={() => handleRemove(item)}
                    >
                      Cancelar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

export default AdminPage
