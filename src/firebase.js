import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyDczDk05ix2gOX2PipSvaxvPuZucFOYlFc",
    authDomain: "oro-invest-sphere.firebaseapp.com",
    projectId: "oro-invest-sphere",
    storageBucket: "oro-invest-sphere.firebasestorage.app",
    messagingSenderId: "825228664014",
    appId: "1:825228664014:web:bd142a3647b364c1eac49f",
    measurementId: "G-ES8PWMVZYZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
