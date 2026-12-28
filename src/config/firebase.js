import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'; // Ensure this import is correct for SDK v9+
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Updated with your actual Firebase Project keys
const firebaseConfig = {
    apiKey: "AIzaSyDGejhONxrLHGQ1BCo654Bda08APCYKUGk",
    authDomain: "businessapp-1085d.firebaseapp.com",
    projectId: "businessapp-1085d",
    storageBucket: "businessapp-1085d.firebasestorage.app",
    messagingSenderId: "200309950719",
    appId: "1:200309950719:web:4c532aefeb05a8c7ca64ca"
};

const app = initializeApp(firebaseConfig);

// Initialize Auth with persistence
const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});

const db = getFirestore(app);

export { auth, db };
