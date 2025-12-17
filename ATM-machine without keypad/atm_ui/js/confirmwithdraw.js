export function setupPopup(inputElement, confirmCallback) {
  const confirmModal = document.getElementById("confirmModal");
  const confirmAmount = document.getElementById("confirmAmount");
  const confirmBtn = document.getElementById("confirmBtn");
  const cancelModalBtn = document.getElementById("cancelModalBtn");

  function showPopup() {
    confirmAmount.textContent = "Confirm withdrawal of PHP " + inputElement.value;
    confirmModal.style.display = "flex";
  }

  confirmBtn.onclick = () => {
    confirmModal.style.display = "none";
    if (confirmCallback) confirmCallback(inputElement.value);
    window.location.href = "screen6.html";  
  };

  cancelModalBtn.onclick = () => {
    confirmModal.style.display = "none";
  };

  return showPopup;
}
