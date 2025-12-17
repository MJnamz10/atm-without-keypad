document.addEventListener("DOMContentLoaded", function () {
    const pinBoxes = document.querySelectorAll(".pin-box");
    const cancelBtn = document.querySelector(".cancel");
    const errorMsg = document.getElementById("errorMsg");
    const header = document.getElementById("pinHeader"); // target h3

    let currentBox = 0;
    let newPinStage1 = ""; // Stores the PIN entered in the first step
    let stage = 1; // 1: Enter New PIN, 2: Confirm New PIN

    let pinValues = ["", "", "", ""];

    pinBoxes[0].focus();
    if (header) header.textContent = "Please enter your new 4-digit PIN";

    function resetInput() {
        pinBoxes.forEach(box => box.value = "");
        pinValues = ["", "", "", ""];
        currentBox = 0;
        pinBoxes[0].focus();
        errorMsg.style.display = "none";
    }

    function showSnackbar(message, color = "green", duration = 2000, callback = null) {
        errorMsg.textContent = message;
        errorMsg.style.backgroundColor = color;
        errorMsg.style.color = "#fff";
        errorMsg.style.padding = "10px";
        errorMsg.style.borderRadius = "5px";
        errorMsg.style.textAlign = "center";
        errorMsg.style.position = "fixed";
        errorMsg.style.top = "20px";
        errorMsg.style.left = "50%";
        errorMsg.style.transform = "translateX(-50%)";
        errorMsg.style.zIndex = "999";
        errorMsg.style.display = "block";
        errorMsg.style.opacity = "1";
        errorMsg.style.transition = "opacity 0.5s ease";

        setTimeout(() => {
            errorMsg.style.opacity = "0";
            setTimeout(() => {
                errorMsg.style.display = "none";
                if (callback) callback();
            }, 500);
        }, duration);
    }

    // --- Auto-move & backspace ---
    pinBoxes.forEach((box, index) => {
        box.addEventListener("input", function (e) {
            const val = e.target.value;
            if (!/^\d$/.test(val)) {
                box.value = "";
                return;
            }
            pinValues[index] = val;
            box.value = "*"; // show asterisk
            if (index < pinBoxes.length - 1) {
                currentBox = index + 1;
                pinBoxes[currentBox].focus();
            } else {
                handlePinSubmit();
            }
        });

        box.addEventListener("keydown", function (e) {
            if (e.key === "Backspace") {
                pinValues[index] = "";
                box.value = "";
                if (index > 0) {
                    currentBox = index - 1;
                    pinBoxes[currentBox].focus();
                }
            }
            if (e.key === "Enter" && index === pinBoxes.length - 1) {
                handlePinSubmit();
            }
        });
    });

    // Cancel button
    cancelBtn.addEventListener("click", function () {
        window.location.href = "lastscreen.html";
    });

    // --- Handle PIN submission (two-step) ---
    function handlePinSubmit() {
        const pinAttempt = pinValues.join("");

        if (pinAttempt.length !== 4) {
            showSnackbar("PIN must be 4 digits.", "red");
            return;
        }

        if (stage === 1) {
            newPinStage1 = pinAttempt;
            stage = 2;
            resetInput();
            if (header) header.textContent = "Enter new PIN again"; // Updated title
            showSnackbar("New PIN entered. Please confirm.", "blue");
        } else if (stage === 2) {
            if (pinAttempt !== newPinStage1) {
                showSnackbar("PINs do not match. Start over.", "red");
                stage = 1;
                newPinStage1 = "";
                resetInput();
                if (header) header.textContent = "Please enter your new 4-digit PIN";
                return;
            }

            const currentPin = localStorage.getItem("lastSuccessfulPin") || "1234";
            fetch("http://localhost:3000/api/change-pin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ currentPin: currentPin, newPin: pinAttempt }) 
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    localStorage.setItem("lastSuccessfulPin", pinAttempt); 
                    showSnackbar(data.message, "green", 2000, () => {
                        window.location.href = "screen3.html";
                    });
                } else {
                    showSnackbar(data.error || "Failed to change PIN. Please try again.", "red");
                    stage = 1;
                    newPinStage1 = "";
                    resetInput();
                    if (header) header.textContent = "Please enter your new 4-digit PIN";
                }
            })
            .catch(err => {
                console.error(err);
                showSnackbar("Server connection error.", "red");
                stage = 1;
                newPinStage1 = "";
                resetInput();
                if (header) header.textContent = "Please enter your new 4-digit PIN";
            });
        }
    }
});
