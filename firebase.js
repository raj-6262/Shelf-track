const { initializeApp } = require("firebase/app");
const { getAuth } = require("firebase/auth");
const { getDatabase } = require("firebase/database");
const { getFirestore } = require("firebase/firestore"); // ✅ Firestore added

const firebaseConfig = {
    apiKey: "AIzaSyBZJ3XdmiMyXXVXagIrSJsaEjQkgyO47oA",
    authDomain: "shelftrack-95c07.firebaseapp.com",
    databaseURL: "https://shelftrack-95c07-default-rtdb.asia-southeast1.firebasedatabase.app/",
    projectId: "shelftrack-95c07",
    storageBucket: "shelftrack-95c07.appspot.com",
    messagingSenderId: "287014800513",
    appId: "1:287014800513:web:d890900cba7146c41d9180"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const database = getDatabase(app);
const firestore = getFirestore(app); // Firestore instance added


module.exports = { auth, database, firestore };
