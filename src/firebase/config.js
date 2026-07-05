import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCxbv2aF8s_vPWhiUDi0Umo5wbvNQ7NstQ",
  authDomain: "lost-and-foud.firebaseapp.com",
  projectId: "lost-and-foud",
  storageBucket: "lost-and-foud.firebasestorage.app",
  messagingSenderId: "372482776180",
  appId: "1:372482776180:web:b3cea08ae097fd03620521"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);