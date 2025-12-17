// Get buttons
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");

// YES → redirect to main menu or transaction start
yesBtn.addEventListener("click", () => {
    window.location.href = "screen3.html"; // Main Menu
});

// NO → redirect to welcome screen or logout page
noBtn.addEventListener("click", () => {
    window.location.href = "lastscreen.html"; // Welcome/Start screen
});
