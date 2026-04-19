// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCiF04d5YZuFnoZjn8sNSdhedCUTun3vv0",
  authDomain: "smartlifeapp-e59c9.firebaseapp.com",
  projectId: "smartlifeapp-e59c9",
  storageBucket: "smartlifeapp-e59c9.firebasestorage.app",
  messagingSenderId: "520231793842",
  appId: "1:520231793842:web:c979b512d630ed9e3a05ab",
  measurementId: "G-MS83YVX6B9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);