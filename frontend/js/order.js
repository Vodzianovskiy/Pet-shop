function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(`error-${fieldId}`);

  if (field) {
    field.classList.add("error");
  }

  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearErrors() {
  const errorFields = document.querySelectorAll(".error");
  const errorMessages = document.querySelectorAll(".error-message");

  errorFields.forEach((field) => field.classList.remove("error"));
  errorMessages.forEach((msg) => (msg.textContent = ""));
}

function validateForm() {
  clearErrors();
  let isValid = true;
  const lang = window.i18n ? window.i18n.currentLang : "en";

  const name = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();

  if (!name) {
    showError(
      "name",
      window.i18n ? window.i18n.t("order.required") : "This field is required"
    );
    isValid = false;
  }

  if (!email) {
    showError(
      "email",
      window.i18n ? window.i18n.t("order.required") : "This field is required"
    );
    isValid = false;
  } else if (!validateEmail(email)) {
    showError(
      "email",
      window.i18n
        ? window.i18n.t("order.invalid_email")
        : "Please enter a valid email"
    );
    isValid = false;
  }

  if (!phone) {
    showError(
      "phone",
      window.i18n ? window.i18n.t("order.required") : "This field is required"
    );
    isValid = false;
  }

  if (!address) {
    showError(
      "address",
      window.i18n ? window.i18n.t("order.required") : "This field is required"
    );
    isValid = false;
  }

  return isValid;
}

async function submitOrder(orderData) {
  try {
    const response = await fetch("http://localhost:3000/api/send-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });

    if (!response.ok) {
      throw new Error("Failed to submit order");
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error submitting order:", error);
    throw error;
  }
}

function setupOrderForm() {
  const form = document.getElementById("order-form");
  if (!form) return;

  const lang = window.i18n ? window.i18n.currentLang : "en";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const cart = window.getCart();
    if (cart.length === 0) {
      alert(window.i18n ? window.i18n.t("cart.empty") : "Your cart is empty");
      window.location.href = "catalog.html";
      return;
    }

    const submitButton = form.querySelector(".submit-button");
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Processing...";

    const orderData = {
      name: document.getElementById("full-name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
      cart: cart,
      total: window.getCartTotal(),
      language: lang,
    };

    try {
      await submitOrder(orderData);
      window.clearCart();
      window.location.href = "thank-you.html";
    } catch (error) {
      const errorMsg = window.i18n
        ? window.i18n.t("order.error")
        : "Error sending order. Please try again.";
      alert(errorMsg);
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  });

  const fields = ["full-name", "email", "phone", "address"];
  fields.forEach((fieldId) => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.addEventListener("blur", () => {
        if (field.value.trim()) {
          if (fieldId === "email" && !validateEmail(field.value.trim())) {
            showError(
              fieldId,
              window.i18n
                ? window.i18n.t("order.invalid_email")
                : "Please enter a valid email"
            );
          } else {
            const errorEl = document.getElementById(`error-${fieldId}`);
            if (errorEl) errorEl.textContent = "";
            field.classList.remove("error");
          }
        }
      });
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupOrderForm);
} else {
  setupOrderForm();
}

window.validateForm = validateForm;
window.validateEmail = validateEmail;
window.submitOrder = submitOrder;
