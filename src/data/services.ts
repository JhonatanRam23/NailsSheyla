export interface Service {
  id: string
  name: string
  /** Opcional: se muestra en la tarjeta si se completa */
  description?: string
  /** Opcional: texto libre, por ejemplo "$25.000" */
  price?: string
}

export const SERVICES: Service[] = [
  { id: 'unas-acrilicas', name: 'Uñas Acrílicas' },
  { id: 'unas-esculturales', name: 'Uñas Esculturales' },
  { id: 'soft-gel', name: 'Soft Gel' },
  { id: 'gel-semi-permanente', name: 'Gel Semi Permanente' },
  { id: 'recubrimiento-acrilico', name: 'Recubrimiento de Acrílico' },
  { id: 'acripie', name: 'Acripie' },
  { id: 'builder-gel', name: 'Builder Gel' },
  { id: 'poli-gel', name: 'Poli Gel' },
  { id: 'pedicure-spa', name: 'Pedicure Spa' },
  { id: 'pedicure-pili-hilo', name: 'Pedicure Técnica Pili o Hilo' },
  { id: 'manicure-spa', name: 'Manicure Spa' },
]
