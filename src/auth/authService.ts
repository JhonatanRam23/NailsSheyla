/*
 * PROTOTIPO: los usuarios y la sesión se guardan en el navegador (localStorage).
 * Sirve para desarrollar la interfaz, pero NO es seguro para producción:
 * cualquiera puede editar el almacenamiento y volverse admin.
 * Cuando haya backend, solo hay que reemplazar las funciones de este archivo.
 */

export type Role = 'admin' | 'user'

export interface User {
  email: string
  role: Role
}

interface StoredUser extends User {
  salt: string
  hash: string
}

const USERS_KEY = 'nailssheyla.users'
const SESSION_KEY = 'nailssheyla.session'
const PBKDF2_ITERATIONS = 100_000
export const MIN_PASSWORD_LENGTH = 8

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? (JSON.parse(raw) as StoredUser[]) : []
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
}

async function hashPassword(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  )
  return toBase64(new Uint8Array(bits))
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function hasAdmin(): boolean {
  return readUsers().some((user) => user.role === 'admin')
}

export function getSession(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const { email } = JSON.parse(raw) as { email: string }
    const found = readUsers().find((user) => user.email === email)
    return found ? { email: found.email, role: found.role } : null
  } catch {
    return null
  }
}

export async function register(
  email: string,
  password: string,
  role: Role = 'user',
): Promise<User> {
  const normalized = normalizeEmail(email)
  if (!/^\S+@\S+\.\S+$/.test(normalized)) {
    throw new Error('Ingresa un correo válido.')
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    )
  }
  // Solo se permite crear un admin si todavía no existe ninguno
  if (role === 'admin' && hasAdmin()) {
    throw new Error('Ya existe un propietario registrado.')
  }

  const users = readUsers()
  if (users.some((user) => user.email === normalized)) {
    throw new Error('Ya existe una cuenta con ese correo.')
  }

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await hashPassword(password, salt)
  users.push({ email: normalized, role, salt: toBase64(salt), hash })
  writeUsers(users)

  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: normalized }))
  return { email: normalized, role }
}

export async function login(email: string, password: string): Promise<User> {
  const normalized = normalizeEmail(email)
  const found = readUsers().find((user) => user.email === normalized)
  // Mensaje genérico para no revelar si el correo existe
  const invalid = new Error('Correo o contraseña incorrectos.')
  if (!found) throw invalid

  const hash = await hashPassword(password, fromBase64(found.salt))
  if (hash !== found.hash) throw invalid

  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: found.email }))
  return { email: found.email, role: found.role }
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY)
}
