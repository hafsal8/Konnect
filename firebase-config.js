// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
      apiKey: "AIzaSyCzK5umphNqLVacI8IpqLuA_1mpi0fUofU",
      authDomain: "konnect-7d7a3.firebaseapp.com",
      projectId: "konnect-7d7a3",
      storageBucket: "konnect-7d7a3.appspot.com",
      messagingSenderId: "179662401817",
      appId: "1:179662401817:web:f3faf467f5a54232eb5588"
    };

export const appFB = initializeApp(firebaseConfig);
export const db = getFirestore(appFB);
