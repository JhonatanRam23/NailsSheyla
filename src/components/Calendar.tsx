import { useState } from 'react'

interface CalendarProps {
  value: Date | null
  onChange: (date: Date) => void
}

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do']

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function Calendar({ value, onChange }: CalendarProps) {
  const [today] = useState(() => startOfDay(new Date()))
  const [view, setView] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  )

  const year = view.getFullYear()
  const month = view.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // La semana empieza en lunes
  const offset = (new Date(year, month, 1).getDay() + 6) % 7

  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth()

  const goToMonth = (delta: number) =>
    setView(new Date(year, month + delta, 1))

  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  return (
    <div className="calendar">
      <div className="calendar__header">
        <button
          type="button"
          className="calendar__nav"
          onClick={() => goToMonth(-1)}
          disabled={isCurrentMonth}
          aria-label="Mes anterior"
        >
          ‹
        </button>
        <span className="calendar__title" aria-live="polite">
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          className="calendar__nav"
          onClick={() => goToMonth(1)}
          aria-label="Mes siguiente"
        >
          ›
        </button>
      </div>

      <div className="calendar__grid calendar__weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="calendar__grid">
        {cells.map((day, index) => {
          if (day === null) return <span key={`empty-${index}`} />

          const date = new Date(year, month, day)
          const isPast = date < today
          const isSelected = value !== null && isSameDay(date, value)
          const isToday = isSameDay(date, today)

          return (
            <button
              key={day}
              type="button"
              className={
                'calendar__day' +
                (isSelected ? ' calendar__day--selected' : '') +
                (isToday ? ' calendar__day--today' : '')
              }
              disabled={isPast}
              aria-pressed={isSelected}
              aria-label={date.toLocaleDateString('es', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
              onClick={() => onChange(date)}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default Calendar
