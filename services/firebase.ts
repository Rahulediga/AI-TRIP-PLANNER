import { initializeApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAnalytics, Analytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAmgryv-sPBgEm17SxXBOGGsuUFMQKcR2Y",
  authDomain: "trip-planner-4ec4f.firebaseapp.com",
  projectId: "trip-planner-4ec4f",
  storageBucket: "trip-planner-4ec4f.firebasestorage.app",
  messagingSenderId: "777432313360",
  appId: "1:777432313360:web:be9b62e5f8324ef2032495",
  measurementId: "G-SBFSQ8TWGS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export const analytics: Analytics = getAnalytics(app);

export default app;
