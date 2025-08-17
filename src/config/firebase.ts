import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your Firebase configuration
// Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDUk4JrbwsBrm33OvpjqU-zR5ttcWTtro4",
  authDomain: "moneyhub-3dacc.firebaseapp.com",
  projectId: "moneyhub-3dacc",
  storageBucket: "moneyhub-3dacc.firebasestorage.app",
  messagingSenderId: "219178251717",
  appId: "1:219178251717:web:fe1cba636460c1c12407ac"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app; 