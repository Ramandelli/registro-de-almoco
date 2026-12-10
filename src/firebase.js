import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "SUA_FIREBASE_API_KEY",
  authDomain: "controlealmoco.firebaseapp.com",
  projectId: "controlealmoco",
  storageBucket: "controlealmoco.firebasestorage.app",
  messagingSenderId: "585401041260",
  appId: "1:585401041260:web:055c6fe02a240b6da5f349",
  measurementId: "G-C8TC0XF4N1"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
