const API_BASE = "http://localhost:3000";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactForm = document.getElementById("contact-form");

function validateContact({ name, email, message }) {
  const errors = {};
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > 150 || !EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email like name@example.com.";
  }

  if (!message) errors.message = "Please enter a message.";
  else if (message.length > 1000) errors.message = "Message must be 1000 characters or fewer.";

  return errors;
}

function showErrors(errors) {
  let firstInvalid = null;
  for (const field of ["name", "email", "message"]) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(field + "-error");
    const msg = errors[field] || "";
    errorEl.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg && !firstInvalid) firstInvalid = input;
  }
  if (firstInvalid) firstInvalid.focus();
}

function setStatus(text, kind = "") {
  const statusEl = document.getElementById("form-status");
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.className = kind ? `status-${kind}` : "";
}

if (contactForm) {
  const submitBtn = document.getElementById("submit-btn");

  contactForm.addEventListener("input", (event) => {
    const id = event.target?.id;
    const errEl = id ? document.getElementById(id + "-error") : null;
    if (errEl) {
      errEl.textContent = "";
      event.target.setAttribute("aria-invalid", "false");
    }
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      message: document.getElementById("message").value.trim(),
    };

    const errors = validateContact(payload);
    showErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("Please fix the highlighted fields above.", "error");
      return;
    }

    submitBtn.disabled = true;
    setStatus("Sending your message...");
    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.details) showErrors(data.details);
        setStatus(data.error || "Could not send message.", "error");
        return;
      }
      contactForm.reset();
      showErrors({});
      setStatus(data.message || "Message saved!", "success");
    } catch {
      setStatus("Cannot reach the server on localhost:3000. Start backend/server.js and try again.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
}
