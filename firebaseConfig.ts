
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// إعدادات Firebase الخاصة بمشروعك (تم تنظيفها وتنسيقها)
const firebaseConfig = {
  apiKey: "AIzaSyDzGVc8Z0TXJwbG4ntu2D8BNXq_rSAyPrk",
  authDomain: "dawaaconnect-66e42.firebaseapp.com",
  projectId: "dawaaconnect-66e42",
  storageBucket: "dawaaconnect-66e42.firebasestorage.app",
  messagingSenderId: "720801677532",
  appId: "1:720801677532:web:4f423ceeb0a119aff73419",
  measurementId: "G-Z1M543G7LY"
};

// فحص ما إذا كانت الإعدادات مفعلة (ليست مجرد placeholders)
export const isFirebaseConfigured = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "AIzaSy..." && 
  !firebaseConfig.apiKey.includes("YOUR_API_KEY");

let db: any = null;
let auth: any = null;
let googleProvider: any = null;

if (isFirebaseConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    console.log("✅ Firebase Connected Successfully");
  } catch (error) {
    console.error("❌ Firebase Initialization Error:", error);
  }
} else {
  console.warn("⚠️ Firebase is not configured properly. Running in Demo Mode.");
}

export { db, auth, googleProvider };
