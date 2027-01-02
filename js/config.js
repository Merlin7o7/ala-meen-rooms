/* The Firebase web config. It is public by design: what protects the rooms is database.rules.json.
   Never put a service account, a password or a secret key in this file. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBoyvlEoI0Wa1MscwnVAUDBPMc4Mu8_NS4",
  authDomain: "ala-meen.firebaseapp.com",
  databaseURL: "https://ala-meen-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ala-meen",
  storageBucket: "ala-meen.firebasestorage.app",
  messagingSenderId: "479992201557",
  appId: "1:479992201557:web:29fa5129054e0d34732fdc",
};
window.BUILD = "5449cf6f51";   // stamped by tools/publish_rooms.py, so the TV and every phone run the same version
