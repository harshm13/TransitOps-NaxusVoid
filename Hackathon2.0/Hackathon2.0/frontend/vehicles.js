// ==============================================
// TransitOps Smart Transport Operations Platform
// vehicles.js
// ==============================================

document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.querySelector('input[type="search"]');
    const vehicleTable = document.querySelector("table tbody");
    const addVehicleBtn = document.querySelector(".topbar-right .btn");
    const filterSelect = document.querySelector(".panel-header select");

    // -----------------------------
    // Vehicle Search
    // -----------------------------

    if (searchInput && vehicleTable) {

        searchInput.addEventListener("keyup", function () {

            const value = this.value.toLowerCase();

            const rows = vehicleTable.querySelectorAll("tr");

            rows.forEach(row => {

                const text = row.innerText.toLowerCase();

                row.style.display = text.includes(value)
                    ? ""
                    : "none";

            });

        });

    }

    // -----------------------------
    // Vehicle Type Filter
    // -----------------------------

    if (filterSelect && vehicleTable) {

        filterSelect.addEventListener("change", function () {

            const selected = this.value.toLowerCase();

            const rows = vehicleTable.querySelectorAll("tr");

            rows.forEach(row => {

                const type = row.cells[2].textContent.toLowerCase();

                if (selected === "all types") {

                    row.style.display = "";

                }

                else if (type === selected) {

                    row.style.display = "";

                }

                else {

                    row.style.display = "none";

                }

            });

        });

    }

    // -----------------------------
    // Add Vehicle
    // -----------------------------

    if (addVehicleBtn) {

        addVehicleBtn.addEventListener("click", () => {

            const id = prompt("Vehicle ID");

            if (!id) return;

            const reg = prompt("Registration Number");

            if (!reg) return;

            const type = prompt("Vehicle Type");

            if (!type) return;

            const driver = prompt("Driver Name");

            if (!driver) return;

            const capacity = prompt("Capacity");

            if (!capacity) return;

            const status = prompt("Status");

            if (!status) return;

            const insurance = prompt("Insurance Status");

            if (!insurance) return;

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${id}</td>
                <td>${reg}</td>
                <td>${type}</td>
                <td>${driver}</td>
                <td>${capacity}</td>
                <td>${status}</td>
                <td>${insurance}</td>
                <td>
                    <button>View</button>
                    <button>Edit</button>
                </td>
            `;

            vehicleTable.appendChild(row);

            updateCards();

        });

    }

    // -----------------------------
    // View & Edit Buttons
    // -----------------------------

    document.addEventListener("click", function (e) {

        if (e.target.textContent === "View") {

            const row = e.target.closest("tr");

            alert(row.innerText);

        }

        if (e.target.textContent === "Edit") {

            const row = e.target.closest("tr");

            const newDriver = prompt(
                "Update Driver Name",
                row.cells[3].textContent
            );

            if (newDriver) {

                row.cells[3].textContent = newDriver;

            }

        }

    });

    // -----------------------------
    // Update Dashboard Cards
    // -----------------------------

    function updateCards() {

        const rows = vehicleTable.querySelectorAll("tr");

        const cards = document.querySelectorAll(".card h2");

        if (cards.length > 0) {

            cards[0].textContent = rows.length;

        }

    }

    updateCards();

});
// ==============================================
// TransitOps Smart Transport Operations Platform
// vehicles.js
// ==============================================

document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.querySelector('input[type="search"]');
    const vehicleTable = document.querySelector("table tbody");
    const addVehicleBtn = document.querySelector(".topbar-right .btn");
    const filterSelect = document.querySelector(".panel-header select");

    // Modal elements
    const vehicleModal = document.getElementById("vehicleModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const addVehicleForm = document.getElementById("addVehicleForm");

    const API_URL = "http://localhost:5000/api/vehicles";
    const token = localStorage.getItem("token");

    // Redirect to login if user isn't authenticated
    if (!token) {
        alert("Please login first to view and manage vehicles.");
        window.location.href = "login.html";
        return;
    }

    // -----------------------------
    // Fetch & Display Vehicles from DB
    // -----------------------------
    async function loadVehicles() {
        try {
            const response = await fetch(API_URL, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const resData = await response.json();
            if (!response.ok) {
                alert(resData.message || "Failed to fetch vehicles.");
                return;
            }

            renderVehicleTable(resData.data);
        } catch (error) {
            console.error(error);
            alert("Could not load vehicles from database.");
        }
    }

    function renderVehicleTable(vehicles) {
        vehicleTable.innerHTML = ""; // Clear existing

        if (vehicles.length === 0) {
            vehicleTable.innerHTML = `<tr><td colspan="8" style="text-align: center;">No vehicles found.</td></tr>`;
            return;
        }

        vehicles.forEach(vehicle => {
            const row = document.createElement("tr");
            row.setAttribute("data-id", vehicle._id);
            row.innerHTML = `
                <td>${vehicle._id.substring(18)}</td>
                <td>${vehicle.registrationNumber}</td>
                <td>${vehicle.vehicleType}</td>
                <td>${vehicle.manufacturer || "Unassigned"}</td>
                <td>${vehicle.maximumLoadCapacity} kg</td>
                <td><span class="status ${vehicle.status.toLowerCase().replace(' ', '-')}">${vehicle.status}</span></td>
                <td>${vehicle.odometer} km</td>
                <td>
                    <button class="action-view">View</button>
                    <button class="action-delete" style="background:#dc2626; color:white; border:none; padding:5px 8px; border-radius:5px; cursor:pointer;">Retire</button>
                </td>
            `;
            vehicleTable.appendChild(row);
        });

        updateCards();
    }

    // -----------------------------
    // Add Vehicle Modal Operations
    // -----------------------------
    if (addVehicleBtn) {
        addVehicleBtn.addEventListener("click", () => {
            vehicleModal.style.display = "flex";
        });
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", () => {
            vehicleModal.style.display = "none";
            addVehicleForm.reset();
        });
    }

    // Submit new vehicle to back-end API
    if (addVehicleForm) {
        addVehicleForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const payload = {
                registrationNumber: document.getElementById("regNo").value.trim(),
                vehicleName: document.getElementById("vName").value.trim(),
                model: document.getElementById("vModel").value.trim(),
                manufacturer: document.getElementById("vManufacturer").value.trim(),
                vehicleType: document.getElementById("vType").value,
                maximumLoadCapacity: Number(document.getElementById("vCapacity").value),
                odometer: Number(document.getElementById("vOdometer").value),
                acquisitionCost: Number(document.getElementById("vCost").value),
                status: document.getElementById("vStatus").value
            };

            try {
                const response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });

                const resData = await response.json();
                if (!response.ok) {
                    alert(resData.message || "Failed to create vehicle.");
                    return;
                }

                alert("Vehicle added successfully!");
                vehicleModal.style.display = "none";
                addVehicleForm.reset();
                loadVehicles(); // Reload fresh table
            } catch (err) {
                console.error(err);
                alert("Connection failed while trying to create vehicle.");
            }
        });
    }

    // -----------------------------
    // Vehicle Search
    // -----------------------------
    if (searchInput && vehicleTable) {
        searchInput.addEventListener("keyup", function () {
            const value = this.value.toLowerCase();
            const rows = vehicleTable.querySelectorAll("tr");

            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(value) ? "" : "none";
            });
        });
    }

    // -----------------------------
    // Vehicle Type Filter
    // -----------------------------
    if (filterSelect && vehicleTable) {
        filterSelect.addEventListener("change", function () {
            const selected = this.value.toLowerCase();
            const rows = vehicleTable.querySelectorAll("tr");

            rows.forEach(row => {
                const type = row.cells[2].textContent.toLowerCase();
                if (selected === "all types" || type === selected) {
                    row.style.display = "";
                } else {
                    row.style.display = "none";
                }
            });
        });
    }

    // -----------------------------
    // Handle Actions (View / Retire)
    // -----------------------------
    document.addEventListener("click", async function (e) {
        const row = e.target.closest("tr");
        if (!row) return;
        const vehicleId = row.getAttribute("data-id");

        if (e.target.classList.contains("action-view")) {
            try {
                const response = await fetch(`${API_URL}/${vehicleId}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const resData = await response.json();

                if (response.ok) {
                    const v = resData.data;
                    alert(
                        `Vehicle Details:\n` +
                        `Name: ${v.vehicleName}\n` +
                        `Reg Number: ${v.registrationNumber}\n` +
                        `Type: ${v.vehicleType}\n` +
                        `Model: ${v.model || "N/A"}\n` +
                        `Odometer: ${v.odometer} km\n` +
                        `Capacity: ${v.maximumLoadCapacity} kg\n` +
                        `Cost: ₹${v.acquisitionCost}\n` +
                        `Status: ${v.status}`
                    );
                }
            } catch (error) {
                alert("Error fetching single vehicle details.");
            }
        }

        if (e.target.classList.contains("action-delete")) {
            if (confirm("Are you sure you want to retire this vehicle?")) {
                try {
                    const response = await fetch(`${API_URL}/${vehicleId}`, {
                        method: "DELETE",
                        headers: { "Authorization": `Bearer ${token}` }
                    });

                    if (response.ok) {
                        alert("Vehicle status updated to Retired!");
                        loadVehicles();
                    } else {
                        const data = await response.json();
                        alert(data.message || "Failed to delete.");
                    }
                } catch (error) {
                    alert("Network error.");
                }
            }
        }
    });

    // -----------------------------
    // Update KPI Card Metrics
    // -----------------------------
    function updateCards() {
        const rows = vehicleTable.querySelectorAll("tr");
        const cards = document.querySelectorAll(".card h2");

        let total = rows.length;
        let available = 0;
        let onTrip = 0;
        let inShop = 0;

        rows.forEach(row => {
            const statusCell = row.cells[5];
            if (!statusCell) return;
            const status = statusCell.textContent.trim().toLowerCase();

            if (status === "available") available++;
            else if (status === "on trip") onTrip++;
            else if (status === "in shop") inShop++;
        });

        if (cards.length >= 4) {
            cards[0].textContent = total;
            cards[1].textContent = available;
            cards[2].textContent = onTrip;
            cards[3].textContent = inShop;
        }
    }

    // Initialize execution flow
    loadVehicles();
});