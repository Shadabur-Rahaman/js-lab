import {
  V3_COLLECTION,
  ARCHITECTURE_DIAGRAM,
  ARCHITECTURE_EXPLAINED,
  LOCAL_SETUP_GUIDE,
  COMMON_ERRORS_GUIDE,
  SUBMISSION_GUIDE,
  step,
} from './shared.mjs';

const P1 = 'Phase 1 · Understand and plan';
const P2 = 'Phase 2 · HTML development';
const P3 = 'Phase 3 · CSS development';
const P4 = 'Phase 4 · JavaScript and DOM';
const P5 = 'Phase 5 · Node.js, Express and MySQL';
const P6 = 'Phase 6 · Integration and testing';

const steps = [
  // Phase 1
  step({
    id: 'set3-01',
    phase: P1,
    title: 'Understand the local library website',
    target: 'README.md · Goals & Password Security Overview',
    why: 'Handling user accounts carries a serious responsibility: you must NEVER store plaintext passwords. This project teaches both dynamic DOM book listings and secure backend registration with bcrypt password hashing.',
    concepts: 'User registration vs login, password hashing, full-stack architecture',
    example: ARCHITECTURE_DIAGRAM + '\nSecurity addition: Express hashes password with bcrypt BEFORE saving password_hash to MySQL!',
    build: 'Understand the pages, data flow, and security boundaries of the Local Library site',
    instructions:
      '1. Study the preview reference for the Local Library Website.\n2. Identify the two pages: **Home** (`index.html`: library intro + available books & authors rendered from JS objects) and **Sign-up** (`signup.html`: Name, Email, Password, Register button).\n3. Scope note: In this project we build **account registration** securely. We intentionally do NOT build login sessions or JWT cookies yet until authentication is taught properly.\n4. Security rule: Plaintext passwords must NEVER be saved in MySQL, NEVER logged with `console.log`, and NEVER returned in API responses.',
    input: 'Project brief and architecture diagram',
    expected: 'You can explain what the website does and why passwords are hashed with bcrypt on the backend.',
    hints: [
      'Home displays available books and authors.',
      'Sign-up collects Name, Email, and Password and sends them to `POST /api/register`.',
      'Express hashes the password with `bcrypt` and stores ONLY `password_hash` in `local_library_db.users`.',
    ],
    mistakes: 'Thinking browser JavaScript should hash passwords instead of the backend, or saving plaintext passwords in a `password` column.',
    test: 'Explain aloud why `users` has a `password_hash` column instead of a `password` column.',
    check: [
      'Understood Home book list and Sign-up registration goals',
      'Understood why plaintext passwords are never stored or logged',
      'Confirmed login/sessions are intentionally deferred until taught',
    ],
    question: 'Why do we store a `password_hash` instead of the user\'s raw password in MySQL?',
    lessons: '1,9,10,12',
    quiz: {
      prompt: 'Phase 1 Check: If an attacker ever reads the `users` table in a database, what protects users\' real passwords?',
      options: [
        'Hiding the password input with `type="password"` in HTML',
        'One-way cryptographic hashing with salt using `bcrypt` on the server before storing',
        'Renaming the column to `secret_pass`',
      ],
      answer: 1,
      explanation: '`type="password"` only masks characters on screen. Real storage protection requires salting and hashing with `bcrypt` on the backend.',
    },
  }),

  // Phase 2 — HTML (Home + Books)
  step({
    id: 'set3-02',
    phase: P2,
    title: 'Create the project structure',
    target: 'local-library/ folder layout',
    why: 'A clean folder layout keeps frontend pages, Express server code, and SQL schema organized and safe.',
    concepts: 'Frontend/backend/database separation, HTML5 boilerplate',
    example: 'local-library/\n  frontend/ (index.html, signup.html, style.css, script.js)\n  backend/  (server.js, package.json, .env.example)\n  database/ (schema.sql)',
    build: 'Create folders and starter HTML, CSS, JS, backend, and database files',
    instructions:
      '1. Create `local-library/` (or extract the optional Starter Kit ZIP).\n2. Inside `frontend/`, create `index.html`, `signup.html`, `style.css`, and `script.js`.\n3. Add valid HTML5 doctype, `<html lang="en">`, viewport meta tag, `<link rel="stylesheet" href="style.css">`, and `<script src="script.js" defer></script>` to both HTML files.',
    input: 'Workspace folder',
    expected: 'Both `index.html` and `signup.html` open cleanly in the browser with zero console errors.',
    hints: [
      'Include `defer` on `<script src="script.js" defer></script>`.',
      'Keep filenames lowercase.',
      'Check DevTools Network tab to confirm style.css and script.js load.',
    ],
    mistakes: 'Linking `../style.css` when `style.css` is right next to `index.html` inside `frontend/`.',
    test: 'Open both HTML files and verify zero 404 errors.',
    check: [
      'Created frontend/, backend/, and database/ folders',
      'Added HTML5 boilerplate to index.html and signup.html',
      'Linked style.css and script.js properly',
    ],
    question: 'Why should `backend/.env` live inside `backend/` and never inside `frontend/`?',
  }),
  step({
    id: 'set3-03',
    phase: P2,
    title: 'Build the homepage',
    target: 'frontend/index.html · header, nav & library intro',
    why: 'A welcoming homepage introduces your neighborhood library and links readers straight to registration.',
    concepts: 'Semantic <header>, <nav>, <main>, <h1>, <footer>',
    example: '<header class="site-header">\n  <a class="brand" href="index.html">Neighborhood Local Library</a>\n  <nav aria-label="Primary">\n    <ul class="nav-links">\n      <li><a href="index.html" aria-current="page">Home</a></li>\n      <li><a href="signup.html">Sign Up</a></li>\n    </ul>\n  </nav>\n</header>',
    build: 'Build the navigation bar, introduction banner, and footer in index.html',
    instructions:
      '1. Add `<header>` with the library name and `<nav aria-label="Primary">` linking to `index.html` (Home) and `signup.html` (Sign Up).\n2. Inside `<main>`, create an introduction `<section class="hero">` with one `<h1>`, a short description of your local library, and a link `"Create Free Account"` to `signup.html`.\n3. Add `<footer>` below `<main>`.',
    input: 'Library name and short intro',
    expected: 'Homepage renders cleanly with working navigation between Home and Sign Up.',
    hints: [
      'Use `aria-current="page"` on the active link.',
      'Keep one `<h1>` per page.',
      'Copy the header into `signup.html` and move `aria-current="page"` to Sign Up.',
    ],
    mistakes: 'Forgetting to update `aria-current="page"` when copying the header to `signup.html`.',
    test: 'Click Home and Sign Up back and forth to verify navigation.',
    check: [
      'Header and navigation built on both pages',
      'Hero introduction clearly welcomes readers',
      'Footer placed outside <main>',
    ],
    question: 'What does `aria-current="page"` communicate to assistive technologies?',
  }),
  step({
    id: 'set3-04',
    phase: P2,
    title: 'Create a list of books section',
    target: 'frontend/index.html · #books-list container',
    why: 'Creating a dedicated semantic section for available books gives JavaScript a predictable target to populate.',
    concepts: 'Semantic <section>, <ul> container, heading hierarchy',
    example: '<section class="catalogue" aria-labelledby="books-heading">\n  <h2 id="books-heading">Available Books</h2>\n  <p id="books-count" class="muted"></p>\n  <ul id="books-list" class="book-list"></ul>\n</section>',
    build: 'Add the Available Books section and #books-list container in index.html',
    instructions:
      '1. Below the hero in `index.html`, add `<section class="catalogue">` with `<h2>Available Books</h2>`.\n2. Add `<p id="books-count"></p>` and `<ul id="books-list" class="book-list"></ul>`.\n3. Leave `#books-list` empty so JavaScript renders the items dynamically in Step 07.',
    input: 'index.html',
    expected: 'The homepage displays the "Available Books" section ready for styling and JS rendering.',
    hints: [
      'Using `<ul>` for a list of book cards keeps list semantics intact.',
      'Double-check `id="books-list"` matches what `script.js` will select.',
      'Keep `<h2>` nested cleanly beneath the page `<h1>`.',
    ],
    mistakes: 'Putting placeholder `<li>` items inside `#books-list` and forgetting to clear them before rendering in JS.',
    test: 'Verify `document.getElementById("books-list")` returns the `<ul>` in console.',
    check: [
      'Available Books section added',
      '#books-count and #books-list containers ready',
      'Heading hierarchy h1 -> h2 maintained',
    ],
    question: 'Why is `<ul>` a good semantic choice for a catalogue of books?',
  }),

  // Phase 3 — CSS Book Catalogue
  step({
    id: 'set3-05',
    phase: P3,
    title: 'Style the book catalogue',
    target: 'frontend/style.css · header, hero & .book-list grid',
    why: 'Clean spacing, readable contrast, and CSS Grid turn a plain book list into an inviting local library catalogue.',
    concepts: 'CSS custom properties, Flexbox, CSS Grid, responsive media queries',
    example: '.book-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; list-style: none; padding: 0; margin: 1rem 0 0; }\n.book-item { background: var(--surface); border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.25rem; }',
    build: 'Style the header, hero banner, book grid, and mobile layout',
    instructions:
      '1. Define `:root` color variables, `* { box-sizing: border-box; }`, and base body typography in `frontend/style.css`.\n2. Style `.site-header`, `.nav-links`, `.hero`, and primary action buttons.\n3. Style `.book-list` as a responsive CSS Grid (`repeat(auto-fit, minmax(220px, 1fr))`) and `.book-item` cards.\n4. Add `@media (max-width: 640px)` so header links stack cleanly on mobile phones.',
    input: 'frontend/style.css',
    expected: 'Homepage header, hero, and book layout adapt cleanly between desktop and 360px mobile screens.',
    hints: [
      'Remove default bullets on `.book-list` with `list-style: none; padding: 0;`.',
      'Keep hover/focus states clearly visible.',
      'Choose any calm, legible color scheme you like.',
    ],
    mistakes: 'Forgetting `padding: 0` on `<ul>`, leaving an awkward left indent on the grid.',
    test: 'Check index.html at desktop and 360px mobile widths.',
    check: [
      'Header and hero styled cleanly',
      'Book list uses responsive CSS Grid',
      'Mobile media query prevents overflow',
    ],
    question: 'Why do we add `padding: 0` when styling a `<ul>` as a CSS Grid?',
  }),

  // Phase 4 — JS Books + Signup Form HTML/CSS/Validation
  step({
    id: 'set3-06',
    phase: P4,
    title: 'Store book data in JavaScript objects',
    target: 'frontend/script.js · availableBooks array',
    why: 'Separating data (an array of book objects) from display makes updating the catalogue quick and bug-free.',
    concepts: 'Arrays of objects, properties',
    example: 'const availableBooks = [\n  { title: "The Secret Garden", author: "Frances Hodgson Burnett", genre: "Classic" },\n  { title: "Malgudi Days", author: "R. K. Narayan", genre: "Fiction" },\n  { title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science" }\n];',
    build: 'Create an array of 6 available library books with title, author, and genre',
    instructions:
      '1. In `frontend/script.js`, create `const availableBooks = [...]` with 6 books.\n2. Give each object `title`, `author`, and `genre` strings.\n3. Log `availableBooks.length` in the console to confirm valid syntax.',
    input: '6 book objects',
    expected: 'Console logs `6` with zero syntax errors.',
    hints: [
      'Wrap all string values in quotes.',
      'Check commas between objects.',
      'Use meaningful real book titles and authors.',
    ],
    mistakes: 'Forgetting a closing brace `}` or comma between array items.',
    test: 'Inspect `availableBooks[0].author` in DevTools Console.',
    check: [
      'availableBooks array created with 6 book objects',
      'Each book has title, author, and genre',
      'No syntax errors in console',
    ],
    question: 'How would you read the author of the third book in `availableBooks`?',
    lessons: '8,9',
  }),
  step({
    id: 'set3-07',
    phase: P4,
    title: 'Render books using DOM',
    target: 'frontend/script.js · renderCatalogue()',
    why: 'Building list items with `document.createElement()` and `textContent` renders book titles and authors safely.',
    concepts: 'DOM creation, loops, textContent, null guards',
    example: 'function renderCatalogue(books) {\n  const list = document.getElementById("books-list");\n  if (!list) return;\n  list.textContent = "";\n  for (const book of books) {\n    const li = document.createElement("li");\n    li.className = "book-item";\n    const h3 = document.createElement("h3");\n    h3.textContent = book.title;\n    const p = document.createElement("p");\n    p.textContent = "By " + book.author + " · " + book.genre;\n    li.append(h3, p);\n    list.appendChild(li);\n  }\n}',
    build: 'Render every book card into #books-list and display the count in #books-count',
    instructions:
      '1. Write `renderCatalogue(books)` in `frontend/script.js` with `if (!list) return;`.\n2. Create an `<li class="book-item">` for each book with an `<h3>` title, `<p>` author, and `<span class="genre-pill">` genre using `.textContent`.\n3. Update `#books-count` to show `"Showing 6 available books"`.\n4. Call `renderCatalogue(availableBooks)` on page load.',
    input: 'availableBooks array',
    expected: 'Opening index.html displays all 6 books neatly in a responsive grid.',
    hints: [
      'Always clear `list.textContent = ""` before appending.',
      'Use `textContent` instead of `innerHTML`.',
      'Verify `#books-count` is also guarded with `if (countEl)` so `signup.html` stays error-free.',
    ],
    mistakes: 'Creating `<div>` directly inside `<ul>` instead of `<li>` (only `<li>` belongs as direct children of `<ul>`).',
    test: 'Refresh index.html and confirm 6 cards appear with titles, authors, and genres.',
    check: [
      'All 6 books render as <li> cards inside #books-list',
      '#books-count displays accurate total',
      'signup.html throws zero DOM errors',
    ],
    question: 'Why must direct children of a `<ul>` always be `<li>` elements?',
    lessons: '6,10',
  }),
  step({
    id: 'set3-08',
    phase: P2,
    title: 'Create the sign-up page',
    target: 'frontend/signup.html · <form id="signup-form">',
    why: 'A clean sign-up form collects Name, Email, and Password with accessible labels, hints, and error regions.',
    concepts: 'Semantic registration form, labels, autocomplete tokens, aria-describedby',
    example: '<form id="signup-form" novalidate>\n  <div class="field">\n    <label for="name">Full Name</label>\n    <input id="name" name="name" type="text" autocomplete="name" required maxlength="100">\n    <p id="name-error" class="field-error"></p>\n  </div>\n  ...\n</form>',
    build: 'Build signup.html with Name, Email, Password fields and Register button',
    instructions:
      '1. Open `frontend/signup.html`, add the shared header (marking Sign Up with `aria-current="page"`), and add `<main>` with `<h1>Create Library Account</h1>`.\n2. Create `<form id="signup-form" novalidate>` with Name (`autocomplete="name"`), Email (`type="email"`, `autocomplete="email"`), and Password (completed in Step 10).\n3. Add `<button type="submit" id="register-btn">Register</button>` and `<p id="form-status" role="status" aria-live="polite"></p>`.',
    input: 'signup.html',
    expected: 'Opening signup.html shows the registration heading, form structure, and Register button.',
    hints: [
      'Match every `<label for="...">` with its input `id`.',
      'Keep `novalidate` on the form so our accessible custom JS validation handles feedback cleanly.',
      'Include `#name-error`, `#email-error`, and `#password-error` containers.',
    ],
    mistakes: 'Putting `autocomplete="off"` on registration fields — browsers expect proper tokens like `name`, `email`, and `new-password`.',
    test: 'Open signup.html and verify clicking each label focuses its input.',
    check: [
      'signup.html has matching navigation header',
      'Form has id="signup-form" with Name and Email inputs',
      'Status banner and error containers included',
    ],
    question: 'Why is `autocomplete="email"` helpful on a sign-up form?',
    lessons: '12',
  }),
  step({
    id: 'set3-09',
    phase: P3,
    title: 'Style the registration form',
    target: 'frontend/style.css · sign-up card & password row',
    why: 'Clear visual grouping and readable field hints help users pick strong passwords without frustration.',
    concepts: 'Form card styling, hint text styling, focus-visible, error/success banners',
    example: '.form-card { max-width: 520px; background: var(--surface); border: 1px solid #e2e8f0; border-radius: 14px; padding: 1.75rem; }\n.field-hint { font-size: 0.85rem; color: #475569; margin: 0; }\n.password-row { display: flex; gap: 0.5rem; }',
    build: 'Style the sign-up card, field hints, password show/hide toggle button, and feedback states',
    instructions:
      '1. Style `.form-card`, `.field`, `.field-hint`, `.password-row`, `.field-error`, `.status-success`, and `.status-error` in `frontend/style.css`.\n2. Ensure the password input and optional Show/Hide button align cleanly inside `.password-row`.\n3. Test at 360px mobile width so no button wraps awkwardly.',
    input: 'frontend/style.css',
    expected: 'The sign-up form looks crisp, accessible, and responsive on desktop and mobile.',
    hints: [
      'Place password rules/hints ABOVE the input so mobile keyboards or autofill popups do not hide them.',
      'Ensure inputs have `font-size: max(1rem, 1em)` and `min-height: 44px`.',
      'Use high contrast for `.field-error`.',
    ],
    mistakes: 'Placing password rules only inside `placeholder` where they vanish as soon as the user starts typing.',
    test: 'Inspect signup.html at 360px and 1280px widths.',
    check: [
      'Form card and inputs styled cleanly',
      'Password guidance hint visible above input',
      'Mobile layout verified with zero overflow',
    ],
    question: 'Why should password rules appear as visible text above the password field rather than inside `placeholder`?',
  }),
  step({
    id: 'set3-10',
    phase: P2,
    title: 'Introduce password input fields',
    target: 'frontend/signup.html · <input type="password"> & show/hide toggle',
    why: '`type="password"` masks typed characters on screen so shoulder-surfers cannot read them, and an accessible toggle lets users check for typos before submitting.',
    concepts: 'type="password", autocomplete="new-password", aria-describedby, aria-pressed',
    example: '<div class="field">\n  <label for="password">Password</label>\n  <p id="password-hint" class="field-hint">Minimum 6 characters required (12+ characters recommended for real accounts).</p>\n  <div class="password-row">\n    <input id="password" name="password" type="password" autocomplete="new-password" aria-describedby="password-hint" required minlength="6" maxlength="128">\n    <button type="button" id="toggle-password" aria-pressed="false">Show</button>\n  </div>\n  <p id="password-error" class="field-error"></p>\n</div>',
    build: 'Add the password input, persistent guidance hint, and accessible Show/Hide button',
    instructions:
      '1. Add the Password field block to `frontend/signup.html` with `type="password"`, `autocomplete="new-password"`, and `aria-describedby="password-hint"`.\n2. Place the visible hint above the input: *"Minimum 6 characters required for this exercise (12+ characters recommended for real accounts)."*\n3. Add `<button type="button" id="toggle-password" aria-pressed="false">Show</button>` and wire it in `script.js` to toggle between `password` and `text` while updating `aria-pressed` and button text.\n4. NEVER block copy/paste into password fields (password managers rely on paste!).',
    input: 'Type a password and click Show / Hide',
    expected: 'Characters are masked by default; clicking Show reveals them and changes the button to Hide (`aria-pressed="true"`).',
    hints: [
      'Always set `type="button"` on the Show/Hide button so clicking it does NOT submit the form!',
      'Use `autocomplete="new-password"` for sign-up forms (and `current-password` for sign-in forms).',
      'Never log the password value to the console when testing.',
    ],
    mistakes: 'Leaving off `type="button"` on the toggle button — buttons inside `<form>` default to `type="submit"`!',
    test: 'Type a sample password, click Show, confirm it reveals without submitting the form, then click Hide.',
    check: [
      'Password input uses type="password" and autocomplete="new-password"',
      'Persistent hint explains 6-char minimum and 12+ recommendation',
      'Show/Hide toggle has type="button" and updates aria-pressed',
    ],
    question: 'Why must a helper button inside a `<form>` explicitly include `type="button"`?',
    lessons: '11,12',
  }),
  step({
    id: 'set3-11',
    phase: P4,
    title: 'Introduce JavaScript form events',
    target: 'frontend/script.js · signupForm submit listener',
    why: 'Intercepting the sign-up form\'s `submit` event allows JS to validate fields and send JSON via `fetch()` without exposing credentials in a URL query string.',
    concepts: 'addEventListener("submit"), event.preventDefault()',
    example: 'const signupForm = document.getElementById("signup-form");\nif (signupForm) {\n  signupForm.addEventListener("submit", (event) => {\n    event.preventDefault();\n    console.log("Sign-up submit intercepted (never log passwords!)");\n  });\n}',
    build: 'Attach a submit listener to #signup-form with event.preventDefault()',
    instructions:
      '1. Select `#signup-form` in `frontend/script.js` guarded by `if (signupForm)`.\n2. Attach a `submit` event listener calling `event.preventDefault()`.\n3. Log only a safe status message — NEVER `console.log(password)`!',
    input: 'Click Register on signup.html',
    expected: 'Page does not reload and no password ever appears in the URL or console.',
    hints: [
      'Notice why `method="GET"` is dangerous for passwords: GET puts form values directly into the URL and browser history!',
      'Always keep `if (signupForm)` so `index.html` runs cleanly.',
      'Never log passwords even while debugging.',
    ],
    mistakes: 'Logging the entire form payload `{ name, email, password }` to `console.log`.',
    test: 'Click Register and verify the page stays on `signup.html` with no password in the URL bar.',
    check: [
      'Submit listener attached with null guard',
      'event.preventDefault() stops page reload',
      'Passwords are never logged to the console',
    ],
    question: 'Why must registration forms NEVER use HTTP GET?',
  }),
  step({
    id: 'set3-12',
    phase: P4,
    title: 'Read form values',
    target: 'frontend/script.js · reading name, email, password',
    why: 'We trim `name` and `email`, while leaving `password` untrimmed (spaces can be part of a passphrase!).',
    concepts: '.value, trimming identifiers vs preserving passwords',
    example: 'const name = document.getElementById("name").value.trim();\nconst email = document.getElementById("email").value.trim().toLowerCase();\nconst password = document.getElementById("password").value;',
    build: 'Read trimmed name, normalized lowercase email, and raw password inside the submit handler',
    instructions:
      '1. Read `#name` with `.value.trim()`.\n2. Read `#email` with `.value.trim().toLowerCase()` so `User@Example.com` and `user@example.com` are treated as the same account.\n3. Read `#password` with `.value` (do not alter characters inside a user\'s password).',
    input: 'Name, email, password values',
    expected: 'Values are read cleanly inside the submit handler ready for validation.',
    hints: [
      'Lowercasing email prevents accidental duplicate accounts differing only by capital letters.',
      'Do not log `password` — if debugging, log only `password.length`.',
      'Read values inside the submit listener, not on initial page load.',
    ],
    mistakes: 'Calling `.toLowerCase()` on passwords (passwords must stay case-sensitive!).',
    test: 'Log `{ name, email, passwordLength: password.length }` to verify readings safely.',
    check: [
      'Name trimmed, email trimmed and lowercased',
      'Password kept case-sensitive and never logged',
      'Values read inside submit handler',
    ],
    question: 'Why do we lowercase email addresses but keep passwords case-sensitive?',
  }),
  step({
    id: 'set3-13',
    phase: P4,
    title: 'Validate required fields',
    target: 'frontend/script.js · validateSignup()',
    why: 'Rejecting empty name, email, or password fields right away gives immediate feedback.',
    concepts: 'Validation helper function, length bounds',
    example: 'function validateSignup({ name, email, password }) {\n  const errors = {};\n  if (!name) errors.name = "Please enter your name.";\n  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";\n  return errors;\n}',
    build: 'Create validateSignup() checking required fields and maximum lengths',
    instructions:
      '1. Create `validateSignup({ name, email, password })` returning an `errors` object.\n2. Require non-empty `name` (max 100 chars), non-empty `email` (max 150 chars), and non-empty `password` (max 128 chars — note bcrypt also has a 72-byte limit, which we note clearly!).',
    input: 'Empty fields',
    expected: 'Returns errors for all three fields.',
    hints: [
      'Check each field with its own `if` block.',
      'Include upper length bounds so absurdly long strings are rejected.',
      'Keep validation logic inside a pure function.',
    ],
    mistakes: 'Checking `!password.trim()` instead of `!password` or forgetting max length.',
    test: 'Submit an empty form and verify all three fields are flagged.',
    check: [
      'validateSignup() checks required name, email, password',
      'Reasonable max lengths added',
      'Pure function returns field-to-message object',
    ],
    question: 'Why is setting a maximum password length (such as 72 or 128 chars) good practice when using bcrypt?',
  }),
  step({
    id: 'set3-14',
    phase: P4,
    title: 'Validate email format',
    target: 'frontend/script.js · email format check',
    why: 'Email serves as the unique account identifier in `users`, so malformed emails must be rejected.',
    concepts: 'Regex validation, normalized lowercase emails',
    example: 'const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nif (!email) errors.email = "Email is required.";\nelse if (email.length > 150 || !EMAIL_PATTERN.test(email)) {\n  errors.email = "Enter a valid email like reader@example.com.";\n}',
    build: 'Add email format validation to validateSignup()',
    instructions:
      '1. Add `EMAIL_PATTERN` check inside `validateSignup()`.\n2. Reject empty, >150 char, or malformed email strings.\n3. Display a concrete format example in the error message.',
    input: '"bad-email", "user@domain", "reader@example.com"',
    expected: 'Only valid email strings pass.',
    hints: [
      'Check empty before format.',
      'Lowercase email before validating and sending.',
      'Spaces inside email are rejected by `[^\\s@]+`.',
    ],
    mistakes: 'Allowing trailing spaces to break regex validation because `.trim()` was forgotten.',
    test: 'Test invalid emails in the Email input.',
    check: [
      'Empty and malformed emails rejected',
      'Valid emails accepted',
      'Helpful example shown on error',
    ],
    question: 'Why must emails be unique in the `users` table?',
  }),
  step({
    id: 'set3-15',
    phase: P4,
    title: 'Validate password length',
    target: 'frontend/script.js · minimum 6 chars + 12+ guidance',
    why: 'Short passwords can be guessed quickly. This assignment enforces at least 6 characters for compatibility while teaching why 12+ characters (or passphrases) are strongly recommended for real websites.',
    concepts: 'Password length validation, security awareness',
    example: 'if (!password) {\n  errors.password = "Password is required.";\n} else if (password.length < 6) {\n  errors.password = "Password must be at least 6 characters (12+ recommended for real accounts).";\n} else if (password.length > 72) {\n  errors.password = "Password must be 72 characters or fewer.";\n}',
    build: 'Validate minimum 6 characters (and <= 72 bytes for bcrypt) in validateSignup()',
    instructions:
      '1. In `validateSignup()`, check `password.length < 6` and reject with a clear message reminding learners that 6 is the exercise minimum while 12+ characters are recommended for real-world accounts.\n2. Also reject passwords over 72 characters (because bcrypt silently truncates beyond 72 bytes — checking length explicitly prevents surprises!).',
    input: '"12345" (5 chars) vs "123456" (6 chars) vs "river-books-2026" (16 chars)',
    expected: '5 chars is rejected; 6+ chars (up to 72) passes.',
    hints: [
      'Test exact boundary: 5 characters fails, 6 characters passes.',
      'Explain clearly why real production accounts prefer 12+ character passphrases.',
      'Do not log the password when testing.',
    ],
    mistakes: 'Checking `<= 6` instead of `< 6`, which accidentally rejects a valid 6-character password.',
    test: 'Try 5 chars (error), 6 chars (valid), and 14 chars (valid).',
    check: [
      'Passwords under 6 characters rejected',
      '6-character boundary passes',
      'Guidance encourages 12+ characters for real accounts',
    ],
    question: 'Why does bcrypt have a 72-byte input limit, and why is checking password length helpful?',
  }),
  step({
    id: 'set3-16',
    phase: P4,
    title: 'Show user-friendly errors',
    target: 'frontend/script.js · inline DOM error rendering',
    why: 'Accessible error rendering helps users fix mistakes quickly without losing their place.',
    concepts: 'textContent, aria-invalid, focus(), clearing errors on input',
    example: 'function showErrors(errors) {\n  let first = null;\n  for (const field of ["name", "email", "password"]) {\n    const input = document.getElementById(field);\n    const err = document.getElementById(field + "-error");\n    const msg = errors[field] || "";\n    err.textContent = msg;\n    input.setAttribute("aria-invalid", msg ? "true" : "false");\n    if (msg && !first) first = input;\n  }\n  if (first) first.focus();\n}',
    build: 'Render inline errors for name, email, and password and clear them as the user types',
    instructions:
      '1. Write `showErrors(errors)` updating `#name-error`, `#email-error`, and `#password-error` with `.textContent`.\n2. Set `aria-invalid` and focus the first invalid field.\n3. Add an `input` listener on `#signup-form` to clear a field\'s error once the user edits it.',
    input: 'Invalid form submission',
    expected: 'Errors appear cleanly under each invalid input and clear as you type.',
    hints: [
      'Always use `.textContent`.',
      'Check keyboard navigation with Tab and Enter.',
      'Keep `#form-status` updated with `role="status"`.',
    ],
    mistakes: 'Using `alert()` popups for validation errors instead of accessible inline messages.',
    test: 'Submit empty form -> verify 3 inline errors -> type valid inputs -> errors clear.',
    check: [
      'Inline errors appear for all 3 fields',
      'First invalid field receives focus',
      'Editing clears stale errors',
    ],
    question: 'Why are inline field errors much better than `alert()` popups?',
    lessons: '10,12',
  }),
  step({
    id: 'set3-17',
    phase: P4,
    title: 'Explain why client-side validation is insufficient',
    target: 'Security concept · Trust Boundary',
    why: 'Before building the backend, every full-stack developer must understand that browser code is completely controlled by the visitor.',
    concepts: 'Client vs server trust boundary, DevTools / curl bypass',
    example: '// Anyone can bypass browser JS in 1 command:\ncurl -X POST http://localhost:3002/api/register \\\n  -H "Content-Type: application/json" \\\n  -d \'{"name":"","email":"not-an-email","password":"123"}\'',
    build: 'Understand how raw HTTP requests bypass browser JavaScript',
    instructions:
      '1. Realize that any user can open DevTools, disable JavaScript, or run `curl` to send raw JSON directly to your Express server.\n2. Therefore: **Client validation = User Experience** (fast feedback); **Server validation = Security & Data Integrity** (the real gatekeeper).\n3. In Phase 5, we will repeat every validation rule on Express AND test bypassing the browser with a direct HTTP request.',
    input: 'Trust boundary concept',
    expected: 'You can explain why every rule in `frontend/script.js` must also live in `backend/server.js`.',
    hints: [
      'Never trust any request arriving at Express until the server checks it.',
      'Think of browser validation as a helpful receptionist and server validation as the locked vault door.',
      'We will verify this directly in Step 31.',
    ],
    mistakes: 'Assuming "I already checked `password.length >= 6` in frontend/script.js, so I don\'t need it in server.js."',
    test: 'Explain in one sentence the difference between UX validation and security validation.',
    check: [
      'Understood browser code can always be bypassed',
      'Committed to validating all inputs on Express as well',
      'Prepared to test direct API requests in Phase 6',
    ],
    question: 'If a student bypasses `signup.html` using `curl`, what stops an empty email or 2-character password from entering MySQL?',
    lessons: '12',
  }),
  step({
    id: 'set3-18',
    phase: P4,
    title: 'Explain passwords and secure storage',
    target: 'Security concept · Hashing vs Encryption vs Plaintext',
    why: 'Knowing the difference between plaintext, encryption, and salted one-way hashing prevents catastrophic security mistakes.',
    concepts: 'Plaintext danger, one-way cryptographic hashing, salts, work factor (cost)',
    example: 'Plaintext:  "my-library-pass"  <-- NEVER STORE!\nbcrypt hash: "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"',
    build: 'Learn why salted one-way hashing with bcrypt is required for passwords',
    instructions:
      '1. **Plaintext** (`"secret123"`): Terrible — anyone viewing the table reads every user\'s password.\n2. **Fast hashes like MD5/SHA-256**: Too fast — attackers can test billions of guesses per second.\n3. **Salted slow hashes like `bcrypt`**: Automatically generates a unique random **salt** per user (so two users with the same password get completely different hashes!) and runs many rounds (`cost = 10` or `12`) so brute-force guessing is very slow.\n4. Because hashing is **one-way**, even the website owner cannot reverse the hash back into the user\'s password.',
    input: 'bcrypt hash anatomy',
    expected: 'You can explain what salt and cost rounds do in bcrypt.',
    hints: [
      'Notice the `$2b$10$...` prefix: `2b` is the bcrypt version and `10` is the cost factor.',
      'Two hashes of the exact same password will look completely different because of random salt.',
      'Never invent your own password hashing algorithm — always use proven libraries like `bcrypt`.',
    ],
    mistakes: 'Using `SHA-256` or base64 encoding (`btoa`) thinking it safely protects passwords.',
    test: 'Explain why two users choosing the same password produce two different bcrypt hashes.',
    check: [
      'Understood plaintext vs fast hash vs bcrypt',
      'Understood the role of random salt and cost rounds',
      'Understood bcrypt hashes are one-way',
    ],
    question: 'Why does hashing the same password twice with `bcrypt.hash(pw, 10)` produce two different strings?',
    quiz: {
      prompt: 'Phase 4 Check: Why is `bcrypt` preferred over `SHA-256` for storing user passwords?',
      options: [
        'bcrypt is shorter',
        'bcrypt automatically adds a unique random salt and is intentionally slow (configurable cost) to resist brute-force guessing',
        'bcrypt lets the admin decrypt passwords later',
      ],
      answer: 1,
      explanation: 'SHA-256 is designed to be ultra-fast, whereas bcrypt adds a random salt and configurable work factor to slow down password-cracking attacks.',
    },
  }),

  // Phase 5 — Node.js, Express, bcrypt & MySQL
  step({
    id: 'set3-19',
    phase: P5,
    title: 'Set up the Express backend',
    target: 'backend/package.json & backend/server.js',
    why: 'We set up Express with explicit CORS, strict JSON body size limit, and rate limiting to protect the registration endpoint.',
    concepts: 'Node.js, npm, Express, CORS, express-rate-limit',
    example: 'cd backend\nnpm init -y\nnpm install express mysql2 dotenv cors bcrypt express-rate-limit',
    build: 'Install backend packages and create the Express server with health route and rate limiter',
    instructions:
      '1. Confirm Node.js LTS is installed (`node -v`, `npm -v`).\n2. Inside `local-library/backend`, run `npm install express mysql2 dotenv cors bcrypt express-rate-limit`.\n3. Copy `backend/.env.example` to `backend/.env` and fill in your local MySQL credentials.\n4. In `backend/server.js`, configure explicit CORS, `express.json({ limit: "8kb" })`, malformed JSON handling, and a rate limiter on `/api/register` (e.g., max 20 requests per 15 minutes per IP).\n5. Add `GET /api/health` and verify `npm start` runs cleanly on `http://localhost:3002`.',
    input: 'Terminal in backend/',
    expected: 'Dependencies install cleanly, Express starts on port 3002, and `/api/health` returns JSON.',
    hints: [
      'Setting `{ limit: "8kb" }` rejects oversized abusive payloads automatically.',
      '`express-rate-limit` protects `/api/register` against automated spam bursts.',
      'Remember to add `"start": "node server.js"` in `package.json`.',
    ],
    mistakes: 'Forgetting to run `npm install` inside `backend/`.',
    test: 'Start the server and visit `http://localhost:3002/api/health`.',
    check: [
      'Installed express, mysql2, dotenv, cors, bcrypt, express-rate-limit',
      'Configured explicit CORS, 8kb JSON limit, and rate limiter',
      'GET /api/health works',
    ],
    question: 'Why do we add both a request size limit and rate limiting to a public registration endpoint?',
  }),
  step({
    id: 'set3-20',
    phase: P5,
    title: 'Create the local_library_db database',
    target: 'database/schema.sql · CREATE DATABASE local_library_db',
    why: 'Giving Local Library its own MySQL database keeps its user accounts isolated from every other project.',
    concepts: 'MySQL Community Server, CREATE DATABASE, USE',
    example: 'CREATE DATABASE IF NOT EXISTS local_library_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_unicode_ci;\nUSE local_library_db;',
    build: 'Create local_library_db in local MySQL',
    instructions:
      '1. Ensure local MySQL 8.x service is running.\n2. Add `CREATE DATABASE IF NOT EXISTS local_library_db ...;` and `USE local_library_db;` to `database/schema.sql`.\n3. Execute it via MySQL Workbench or `mysql -u root -p < database/schema.sql`.',
    input: 'database/schema.sql',
    expected: '`SHOW DATABASES;` shows `local_library_db`.',
    hints: [
      'Check `DB_NAME=local_library_db` in `backend/.env`.',
      'Never connect this project to JS LAB\'s Supabase database.',
      'Keep `DB_HOST=127.0.0.1`.',
    ],
    mistakes: 'Misspelling `local_library_db` in `.env` vs `schema.sql`.',
    test: 'Run `SHOW DATABASES;` in MySQL.',
    check: [
      'local_library_db created in MySQL',
      'backend/.env configured for local_library_db',
    ],
    question: 'Why should each independent project have its own database name?',
  }),
  step({
    id: 'set3-21',
    phase: P5,
    title: 'Create the users table',
    target: 'database/schema.sql · users table with UNIQUE email & password_hash',
    why: 'A database `UNIQUE` constraint on `email` guarantees no two accounts can ever share the same email — even if two requests arrive at the exact same millisecond.',
    concepts: 'UNIQUE constraint, VARCHAR(255) for password_hash, NOT NULL',
    example: 'CREATE TABLE IF NOT EXISTS users (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(150) NOT NULL UNIQUE,\n  password_hash VARCHAR(255) NOT NULL,\n  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
    build: 'Create the users table with UNIQUE email and password_hash column',
    instructions:
      '1. Add `CREATE TABLE IF NOT EXISTS users (...)` to `database/schema.sql` with `id`, `name`, `email` (`UNIQUE`), `password_hash` (`VARCHAR(255)`), and `created_at`.\n2. Execute `database/schema.sql` in MySQL.\n3. Run `DESCRIBE local_library_db.users;` and confirm `email` shows `Key: UNI`.',
    input: 'database/schema.sql',
    expected: '`DESCRIBE users;` shows 5 columns, `email` has `UNI`, and `password_hash` is `varchar(255)`.',
    hints: [
      'A bcrypt hash is 60 characters long; `VARCHAR(255)` leaves room for future hash formats.',
      '`UNIQUE` on `email` makes MySQL throw error code `ER_DUP_ENTRY` if a duplicate email is inserted.',
      'Never name the column `password` — `password_hash` reminds every developer what belongs inside it.',
    ],
    mistakes: 'Forgetting `UNIQUE` on `email` and relying only on a separate `SELECT` check (which has a race condition).',
    test: 'Run `DESCRIBE local_library_db.users;` and check the `Key` column for `email` says `UNI`.',
    check: [
      'users table created with all 5 required columns',
      'email has UNIQUE constraint',
      'password_hash uses VARCHAR(255)',
    ],
    question: 'Why is a `UNIQUE` constraint in MySQL stronger than checking with `SELECT` in JavaScript alone?',
  }),
  step({
    id: 'set3-22',
    phase: P5,
    title: 'Explain password hashing in Node.js',
    target: 'Concept · Asynchronous bcrypt.hash()',
    why: 'Hashing intentionally takes ~50–150 ms of CPU work. Using the `async` version (`await bcrypt.hash(...)`) prevents blocking other incoming requests in Node.js.',
    concepts: 'Async vs sync hashing, salt rounds (cost factor)',
    example: 'const bcrypt = require("bcrypt");\nconst SALT_ROUNDS = 10;\nconst passwordHash = await bcrypt.hash(plainPassword, SALT_ROUNDS);',
    build: 'Understand async bcrypt.hash() and cost rounds',
    instructions:
      '1. `bcrypt.hash(plainPassword, 10)` runs 2^10 (1,024) key-expansion rounds with a freshly generated 128-bit salt.\n2. Always use `await bcrypt.hash(...)` instead of `bcrypt.hashSync(...)` inside Express route handlers so the event loop stays responsive.\n3. Confirm: you NEVER log `plainPassword` and NEVER return `passwordHash` in any JSON response.',
    input: 'bcrypt concept',
    expected: 'You understand why `await bcrypt.hash(password, 10)` is asynchronous and safe.',
    hints: [
      'Cost 10–12 is standard for interactive web apps.',
      'bcrypt embeds the salt directly inside the returned 60-char hash string.',
      'Never pass `req.body.password` to `console.log`.',
    ],
    mistakes: 'Forgetting `await` before `bcrypt.hash(...)`, which tries to store `[object Promise]` in MySQL!',
    test: 'Run a quick one-liner in node: `node -e "const b=require(\'./backend/node_modules/bcrypt\'); b.hash(\'demo123\',10).then(h=>console.log(h.length, h.startsWith(\'$2b$\')))"` (never use a real password!).',
    check: [
      'Understood async bcrypt.hash() vs hashSync()',
      'Understood salt rounds (10)',
      'Confirmed bcrypt works in backend/node_modules',
    ],
    question: 'What happens if you forget `await` before `bcrypt.hash(password, 10)`?',
  }),
  step({
    id: 'set3-23',
    phase: P5,
    title: 'Introduce bcrypt in server.js',
    target: 'backend/server.js · import bcrypt & mysql2/promise pool',
    why: 'Wiring both `bcrypt` and `mysql2/promise` into `server.js` prepares the backend for secure registration.',
    concepts: 'Module imports, mysql2/promise pool',
    example: 'const bcrypt = require("bcrypt");\nconst mysql = require("mysql2/promise");\nconst SALT_ROUNDS = 10;\nconst pool = mysql.createPool({ host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });',
    build: 'Import bcrypt and configure the MySQL pool in backend/server.js',
    instructions:
      '1. Import `bcrypt` and `mysql2/promise` in `backend/server.js`.\n2. Create the `pool` connected to `local_library_db` using `.env` variables.\n3. Test `GET /api/health` with `SELECT 1` to confirm MySQL connectivity.',
    input: 'backend/server.js + backend/.env',
    expected: 'Express starts cleanly and `/api/health` reports `{ ok: true, database: "connected" }`.',
    hints: [
      'Keep `SALT_ROUNDS = 10` as a named constant.',
      'Verify `dotenv` is loaded before `createPool`.',
      'Never commit `.env`.',
    ],
    mistakes: 'Importing `mysql2` without `/promise`.',
    test: 'Visit `http://localhost:3002/api/health` and verify `"database": "connected"`.',
    check: [
      'bcrypt imported in server.js',
      'MySQL pool connected to local_library_db',
      '/api/health confirms DB connection',
    ],
    question: 'Why do we check database health with `SELECT 1` instead of querying real user rows?',
  }),
  step({
    id: 'set3-24',
    phase: P5,
    title: 'Create POST /api/register',
    target: 'backend/server.js · POST /api/register with rate limiter',
    why: 'A dedicated `POST /api/register` endpoint receives sign-up JSON and applies rate limiting before doing expensive bcrypt work.',
    concepts: 'Express route middleware, rate limiting, async handlers',
    example: 'const registerLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { error: "Too many registration attempts. Please try again later." } });\napp.post("/api/register", registerLimiter, async (req, res) => { ... });',
    build: 'Register the rate-limited POST /api/register route',
    instructions:
      '1. Configure `registerLimiter` using `express-rate-limit` (e.g., 20 requests per 15 minutes).\n2. Attach `registerLimiter` to `app.post("/api/register", registerLimiter, async (req, res) => { ... })`.\n3. Remember: never create a public `GET /api/users` route that leaks registered user records!',
    input: 'backend/server.js',
    expected: 'POST /api/register is mounted with rate limiting enabled.',
    hints: [
      'Putting rate limiting BEFORE bcrypt protects your CPU from flooding attacks.',
      'Never expose a public `GET /api/users` endpoint.',
      'Return JSON errors (`message: { error: "..." }`) so `fetch().json()` parses rate-limit responses cleanly.',
    ],
    mistakes: 'Leaving rate-limit responses as plain text so frontend `response.json()` throws a JSON parse error.',
    test: 'Restart server and verify no middleware errors appear.',
    check: [
      'registerLimiter configured with JSON error message',
      'POST /api/register route created',
      'No public GET /api/users route exists',
    ],
    question: 'Why should rate limiting run BEFORE `bcrypt.hash()`?',
  }),
  step({
    id: 'set3-25',
    phase: P5,
    title: 'Validate input on the server',
    target: 'backend/server.js · server-side validation for register',
    why: 'Server validation guarantees clean, valid account records even if someone sends requests directly via curl.',
    concepts: 'typeof checks, email normalization, password length bounds, HTTP 400',
    example: 'const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";\nconst email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";\nconst password = typeof req.body?.password === "string" ? req.body.password : "";\nif (password.length < 6) details.password = "Password must be at least 6 characters.";',
    build: 'Validate name, email, and password (6–72 chars) inside POST /api/register',
    instructions:
      '1. Safely read `name` (trimmed), `email` (trimmed + lowercased), and `password` (exact string).\n2. Enforce: `name` 1–100 chars, `email` valid format & <= 150 chars, `password` 6–72 chars.\n3. Return HTTP `400` with `{ error: "Please fix the invalid fields.", details }` if any check fails — BEFORE calling `bcrypt.hash()`.',
    input: 'Invalid payload with 3-char password',
    expected: 'Server returns HTTP 400 JSON immediately without hashing or inserting.',
    hints: [
      'Normalize `email.toLowerCase()` on the server too, not just the browser.',
      'Never include `password` in error logs or JSON responses.',
      'Check `Buffer.byteLength(password, "utf8") <= 72` if handling multi-byte characters.',
    ],
    mistakes: 'Hashing an empty or invalid password before checking validation rules.',
    test: 'Send a direct POST with `{ "name": "", "email": "x", "password": "123" }` and confirm HTTP 400.',
    check: [
      'Name, email, and password validated on server',
      'Email normalized to lowercase',
      'Invalid inputs return HTTP 400 before hashing',
    ],
    question: 'Why do we normalize `email.toLowerCase()` on the server even if the frontend already did it?',
  }),
  step({
    id: 'set3-26',
    phase: P5,
    title: 'Hash the password before saving',
    target: 'backend/server.js · await bcrypt.hash(password, SALT_ROUNDS)',
    why: 'Hashing right before the database insert ensures plaintext passwords exist only briefly in memory and never touch disk.',
    concepts: 'bcrypt.hash(), memory-only plaintext handling',
    example: 'const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);',
    build: 'Hash the validated password with bcrypt before running SQL',
    instructions:
      '1. After validation succeeds in `POST /api/register`, compute `const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);`.\n2. Pass `passwordHash` — NEVER `password` — to your SQL `INSERT`.\n3. Never `console.log(password)` or `console.log(passwordHash)`.',
    input: 'Validated user registration',
    expected: '`passwordHash` is a 60-character `$2b$10$...` string ready for MySQL.',
    hints: [
      'Always use `await` with `bcrypt.hash`.',
      'Check variable names carefully (`passwordHash` vs `password`).',
      'Keep `SALT_ROUNDS = 10` (or `12`).',
    ],
    mistakes: 'Hashing the password into `passwordHash` and then accidentally passing `[name, email, password]` into `pool.execute()`!',
    test: 'We will inspect the saved MySQL row in Step 32 to confirm it starts with `$2b$`.',
    check: [
      'bcrypt.hash() runs asynchronously after validation',
      'Plaintext password is never logged or saved',
      'passwordHash is passed to the INSERT query',
    ],
    question: 'Why should you NEVER return `password_hash` inside the HTTP 201 JSON response?',
  }),
  step({
    id: 'set3-27',
    phase: P5,
    title: 'Store user records securely in MySQL',
    target: 'backend/server.js · parameterized INSERT INTO users',
    why: 'Parameterized SQL inserts the user safely while returning only safe non-sensitive fields (`id`, `name`, `email`) in the response.',
    concepts: 'Parameterized SQL, safe API response shaping, HTTP 201',
    example: 'const [result] = await pool.execute(\n  "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",\n  [name, email, passwordHash]\n);\nreturn res.status(201).json({\n  id: result.insertId,\n  name,\n  email,\n  message: "Account created successfully!"\n});',
    build: 'Insert the user with parameterized SQL and return safe HTTP 201 JSON',
    instructions:
      '1. Run `pool.execute("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [name, email, passwordHash])`.\n2. Return HTTP `201` containing ONLY `{ id: result.insertId, name, email, message: "Account created successfully!" }` — NEVER `password` or `password_hash`!',
    input: 'Valid registration request',
    expected: 'HTTP 201 JSON with safe fields only; row created in `local_library_db.users`.',
    hints: [
      'Inspect the JSON response in DevTools Network tab to confirm `password` and `password_hash` are absent.',
      'Use 3 `?` placeholders matching `[name, email, passwordHash]`.',
      'Keep unexpected errors caught with HTTP 500 and generic text.',
    ],
    mistakes: 'Returning `req.body` directly in `res.json(req.body)`, which accidentally echoes the password back!',
    test: 'Send a valid registration and verify response JSON contains only `id`, `name`, `email`, and `message`.',
    check: [
      'Parameterized INSERT stores passwordHash',
      'HTTP 201 omits password and password_hash completely',
      'Server logs never print passwords',
    ],
    question: 'Why is returning `res.status(201).json(req.body)` dangerous?',
  }),
  step({
    id: 'set3-28',
    phase: P5,
    title: 'Handle duplicate email registrations',
    target: 'backend/server.js · ER_DUP_ENTRY -> HTTP 409 Conflict',
    why: 'When someone registers with an email that already exists, MySQL\'s `UNIQUE` constraint raises `ER_DUP_ENTRY`. Catching it returns a clean HTTP 409 message instead of a confusing 500 crash.',
    concepts: 'MySQL error code ER_DUP_ENTRY, HTTP 409 Conflict',
    example: '} catch (err) {\n  if (err && err.code === "ER_DUP_ENTRY") {\n    return res.status(409).json({\n      error: "An account with this email already exists.",\n      details: { email: "This email is already registered." }\n    });\n  }\n  console.error("POST /api/register failed:", err.code || err.message);\n  return res.status(500).json({ error: "Unable to create account right now." });\n}',
    build: 'Detect ER_DUP_ENTRY in catch and respond with HTTP 409 Conflict',
    instructions:
      '1. Inside the `catch (err)` block of `POST /api/register`, check `if (err && err.code === "ER_DUP_ENTRY")`.\n2. Return HTTP `409 Conflict` with `{ error: "An account with this email already exists.", details: { email: "This email is already registered." } }`.\n3. For any other error, log only `err.code || err.message` on the server and return HTTP `500`.',
    input: 'Registering the same email twice',
    expected: 'First registration returns 201; second registration with the same email returns 409 with a clear email error.',
    hints: [
      'Test both exact same casing (`a@b.com`) and mixed casing (`A@B.COM`) — lowercasing catches both!',
      'HTTP 409 Conflict is the standard status code for duplicate unique resources.',
      'Returning `details.email` lets your frontend highlight the Email box automatically.',
    ],
    mistakes: 'Checking `err.message.includes("Duplicate")` instead of `err.code === "ER_DUP_ENTRY"`.',
    test: 'Register `riya@example.com` twice and confirm the second request returns HTTP 409.',
    check: [
      'ER_DUP_ENTRY caught explicitly',
      'Returns HTTP 409 Conflict with field detail',
      'Case-insensitive duplicate emails also rejected',
    ],
    question: 'Why is HTTP 409 Conflict more accurate than HTTP 500 for a duplicate email?',
    quiz: {
      prompt: 'Phase 5 Check: Which MySQL error code occurs when inserting a duplicate value into a `UNIQUE` email column?',
      options: ['ER_NO_SUCH_TABLE', 'ER_DUP_ENTRY', 'ECONNREFUSED'],
      answer: 1,
      explanation: 'MySQL returns `ER_DUP_ENTRY` (errno 1062) when a UNIQUE constraint is violated, which Express maps to HTTP 409 Conflict.',
    },
  }),

  // Phase 6 — Integration and testing
  step({
    id: 'set3-29',
    phase: P6,
    title: 'Connect the sign-up form using fetch()',
    target: 'frontend/script.js · async submit -> POST /api/register',
    why: 'Connecting `signup.html` to `POST /api/register` completes the browser-to-database registration flow.',
    concepts: 'async fetch(), JSON.stringify(), disabling button during submit',
    example: 'const API_BASE = "http://localhost:3002";\nregisterBtn.disabled = true;\nconst response = await fetch(`${API_BASE}/api/register`, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ name, email, password }),\n});',
    build: 'Wire #signup-form submit handler to POST /api/register with fetch()',
    instructions:
      '1. Make the `#signup-form` submit listener `async`.\n2. Run `validateSignup(...)`; stop early and render errors if invalid.\n3. Disable `#register-btn`, show `"Creating your account..."`, and send `POST /api/register` with JSON.\n4. Re-enable `#register-btn` inside `finally`.',
    input: 'Filled sign-up form',
    expected: 'DevTools Network tab shows POST `/api/register` returning 201 (or 409 for duplicate email).',
    hints: [
      'Ensure `API_BASE` matches your Express port (`3002`).',
      'Set `"Content-Type": "application/json"` header.',
      'Re-enable button inside `finally`.',
    ],
    mistakes: 'Sending form data without `JSON.stringify()`.',
    test: 'Register a brand new user from `signup.html` and check status 201 in Network tab.',
    check: [
      'POST /api/register called with JSON body',
      'Submit button disables while awaiting response',
      'finally block restores button state',
    ],
    question: 'Why must you still check `!response.ok` after `await fetch(...)`?',
    lessons: '17,18,19',
  }),
  step({
    id: 'set3-30',
    phase: P6,
    title: 'Display success and error feedback',
    target: 'frontend/script.js · handling 201, 400, 409, 429 & network errors',
    why: 'Clear, calm feedback tells the user whether their account succeeded, whether their email is already taken, or whether the local server is offline.',
    concepts: 'HTTP status handling (201, 400, 409, 429), form reset on success only',
    example: 'const data = await response.json();\nif (!response.ok) {\n  if (data.details) showErrors(data.details);\n  setStatus(data.error || "Registration failed.", "error");\n  return;\n}\nsignupForm.reset();\nsetStatus(`Welcome, ${data.name}! Your library account (#${data.id}) is ready.`, "success");',
    build: 'Handle 201 success, 400 validation, 409 duplicate email, 429 rate limit, and offline catch states',
    instructions:
      '1. Parse JSON response safely.\n2. On `!response.ok`, render any `data.details` errors and show `data.error` in `#form-status` (preserving Name and Email so the user can fix the mistake, while optionally clearing password only if desired).\n3. On `response.ok` (201), call `signupForm.reset()`, reset the Show/Hide button to masked `password`, and show a friendly welcome banner.\n4. In `catch`, explain clearly that the local server could not be reached.',
    input: 'Valid user, duplicate email, invalid input, and stopped server',
    expected: 'Every scenario displays a clear accessible message.',
    hints: [
      'Reset password input type back to `"password"` after `signupForm.reset()`.',
      'Use `.textContent` for all feedback messages.',
      'Test duplicate email directly in the browser to see the 409 error highlight the Email box.',
    ],
    mistakes: 'Leaving the password field unmasked (`type="text"`) after resetting the form.',
    test: 'Register a new email -> green success -> register same email again -> red 409 error under Email.',
    check: [
      'Success resets form and restores masked password input',
      '409 duplicate email highlights the Email field',
      'Offline errors show clear recovery instructions',
    ],
    question: 'Why should we reset the Show/Hide toggle back to masked (`type="password"`) after form reset?',
  }),
  step({
    id: 'set3-31',
    phase: P6,
    title: 'Test valid and invalid registration',
    target: 'End-to-end QA + direct server bypass check',
    why: 'Testing both the browser UI and direct server requests confirms security holds across the trust boundary.',
    concepts: 'Full-stack QA, server validation verification, responsive testing',
    example: 'Test cases:\n- Valid account (12+ char password) -> 201\n- Valid account (6-char minimum password) -> 201\n- 5-char password -> blocked client & server (400)\n- Duplicate email (including uppercase) -> 409\n- Empty fields via direct POST -> 400',
    build: 'Run every valid, invalid, duplicate, offline, and mobile test case',
    instructions:
      '1. Test valid registration with a strong 12+ character passphrase and with a 6-character minimum password.\n2. Test invalid cases: empty name, malformed email, 5-character password.\n3. Test duplicate registration with the same email in uppercase (`RIYA@EXAMPLE.COM`) and confirm HTTP 409.\n4. Send a direct invalid POST (bypassing browser JS) and verify Express returns HTTP 400.\n5. Inspect both Home and Sign-up at 360px mobile width.',
    input: 'TEST_CASES.md scenarios',
    expected: 'Every valid case succeeds (201); every invalid or duplicate case fails cleanly (400/409).',
    hints: [
      'Check DevTools Network response JSON — confirm `password` and `password_hash` NEVER appear in the response!',
      'Confirm Express terminal logs NEVER print any password.',
      'Test keyboard-only navigation on both pages.',
    ],
    mistakes: 'Forgetting to inspect the Network response payload to verify `password_hash` is not leaked.',
    test: 'Verify response body in DevTools Network tab for a 201 response.',
    check: [
      'Valid, invalid, and duplicate registrations verified',
      'Direct server request confirmed 400 validation',
      'Network response and server logs contain zero passwords/hashes',
    ],
    question: 'What did you check in DevTools Network tab to verify the API never leaks `password_hash`?',
  }),
  step({
    id: 'set3-32',
    phase: P6,
    title: 'Confirm plaintext passwords are never stored',
    target: 'MySQL Workbench / CLI · SELECT id, name, email, password_hash',
    why: 'Inspecting the real MySQL table gives 100% proof that bcrypt hashing worked as designed.',
    concepts: 'SQL SELECT inspection, verifying bcrypt hash format',
    example: 'SELECT id, name, email, LEFT(password_hash, 12) AS hash_prefix, CHAR_LENGTH(password_hash) AS hash_len, created_at\nFROM local_library_db.users\nORDER BY id DESC;',
    build: 'Inspect local_library_db.users in MySQL and confirm bcrypt hashes are stored',
    instructions:
      '1. Run `SELECT id, name, email, password_hash, created_at FROM local_library_db.users ORDER BY id DESC;` in MySQL Workbench or CLI.\n2. Verify every `password_hash` starts with `$2b$10$` (or `$2a$`), is 60 characters long, and does NOT contain your plaintext password.\n3. Register two different emails with the exact same test password and confirm their two `password_hash` strings are completely different (proving per-user salt!).',
    input: 'MySQL query on local_library_db.users',
    expected: 'Every row stores a unique 60-character `$2b$...` bcrypt hash; zero plaintext passwords exist anywhere in the table.',
    hints: [
      'Look at the two hashes for identical test passwords — they differ because bcrypt generates a fresh salt every time.',
      'If you ever see plaintext text in `password_hash`, stop immediately and fix Step 26–27!',
      'Delete any scratch test rows afterward if you want a tidy table.',
    ],
    mistakes: 'Seeing plaintext passwords in MySQL because `password` was passed to `pool.execute()` instead of `passwordHash`.',
    test: 'Check `password_hash LIKE \'$2b$%\'` for every row in `local_library_db.users`.',
    check: [
      'Queried local_library_db.users in MySQL',
      'Confirmed every password_hash is a 60-char bcrypt hash',
      'Confirmed two identical test passwords produced different salted hashes',
    ],
    question: 'Why did two accounts with the exact same test password produce two completely different `password_hash` strings?',
  }),
  step({
    id: 'set3-33',
    phase: P6,
    title: 'Review the completed project',
    target: 'Final security checklist & submission',
    why: 'A disciplined security and packaging review ensures your portfolio-worthy project follows real engineering standards.',
    concepts: 'Security review, clean packaging, explanation',
    example: 'Exclude before zipping:\n- backend/node_modules/\n- backend/.env (keep backend/.env.example)',
    build: 'Verify all security rules, package cleanly, and submit for teacher review',
    instructions:
      '1. Review the Local Library security checklist: bcrypt hashing, unique email (409), parameterized SQL, client + server validation, rate limiting, request size limit, zero password logging, zero password_hash in API responses.\n2. Remove `backend/node_modules/` and exclude `backend/.env` before zipping.\n3. Note for future learning: once you learn sessions/cookies, you can build a Login page that checks `await bcrypt.compare(inputPassword, user.password_hash)`.\n4. Submit your clean ZIP or screenshots below for teacher feedback.',
    input: 'Completed Local Library Website',
    expected: 'A secure, responsive Local Library website with DOM-rendered book listings and bcrypt-protected MySQL registration.',
    hints: [
      'Keep `database/schema.sql`, `backend/.env.example`, and `README.md` in your ZIP.',
      'Practice explaining the registration security flow in your own words.',
      'Never share real database passwords.',
    ],
    mistakes: 'Including `backend/.env` or `node_modules/` in the uploaded ZIP.',
    test: 'Inspect the ZIP file list before uploading.',
    check: [
      'Book catalogue renders cleanly from JS objects',
      'Passwords hashed with bcrypt and verified in MySQL',
      'Duplicate emails return 409 and invalid inputs return 400',
      'ZIP excludes .env and node_modules',
    ],
    question: 'When you eventually build a Login page in a future lesson, which `bcrypt` method compares a login password against `password_hash`?',
    quiz: {
      prompt: 'Phase 6 Check: Which fields are safe to return in the HTTP 201 JSON response from `POST /api/register`?',
      options: [
        'id, name, email, and a friendly message',
        'id, name, email, and password_hash',
        'The entire raw `req.body` including password',
      ],
      answer: 0,
      explanation: 'Only return safe non-sensitive confirmation fields (`id`, `name`, `email`, `message`). Never return passwords or password hashes.',
    },
  }),
];

const teacherSolution = `# Teacher Reference Solution — SET 3: Local Library Website
# Private instructor reference (never exposed to students unless explicitly released after an attempt).

## 1. database/schema.sql
CREATE DATABASE IF NOT EXISTS local_library_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE local_library_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

## 2. backend/server.js (Key Reference Implementation)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const rateLimit = require("express-rate-limit");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3002;
const SALT_ROUNDS = 10;
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500")
  .split(",").map((s) => s.trim()).filter(Boolean);

app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));
app.use(express.json({ limit: "8kb" }));
app.use((err, _req, res, next) => {
  if (err && err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body." });
  next(err);
});

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "local_library_db",
  waitForConnections: true,
  connectionLimit: 10,
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many registration attempts. Please try again later." },
});

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

app.get("/api/health", async (_req, res) => {
  try {
    await pool.execute("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, error: "Database unavailable." });
  }
});

app.post("/api/register", registerLimiter, async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  const details = {};
  if (!name) details.name = "Name is required.";
  else if (name.length > 100) details.name = "Name must be 100 characters or fewer.";
  if (!email) details.email = "Email is required.";
  else if (email.length > 150 || !EMAIL_RE.test(email)) details.email = "Enter a valid email address.";
  if (!password) details.password = "Password is required.";
  else if (password.length < 6) details.password = "Password must be at least 6 characters (12+ recommended).";
  else if (Buffer.byteLength(password, "utf8") > 72) details.password = "Password must be 72 bytes or fewer.";

  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: "Please fix the invalid fields.", details });
  }

  try {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash]
    );
    return res.status(201).json({
      id: result.insertId,
      name,
      email,
      message: "Account created successfully!",
    });
  } catch (err) {
    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "An account with this email already exists.",
        details: { email: "This email is already registered." },
      });
    }
    console.error("POST /api/register failed:", err.code || err.message);
    return res.status(500).json({ error: "Unable to create account right now." });
  }
});

app.listen(PORT, () => console.log(\`Local Library backend listening on http://localhost:\${PORT}\`));

## 3. Full runnable teacher reference files
Available in repository under: teacher-solutions/set3-local-library/
`;

export const set3LocalLibrary = {
  key: 'set3-local-library',
  brief: {
    title: 'SET 3 — Local Library Website',
    description:
      'Build a Local Library Website with DOM-rendered book listings and secure user account registration using Node.js, Express, bcrypt password hashing, rate limiting, and MySQL (`local_library_db.users`).',
    difficulty: 'Intermediate (Full-Stack Set 3 of 5)',
    technologies: 'HTML, CSS, Vanilla JavaScript, Node.js, Express, bcrypt, MySQL (mysql2)',
    preview: 'local-library',
    collection: V3_COLLECTION,
    sequence: '3',
    prerequisiteProject: 'SET 2 — Library Management Website',
    lockPrerequisite: 'false',
    objectives:
      'Render a local book catalogue from JavaScript objects, build an accessible registration form with password masking/toggle, learn why client validation is insufficient, hash passwords securely with bcrypt, enforce UNIQUE emails (HTTP 409), and protect endpoints with rate limiting.',
    prerequisites:
      'HTML, CSS, JavaScript fundamentals, arrays of objects, and basic DOM selection. All event handling, password security, bcrypt, Express, and MySQL steps are taught from zero inside this project.',
    software: 'VS Code, modern browser with DevTools, Node.js LTS (v20+), and local MySQL Community Server 8.x',
    folder:
      'local-library/\n  frontend/\n    index.html · signup.html\n    style.css · script.js\n  backend/\n    server.js · package.json · .env.example\n  database/\n    schema.sql\n  README.md',
    architecture: ARCHITECTURE_DIAGRAM + '\n\n' + ARCHITECTURE_EXPLAINED,
    setup: LOCAL_SETUP_GUIDE,
    troubleshooting: COMMON_ERRORS_GUIDE,
    sample:
      'Registration test example:\nName: Riya Das\nEmail: riya@example.com\nPassword: river-books-2026 (minimum 6 chars; 12+ recommended)',
    expected:
      'A responsive Local Library site showing available books and a Sign-up page that hashes passwords with bcrypt, rejects duplicate emails with HTTP 409, never logs or exposes passwords/hashes, and persists safe rows in `local_library_db.users`.',
    design:
      'Clean library header (Home, Sign Up). Homepage hero + Available Books grid. Single-column Sign-up card with visible password guidance above the field and an accessible Show/Hide toggle button.',
    tests:
      '1. Book catalogue renders all 6 books and authors cleanly.\n2. Valid registration -> HTTP 201 with `{ id, name, email, message }` (NO password or password_hash in response).\n3. `SELECT password_hash FROM local_library_db.users` -> 60-character `$2b$...` bcrypt hash, NEVER plaintext.\n4. Duplicate email (including different letter casing) -> HTTP 409 Conflict.\n5. Password shorter than 6 characters -> rejected on both client and server (HTTP 400).\n6. Malformed JSON or oversized payload -> rejected cleanly (400/413).\n7. Mobile width (360px) -> clean layout with zero overflow.',
    improvements:
      'Optional extensions after completing Step 33:\n• Add a password strength indicator bar showing weak / fair / strong (12+ chars).\n• Add a genre filter dropdown on the Home book catalogue.\n• In a later authentication lesson, add a Sign-In flow using `bcrypt.compare()` and HttpOnly session cookies.',
    links: SUBMISSION_GUIDE,
    lessons: '6,8,9,10,11,12,17,18,19',
    steps,
  },
  solution: teacherSolution,
  state: 'draft',
  audience: [],
  released: false,
  files: [],
};
