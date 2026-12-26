const API_BASE = "http://localhost:3002";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const availableBooks = [
  { title: "The Secret Garden", author: "Frances Hodgson Burnett", genre: "Classic" },
  { title: "Malgudi Days", author: "R. K. Narayan", genre: "Fiction" },
  { title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science" },
  { title: "Wings of Fire", author: "A. P. J. Abdul Kalam", genre: "Biography" },
  { title: "The Blue Umbrella", author: "Ruskin Bond", genre: "Short Story" },
  { title: "Cosmos", author: "Carl Sagan", genre: "Astronomy" },
];

function renderCatalogue(books) {
  const list = document.getElementById("books-list");
  const count = document.getElementById("books-count");
  if (!list) return;
  list.textContent = "";
  for (const book of books) {
    const li = document.createElement("li");
    li.className = "book-item";
    const h3 = document.createElement("h3");
    h3.textContent = book.title;
    const p = document.createElement("p");
    p.textContent = `By ${book.author} · ${book.genre}`;
    li.append(h3, p);
    list.appendChild(li);
  }
  if (count) count.textContent = `Showing ${books.length} available books`;
}
renderCatalogue(availableBooks);

const toggleBtn = document.getElementById("toggle-password");
const passwordInput = document.getElementById("password");
if (toggleBtn && passwordInput) {
  toggleBtn.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    toggleBtn.textContent = showing ? "Show" : "Hide";
    toggleBtn.setAttribute("aria-pressed", String(!showing));
  });
}

function validateSignup({ name, email, password }) {
  const errors = {};
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";
  if (!email) errors.email = "Email address is required.";
  else if (email.length > 150 || !EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email like reader@example.com.";
  if (!password) errors.password = "Password is required.";
  else if (password.length < 6) errors.password = "Password must be at least 6 characters (12+ recommended).";
  else if (password.length > 72) errors.password = "Password must be 72 characters or fewer.";
  return errors;
}

function showErrors(errors) {
  let first = null;
  for (const field of ["name", "email", "password"]) {
    const input = document.getElementById(field);
    const err = document.getElementById(field + "-error");
    const msg = errors[field] || "";
    err.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg && !first) first = input;
  }
  if (first) first.focus();
}

function setStatus(text, kind = "") {
  const el = document.getElementById("form-status");
  if (!el) return;
  el.textContent = text;
  el.className = kind ? `status-${kind}` : "";
}

const signupForm = document.getElementById("signup-form");
if (signupForm) {
  const registerBtn = document.getElementById("register-btn");
  signupForm.addEventListener("input", (event) => {
    const id = event.target?.id;
    const err = id ? document.getElementById(id + "-error") : null;
    if (err) {
      err.textContent = "";
      event.target.setAttribute("aria-invalid", "false");
    }
  });

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim().toLowerCase(),
      password: document.getElementById("password").value,
    };
    const errors = validateSignup(payload);
    showErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("Please fix the highlighted fields above.", "error");
      return;
    }

    registerBtn.disabled = true;
    setStatus("Creating your account...");
    try {
      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.details) showErrors(data.details);
        setStatus(data.error || "Registration failed.", "error");
        return;
      }
      signupForm.reset();
      if (passwordInput && toggleBtn) {
        passwordInput.type = "password";
        toggleBtn.textContent = "Show";
        toggleBtn.setAttribute("aria-pressed", "false");
      }
      showErrors({});
      setStatus(`Welcome, ${data.name}! Your library account (#${data.id}) has been created.`, "success");
    } catch {
      setStatus("Cannot connect to local library server on localhost:3002. Start backend/server.js and try again.", "error");
    } finally {
      registerBtn.disabled = false;
    }
  });
}
