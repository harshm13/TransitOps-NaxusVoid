// ==============================================
// TransitOps Smart Transport Operations Platform
// drivers.js
// ==============================================

document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.querySelector('input[type="search"]');
    const driverTable = document.querySelector("table tbody");
    const addDriverBtn = document.querySelector(".topbar-right .btn");
    const filterSelect = document.querySelector(".panel-header select");

    // ---------------------------------
    // Search Drivers
    // ---------------------------------

    if (searchInput && driverTable) {

        searchInput.addEventListener("keyup", function () {

            const value = this.value.toLowerCase();

            const rows = driverTable.querySelectorAll("tr");

            rows.forEach(row => {

                row.style.display = row.innerText.toLowerCase().includes(value)
                    ? ""
                    : "none";

            });

        });

    }

    // ---------------------------------
    // Filter Drivers by Status
    // ---------------------------------

    if (filterSelect && driverTable) {

        filterSelect.addEventListener("change", function () {

            const selected = this.value.toLowerCase();

            const rows = driverTable.querySelectorAll("tr");

            rows.forEach(row => {

                const status = row.cells[6].textContent.toLowerCase();

                if (selected === "all status") {

                    row.style.display = "";

                }

                else if (status === selected) {

                    row.style.display = "";

                }

                else {

                    row.style.display = "none";

                }

            });

        });

    }

    // ---------------------------------
    // Add Driver
    // ---------------------------------

    if (addDriverBtn) {

        addDriverBtn.addEventListener("click", () => {

            const id = prompt("Driver ID");
            if (!id) return;

            const name = prompt("Driver Name");
            if (!name) return;

            const phone = prompt("Phone Number");
            if (!phone) return;

            const license = prompt("License Number");
            if (!license) return;

            const vehicle = prompt("Assigned Vehicle");
            if (!vehicle) return;

            const experience = prompt("Experience");
            if (!experience) return;

            const status = prompt("Status (Available / On Trip / On Leave)");
            if (!status) return;

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${id}</td>
                <td>${name}</td>
                <td>${phone}</td>
                <td>${license}</td>
                <td>${vehicle}</td>
                <td>${experience}</td>
                <td>${status}</td>
                <td>
                    <button>View</button>
                    <button>Edit</button>
                </td>
            `;

            driverTable.appendChild(row);

            updateCards();

        });

    }

    // ---------------------------------
    // View & Edit Driver
    // ---------------------------------

    document.addEventListener("click", function (e) {

        if (e.target.tagName !== "BUTTON") return;

        const row = e.target.closest("tr");

        if (!row) return;

        if (e.target.textContent === "View") {

            alert(
                "Driver ID : " + row.cells[0].textContent +
                "\nName : " + row.cells[1].textContent +
                "\nPhone : " + row.cells[2].textContent +
                "\nLicense : " + row.cells[3].textContent +
                "\nVehicle : " + row.cells[4].textContent +
                "\nExperience : " + row.cells[5].textContent +
                "\nStatus : " + row.cells[6].textContent
            );

        }

        if (e.target.textContent === "Edit") {

            const newName = prompt(
                "Update Driver Name",
                row.cells[1].textContent
            );

            if (newName) {

                row.cells[1].textContent = newName;

            }

        }

    });

    // ---------------------------------
    // Dashboard Cards
    // ---------------------------------

    function updateCards() {

        const rows = driverTable.querySelectorAll("tr");

        const cards = document.querySelectorAll(".card h2");

        let available = 0;
        let onTrip = 0;
        let onLeave = 0;

        rows.forEach(row => {

            const status = row.cells[6].textContent.trim().toLowerCase();

            if (status === "available") available++;

            if (status === "on trip") onTrip++;

            if (status === "on leave") onLeave++;

        });

        if (cards.length >= 4) {

            cards[0].textContent = rows.length;
            cards[1].textContent = available;
            cards[2].textContent = onTrip;
            cards[3].textContent = onLeave;

        }

    }

    updateCards();

});