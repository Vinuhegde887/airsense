import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAAZpoBrk07gFNK1wWIJ8OgM0CJGWBqE0Q",
  authDomain: "airsense-ac71e.firebaseapp.com",
  databaseURL: "https://airsense-ac71e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "airsense-ac71e",
  storageBucket: "airsense-ac71e.firebasestorage.app",
  messagingSenderId: "71610034763",
  appId: "1:71610034763:web:d16879e16b7ccf28c77bce"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db    = getDatabase(app);
export const auth  = getAuth(app);
export const store = getFirestore(app);
export default app;
