
// ======================================================
// TransitOps Smart Transport Operations Platform
// dashboard.js
// ======================================================

document.addEventListener("DOMContentLoaded", () => {

    // ----------------------------
    // Welcome User
    // ----------------------------

    const welcomeUser = document.getElementById("welcomeUser");

    if (welcomeUser) {

        const user = JSON.parse(localStorage.getItem("TransitOpsUser"));

        if (user) {

            welcomeUser.textContent = "Welcome, " + user.name;

        } else {

            welcomeUser.textContent = "Welcome, Admin";

        }

    }

    // ----------------------------
    // Live Date & Time
    // ----------------------------

    function updateClock() {

        const dateBox = document.getElementById("dateTime");

        if (!dateBox) return;

        const now = new Date();

        dateBox.textContent = now.toLocaleString();

    }

    updateClock();

    setInterval(updateClock, 1000);

    // ----------------------------
    // Animated Counters
    // ----------------------------

    const counters = document.querySelectorAll(".counter");

    counters.forEach(counter => {

        const target = Number(counter.dataset.target);

        let count = 0;

        const speed = target / 100;

        const update = () => {

            if (count < target) {

                count += speed;

                counter.textContent = Math.floor(count);

                requestAnimationFrame(update);

            } else {

                counter.textContent = target;

            }

        };

        update();

    });

    // ----------------------------
    // Sidebar Toggle
    // ----------------------------

    const menuToggle = document.getElementById("menuToggle");

    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", () => {

            sidebar.classList.toggle("collapsed");

        });

    }

    // ----------------------------
    // Dark Mode
    // ----------------------------

    const themeToggle = document.getElementById("themeToggle");

    if (localStorage.getItem("theme") === "dark") {

        document.body.classList.add("dark-mode");

    }

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            document.body.classList.toggle("dark-mode");

            if (document.body.classList.contains("dark-mode")) {

                localStorage.setItem("theme", "dark");

            } else {

                localStorage.setItem("theme", "light");

            }

        });

    }

    // ----------------------------
    // Search Table
    // ----------------------------

    const searchInput = document.getElementById("searchInput");

    const table = document.getElementById("dataTable");

    if (searchInput && table) {

        searchInput.addEventListener("keyup", function () {

            const filter = this.value.toLowerCase();

            const rows = table.getElementsByTagName("tr");

            for (let i = 1; i < rows.length; i++) {

                let text = rows[i].textContent.toLowerCase();

                rows[i].style.display = text.includes(filter)
                    ? ""
                    : "none";

            }

        });

    }

    // ----------------------------
    // Notifications
    // ----------------------------

    const notificationBtn = document.getElementById("notificationBtn");

    if (notificationBtn) {

        notificationBtn.addEventListener("click", () => {

            alert(
                "TransitOps Notifications\n\n" +
                "• 2 Vehicles require maintenance.\n" +
                "• 1 Driver is on leave.\n" +
                "• 5 Trips completed today."
            );

        });

    }

    // ----------------------------
    // Active Navigation
    // ----------------------------

    const links = document.querySelectorAll(".sidebar a");

    links.forEach(link => {

        link.addEventListener("click", function () {

            links.forEach(item => item.classList.remove("active"));

            this.classList.add("active");

        });

    });

    // ----------------------------
    // Logout
    // ----------------------------

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {

        logoutBtn.addEventListener("click", () => {

            if (confirm("Do you want to logout?")) {

                window.location.href = "auth.html";

            }

        });

    }

    // ----------------------------
    // Online Status
    // ----------------------------

    function updateConnectionStatus() {

        if (navigator.onLine) {

            console.log("Online");

        } else {

            alert("You are currently offline.");

        }

    }

    window.addEventListener("online", updateConnectionStatus);

    window.addEventListener("offline", updateConnectionStatus);

    // ----------------------------
    // Auto Refresh Dashboard Data
    // ----------------------------

    setInterval(() => {

        console.log("Dashboard refreshed...");

    }, 60000);

});