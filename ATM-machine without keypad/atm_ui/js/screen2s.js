document.addEventListener("DOMContentLoaded", function () {
  const pinBoxes = document.querySelectorAll(".pin-box");
  const keys = document.querySelectorAll(".key");
  const clearBtn = document.querySelector(".linecolor2");
  const enterBtn = document.querySelector(".linecolor3");
  const cancelBtn = document.querySelector(".linecolor1");
  const errorMsg = document.getElementById("errorMsg");

  let currentBox = 0;
  const correctPin = "1234"; // change this to your actual PIN

  // Focus on the first box initially
  pinBoxes[0].focus();

  // Function to update PIN display with '*'
  function updatePinDisplay() {
    pinBoxes.forEach(box => {
      if (box.value !== "") {
        box.type = "password";
      }
    });
  }

  // Handle number key clicks
  keys.forEach(key => {
    key.addEventListener("click", function () {
      if (currentBox < pinBoxes.length) {
        pinBoxes[currentBox].value = key.textContent;
        updatePinDisplay();
        currentBox++;
        if (currentBox < pinBoxes.length) {
          pinBoxes[currentBox].focus();
        }
      }
    });
  });

  // Handle Clear button
  clearBtn.addEventListener("click", function () {
    pinBoxes.forEach(box => box.value = "");
    currentBox = 0;
    pinBoxes[0].focus();
    errorMsg.textContent = "";
  });

  // Handle Cancel button
  cancelBtn.addEventListener("click", function () {
    // Redirect to welcome screen (replace with your URL)
    window.location.href = "lastscreen.html";
  });

  // Handle Enter button
  enterBtn.addEventListener("click", function () {
  const enteredPin = Array.from(pinBoxes).map(box => box.value).join("");
  if (enteredPin === correctPin) {
    // Navigate to screen3.html
    window.location.href = "screen3.html";
  } else {
    errorMsg.style.color = "red";
    errorMsg.textContent = "Incorrect PIN. Try again.";
    pinBoxes.forEach(box => box.value = "");
    currentBox = 0;
    pinBoxes[0].focus();
  }
});

  // Optional: allow typing directly into boxes
  pinBoxes.forEach((box, index) => {
    box.addEventListener("input", function () {
      if (box.value.length > 0) {
        box.value = box.value[0]; // ensure only 1 digit
        updatePinDisplay();
        if (index < pinBoxes.length - 1) {
          pinBoxes[index + 1].focus();
          currentBox = index + 1;
        }
      }
    });

    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace") {
        if (box.value === "" && index > 0) {
          pinBoxes[index - 1].focus();
          currentBox = index - 1;
        }
      }
    });
  });
});
