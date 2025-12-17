document.addEventListener("DOMContentLoaded", () => {
    const balanceDisplay = document.getElementById("balanceDisplay");
    const yesBtn = document.getElementById("yesBtn");
    const noBtn = document.getElementById("noBtn");

    async function fetchBalance() {
        // --- FIX: Bypass token check for simulation since server hardcodes ID 1 ---
        // We removed the line that caused "Error: Not logged in" because 
        // the server endpoint doesn't require a token for this simulation.

        try {
            // Target the server's balance endpoint
            const response = await fetch('http://localhost:3000/api/balance', {
                method: 'GET'
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Success: Display the balance, formatted for currency
                const balance = parseFloat(data.balance).toFixed(2);
                balanceDisplay.textContent = new Intl.NumberFormat('en-PH', { 
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }).format(balance);
            } else {
                // Failure: Display the error message
                balanceDisplay.textContent = "Error: " + (data.error || "Failed to retrieve balance.");
            }

        } catch (error) {
            console.error("Network error:", error);
            balanceDisplay.textContent = "Network Error: Server down?";
        }
    }

    // --- Button Event Handlers ---
    yesBtn.addEventListener("click", () => {
        window.location.href = "screen3.html"; // Main menu/transaction screen
    });

    noBtn.addEventListener("click", () => {
        window.location.href = "lastscreen.html"; // Exit screen
    });

    fetchBalance();
});