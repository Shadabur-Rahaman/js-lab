const API_BASE = "http://localhost:3003";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_CLASSES = [
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10",
];

function validateEnquiry({ student_name, parent_email, class_name, message }) {
  const errors = {};
  if (!student_name) errors["student-name"] = "Please enter the student's name.";
  else if (student_name.length > 100) errors["student-name"] = "Student name must be 100 characters or fewer.";

  if (!parent_email) errors["parent-email"] = "Please enter a parent email address.";
  else if (parent_email.length > 150 || !EMAIL_PATTERN.test(parent_email)) {
    errors["parent-email"] = "Enter a valid email like parent@example.com.";
  }

  if (!class_name) errors["class-name"] = "Please select a class.";
  else if (!ALLOWED_CLASSES.includes(class_name)) {
    errors["class-name"] = "Select a valid class between Class 1 and Class 10.";
  }

  if (!message) errors.message = "Please include an enquiry message.";
  else if (message.length > 1000) errors.message = "Message must be 1000 characters or fewer.";

  return errors;
}

function showErrors(errors) {
  let first = null;
  for (const field of ["student-name", "parent-email", "class-name", "message"]) {
    const el = document.getElementById(field);
    const err = document.getElementById(field + "-error");
    const msg = errors[field] || "";
    err.textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg && !first) first = el;
  }
  if (first) first.focus();
}

function setStatus(text, kind = "") {
  const el = document.getElementById("form-status");
  if (!el) return;
  el.textContent = text;
  el.className = kind ? `status-${kind}` : "";
}

const admissionForm = document.getElementById("admission-form");
if (admissionForm) {
  const submitBtn = document.getElementById("submit-btn");
  const clearFieldError = (event) => {
    const id = event.target?.id;
    const err = id ? document.getElementById(id + "-error") : null;
    if (err) {
      err.textContent = "";
      event.target.setAttribute("aria-invalid", "false");
    }
  };
  admissionForm.addEventListener("input", clearFieldError);
  admissionForm.addEventListener("change", clearFieldError);

  admissionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const enquiry = {
      student_name: document.getElementById("student-name").value.trim(),
      parent_email: document.getElementById("parent-email").value.trim(),
      class_name: document.getElementById("class-name").value.trim(),
      message: document.getElementById("message").value.trim(),
    };
    const errors = validateEnquiry(enquiry);
    showErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("Please fix the highlighted fields above.", "error");
      return;
    }

    submitBtn.disabled = true;
    setStatus("Submitting your enquiry...");
    try {
      const response = await fetch(`${API_BASE}/api/admissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.details) showErrors(data.details);
        setStatus(data.error || "Could not submit enquiry.", "error");
        return;
      }
      admissionForm.reset();
      showErrors({});
      setStatus(`${data.message} (Reference #${data.id})`, "success");
    } catch {
      setStatus("Cannot connect to school server on localhost:3003. Start backend/server.js and try again.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
}
