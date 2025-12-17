// ==========================
// Change PIN Frontend Logic
// ==========================

// Select elements
const pinBoxes = document.querySelectorAll('.pin-box');
const keys = document.querySelectorAll('.key');
const enterBtn = document.querySelector('.enter');
const clearBtn = document.querySelector('.clear');
const cancelBtn = document.querySelector('.cancel');
const errorMsg = document.getElementById('errorMsg');

let currentPin = []; // stores user input

// Load saved PIN or set default
let savedPin = localStorage.getItem('userPin') || '1234'; // default PIN

// Function to update PIN boxes display
function updatePinBoxes() {
  pinBoxes.forEach((box, index) => {
    box.value = currentPin[index] || '';
  });
}

// Function to handle key press
keys.forEach(key => {
  key.addEventListener('click', () => {
    if (currentPin.length < 4 && !isNaN(key.textContent)) {
      currentPin.push(key.textContent);
      updatePinBoxes();
    }
  });
});

// CLEAR button
clearBtn.addEventListener('click', () => {
  currentPin = [];
  updatePinBoxes();
  errorMsg.textContent = '';
});

// CANCEL button
cancelBtn.addEventListener('click', () => {
  currentPin = [];
  updatePinBoxes();
  errorMsg.textContent = 'Action canceled.';
});

// ENTER button
enterBtn.addEventListener('click', () => {
  if (currentPin.length < 4) {
    errorMsg.textContent = 'Please enter a 4-digit PIN.';
    return;
  }

  const newPin = currentPin.join('');
  
  // Save new PIN
  localStorage.setItem('userPin', newPin);
  savedPin = newPin;
  
  currentPin = [];
  updatePinBoxes();
  errorMsg.textContent = 'PIN successfully changed!';
});

// Optional: Pressing Backspace on keyboard
document.addEventListener('keydown', (e) => {
  if (e.key === 'Backspace') {
    currentPin.pop();
    updatePinBoxes();
  }
});
