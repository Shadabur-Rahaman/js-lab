const API_BASE = "http://localhost:3001";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\d{10}$/;

const books = [
  { id: 1, title: "Clean Code Basics", author: "A. Mehta", category: "Programming", available: true },
  { id: 2, title: "Stories of the River", author: "R. Sen", category: "Fiction", available: false },
  { id: 3, title: "World Atlas Guide", author: "K. Rao", category: "Reference", available: true },
  { id: 4, title: "Introduction to Databases", author: "N. Kapoor", category: "Technology", available: true },
  { id: 5, title: "The Night Observatory", author: "S. Bose", category: "Science", available: false },
  { id: 6, title: "Everyday Algorithms", author: "P. Iyer", category: "Computer Science", available: true },
];

function renderBooks(list) {
  const container = document.getElementById("book-list");
  const summary = document.getElementById("book-summary");
  if (!container) return;
  container.textContent = "";
  let availableCount = 0;
  for (const book of list) {
    if (book.available) availableCount++;
    const card = document.createElement("article");
    card.className = "book-card";
    const title = document.createElement("h3");
    title.textContent = book.title;
    const author = document.createElement("p");
    author.textContent = `Author: ${book.author} · ${book.category}`;
    const badge = document.createElement("span");
    badge.className = book.available ? "badge badge-available" : "badge badge-out";
    badge.textContent = book.available ? "Available" : "Checked Out";
    card.append(title, author, badge);
    container.appendChild(card);
  }
  if (summary) summary.textContent = `${availableCount} of ${list.length} books currently available`;
}
renderBooks(books);

function validateMember({ name, email, phone, address }) {
  const errors = {};
  if (!name) errors.name = "Full name is required.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";
  if (!email) errors.email = "Email address is required.";
  else if (email.length > 150 || !EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email like reader@example.com.";
  if (!phone) errors.phone = "Phone number is required.";
  else if (!PHONE_PATTERN.test(phone)) errors.phone = "Enter an exact 10-digit phone number (digits only).";
  if (!address) errors.address = "Address is required.";
  else if (address.length > 300) errors.address = "Address must be 300 characters or fewer.";
  return errors;
}

function showErrors(errors) {
  let firstBad = null;
  for (const field of ["name", "email", "phone", "address"]) {
    const input = document.getElementById(field);
    const errEl = document.getElementById(field + "-error");
    const msg = errors[field] || "";
    errEl.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg && !firstBad) firstBad = input;
  }
  if (firstBad) firstBad.focus();
}

function setStatus(text, kind = "") {
  const el = document.getElementById("form-status");
  if (!el) return;
  el.textContent = text;
  el.className = kind ? `status-${kind}` : "";
}

const membershipForm = document.getElementById("membership-form");
if (membershipForm) {
  const registerBtn = document.getElementById("register-btn");
  membershipForm.addEventListener("input", (event) => {
    const id = event.target?.id;
    const errEl = id ? document.getElementById(id + "-error") : null;
    if (errEl) {
      errEl.textContent = "";
      event.target.setAttribute("aria-invalid", "false");
    }
  });

  membershipForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const member = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
    };
    const errors = validateMember(member);
    showErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("Please fix the highlighted fields above.", "error");
      return;
    }

    registerBtn.disabled = true;
    setStatus("Submitting registration...");
    try {
      const response = await fetch(`${API_BASE}/api/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(member),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.details) showErrors(data.details);
        setStatus(data.error || "Registration failed.", "error");
        return;
      }
      membershipForm.reset();
      showErrors({});
      setStatus(`${data.message} (Member #${data.id})`, "success");
    } catch {
      setStatus("Cannot connect to the library server on localhost:3001. Start backend/server.js and try again.", "error");
    } finally {
      registerBtn.disabled = false;
    }
  });
}
