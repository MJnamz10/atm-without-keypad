// Get buttons
const withdrawBtn = document.getElementById("withdrawBtn");
const balanceBtn = document.getElementById("balanceBtn");
const changePinBtn = document.getElementById("changePinBtn");
const exitBtn = document.getElementById("exitBtn");

// Add click listeners for navigation
withdrawBtn.addEventListener("click", () => {
  window.location.href = "screen5.html";
});

balanceBtn.addEventListener("click", () => {
  window.location.href = "balanceinquiry.html";
});

changePinBtn.addEventListener("click", () => {
  window.location.href = "changepin.html";
});

exitBtn.addEventListener("click", () => {
  // Exit can go back to login or show a goodbye screen
  window.location.href = "lastscreen.html"; 
});
