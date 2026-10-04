import { initializeApp } from "firebase/app"
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore"
import { getAuth } from "firebase/auth"

// Public web config — safe to ship in client code. Access is enforced by
// Firestore security rules (see firestore.rules), not by hiding this key.
const firebaseConfig = {
  apiKey: "AIzaSyDd-stNShSUlTmcVoOQYSp3WtbWRicQoIU",
  authDomain: "agenda-premium-pablo.firebaseapp.com",
  projectId: "agenda-premium-pablo",
  storageBucket: "agenda-premium-pablo.firebasestorage.app",
  messagingSenderId: "1021353392269",
  appId: "1:1021353392269:web:74fffb4288c648546a8ac4",
}

export const app = initializeApp(firebaseConfig)
export const firebaseConfigJson = firebaseConfig

export const auth = getAuth(app)

// Offline-first: writes/reads work without a connection and sync when back online.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
})
