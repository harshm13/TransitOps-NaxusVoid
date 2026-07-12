// =====================================================
// TransitOps Smart Transport Operations Platform
// auth.js
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    const loginBox = document.getElementById("loginBox");
    const signupBox = document.getElementById("signupBox");

    const showSignup = document.getElementById("showSignup");
    const showLogin = document.getElementById("showLogin");

    const API_URL = "http://localhost:5000/api/auth";

    // -------------------------
    // Form Switching
    // -------------------------

    if (showSignup) {
        showSignup.addEventListener("click", () => {
            loginBox.style.display = "none";
            signupBox.style.display = "block";
        });
    }

    if (showLogin) {
        showLogin.addEventListener("click", () => {
            signupBox.style.display = "none";
            loginBox.style.display = "block";
        });
    }

    // -------------------------
    // Signup API Call
    // -------------------------
    if (signupForm) {
        signupForm.addEventListener("submit", async function(e) {
            e.preventDefault();

            const name = document.getElementById("signupName").value.trim();
            const email = document.getElementById("signupEmail").value.trim();
            const password = document.getElementById("signupPassword").value;
            const confirm = document.getElementById("confirmPassword").value;

            if (!name || !email || !password || !confirm) {
                alert("Please fill all fields.");
                return;
            }

            if (password !== confirm) {
                alert("Passwords do not match.");
                return;
            }

            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ 
                        name, 
                        email, 
                        password, 
                        role: "Fleet Manager" // Default Role
                    })
                });

                const resData = await response.json();
                if (!response.ok) {
                    alert(resData.message || "Registration failed.");
                    return;
                }

                alert("Registration Successful!");
                signupForm.reset();
                signupBox.style.display = "none";
                loginBox.style.display = "block";
            } catch (err) {
                console.error(err);
                alert("Failed to connect to authentication server.");
            }
        });
    }

    // -------------------------
    // Login API Call
    // -------------------------
    if (loginForm) {
        loginForm.addEventListener("submit", async function(e) {
            e.preventDefault();

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;
            const remember = document.getElementById("rememberMe");

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password })
                });

                const resData = await response.json();
                if (!response.ok) {
                    alert(resData.message || "Invalid Email or Password.");
                    return;
                }

                // Store secure tokens
                localStorage.setItem("token", resData.token);
                localStorage.setItem("TransitOpsUser", JSON.stringify(resData.user));

                if (remember && remember.checked) {
                    localStorage.setItem("rememberUser", email);
                } else {
                    localStorage.removeItem("rememberUser");
                }

                alert("Login Successful!");
                window.location.href = "index.html";
            } catch (err) {
                console.error(err);
                alert("Could not reach back-end server.");
            }
        });
    }

    const remembered = localStorage.getItem("rememberUser");
    if (remembered) {
        const emailBox = document.getElementById("loginEmail");
        if (emailBox) {
            emailBox.value = remembered;
        }
    }

    window.logout = function () {
        localStorage.removeItem("token");
        localStorage.removeItem("TransitOpsUser");
        window.location.href = "login.html";
    };
});