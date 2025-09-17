const { auth } = require("./firebase");
const { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    onAuthStateChanged, 
    updateProfile 
} = require("firebase/auth");

document.getElementById('loginButton').addEventListener('click', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!email || !password) {
        alert("Please enter both email and password.");
        return;
    }

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        sessionStorage.setItem("userEmail", user.email);
        sessionStorage.setItem("userName", user.displayName || "User");
        window.location.href = "dashboard.html";
    } catch (error) {
        alert("Login failed: " + error.message);
    }
});

document.getElementById('registerButton').addEventListener('click', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !email || !password) {
        alert("Please enter username, email, and password.");
        return;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: username });
        alert("Registration successful! Please log in.");
    } catch (error) {
        alert("Registration failed: " + error.message);
    }
});

onAuthStateChanged(auth, (user) => {
    if (user && window.location.pathname !== "/dashboard.html") {
        window.location.href = "dashboard.html";
    }
});
