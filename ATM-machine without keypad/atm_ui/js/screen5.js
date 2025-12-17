import { setupPopup } from './confirmwithdraw.js'; // Ensure this file exists

const input = document.querySelector(".amount-box");

// --- FUNCTION TO COMMUNICATE WITH THE BACKEND FOR WITHDRAWAL ---
async function processWithdrawal(amount) {
    try {
        const response = await fetch('http://localhost:3000/api/withdraw', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: amount })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            return { 
                success: false, 
                message: data.error || "Transaction failed due to server issue/unknown error." 
            };
        }

        return { 
            success: true, 
            message: `Withdrawal successful: PHP ${amount}. New balance: PHP ${parseFloat(data.newBalance).toFixed(2)}` 
        };

    } catch (error) {
        console.error('Network or fetch error:', error);
        return { 
            success: false, 
            message: "A network error occurred. Check if the server is running." 
        };
    }
}

// --- SETUP THE POPUP CONFIRMATION WITH ASYNC BACKEND CALL ---
const showPopup = setupPopup(input, async (amount) => {
    const result = await processWithdrawal(amount);

    if (result.success) {
        alert(result.message); 
        input.value = ""; // Clear input field
    } else {
        alert(result.message); // Show the error message
    }
});

// --- KEYBOARD EVENT LOGIC ---
// Press "Enter" on keyboard to submit the amount
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const value = parseInt(input.value);

        // Client-side validation: ₱100–₱20,000 in multiples of ₱100
        if (!value || value < 100 || value > 20000 || value % 100 !== 0) {
            alert("Enter a valid amount: ₱100–₱20,000 in multiples of ₱100.");
        } else {
            showPopup(); // Show confirmation popup
        }
    }
});
