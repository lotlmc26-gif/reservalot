import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getFirestore } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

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
