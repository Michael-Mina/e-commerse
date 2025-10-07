import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDQxRRGVePWpgfN5CleM_m4qAJGx1JyLkk",
  authDomain: "e-commerce-ee444.firebaseapp.com",
  projectId: "e-commerce-ee444",
  storageBucket: "e-commerce-ee444.firebasestorage.app",
  messagingSenderId: "946173999047",
  appId: "1:946173999047:web:58e0317a498f0ced25cbe2",
  measurementId: "G-QSWG3C4KL8"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
