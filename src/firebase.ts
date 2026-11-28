import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Estos valores identifican el proyecto y son públicos por diseño.
// La seguridad la dan las reglas de Firestore (firestore.rules).
const firebaseConfig = {
  apiKey: 'AIzaSyDxdRXun-EOOlIAI9EvtL_W9R7-LAJCz4M',
  authDomain: 'nailssheyla-9d42f.firebaseapp.com',
  projectId: 'nailssheyla-9d42f',
  storageBucket: 'nailssheyla-9d42f.firebasestorage.app',
  messagingSenderId: '993848580071',
  appId: '1:993848580071:web:5408c83d161e66cac4cf42',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
