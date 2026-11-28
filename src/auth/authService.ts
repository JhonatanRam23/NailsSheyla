/*
 * Autenticación con Firebase Authentication (correo/contraseña y Google).
 * El rol de cada persona se guarda en Firestore: colección "users", documento {uid}.
 * Las reglas (firestore.rules) impiden que alguien se asigne el rol "admin".
 */
import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import type { User as FirebaseUser } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

export type Role = 'admin' | 'user'

export interface User {
  email: string
  role: Role
}

export const MIN_PASSWORD_LENGTH = 8

const ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'Ingresa un correo válido.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
  'auth/weak-password': `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
  'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
  'auth/cancelled-popup-request': 'Cerraste la ventana de Google antes de terminar.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google.',
  'auth/network-request-failed': 'Error de red. Revisa tu conexión.',
  'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase.',
  'permission-denied': 'No hay permiso para guardar tu perfil. Faltan publicar las reglas de Firestore.',
  'unavailable': 'No se pudo conectar con la base de datos. Revisa que Firestore esté creado.',
  'failed-precondition': 'La base de datos Firestore todavía no está creada en Firebase.',
  'not-found': 'La base de datos Firestore todavía no está creada en Firebase.',
}

function toFriendlyError(err: unknown): Error {
  if (err instanceof FirebaseError) {
    console.error(err)
    return new Error(
      ERROR_MESSAGES[err.code] ?? `Ocurrió un error (${err.code}). Intenta de nuevo.`,
    )
  }
  return err instanceof Error ? err : new Error('Ocurrió un error.')
}

// Lee el rol; si es la primera vez que entra, crea el documento con rol "user".
async function loadUser(firebaseUser: FirebaseUser): Promise<User> {
  const email = firebaseUser.email ?? ''
  const ref = doc(db, 'users', firebaseUser.uid)
  const snapshot = await getDoc(ref)
  if (snapshot.exists()) {
    const role: Role = snapshot.data().role === 'admin' ? 'admin' : 'user'
    return { email, role }
  }
  await setDoc(ref, { email, role: 'user' })
  return { email, role: 'user' }
}

// Evita que la app quede cargando para siempre si Firestore no responde.
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        clearTimeout(timer)
        reject(error instanceof Error ? error : new Error('Error'))
      },
    )
  })
}

export function onSessionChange(
  callback: (user: User | null) => void,
): () => void {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback(null)
      return
    }
    try {
      callback(await withTimeout(loadUser(firebaseUser), 8000))
    } catch (err) {
      console.error('No se pudo cargar el perfil del usuario', err)
      callback(null)
    }
  })
}

export async function register(email: string, password: string): Promise<User> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(ERROR_MESSAGES['auth/weak-password'])
  }
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    )
    return await loadUser(credential.user)
  } catch (err) {
    throw toFriendlyError(err)
  }
}

export async function login(email: string, password: string): Promise<User> {
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    )
    return await loadUser(credential.user)
  } catch (err) {
    throw toFriendlyError(err)
  }
}

export async function loginWithGoogle(): Promise<User> {
  try {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider())
    return await loadUser(credential.user)
  } catch (err) {
    throw toFriendlyError(err)
  }
}

export async function logout(): Promise<void> {
  await signOut(auth)
}


