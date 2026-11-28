/*
 * PROTOTIPO: las citas se guardan en el navegador (localStorage).
 * Al tener backend, reemplazar las funciones de este archivo.
 */

export interface Appointment {
  id: string
  nombre: string
  apellidos: string
  telefono: string
  /** Formato AAAA-MM-DD */
  fecha: string
  /** Formato HH:MM */
  hora: string
  /** Correo del usuario que la agendó, si había iniciado sesión */
  userEmail?: string
  createdAt: string
}

const KEY = 'nailssheyla.appointments'

export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function listAppointments(): Appointment[] {
  try {
    const raw = localStorage.getItem(KEY)
    const items = raw ? (JSON.parse(raw) as Appointment[]) : []
    return items.sort((a, b) =>
      `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`),
    )
  } catch {
    return []
  }
}

export function getBookedSlots(dateKey: string): string[] {
  return listAppointments()
    .filter((item) => item.fecha === dateKey)
    .map((item) => item.hora)
}

export function addAppointment(
  data: Omit<Appointment, 'id' | 'createdAt'>,
): Appointment {
  if (getBookedSlots(data.fecha).includes(data.hora)) {
    throw new Error('Ese horario ya fue reservado. Elige otro.')
  }
  const created: Appointment = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  localStorage.setItem(KEY, JSON.stringify([...listAppointments(), created]))
  return created
}

export function removeAppointment(id: string): void {
  const remaining = listAppointments().filter((item) => item.id !== id)
  localStorage.setItem(KEY, JSON.stringify(remaining))
}
