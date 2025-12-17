document.addEventListener("DOMContentLoaded", function () {
  const pinBoxes = document.querySelectorAll(".pin-box");
  const errorMsg = document.getElementById("errorMsg");

  let currentBox = 0;
  let pinValues = ["", "", "", ""]; // store actual digits
  pinBoxes[0].focus();

  function showSnackbar(message, color = "#C8AA7F", duration = 2000, callback = null) {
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

  pinBoxes.forEach((box, index) => {
    box.addEventListener("input", function () {
      if (box.value.length > 0) {
        const val = box.value[0];      // store real value
        pinValues[index] = val;
        box.value = "*";               // show * instead of actual digit

        if (index < pinBoxes.length - 1) {
          pinBoxes[index + 1].focus();
          currentBox = index + 1;
        } else {
          const enteredPin = pinValues.join("");
          validatePin(enteredPin);
        }
      }
    });

    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace") {
        pinValues[index] = "";        // clear stored value
        if (box.value === "" && index > 0) {
          pinBoxes[index - 1].focus();
          currentBox = index - 1;
        }
        box.value = "";
      }
    });
  });

  function validatePin(enteredPin) {
    if (enteredPin.length !== 4) {
      showSnackbar("PIN must be 4 digits.", "red");
      return;
    }

    fetch("http://localhost:3000/api/validate-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: enteredPin })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          showSnackbar("PIN correct! Redirecting...", "#C8AA7F", 2000, function () {
            window.location.href = "screen3.html";
          });
        } else {
          showSnackbar("Incorrect PIN. Try again.", "red");
          pinValues = ["", "", "", ""];
          pinBoxes.forEach(box => box.value = "");
          currentBox = 0;
          pinBoxes[0].focus();
        }
      })
      .catch(err => {
        console.error(err);
        showSnackbar("Server error", "red");
      });
  }
});
