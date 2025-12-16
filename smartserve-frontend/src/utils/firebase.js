import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import {
  getAnalytics,
  isSupported as analyticsIsSupported,
} from "firebase/analytics";

const sanitize = (v) =>
  typeof v === "string"
    ? v.trim().replaceAll("`", "").replace(/^"|"$/g, "").replace(/^'|'$/g, "")
    : v;

const rawConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const fromWindow = () =>
  typeof window !== "undefined" && window.SMARTSERVE_FIREBASE_CONFIG
    ? window.SMARTSERVE_FIREBASE_CONFIG
    : null;
const fromLocalStorage = () => {
  try {
    const s =
      typeof window !== "undefined"
        ? localStorage.getItem("smartserve_firebase_config")
        : null;
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
};

const fallback = fromWindow() || fromLocalStorage() || {};
const mergedRaw = { ...fallback, ...rawConfig };
let firebaseConfig = Object.fromEntries(
  Object.entries(mergedRaw).map(([k, v]) => [k, sanitize(v)])
);

let fallbackApplied = false;
if (
  import.meta.env.DEV &&
  (!firebaseConfig.apiKey || firebaseConfig.apiKey === "YOUR_API_KEY")
) {
  firebaseConfig = {
    apiKey: "AIzaSyA1P2oDcRW1gMqr3Gjl11VJ_-zXJWL88UM",
    authDomain: "dummy-smartserve.firebaseapp.com",
    projectId: "dummy-smartserve",
    storageBucket: "dummy-smartserve.appspot.com",
    messagingSenderId: "615128041358",
    appId: "1:615128041358:web:c6deae6a88975ccac8c6df",
    databaseURL:
      "https://dummy-smartserve-default-rtdb.asia-southeast1.firebasedatabase.app",
    measurementId: "G-Q0414E5NRY",
  };
  fallbackApplied = true;
}

const mask = (s) =>
  typeof s === "string" && s.length >= 8
    ? `${s.slice(0, 4)}...${s.slice(-4)}`
    : s;
if (import.meta.env.DEV) {
  console.log("[Firebase] Config summary", {
    apiKey: mask(firebaseConfig.apiKey),
    authDomain: Boolean(firebaseConfig.authDomain),
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: mask(firebaseConfig.appId),
    databaseURL: firebaseConfig.databaseURL,
    measurementId: firebaseConfig.measurementId,
  });
  if (fallbackApplied) {
    console.info("[Firebase] Using dev fallback config");
  }
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "YOUR_API_KEY") {
    console.error(
      "[Firebase] Missing or invalid API key. Check your .env.local VITE_FIREBASE_API_KEY."
    );
  }
}

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export let analytics = null;
try {
  if (await analyticsIsSupported()) {
    analytics = getAnalytics(app);
  }
} catch {}
export default app;
