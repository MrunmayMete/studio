// src/lib/firebase.ts
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "skillsurge-lepvj",
  appId: "1:960654901182:web:a5e1c7eb512e97a497c3ef",
  storageBucket: "skillsurge-lepvj.firebasestorage.app",
  apiKey: "AIzaSyBiXIAXJTWeYuhTJ5Y-dS7e84sNmzWqP5A",
  authDomain: "skillsurge-lepvj.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "960654901182"
};


// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
