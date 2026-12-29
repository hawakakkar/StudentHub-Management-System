import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAzv7R5Ls3RKujxrKQUUY0WGZFsBtHQpYU",
  authDomain: "studenthub-management-system.firebaseapp.com",
  projectId: "studenthub-management-system",
  storageBucket: "studenthub-management-system.firebasestorage.app",
  messagingSenderId: "899562270138",
  appId: "1:899562270138:web:80f9b54c1c9885c7fac183",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
