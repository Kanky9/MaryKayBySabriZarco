import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  projectId: "mary-kay-by-sabri-zarco",
  appId: "1:739403827713:web:edfd63a6178e1dc4640e00",
  storageBucket: "mary-kay-by-sabri-zarco.firebasestorage.app",
  apiKey: "AIzaSyASfLCY_-xk-mv56GV4uJ8WU8AgBSXgO0M",
  authDomain: "mary-kay-by-sabri-zarco.firebaseapp.com",
  messagingSenderId: "739403827713",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
