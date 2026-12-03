
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  runTransaction,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';

// COLOQUE AQUI AS CREDENCIAIS DO PROJETO LOT
const firebaseConfig = {
  apiKey: "AIzaSyD66v0Dxe6C8CyMWywWee2Ie0v-BSXnb9k",
  authDomain: "reserva-ondas.firebaseapp.com",
  projectId: "reserva-ondas",
  storageBucket: "reserva-ondas.firebasestorage.app",
  messagingSenderId: "927959243495",
  appId: "1:927959243495:web:f990427d6cb97898d7a042",
  measurementId: "G-4RVQ9CZTR7"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  runTransaction,
  onSnapshot,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};
