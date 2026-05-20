import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getMessaging, getToken } from 'firebase/messaging';

// Configuración de Firebase Serverless usando variables de entorno
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKeyForMockupDevMode",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "house-lab-chile.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "house-lab-chile",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "house-lab-chile.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Firestore
export const db = getFirestore(app);

// Inicializar Messaging (FCM) con validación para entornos offline/soportados
let messaging = null;
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window) {
  try {
    messaging = getMessaging(app);
  } catch (err) {
    console.warn('Firebase Messaging no está disponible en este entorno de navegación: ', err);
  }
}
export { messaging };

// Helper para solicitar permisos de notificación y obtener el Token de FCM
export async function requestNotificationPermission() {
  if (!messaging) {
    console.warn('FCM no soportado en este navegador.');
    return null;
  }
  
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      // Clave pública VAPID provista por Firebase Console para la PWA
      const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || 'BF-DummyVapidKeyForPWAiOSNotification';
      const token = await getToken(messaging, { vapidKey });
      return token;
    } else {
      console.warn('Permisos de notificación rechazados por el usuario.');
      return null;
    }
  } catch (error) {
    console.error('Error obteniendo el FCM Token de notificación:', error);
    return null;
  }
}
