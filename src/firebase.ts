import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCZk__pBIIuSHcTX4CRGWPv6JxVBdSDY9Q",
  authDomain: "river-compass-38gvj.firebaseapp.com",
  projectId: "river-compass-38gvj",
  storageBucket: "river-compass-38gvj.firebasestorage.app",
  messagingSenderId: "1080269021253",
  appId: "1:1080269021253:web:7b8cba2bc4cea055dec32c"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with the specific database ID from the applet configuration
export const db = getFirestore(app, "ai-studio-f980c4da-d950-4595-bbad-d33f68d27536");

export const auth = getAuth(app);
