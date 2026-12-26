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
    id: 'set2-01',
    phase: P1,
    title: 'Understand the library website',
    target: 'README.md · Goals & User Roles',
    why: 'A clear goal keeps every page focused. Readers visit a library website to browse available books and apply for a library membership card.',
    concepts: 'Problem definition, user goals, data flow',
    example: ARCHITECTURE_DIAGRAM,
    build: 'Review what visitors do on Home and Membership pages',
    instructions:
      '1. Study the preview reference for the Library Management Website.\n2. Identify the two visitor goals: (a) check which books are currently available vs checked out, and (b) submit a membership registration (Name, Email, 10-digit Phone, Address).\n3. Trace the data flow: book catalogue data starts as a JavaScript array of objects in the browser, while membership registrations travel via `fetch()` POST to Express and are saved in MySQL (`library_management_db.members`).',
    input: 'Project brief and architecture diagram',
    expected: 'You can explain which data lives in the frontend array (books) and which data is saved in MySQL (members).',
    hints: [
      'Book cards are displayed dynamically from a JavaScript array.',
      'Membership applications must persist permanently in MySQL.',
      'Browser -> Express POST /api/members -> MySQL members table -> Confirmation JSON.',
    ],
    mistakes: 'Thinking phone numbers should be stored as a SQL INT (leading zeros and 10-digit limits break — always use VARCHAR!).',
    test: 'Explain why phone numbers are text (`VARCHAR`) rather than numbers in SQL.',
    check: [
      'Understood the Home book catalogue and Membership form goals',
      'Traced Browser -> Express -> MySQL architecture',
      'Noted why phone numbers use VARCHAR in MySQL',
    ],
    question: 'Why is `VARCHAR` safer than `INT` for storing phone numbers in MySQL?',
    lessons: '1,9,10',
  }),
  step({
    id: 'set2-02',
    phase: P1,
    title: 'Plan the pages',
    target: 'Page wireframe & data fields',
    why: 'Sketching both pages before coding avoids missing form fields or mismatched IDs later.',
    concepts: 'Information architecture, page navigation, data modeling',
    example: 'Home (index.html): Header + Welcome banner + Book Catalogue grid\nMembership (membership.html): Header + Registration Form (Name, Email, Phone, Address)',
    build: 'List every section, field, and data property needed across both pages',
    instructions:
      '1. Plan `index.html`: Library name, navigation links (Home, Membership), welcome intro, summary count of available books, and a `#book-list` container.\n2. Plan `membership.html`: Same navigation header, membership benefits note, and `<form id="membership-form">` with Name, Email, 10-digit Phone, and Address.\n3. Plan the book object shape: `{ id, title, author, category, available }` where `available` is a boolean (`true` or `false`).',
    input: 'Page sketch',
    expected: 'A clear list of both pages, their links, and the properties of a book object and a member record.',
    hints: [
      'Keep book availability as a boolean (`true`/`false`), not a string.',
      'Give every form input a unique `id` and matching `name`.',
      'Plan where validation messages and registration confirmation will appear.',
    ],
    mistakes: 'Mixing book fields and member fields on the same form.',
    test: 'Compare your plan against the required columns: name, email, phone, address.',
    check: [
      'Mapped index.html and membership.html sections',
      'Defined book object properties including boolean `available`',
      'Listed all 4 membership form fields',
    ],
    question: 'Why is `available: true` (boolean) cleaner than `available: "yes"` for conditional checks?',
    quiz: {
      prompt: 'Phase 1 Check: In SET 2, where are membership registrations permanently stored?',
      options: [
        'In a JavaScript variable inside frontend/script.js',
        'In the `members` table inside the local MySQL database `library_management_db`',
        'Inside frontend/style.css',
      ],
      answer: 1,
      explanation: 'Frontend JS variables reset on refresh; permanent membership registrations are validated by Express and saved in MySQL.',
    },
  }),

  // Phase 2 — HTML
  step({
    id: 'set2-03',
    phase: P2,
    title: 'Create the folder structure',
    target: 'library-management/ folder tree',
    why: 'Separating frontend, backend, and database keeps files tidy and ensures `.env` secrets stay out of browser folders.',
    concepts: 'Project folders, HTML5 document skeleton, script defer',
    example: 'library-management/\n  frontend/ (index.html, membership.html, style.css, script.js)\n  backend/  (server.js, package.json, .env.example)\n  database/ (schema.sql)',
    build: 'Create frontend/, backend/, and database/ directories and base HTML files',
    instructions:
      '1. Create `library-management/` (or extract the optional Starter Kit ZIP).\n2. Inside `frontend/`, create `index.html`, `membership.html`, `style.css`, and `script.js`.\n3. Inside `backend/`, prepare `server.js`, `package.json`, and `.env.example`; inside `database/`, prepare `schema.sql`.\n4. Add the HTML5 doctype, `<html lang="en">`, viewport meta tag, `<link rel="stylesheet" href="style.css">`, and `<script src="script.js" defer></script>` to both HTML files.',
    input: 'Workspace directory',
    expected: 'Both `index.html` and `membership.html` open in the browser with zero 404 or console errors.',
    hints: [
      'Use `defer` on `<script src="script.js" defer></script>` so the DOM loads before JS runs.',
      'Check spelling of `membership.html` carefully.',
      'Verify CSS and JS load in DevTools Network tab.',
    ],
    mistakes: 'Putting `<script src="script.js"></script>` in `<head>` without `defer`, causing `getElementById()` to return `null`.',
    test: 'Open both pages and check DevTools Console is completely clear.',
    check: [
      'Created frontend/, backend/, and database/ folders',
      'Linked style.css and script.js on both HTML pages',
      'Zero missing-file errors in DevTools',
    ],
    question: 'What does the `defer` attribute do on a `<script>` tag?',
  }),
  step({
    id: 'set2-04',
    phase: P2,
    title: 'Build the homepage HTML',
    target: 'frontend/index.html · header, nav & welcome hero',
    why: 'Semantic landmarks give readers and screen readers an immediate map of the library homepage.',
    concepts: '<header>, <nav>, <main>, <section>, <h1>, <footer>',
    example: '<header class="site-header">\n  <a class="brand" href="index.html">City Central Library</a>\n  <nav aria-label="Primary">\n    <ul class="nav-links">\n      <li><a href="index.html" aria-current="page">Home</a></li>\n      <li><a href="membership.html">Membership</a></li>\n    </ul>\n  </nav>\n</header>',
    build: 'Create the library header, welcome banner, and footer on index.html',
    instructions:
      '1. Add `<header>` with your library name and `<nav aria-label="Primary">` linking to `index.html` and `membership.html`.\n2. Inside `<main>`, add a welcome `<section class="hero">` with one `<h1>`, opening hours/welcome text, and a call-to-action link `"Become a Member"` pointing to `membership.html`.\n3. Add a `<footer>` at the bottom.',
    input: 'Library name and welcome text',
    expected: 'Browser renders the library navigation bar, welcome banner, and Become a Member link.',
    hints: [
      'Use `aria-current="page"` on the Home link in `index.html`.',
      'Copy the same header to `membership.html` with `aria-current="page"` on Membership.',
      'Use `<a>` for links between pages.',
    ],
    mistakes: 'Putting navigation links inside `<main>` instead of `<header><nav>`.',
    test: 'Click between Home and Membership links to verify both pages connect.',
    check: [
      'Semantic header and navigation added',
      'Welcome hero displays library name and intro',
      'Navigation links switch between Home and Membership',
    ],
    question: 'Why should both pages share the same header structure?',
  }),
  step({
    id: 'set2-05',
    phase: P2,
    title: 'Create the book catalogue structure',
    target: 'frontend/index.html · #book-summary & #book-list',
    why: 'Giving JavaScript a dedicated semantic container (`#book-list`) keeps your HTML clean and ready for dynamic rendering.',
    concepts: 'Container IDs, semantic <section>, accessible status summary',
    example: '<section class="catalogue" aria-labelledby="catalogue-heading">\n  <div class="catalogue-head">\n    <h2 id="catalogue-heading">Book Catalogue</h2>\n    <p id="book-summary" class="muted">Loading catalogue...</p>\n  </div>\n  <div id="book-list" class="book-grid"></div>\n</section>',
    build: 'Add the book catalogue section and empty grid container in index.html',
    instructions:
      '1. Below the welcome hero in `frontend/index.html`, add `<section class="catalogue">` with `<h2 id="catalogue-heading">Book Catalogue</h2>`.\n2. Add `<p id="book-summary"></p>` to display how many books are available.\n3. Add `<div id="book-list" class="book-grid"></div>` where JavaScript will render each book card.',
    input: 'index.html',
    expected: 'The homepage shows the Book Catalogue heading and summary placeholder ready for JS rendering.',
    hints: [
      'Double-check the exact IDs: `book-summary` and `book-list`.',
      'Keep `#book-list` empty in HTML because JavaScript will populate it in Step 09.',
      'Use `aria-labelledby` only when pointing to a real heading ID.',
    ],
    mistakes: 'Giving two different elements the same `id="book-list"`.',
    test: 'Verify `document.getElementById("book-list")` in DevTools Console returns the container element.',
    check: [
      'Catalogue section and heading added',
      '#book-summary and #book-list IDs exist once',
      'Structure is ready for CSS grid and JS cards',
    ],
    question: 'Why do we render book cards via JavaScript instead of hardcoding 20 HTML cards by hand?',
  }),

  // Phase 3 — CSS (Home & Book Cards)
  step({
    id: 'set2-06',
    phase: P3,
    title: 'Style the homepage',
    target: 'frontend/style.css · base layout, header & hero',
    why: 'Clean typography, warm library colors, and generous spacing make the catalogue pleasant to read on laptops and phones.',
    concepts: 'CSS custom properties, Flexbox header, responsive container',
    example: ':root { --bg: #faf8f5; --surface: #ffffff; --text: #1c1917; --accent: #0f766e; }\nbody { margin: 0; font-family: system-ui, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }\nmain { max-width: 1020px; margin: 0 auto; padding: 2rem 1.25rem; }',
    build: 'Style the library header, welcome hero, typography, and buttons',
    instructions:
      '1. Set `:root` colors (feel free to choose your own readable palette), `* { box-sizing: border-box; }`, and base body typography.\n2. Style `.site-header` and `.nav-links` with Flexbox, hover highlights, and `:focus-visible` outlines.\n3. Style `.hero` and `.btn-primary` with clear padding, rounded corners, and responsive media queries for small screens.',
    input: 'frontend/style.css',
    expected: 'The library homepage looks cohesive with clean spacing, readable text, and a clear Become a Member button.',
    hints: [
      'Check text contrast so light text is never placed on a light background.',
      'Add `@media (max-width: 640px)` so header links stack neatly on narrow phones.',
      'Keep button height at least 44px for easy tapping.',
    ],
    mistakes: 'Hardcoding dark backgrounds without updating text color, resulting in unreadable text.',
    test: 'View index.html at both 1280px and 360px widths.',
    check: [
      'Header and nav links aligned cleanly',
      'Hero banner and buttons styled with high contrast',
      'Responsive behavior works at 360px',
    ],
    question: 'How does CSS custom properties (`--accent`) help keep colors consistent across pages?',
  }),
  step({
    id: 'set2-07',
    phase: P3,
    title: 'Style book cards',
    target: 'frontend/style.css · .book-grid, .book-card & status badges',
    why: 'Status badges paired with clear text ("Available" vs "Checked Out") let readers immediately tell which books can be borrowed.',
    concepts: 'CSS Grid auto-fit, card elevation, non-color-only status badges',
    example: '.book-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; }\n.book-card { background: var(--surface); border: 1px solid #e7e5e4; border-radius: 12px; padding: 1.25rem; }\n.badge-available { background: #dcfce7; color: #166534; }\n.badge-out { background: #fee2e2; color: #991b1b; }',
    build: 'Style the responsive book grid, individual book cards, and availability badges',
    instructions:
      '1. Style `.book-grid` with `display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem;`.\n2. Style `.book-card` with padding, border, rounded corners, and subtle hover effect.\n3. Style `.badge` pills along with `.badge-available` (green tint) and `.badge-out` (red tint) so status is visually distinct in addition to its text label.',
    input: 'frontend/style.css',
    expected: 'Once JS renders cards in Step 09, they will appear in an even responsive grid with crisp status pills.',
    hints: [
      'Give `.badge` `display: inline-block; padding: 0.25rem 0.65rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600;`.',
      'Never rely on color alone — Step 10 will also display text ("Available" / "Checked Out").',
      'Use `minmax(230px, 1fr)` so cards automatically stack to 1 column on phones.',
    ],
    mistakes: 'Using fixed 3-column grids (`1fr 1fr 1fr`) that squash text on mobile devices.',
    test: 'Keep style.css saved; we will verify the cards visually right after Step 09.',
    check: [
      'Responsive CSS Grid created for .book-grid',
      'Book card padding, border, and typography styled',
      'Distinct .badge-available and .badge-out classes added',
    ],
    question: 'Why must availability badges include clear words ("Available") as well as green/red color?',
  }),

  // Phase 4 — JS Book Catalogue + Membership HTML/CSS/Validation
  step({
    id: 'set2-08',
    phase: P4,
    title: 'Create a JavaScript array of book objects',
    target: 'frontend/script.js · books array',
    why: 'Modeling each book as an object inside an array lets one loop render any number of books without repeating HTML.',
    concepts: 'Arrays of objects, booleans, data modeling',
    example: 'const books = [\n  { id: 1, title: "Clean Code Basics", author: "A. Mehta", category: "Programming", available: true },\n  { id: 2, title: "Stories of the River", author: "R. Sen", category: "Fiction", available: false },\n  { id: 3, title: "World Atlas Guide", author: "K. Rao", category: "Reference", available: true }\n];',
    build: 'Define an array of 6–8 sample books with title, author, category, and availability',
    instructions:
      '1. At the top of `frontend/script.js`, create `const books = [...]` containing 6–8 library books.\n2. Give each object `id`, `title`, `author`, `category`, and `available` (`true` or `false` — include at least 2 unavailable books so both states are tested!).\n3. Log `books.length` in the console to verify your array syntax.',
    input: '6–8 book objects',
    expected: 'Console prints the number of books with zero syntax errors.',
    hints: [
      'Put commas between properties and between objects.',
      'Use unquoted `true` and `false` for `available`.',
      'Later, an optional extension can load books from a MySQL `books` table.',
    ],
    mistakes: 'Writing `available: "false"` as a string — in JavaScript `"false"` is truthy!',
    test: 'Inspect `books[0]` in DevTools Console and check `typeof books[0].available === "boolean"`.',
    check: [
      'Created books array with 6–8 book objects',
      'Included both available (true) and checked out (false) books',
      'Verified zero syntax errors in console',
    ],
    question: 'Why does `if ("false")` evaluate to `true` in JavaScript?',
    lessons: '8,9',
  }),
  step({
    id: 'set2-09',
    phase: P4,
    title: 'Render book information using DOM',
    target: 'frontend/script.js · renderBooks()',
    why: 'DOM creation turns your JavaScript array into visible book cards safely using `document.createElement()` and `textContent`.',
    concepts: 'Loops, document.createElement(), textContent, appendChild()',
    example: 'function renderBooks(list) {\n  const container = document.getElementById("book-list");\n  if (!container) return;\n  container.textContent = "";\n  for (const book of list) {\n    const card = document.createElement("article");\n    card.className = "book-card";\n    const h3 = document.createElement("h3");\n    h3.textContent = book.title;\n    const author = document.createElement("p");\n    author.textContent = "Author: " + book.author;\n    card.append(h3, author);\n    container.appendChild(card);\n  }\n}',
    build: 'Write renderBooks(books) to display every book title, author, and category in #book-list',
    instructions:
      '1. Write `renderBooks(list)` in `frontend/script.js`.\n2. Guard with `if (!container) return;` so it runs cleanly on `membership.html` too.\n3. Loop over `list`, create `<article class="book-card">`, add `<h3>` for title, `<p>` for author, and `<p>` for category using `.textContent`.\n4. Call `renderBooks(books)` when `index.html` loads.',
    input: 'books array from Step 08',
    expected: 'Opening index.html displays a clean responsive grid of all your library books with titles and authors.',
    hints: [
      'Always clear `container.textContent = ""` before rendering so re-renders never duplicate cards.',
      'Using `createElement` + `textContent` is always safe against HTML injection.',
      'Add a guard `if (!container) return;` because `#book-list` does not exist on `membership.html`.',
    ],
    mistakes: 'Forgetting to call `container.appendChild(card)`, so cards are created in memory but never shown.',
    test: 'Add one extra book to `books`, refresh `index.html`, and confirm the new card appears automatically.',
    check: [
      'renderBooks() loops over books array',
      'Cards render safely using textContent',
      'Summary count updates accurately',
    ],
    question: 'Why is `if (!container) return;` important when index.html and membership.html share script.js?',
    lessons: '6,10',
  }),
  step({
    id: 'set2-10',
    phase: P4,
    title: 'Use conditions to show availability',
    target: 'frontend/script.js · conditional status badges & summary count',
    why: 'Conditionals turn boolean data (`true`/`false`) into clear human-readable labels and counts.',
    concepts: 'if/else or ternary operator, className toggling, counting in a loop',
    example: 'const badge = document.createElement("span");\nif (book.available) {\n  badge.className = "badge badge-available";\n  badge.textContent = "Available";\n} else {\n  badge.className = "badge badge-out";\n  badge.textContent = "Checked Out";\n}',
    build: 'Show Available vs Checked Out badges and display the available count in #book-summary',
    instructions:
      '1. Inside `renderBooks(list)`, create a `<span class="badge">` for each book.\n2. If `book.available` is `true`, set class `badge badge-available` and text `"Available"`; otherwise set `badge badge-out` and text `"Checked Out"`.\n3. Count how many books have `book.available === true` and update `#book-summary` (e.g., `"5 of 7 books currently available"`).',
    input: 'Mixed true/false books array',
    expected: 'Available books show a green "Available" pill, unavailable books show a red "Checked Out" pill, and the summary count matches.',
    hints: [
      'You can count available books with `list.filter((b) => b.available).length` or a counter variable inside the loop.',
      'Flip one book\'s `available` from `true` to `false` and refresh to confirm both badge and count update.',
      'Attach the badge to each card with `card.appendChild(badge)`.',
    ],
    mistakes: 'Writing `if (book.available = true)` (single `=` assignment instead of comparison).',
    test: 'Change one book\'s `available` property and reload to verify both the card badge and summary number change.',
    check: [
      'Available books display green Available pill',
      'Unavailable books display red Checked Out pill',
      '#book-summary shows accurate available / total count',
    ],
    question: 'What bug happens if you accidentally write `=` instead of `===` inside an `if` condition?',
    lessons: '5,6,10',
  }),
  step({
    id: 'set2-11',
    phase: P2,
    title: 'Create the membership form',
    target: 'frontend/membership.html · <form id="membership-form">',
    why: 'New library members need a clear, accessible registration form for their contact details.',
    concepts: 'Semantic HTML form, tel input with inputmode="numeric", textarea for address',
    example: '<form id="membership-form" novalidate>\n  <div class="field">\n    <label for="name">Full Name</label>\n    <input id="name" name="name" type="text" autocomplete="name" required maxlength="100">\n    <p id="name-error" class="field-error"></p>\n  </div>\n  <div class="field">\n    <label for="phone">Phone Number (10 digits)</label>\n    <input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" required maxlength="15">\n    <p id="phone-error" class="field-error"></p>\n  </div>\n  ...\n</form>',
    build: 'Build the membership registration form with Name, Email, Phone, and Address',
    instructions:
      '1. Open `frontend/membership.html` and add `<main>` with `<h1>Library Membership Registration</h1>`.\n2. Create `<form id="membership-form" novalidate>` with four labeled fields:\n   - Name (`id="name"`, `type="text"`, `autocomplete="name"`, `maxlength="100"`)\n   - Email (`id="email"`, `type="email"`, `autocomplete="email"`, `maxlength="150"`)\n   - Phone (`id="phone"`, `type="tel"`, `inputmode="numeric"`, `autocomplete="tel"`, `maxlength="15"` — NOT `type="number"`!)\n   - Address (`<textarea id="address" name="address" rows="3" autocomplete="street-address" required maxlength="300"></textarea>`)\n3. Add a `.field-error` paragraph under each field, `<button type="submit" id="register-btn">Register Membership</button>`, and `<p id="form-status" role="status" aria-live="polite"></p>`.',
    input: 'Four membership fields',
    expected: 'Opening membership.html displays a clean form with 4 labeled fields and a Register Membership button.',
    hints: [
      'Use `type="tel"` + `inputmode="numeric"` for phone numbers so leading zeros are never stripped and spinner arrows do not appear.',
      'Use `<textarea>` for addresses so multi-line addresses fit comfortably.',
      'Connect every `<label for="...">` to its input `id`.',
    ],
    mistakes: 'Using `<input type="number">` for phone numbers, which adds up/down arrows and breaks leading zeros.',
    test: 'Click each of the 4 labels on membership.html and confirm focus moves into the corresponding field.',
    check: [
      'All 4 fields (name, email, phone, address) added with matching labels',
      'Phone uses type="tel" and inputmode="numeric"',
      'Error containers and form-status region included',
    ],
    question: 'Why is `type="tel"` with `inputmode="numeric"` preferred over `type="number"` for phone numbers?',
    lessons: '12',
  }),
  step({
    id: 'set2-12',
    phase: P3,
    title: 'Style the membership form',
    target: 'frontend/style.css · form panel, inputs & error highlights',
    why: 'A calm single-column form with clear borders, spacing, and focus rings reduces user errors.',
    concepts: 'Single-column form layout, accessible focus outlines, error/success styles',
    example: '.form-card { max-width: 600px; background: var(--surface); border: 1px solid #e7e5e4; border-radius: 14px; padding: 1.75rem; }\n.field { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1.1rem; }\n.field input, .field textarea { width: 100%; font: inherit; font-size: max(1rem, 1em); padding: 0.75rem; border-radius: 8px; border: 1px solid #d6d3d1; }',
    build: 'Style the membership registration card, inputs, error messages, and confirmation box',
    instructions:
      '1. Add `.form-card`, `.field`, `.field-error`, `input[aria-invalid="true"]`, `.status-success`, and `.status-error` styles in `frontend/style.css`.\n2. Keep the form single-column (`max-width: 600px`) with clear vertical space between groups.\n3. Ensure focus outlines (`:focus-visible`) are clearly visible on every input and button.',
    input: 'frontend/membership.html',
    expected: 'The registration form looks polished, centered, and comfortable on both desktop and 360px mobile screens.',
    hints: [
      'Set `min-height: 44px` on inputs and submit button.',
      'Give `.field-error` clear text color (e.g. `#b91c1c`) and non-empty spacing.',
      'Test resizing to 360px width to verify no inputs overflow.',
    ],
    mistakes: 'Using very light gray borders on inputs that are hard to see against white backgrounds.',
    test: 'Tab through all 4 fields and the Register button on membership.html.',
    check: [
      'Single-column form card styled cleanly',
      'Inputs have legible font size and strong borders',
      'Invalid and status banners are clearly styled',
    ],
    question: 'Why are single-column forms easier to scan and complete than multi-column forms?',
  }),
  step({
    id: 'set2-13',
    phase: P4,
    title: 'Explain submit events',
    target: 'frontend/script.js · membershipForm submit listener',
    why: 'Handling the form\'s `submit` event lets JavaScript intercept submission, validate all 4 fields, and later send JSON to Express without reloading the page.',
    concepts: 'addEventListener("submit"), event.preventDefault()',
    example: 'const membershipForm = document.getElementById("membership-form");\nif (membershipForm) {\n  membershipForm.addEventListener("submit", (event) => {\n    event.preventDefault();\n    console.log("Membership submit caught!");\n  });\n}',
    build: 'Attach a submit listener to #membership-form and prevent page reload',
    instructions:
      '1. Select `#membership-form` in `frontend/script.js`.\n2. Guard with `if (membershipForm)` so `index.html` stays error-free.\n3. Add a `submit` event listener that calls `event.preventDefault()` and logs `"Membership submit caught!"`.',
    input: 'Submit button click or Enter key in membership.html',
    expected: 'Page does not refresh; console prints `"Membership submit caught!"`.',
    hints: [
      'Call `event.preventDefault()` before anything else.',
      'Test both clicking the button and pressing Enter inside an input.',
      'Check `index.html` still loads with zero console errors.',
    ],
    mistakes: 'Forgetting `if (membershipForm)` and crashing `index.html` with `Cannot read properties of null`.',
    test: 'Open both pages and verify zero console errors on either.',
    check: [
      'Submit listener attached with null guard',
      'event.preventDefault() stops page refresh',
      'Works on both button click and Enter key',
    ],
    question: 'What error occurs if you call `.addEventListener()` on an element that does not exist on the current page?',
    lessons: '11,12',
  }),
  step({
    id: 'set2-14',
    phase: P4,
    title: 'Read form values',
    target: 'frontend/script.js · reading & trimming 4 member fields',
    why: 'Trimming input strings ensures accidental leading/trailing spaces never break validation or pollute database rows.',
    concepts: '.value, .trim(), object literals',
    example: 'const member = {\n  name: document.getElementById("name").value.trim(),\n  email: document.getElementById("email").value.trim(),\n  phone: document.getElementById("phone").value.trim(),\n  address: document.getElementById("address").value.trim(),\n};',
    build: 'Read and trim name, email, phone, and address inside the submit listener',
    instructions:
      '1. Inside the submit handler, read `.value.trim()` from `#name`, `#email`, `#phone`, and `#address`.\n2. Combine them into a `member` object.\n3. Log `member` in the console to verify every field reads accurately.',
    input: 'Sample member details with extra spaces',
    expected: 'Console displays the clean trimmed `{ name, email, phone, address }` object.',
    hints: [
      'Keep `phone` as a string (never `Number(phone)` which drops leading zeros!).',
      'Double-check all four IDs match `membership.html`.',
      'Test typing only spaces in Address to confirm `.trim()` produces `""`.',
    ],
    mistakes: 'Converting `phone` with `parseInt()` or `Number()`, which corrupts phone numbers starting with `0`.',
    test: 'Enter `0987654321` in Phone and verify console shows `"0987654321"` as a string.',
    check: [
      'All 4 fields read inside submit handler',
      'All values trimmed with .trim()',
      'Phone stays a string',
    ],
    question: 'Why must we keep `phone` as a string instead of calling `Number(phone)`?',
    lessons: '3,9,12',
  }),
  step({
    id: 'set2-15',
    phase: P4,
    title: 'Validate required fields',
    target: 'frontend/script.js · validateMember()',
    why: 'Checking that every required field is present and within safe length limits gives instant guidance to applicants.',
    concepts: 'Pure validation function, conditionals, length bounds',
    example: 'function validateMember({ name, email, phone, address }) {\n  const errors = {};\n  if (!name) errors.name = "Full name is required.";\n  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";\n  if (!address) errors.address = "Address is required.";\n  else if (address.length > 300) errors.address = "Address must be 300 characters or fewer.";\n  return errors;\n}',
    build: 'Write validateMember() checking required fields and maximum lengths',
    instructions:
      '1. Create `validateMember({ name, email, phone, address })` returning an `errors` object.\n2. Require non-empty `name` (<= 100), `email` (<= 150), `phone`, and `address` (<= 300).\n3. Call `validateMember(member)` inside your submit listener.',
    input: 'Empty form submission',
    expected: 'Returns errors for all four missing fields.',
    hints: [
      'Check each field independently with separate `if` statements (not `else if` across different fields!).',
      'Return the `errors` object at the end of the function.',
      'Check `Object.keys(errors).length > 0` to know if submission should stop.',
    ],
    mistakes: 'Using `else if` between name and address, so only one error shows at a time.',
    test: 'Log `validateMember({ name: "", email: "", phone: "", address: "" })` and verify 4 keys exist.',
    check: [
      'All 4 fields checked for empty values',
      'Length limits added for name and address',
      'Returns an errors object mapping field names to messages',
    ],
    question: 'Why do we use independent `if` blocks for each field instead of `if / else if`?',
  }),
  step({
    id: 'set2-16',
    phase: P4,
    title: 'Validate a 10-digit phone number',
    target: 'frontend/script.js · 10-digit phone rule',
    why: 'Library staff need a valid 10-digit phone number to notify members when reserved books arrive.',
    concepts: 'Regex pattern `/^\\d{10}$/`, digits-only validation',
    example: 'const PHONE_PATTERN = /^\\d{10}$/;\nif (!phone) {\n  errors.phone = "Phone number is required.";\n} else if (!PHONE_PATTERN.test(phone)) {\n  errors.phone = "Enter an exact 10-digit phone number (digits only, e.g. 9876543210).";\n}',
    build: 'Add strict 10-digit phone validation to validateMember()',
    instructions:
      '1. Define `const PHONE_PATTERN = /^\\d{10}$/;` (`^` start, `\\d{10}` exactly 10 digits 0–9, `$` end).\n2. Reject empty phone, fewer than 10 digits (`12345`), more than 10 digits (`12345678901`), or letters (`98765abcde`).\n3. Provide a clear example in the error message.',
    input: '"12345", "98765abcde", "9876543210"',
    expected: '"12345" and "98765abcde" fail; "9876543210" passes.',
    hints: [
      '`^` and `$` are essential — without them, `/\\d{10}/` would accept `"abc1234567890xyz"`!',
      'Keep phone as a string so `"0123456789"` also counts as 10 digits.',
      'Check empty first so empty input gives a "required" message.',
    ],
    mistakes: 'Forgetting `^` and `$`, allowing 12-digit numbers or letters around 10 digits to slip through.',
    test: 'Test 9 digits, 10 digits, 11 digits, and letters in the Phone field.',
    check: [
      'Rejects fewer or more than 10 digits',
      'Rejects letters or symbols',
      'Accepts valid 10-digit numbers including leading zero',
    ],
    question: 'Why are `^` and `$` critical in `/^\\d{10}$/`?',
  }),
  step({
    id: 'set2-17',
    phase: P4,
    title: 'Validate the email address',
    target: 'frontend/script.js · email format validation',
    why: 'Valid email addresses allow the library to send membership confirmations and return reminders.',
    concepts: 'Email pattern validation, length bounds',
    example: 'const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nif (!email) {\n  errors.email = "Email address is required.";\n} else if (email.length > 150 || !EMAIL_PATTERN.test(email)) {\n  errors.email = "Enter a valid email like reader@example.com.";\n}',
    build: 'Add email validation to validateMember()',
    instructions:
      '1. Define `EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`.\n2. Check empty email, length > 150, and `!EMAIL_PATTERN.test(email)`.\n3. Test invalid strings like `"reader"`, `"reader@"`, and `"reader@library"` before testing `"reader@example.com"`.',
    input: 'Invalid and valid email examples',
    expected: 'Malformed emails produce a clear error; valid emails pass.',
    hints: [
      'Always test an email with spaces inside like `"a b@example.com"` — `[^\\s@]+` rejects spaces.',
      'Check max length 150 to match `VARCHAR(150)` in MySQL.',
      'Keep the error text friendly and concrete.',
    ],
    mistakes: 'Checking only `email.includes("@")` without requiring a domain and dot.',
    test: 'Test `"abc"`, `"abc@def"`, and `"meera@example.com"`.',
    check: [
      'Empty and malformed emails rejected',
      'Length limit 150 enforced',
      'Valid emails accepted',
    ],
    question: 'Why does `[^\\s@]+` reject spaces inside an email address?',
  }),
  step({
    id: 'set2-18',
    phase: P4,
    title: 'Display form errors',
    target: 'frontend/script.js · showMemberErrors() & clearing on input',
    why: 'Showing field-level errors directly below each input and focusing the first error makes fixing mistakes effortless.',
    concepts: 'DOM textContent, aria-invalid, focus(), input event cleanup',
    example: 'function showErrors(errors) {\n  let firstBad = null;\n  for (const field of ["name", "email", "phone", "address"]) {\n    const input = document.getElementById(field);\n    const errEl = document.getElementById(field + "-error");\n    const msg = errors[field] || "";\n    errEl.textContent = msg;\n    input.setAttribute("aria-invalid", msg ? "true" : "false");\n    if (msg && !firstBad) firstBad = input;\n  }\n  if (firstBad) firstBad.focus();\n}',
    build: 'Render validation errors in the DOM, focus the first error, and clear errors as the user edits',
    instructions:
      '1. Write `showErrors(errors)` for `["name", "email", "phone", "address"]`.\n2. Update each error element with `.textContent` and set `aria-invalid` on each input.\n3. Focus the first invalid field when validation fails and show a summary note in `#form-status`.\n4. Add an `input` event listener on `#membership-form` to clear that field\'s error as soon as the user starts fixing it.',
    input: 'Submit blank form, then fix each field',
    expected: 'All 4 error messages appear cleanly, cursor jumps to Name, and editing clears each error.',
    hints: [
      'Never use `innerHTML` for user or error text when `textContent` works.',
      'Use `event.target.id` inside the form\'s `input` listener to find the matching `-error` element.',
      'Clear `#form-status` when starting a new submission.',
    ],
    mistakes: 'Leaving `aria-invalid="true"` stuck on a field after the user fixes it.',
    test: 'Submit invalid values -> confirm red borders + text messages -> fix all 4 -> errors disappear.',
    check: [
      'Errors display under each invalid field via textContent',
      'First invalid field receives keyboard focus',
      'Editing clears stale field errors',
    ],
    question: 'Why do we move focus to the first invalid field after a failed submit?',
    lessons: '10,11,12',
    quiz: {
      prompt: 'Phase 4 Check: Which DOM property should you use to read what a user typed into `<input id="phone">`?',
      options: [
        'phoneInput.textContent',
        'phoneInput.value',
        'phoneInput.innerHTML',
      ],
      answer: 1,
      explanation: 'Form controls (`<input>`, `<textarea>`, `<select>`) store user input in their `.value` property.',
    },
  }),

  // Phase 5 — Node.js, Express and MySQL
  step({
    id: 'set2-19',
    phase: P5,
    title: 'Explain the backend data flow',
    target: 'Full-stack architecture review',
    why: 'Understanding every step from clicking "Register Membership" to seeing a new row in MySQL makes debugging dramatically easier.',
    concepts: 'HTTP POST, REST endpoint, JSON payload, MySQL persistence',
    example: 'membership.html (Browser)\n  -> fetch("http://localhost:3001/api/members", { method: "POST", body: JSON })\n  -> backend/server.js (Express validates again)\n  -> MySQL library_management_db.members (INSERT)\n  -> HTTP 201 JSON confirmation -> Browser',
    build: 'Trace the complete membership registration request/response lifecycle',
    instructions:
      '1. Review the 5 hops: Browser form -> JSON `fetch()` POST -> Express `/api/members` -> MySQL `library_management_db.members` -> HTTP 201 JSON reply.\n2. Notice we can run Set 2\'s backend on port `3001` (or `3000` if Set 1 is stopped) via `PORT` in `backend/.env`.\n3. Confirm: browser JavaScript NEVER connects to MySQL and NEVER stores database passwords.',
    input: 'Architecture flow',
    expected: 'You can describe what happens when a member clicks Register and what happens if the server rejects bad data.',
    hints: [
      'Each student project runs its own local backend and its own local MySQL database.',
      'HTTP 201 means a new member record was created; HTTP 400 means invalid input.',
      'Credentials live exclusively in `backend/.env`.',
    ],
    mistakes: 'Expecting static hosting (like Cloudflare Pages) to run `backend/server.js` automatically.',
    test: 'Draw or recite the flow from `membership.html` to `library_management_db.members`.',
    check: [
      'Understood POST /api/members request/response cycle',
      'Understood localhost port configuration via .env',
      'Confirmed secrets stay strictly on the backend',
    ],
    question: 'Why does each project use its own separate database (`library_management_db`)?',
  }),
  step({
    id: 'set2-20',
    phase: P5,
    title: 'Set up Node.js and Express',
    target: 'backend/package.json & backend/server.js',
    why: 'Express handles HTTP routing, JSON parsing, and CORS headers cleanly with just a few lines of code.',
    concepts: 'Node.js, npm install, Express server, CORS, express.json()',
    example: 'cd backend\nnode -v && npm -v\nnpm init -y\nnpm install express mysql2 dotenv cors',
    build: 'Initialize backend/package.json, install dependencies, and start Express with /api/health',
    instructions:
      '1. Confirm Node.js LTS is installed (`node -v`, `npm -v`).\n2. Inside `library-management/backend`, run `npm init -y` (or inspect the starter `package.json`) and install `express mysql2 dotenv cors`.\n3. Copy `backend/.env.example` to `backend/.env` and set your local MySQL password and `ALLOWED_ORIGIN`.\n4. In `backend/server.js`, load `dotenv`, configure explicit `cors({ origin: ... })`, add `express.json({ limit: "16kb" })`, add `GET /api/health`, and start `app.listen(PORT)`.\n5. Run `npm start` and test `http://localhost:3001/api/health` in the browser.',
    input: 'Terminal in backend/',
    expected: 'Server prints listening URL and `/api/health` returns JSON `{ "ok": true }`.',
    hints: [
      'Add `"start": "node server.js"` to `package.json`.',
      'Add a JSON parse error middleware so broken JSON returns HTTP 400 cleanly.',
      'If port 3001 is busy, pick any free port in `.env` and match it in `frontend/script.js`.',
    ],
    mistakes: 'Running `node server.js` from the parent folder instead of inside `backend/`, causing `.env` not to load.',
    test: 'Open http://localhost:3001/api/health in a browser tab.',
    check: [
      'Installed express, mysql2, dotenv, cors in backend/',
      'Configured explicit CORS and express.json()',
      'GET /api/health responds with JSON',
    ],
    question: 'Why do we pass `{ limit: "16kb" }` to `express.json()`?',
  }),
  step({
    id: 'set2-21',
    phase: P5,
    title: 'Create the MySQL database',
    target: 'database/schema.sql · CREATE DATABASE library_management_db',
    why: 'Creating `library_management_db` gives your library project its own isolated storage space in local MySQL.',
    concepts: 'MySQL Community Server setup, CREATE DATABASE, USE',
    example: 'CREATE DATABASE IF NOT EXISTS library_management_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_unicode_ci;\nUSE library_management_db;',
    build: 'Create library_management_db in local MySQL',
    instructions:
      '1. Ensure your local MySQL 8.x service is running (Windows Services: `MySQL80`; macOS: `brew services start mysql`; Linux: `sudo systemctl start mysql`).\n2. Open `database/schema.sql` and add `CREATE DATABASE IF NOT EXISTS library_management_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;` and `USE library_management_db;`.\n3. Run the script in MySQL Workbench or `mysql -u root -p < database/schema.sql`.',
    input: 'database/schema.sql',
    expected: '`SHOW DATABASES;` lists `library_management_db`.',
    hints: [
      'Use `127.0.0.1` as `DB_HOST` in `backend/.env`.',
      'If you see `Access denied`, verify `DB_USER` and `DB_PASSWORD` in `.env`.',
      'Keep `DB_NAME=library_management_db` in `.env`.',
    ],
    mistakes: 'Forgetting to run the SQL script and later seeing `ER_BAD_DB_ERROR: Unknown database`.',
    test: 'Run `SHOW DATABASES;` in MySQL Workbench or CLI.',
    check: [
      'Local MySQL service running',
      'library_management_db created in MySQL',
      'backend/.env points to library_management_db',
    ],
    question: 'What MySQL error do you see if `DB_NAME` in `.env` does not exist yet?',
  }),
  step({
    id: 'set2-22',
    phase: P5,
    title: 'Create the members table',
    target: 'database/schema.sql · members table (VARCHAR phone)',
    why: 'Defining the `members` table with exact column types prevents corrupted phone numbers and missing fields.',
    concepts: 'CREATE TABLE, VARCHAR for phone numbers, NOT NULL, TIMESTAMP',
    example: 'CREATE TABLE IF NOT EXISTS members (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(150) NOT NULL,\n  phone VARCHAR(15) NOT NULL,\n  address VARCHAR(300) NOT NULL,\n  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
    build: 'Create the members table with id, name, email, phone (VARCHAR), address, and created_at',
    instructions:
      '1. Add the `CREATE TABLE IF NOT EXISTS members (...)` statement to `database/schema.sql`.\n2. Notice `phone` uses `VARCHAR(15) NOT NULL` — NEVER `INT` or `BIGINT`.\n3. Execute `database/schema.sql` in MySQL and inspect it with `DESCRIBE library_management_db.members;`.',
    input: 'database/schema.sql',
    expected: '`DESCRIBE members;` shows all 6 columns with `phone` typed as `varchar(15)`.',
    hints: [
      'VARCHAR preserves leading zeros (like `0987654321`) and never overflows 32-bit integers.',
      'Remember `DEFAULT CURRENT_TIMESTAMP` on `created_at`.',
      'Verify every column name matches what `server.js` will insert.',
    ],
    mistakes: 'Using `INT` for `phone` — a 10-digit phone like `9876543210` exceeds MySQL\'s signed INT max (`2147483647`) and causes an out-of-range error!',
    test: 'Run `DESCRIBE library_management_db.members;` and verify `phone` is `varchar(15)`.',
    check: [
      'members table created with all 6 required columns',
      'phone column uses VARCHAR, not INT',
      'DESCRIBE confirms table schema',
    ],
    question: 'Why does inserting `9876543210` into a MySQL `INT` column fail?',
  }),
  step({
    id: 'set2-23',
    phase: P5,
    title: 'Create the POST /api/members endpoint',
    target: 'backend/server.js · mysql2/promise pool & POST /api/members',
    why: 'Connecting Express to MySQL with `mysql2/promise` enables asynchronous database queries inside route handlers.',
    concepts: 'mysql2/promise createPool, async Express routes, HTTP status codes',
    example: 'const mysql = require("mysql2/promise");\nconst pool = mysql.createPool({\n  host: process.env.DB_HOST || "127.0.0.1",\n  port: Number(process.env.DB_PORT) || 3306,\n  user: process.env.DB_USER,\n  password: process.env.DB_PASSWORD,\n  database: process.env.DB_NAME || "library_management_db",\n});\napp.post("/api/members", async (req, res) => { ... });',
    build: 'Add the MySQL connection pool and POST /api/members route to server.js',
    instructions:
      '1. Import `mysql2/promise` and initialize `pool` using `.env` variables.\n2. Update `/api/health` to run `await pool.execute("SELECT 1")` so you can immediately verify database connectivity.\n3. Add `app.post("/api/members", async (req, res) => { ... })`.',
    input: 'Running MySQL + Express server',
    expected: 'GET `/api/health` returns `{ ok: true, database: "connected" }`.',
    hints: [
      'Ensure `.env` has your actual local MySQL credentials.',
      'Check `require("dotenv").config()` is at the very top of `server.js`.',
      'Handle connection errors safely with HTTP 503 on `/api/health`.',
    ],
    mistakes: 'Forgetting to restart `npm start` after changing `.env` or `server.js`.',
    test: 'Visit `http://localhost:3001/api/health` and confirm `"database": "connected"`.',
    check: [
      'mysql2/promise pool reads from process.env',
      '/api/health verifies MySQL connection',
      'POST /api/members route registered',
    ],
    question: 'Why must `require("dotenv").config()` run BEFORE `mysql.createPool(...)`?',
  }),
  step({
    id: 'set2-24',
    phase: P5,
    title: 'Validate membership details server-side',
    target: 'backend/server.js · server validation for name, email, phone, address',
    why: 'Server-side validation guarantees no malformed emails, 5-digit phone numbers, or empty fields can ever reach `members`.',
    concepts: 'Server validation, typeof guards, HTTP 400 Bad Request',
    example: 'const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";\nconst email = typeof req.body?.email === "string" ? req.body.email.trim() : "";\nconst phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";\nconst address = typeof req.body?.address === "string" ? req.body.address.trim() : "";\nif (!/^\\d{10}$/.test(phone)) details.phone = "Phone must be exactly 10 digits.";',
    build: 'Repeat every required, email, 10-digit phone, and length validation check in POST /api/members',
    instructions:
      '1. Extract `name`, `email`, `phone`, and `address` as trimmed strings safely.\n2. Validate: `name` (1–100 chars), `email` (valid format, <= 150 chars), `phone` (exact `/^\\d{10}$/`), `address` (1–300 chars).\n3. Return `res.status(400).json({ error: "Please correct the highlighted fields.", details })` if any check fails.',
    input: 'Invalid POST /api/members request (e.g. phone: "123")',
    expected: 'Express rejects the request with HTTP 400 and structured field errors without inserting into MySQL.',
    hints: [
      'Check `typeof req.body?.phone === "string"` so numeric or missing fields never crash `.trim()`.',
      'Return immediately on validation failure.',
      'Keep field keys in `details` matching the HTML input IDs (`name`, `email`, `phone`, `address`).',
    ],
    mistakes: 'Validating only in `frontend/script.js` and skipping checks in `server.js`.',
    test: 'Send a direct POST with `{ "name": "Test", "email": "bad", "phone": "123", "address": "" }` and verify HTTP 400.',
    check: [
      'All 4 fields type-checked and trimmed on server',
      'Exact 10-digit phone and email rules enforced',
      'Invalid requests return HTTP 400 with details',
    ],
    question: 'Why do we match the keys in server `details` (`name`, `email`, `phone`, `address`) with the frontend input IDs?',
  }),
  step({
    id: 'set2-25',
    phase: P5,
    title: 'Save membership details using parameterized SQL',
    target: 'backend/server.js · parameterized INSERT INTO members',
    why: 'Parameterized queries with `?` placeholders prevent SQL injection and cleanly store addresses containing quotes or punctuation.',
    concepts: 'SQL INSERT, parameterized queries, HTTP 201 Created, safe error handling',
    example: 'const [result] = await pool.execute(\n  "INSERT INTO members (name, email, phone, address) VALUES (?, ?, ?, ?)",\n  [name, email, phone, address]\n);\nreturn res.status(201).json({\n  id: result.insertId,\n  message: "Membership registered! Welcome to City Central Library."\n});',
    build: 'Insert validated member rows with pool.execute() and return HTTP 201 JSON',
    instructions:
      '1. Execute `pool.execute("INSERT INTO members (name, email, phone, address) VALUES (?, ?, ?, ?)", [name, email, phone, address])`.\n2. Return HTTP `201` with `{ id: result.insertId, message: "Membership registered! Welcome to City Central Library." }`.\n3. Wrap the query in `try/catch`, logging the internal error code on the server and returning HTTP `500` with a safe generic message to the browser.',
    input: 'Valid member payload',
    expected: 'HTTP 201 returned and a new row appears in `library_management_db.members`.',
    hints: [
      'Ensure the 4 `?` placeholders match the exact order `[name, email, phone, address]`.',
      'Never expose `err.sqlMessage` or database credentials in API responses.',
      'Test an address with commas and quotes like `22 St. Mary\'s Road, Block B`.',
    ],
    mistakes: 'Passing values in the wrong array order (e.g. putting `address` where `phone` belongs).',
    test: 'Send a valid POST and run `SELECT * FROM library_management_db.members;` in MySQL.',
    check: [
      'Parameterized INSERT uses 4 ? placeholders',
      'Returns HTTP 201 with new member ID',
      'Server catch block hides internal SQL stack traces',
    ],
    question: 'Why must server `catch` blocks NOT send raw `err.message` back to the browser?',
    quiz: {
      prompt: 'Phase 5 Check: Which HTTP status code best indicates that a new membership row was successfully created in MySQL?',
      options: ['200 OK or 201 Created (specifically 201 Created)', '400 Bad Request', '404 Not Found'],
      answer: 0,
      explanation: 'HTTP 201 Created specifically tells the client that a new resource was created on the server.',
    },
  }),

  // Phase 6 — Integration and testing
  step({
    id: 'set2-26',
    phase: P6,
    title: 'Connect the frontend form using fetch()',
    target: 'frontend/script.js · async submit handler with fetch()',
    why: 'Connecting `membership.html` to `POST /api/members` turns your static registration page into a real full-stack feature.',
    concepts: 'async/await, fetch() POST, JSON.stringify(), double-submit prevention',
    example: 'const API_BASE = "http://localhost:3001";\nregisterBtn.disabled = true;\nconst response = await fetch(`${API_BASE}/api/members`, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(member),\n});',
    build: 'Send validated membership forms to POST /api/members with fetch()',
    instructions:
      '1. Make the `#membership-form` submit listener `async`.\n2. Run `validateMember(member)` first; if errors exist, render them and return.\n3. Disable `#register-btn` and show `"Submitting registration..."` while waiting.\n4. Call `await fetch("http://localhost:3001/api/members", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(member) })`.\n5. Re-enable `#register-btn` inside `finally`.',
    input: 'Filled membership form',
    expected: 'DevTools Network tab shows POST `/api/members` with status 201 and JSON response.',
    hints: [
      'Verify `API_BASE` port matches `PORT` in `backend/.env`.',
      'Check `ALLOWED_ORIGIN` in `backend/.env` matches your Live Server URL.',
      'Keep `registerBtn.disabled = false` inside `finally` so errors never lock the button.',
    ],
    mistakes: 'Opening `membership.html` as `file://` while CORS expects `http://127.0.0.1:5500` — serve the frontend with VS Code Live Server.',
    test: 'Submit a valid registration and observe the 201 response in DevTools Network.',
    check: [
      'fetch() sends JSON POST to /api/members',
      'Button disables during flight and re-enables in finally',
      'CORS works cleanly from local frontend server',
    ],
    question: 'Why does serving `frontend/` via Live Server (`http://127.0.0.1:5500`) work better with CORS than double-clicking `index.html` (`file://`)?',
    lessons: '17,18,19',
  }),
  step({
    id: 'set2-27',
    phase: P6,
    title: 'Display registration confirmation',
    target: 'frontend/script.js · success & error UI states',
    why: 'Clear confirmation (including the new member ID) reassures readers that their registration succeeded, while clear error guidance helps recover from issues.',
    concepts: 'Response status handling, form.reset(), accessible status announcements',
    example: 'const data = await response.json();\nif (!response.ok) {\n  if (data.details) showErrors(data.details);\n  setStatus(data.error || "Registration failed.", "error");\n  return;\n}\nmembershipForm.reset();\nsetStatus(`${data.message} (Member #${data.id})`, "success");',
    build: 'Display confirmation with member ID on success and preserve input on errors',
    instructions:
      '1. Parse `const data = await response.json()`.\n2. If `!response.ok`, render `data.details` (if present) and show `data.error` in `#form-status` with `.status-error`.\n3. If `response.ok`, call `membershipForm.reset()`, clear field errors, and show confirmation including `Member #${data.id}` with `.status-success`.\n4. In `catch`, show `"Could not connect to the library server. Ensure backend is running."` without clearing the user\'s typed inputs.',
    input: 'Success, 400 error, and server-stopped states',
    expected: 'Valid registration resets form and shows Member ID; errors keep user input intact.',
    hints: [
      'Use `.textContent` for `#form-status` — never `innerHTML`.',
      'Verify `#form-status` has `role="status"` and `aria-live="polite"`.',
      'Test stopping the server to confirm the offline message works.',
    ],
    mistakes: 'Forgetting to handle `catch` when the Express server is turned off, leaving an unhandled Promise rejection.',
    test: 'Test both server online (success) and server offline (friendly error + data preserved).',
    check: [
      'Confirmation shows member ID and resets form',
      'Server 400 errors display field details',
      'Offline failure preserves form text and explains next step',
    ],
    question: 'Why should an error banner stay polite and actionable instead of saying only "Error"?',
  }),
  step({
    id: 'set2-28',
    phase: P6,
    title: 'Test valid and invalid registrations',
    target: 'Browser + direct API edge-case testing',
    why: 'Testing boundary cases catches subtle bugs before anyone else encounters them.',
    concepts: 'Boundary testing, client vs server validation testing, responsive QA',
    example: 'Test matrix:\n1. Valid member with leading-zero phone (0987654321) -> 201\n2. 9-digit phone (987654321) -> rejected\n3. Letters in phone (98765abcde) -> rejected\n4. Invalid email (meera@) -> rejected\n5. Direct curl/PowerShell bad POST -> 400 from server',
    build: 'Test valid, invalid, leading-zero phone, offline, and mobile cases',
    instructions:
      '1. Submit a valid registration with a normal phone (`9876543210`) and another with a leading zero (`0123456789`).\n2. Test invalid cases: blank fields, 9-digit phone, 11-digit phone, letters in phone, invalid email.\n3. Send an invalid POST directly to `http://localhost:3001/api/members` (bypassing browser JS) and confirm Express returns HTTP 400.\n4. Check Home book catalogue and Membership form at 360px mobile width.',
    input: 'All test cases from TEST_CASES.md',
    expected: 'All valid registrations succeed with HTTP 201; every invalid case is blocked on both client and server.',
    hints: [
      'Verify `"0123456789"` still has its leading `0` in MySQL!',
      'Check double-clicking Register does not send two requests.',
      'Check book availability badges remain clear at 360px.',
    ],
    mistakes: 'Only testing one happy-path submission and skipping phone boundary cases.',
    test: 'Walk through every case in TEST_CASES.md and note pass/fail.',
    check: [
      'Leading-zero 10-digit phone saved accurately',
      'All invalid phones and emails rejected client + server',
      'Responsive 360px layout verified on both pages',
    ],
    question: 'What did testing `"0123456789"` prove about your JavaScript and SQL data types?',
  }),
  step({
    id: 'set2-29',
    phase: P6,
    title: 'Verify database records',
    target: 'MySQL Workbench / CLI · SELECT query',
    why: 'Checking the actual database rows proves persistence works beyond browser memory.',
    concepts: 'SQL SELECT, ORDER BY, data inspection',
    example: 'SELECT id, name, email, phone, address, created_at\nFROM library_management_db.members\nORDER BY id DESC;',
    build: 'Query library_management_db.members and verify saved records',
    instructions:
      '1. Open MySQL Workbench or `mysql -u root -p`.\n2. Run `SELECT id, name, email, phone, address, created_at FROM library_management_db.members ORDER BY id DESC;`.\n3. Confirm every valid test registration appears with exact trimmed values and timestamps, and zero invalid submissions were saved.',
    input: 'MySQL query',
    expected: 'Every valid member row appears with exact 10-digit VARCHAR phone and timestamp.',
    hints: [
      'Look closely at `phone` to verify leading zeros were preserved.',
      'Confirm `created_at` was populated automatically by MySQL.',
      'Refresh your browser and confirm book cards still render while DB rows stay intact.',
    ],
    mistakes: 'Checking the wrong database (e.g. `portfolio_db` instead of `library_management_db`).',
    test: 'Run `SELECT COUNT(*) FROM library_management_db.members;` and verify it matches your valid test runs.',
    check: [
      'Queried library_management_db.members',
      'Confirmed valid records and timestamps persisted',
      'Confirmed invalid records were never inserted',
    ],
    question: 'How does `ORDER BY id DESC` help when inspecting your newest test submissions?',
  }),
  step({
    id: 'set2-30',
    phase: P6,
    title: 'Complete and review',
    target: 'Final project review & submission',
    why: 'A structured final check ensures your project is clean, secure, and ready for teacher feedback.',
    concepts: 'Security hygiene, optional extensions, walkthrough',
    example: 'Exclude before zipping:\n- backend/node_modules/\n- backend/.env (keep backend/.env.example)',
    build: 'Complete the review checklist, exclude secrets/node_modules, and submit for feedback',
    instructions:
      '1. Review your entire project: Home book catalogue (JS array + DOM + availability conditions) and Membership registration (HTML + CSS + JS validation + Express + MySQL).\n2. Confirm `backend/.env` and `backend/node_modules/` are NOT inside your submission ZIP.\n3. Optionally explore an extension: category filter buttons on the book catalogue, search-by-title box, or a separate MySQL `books` table with `GET /api/books`.\n4. Submit your clean ZIP or screenshots below for teacher review.',
    input: 'Completed Library Management Website',
    expected: 'A clean, working library website with dynamic book catalogue and MySQL-backed membership registration.',
    hints: [
      'Keep `database/schema.sql` and `backend/.env.example` in your ZIP.',
      'Test extracting your ZIP into a fresh folder if you want to be 100% sure nothing is missing.',
      'Be ready to explain how `renderBooks()` and `POST /api/members` work.',
    ],
    mistakes: 'Leaving real MySQL passwords in `.env` inside the uploaded ZIP.',
    test: 'Verify ZIP contents contain frontend/, backend/ (without .env or node_modules), database/schema.sql, and README.md.',
    check: [
      'Dynamic book catalogue renders with Available / Checked Out badges',
      'Membership form validates 10-digit phone and email client + server',
      'Valid records verified in library_management_db.members',
      'Submission ZIP excludes .env and node_modules',
    ],
    question: 'How would you extend this project later to load books from MySQL instead of a frontend array?',
    quiz: {
      prompt: 'Phase 6 Check: Why do we store books in a JavaScript array initially while storing members in MySQL?',
      options: [
        'Because MySQL cannot store book titles',
        'To practise DOM rendering from arrays of objects first, while using MySQL for real user-submitted records (with a books table as an optional extension)',
        'Because JavaScript arrays survive clearing browser data permanently across users',
      ],
      answer: 1,
      explanation: 'This builds directly on your array-of-objects + DOM knowledge while introducing full-stack persistence cleanly for membership registrations.',
    },
  }),
];

const teacherSolution = `# Teacher Reference Solution — SET 2: Library Management Website
# Private instructor reference (never exposed to students unless explicitly released after an attempt).

## 1. database/schema.sql
CREATE DATABASE IF NOT EXISTS library_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE library_management_db;

CREATE TABLE IF NOT EXISTS members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  address VARCHAR(300) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

## 2. backend/server.js (Key Reference Implementation)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500")
  .split(",").map((s) => s.trim()).filter(Boolean);

app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));
app.use(express.json({ limit: "16kb" }));
app.use((err, _req, res, next) => {
  if (err && err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body." });
  next(err);
});

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "library_management_db",
  waitForConnections: true,
  connectionLimit: 10,
});

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const PHONE_RE = /^\\d{10}$/;

app.get("/api/health", async (_req, res) => {
  try {
    await pool.execute("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, error: "Database unavailable." });
  }
});

app.post("/api/members", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  const address = typeof req.body?.address === "string" ? req.body.address.trim() : "";

  const details = {};
  if (!name) details.name = "Full name is required.";
  else if (name.length > 100) details.name = "Name must be 100 characters or fewer.";
  if (!email) details.email = "Email is required.";
  else if (email.length > 150 || !EMAIL_RE.test(email)) details.email = "Enter a valid email address.";
  if (!phone) details.phone = "Phone number is required.";
  else if (!PHONE_RE.test(phone)) details.phone = "Phone number must be exactly 10 digits.";
  if (!address) details.address = "Address is required.";
  else if (address.length > 300) details.address = "Address must be 300 characters or fewer.";

  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: "Please correct the invalid fields.", details });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO members (name, email, phone, address) VALUES (?, ?, ?, ?)",
      [name, email, phone, address]
    );
    return res.status(201).json({
      id: result.insertId,
      message: "Membership registered! Welcome to City Central Library.",
    });
  } catch (err) {
    console.error("POST /api/members failed:", err.code || err.message);
    return res.status(500).json({ error: "Unable to complete registration right now." });
  }
});

app.listen(PORT, () => console.log(\`Library Management backend listening on http://localhost:\${PORT}\`));

## 3. Full runnable teacher reference files
Available in repository under: teacher-solutions/set2-library-management/
`;

export const set2LibraryMgmt = {
  key: 'set2-library-mgmt',
  brief: {
    title: 'SET 2 — Library Management Website',
    description:
      'Build a Library Management Website that dynamically renders a book catalogue with availability status from JavaScript objects and stores new library membership registrations in a local MySQL database via Node.js and Express.',
    difficulty: 'Intermediate (Full-Stack Set 2 of 5)',
    technologies: 'HTML, CSS, Vanilla JavaScript, Node.js, Express, MySQL (mysql2)',
    preview: 'library-mgmt',
    collection: V3_COLLECTION,
    sequence: '2',
    prerequisiteProject: 'SET 1 — Personal Portfolio Website',
    lockPrerequisite: 'false',
    objectives:
      'Render a dynamic book catalogue using arrays of objects, DOM creation, and conditional availability badges; validate 10-digit phone numbers (stored as VARCHAR) and emails on both client and server; persist library members in MySQL.',
    prerequisites:
      'HTML, CSS, JavaScript variables, arrays, objects, loops, conditionals, functions, and basic DOM updates. All event handling, form validation, Express, and MySQL concepts are taught step by step inside this project.',
    software: 'VS Code, modern browser with DevTools, Node.js LTS (v20+), and local MySQL Community Server 8.x',
    folder:
      'library-management/\n  frontend/\n    index.html · membership.html\n    style.css · script.js\n  backend/\n    server.js · package.json · .env.example\n  database/\n    schema.sql\n  README.md',
    architecture: ARCHITECTURE_DIAGRAM + '\n\n' + ARCHITECTURE_EXPLAINED,
    setup: LOCAL_SETUP_GUIDE,
    troubleshooting: COMMON_ERRORS_GUIDE,
    sample:
      'Member registration example:\nName: Meera Nair\nEmail: meera@example.com\nPhone: 9876543210\nAddress: 42 Park Avenue, Bengaluru',
    expected:
      'A responsive library homepage rendering book cards with Available / Checked Out pills and live count, plus a membership form that validates all 4 fields and saves records into `library_management_db.members` with VARCHAR phone storage.',
    design:
      'Clean header with Home and Membership links. Welcome hero + Book Catalogue grid with clear Available (green) and Checked Out (red) status badges. Single-column Membership registration card. Customize palette freely.',
    tests:
      '1. Book catalogue renders all sample books with accurate Available / Checked Out badges and count.\n2. Valid member registration -> HTTP 201 + Member ID confirmation + row in `library_management_db.members`.\n3. Leading-zero phone (`0123456789`) -> saved verbatim as VARCHAR without dropping the leading zero.\n4. 9-digit, 11-digit, or alphabetic phone -> rejected client & server (HTTP 400).\n5. Invalid email or empty address -> rejected client & server (HTTP 400).\n6. Offline backend -> friendly error message; form inputs preserved.\n7. Mobile width (360px) -> cards stack cleanly with no horizontal overflow.',
    improvements:
      'Optional extensions after completing Step 30:\n• Add a live search box or "Show Available Only" filter button on the book catalogue.\n• Create a separate `books` table in MySQL and load books via `GET /api/books`.\n• Add a phone formatting preview while typing.',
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
