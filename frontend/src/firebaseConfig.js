
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCP1IRmgZfPXnHyS5LuiUcNnDnEIYgxdcI",
  authDomain: "smart-energy-iot-8eab4.firebaseapp.com",
  projectId: "smart-energy-iot-8eab4",
  storageBucket: "smart-energy-iot-8eab4.firebasestorage.app",
  messagingSenderId: "242135075716",
  appId: "1:242135075716:web:82311be29d793505b7abd1"
};
// 1. Initialize App first
const app = initializeApp(firebaseConfig);

// 2. Setup services
const db = getFirestore(app);
const auth = getAuth(app);

// 3. Export them together at the end
export { db, auth };