import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db    = getDatabase(app);
export const auth  = getAuth(app);
export const store = getFirestore(app);
export default app;
