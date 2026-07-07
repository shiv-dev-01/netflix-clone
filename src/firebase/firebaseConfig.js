// src/firebase/firebaseConfig.js

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDoQwkL2MneLMn9vKs5HyrGv4dVE0rfDnU",
  authDomain: "fundpilot-79ba8.firebaseapp.com",
  projectId: "fundpilot-79ba8",
  storageBucket: "fundpilot-79ba8.firebasestorage.app",
  messagingSenderId: "286943212102",
  appId: "1:286943212102:web:67804eeb811509e5d79047",
  measurementId: "G-QQ04GHTMCS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
};
