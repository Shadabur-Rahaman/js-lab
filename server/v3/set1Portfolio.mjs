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
    id: 'set1-01',
    phase: P1,
    title: 'Understand a portfolio website',
    target: 'README.md · Architecture & Page Plan',
    why: 'Before writing any code, engineers clarify who visits the website, what pages exist, and where submitted data travels. A personal portfolio introduces your skills and lets visitors send you a message that is saved permanently in a database.',
    concepts: 'Web pages, frontend vs backend roles, full-stack data flow',
    example: ARCHITECTURE_DIAGRAM,
    build: 'Map the 3 pages and full-stack request flow',
    instructions:
      '1. Study the preview reference for the Personal Portfolio Website.\n2. Write down the 3 core areas: Home (hero intro + skills), About (background, education, skills, interests, optional project cards), and Contact (Name, Email, Message form).\n3. Trace the full-stack architecture diagram: Browser -> JavaScript fetch() -> HTTP POST -> Node.js/Express -> MySQL (portfolio_db.contact_messages) -> JSON response -> Browser confirmation.\n4. Note why the browser never connects directly to MySQL: anyone can read browser code, so database passwords must stay on the server.',
    input: 'Project brief and architecture diagram',
    expected: 'You can explain in plain English what each page shows and how a contact message travels from the form to MySQL.',
    hints: [
      'List what a visitor sees on Home, About, and Contact.',
      'Separate visual display (HTML/CSS), browser interaction (JS), server validation (Express), and storage (MySQL).',
      'Browser sends JSON to POST /api/contact -> Express validates -> MySQL INSERTs row -> Express replies 201 JSON.',
    ],
    mistakes: 'Thinking a static HTML form automatically saves messages to a database without a backend server.',
    test: 'Explain all 5 hops of the architecture diagram aloud without looking.',
    check: [
      'Identified Home, About, and Contact sections/pages',
      'Understood why database passwords never belong in frontend JavaScript',
      'Traced how a contact message reaches MySQL',
    ],
    question: 'Why does the browser send contact data to Node.js/Express instead of directly to MySQL?',
    lessons: '1,10',
    quiz: {
      prompt: 'Phase 1 Check: In our portfolio full-stack architecture, which component validates incoming contact messages before inserting them into MySQL?',
      options: [
        'CSS stylesheet',
        'Node.js + Express backend server',
        'The HTML <form> tag alone',
      ],
      answer: 1,
      explanation: 'The browser validates for quick user feedback, and the Node.js + Express backend always re-validates before running parameterized SQL against MySQL.',
    },
  }),

  // Phase 2 — HTML
  step({
    id: 'set1-02',
    phase: P2,
    title: 'Create project files',
    target: 'personal-portfolio/ folder structure',
    why: 'Keeping frontend, backend, and database files in separate folders prevents accidental leaks of server secrets and mirrors real software projects.',
    concepts: 'Project directory organization, HTML5 doctype, linking files',
    example: 'personal-portfolio/\n  frontend/ (index.html, about.html, contact.html, style.css, script.js)\n  backend/  (server.js, package.json, .env.example)\n  database/ (schema.sql)',
    build: 'Create the project folders and HTML starter files',
    instructions:
      '1. Create a folder named `personal-portfolio` (or extract the optional Starter Kit ZIP).\n2. Inside it, create three subfolders: `frontend`, `backend`, and `database`.\n3. Inside `frontend/`, create `index.html`, `about.html`, `contact.html`, `style.css`, and `script.js`.\n4. Add the HTML5 skeleton (`<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="UTF-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0">`, `<title>`, and `<link rel="stylesheet" href="style.css">`) to each HTML file.',
    input: 'Empty workspace folder',
    expected: 'Opening frontend/index.html in the browser displays a clean blank page with your portfolio title in the browser tab and zero console errors.',
    hints: [
      'Keep filenames lowercase with no spaces.',
      'Place <link rel="stylesheet" href="style.css"> inside <head>.',
      'Place <script src="script.js" defer></script> in <head> or right before </body>.',
    ],
    mistakes: 'Putting style.css in the parent folder while linking href="style.css" inside frontend/index.html.',
    test: 'Open DevTools -> Network tab and refresh index.html; style.css and script.js should load with status 200.',
    check: [
      'Created frontend/, backend/, and database/ folders',
      'Added valid HTML5 doctype and viewport meta tag',
      'Linked style.css and script.js without 404 errors',
    ],
    question: 'Why should frontend and backend code live in separate folders?',
  }),
  step({
    id: 'set1-03',
    phase: P2,
    title: 'Build the navigation bar',
    target: 'frontend/index.html · <header> and <nav>',
    why: 'A semantic navigation bar lets visitors move predictably between Home, About, and Contact using either a mouse or keyboard.',
    concepts: 'Semantic <header>, <nav>, <ul>, <li>, <a>, aria-current="page"',
    example: '<header class="site-header">\n  <a class="brand" href="index.html">Aarav Sharma</a>\n  <nav aria-label="Primary">\n    <ul class="nav-links">\n      <li><a href="index.html" aria-current="page">Home</a></li>\n      <li><a href="about.html">About</a></li>\n      <li><a href="contact.html">Contact</a></li>\n    </ul>\n  </nav>\n</header>',
    build: 'Add the top navigation bar to all three pages',
    instructions:
      '1. Inside `<body>` of `index.html`, add a `<header>` containing your name/brand link and a `<nav aria-label="Primary">`.\n2. Add a `<ul>` with links to `index.html` (Home), `about.html` (About), and `contact.html` (Contact).\n3. Copy the same header into `about.html` and `contact.html`, moving `aria-current="page"` to the active link on each page.',
    input: 'Three HTML pages',
    expected: 'Clicking Home, About, and Contact in the browser switches smoothly between all three pages.',
    hints: [
      'Use <a> for page links and <ul>/<li> for link lists.',
      'Mark the current page link with aria-current="page".',
      'Verify every href matches the exact filename (case-sensitive on Linux/web servers).',
    ],
    mistakes: 'Using buttons or onclick attributes instead of native <a href="..."> links for navigation.',
    test: 'Click every nav link from every page and confirm no "File not found" error appears.',
    check: [
      'Semantic <header> and <nav> added on all 3 pages',
      'Home, About, and Contact links work in every direction',
      'Active page marked with aria-current="page"',
    ],
    question: 'Why do we use <nav> and <ul> instead of plain <div> tags for navigation links?',
  }),
  step({
    id: 'set1-04',
    phase: P2,
    title: 'Create the homepage',
    target: 'frontend/index.html · <main> hero section',
    why: 'Your homepage hero answers two questions within seconds: who you are and what you build.',
    concepts: 'Semantic <main>, <section>, single <h1>, call-to-action link',
    example: '<main>\n  <section class="hero">\n    <p class="eyebrow">Full-Stack Web Learner</p>\n    <h1>Hi, I am Aarav Sharma</h1>\n    <p class="lead">I build clean, accessible web apps with HTML, CSS, JavaScript, Node.js and MySQL.</p>\n    <a class="btn-primary" href="contact.html">Get in Touch</a>\n  </section>\n</main>',
    build: 'Write the homepage hero introduction inside <main>',
    instructions:
      '1. Below `<header>` in `index.html`, add one `<main>` landmark.\n2. Create a `<section class="hero">` containing a short role label, one `<h1>` with your name, a 2-sentence introduction paragraph, and action links to `about.html` and `contact.html`.\n3. Add a `<footer>` at the bottom of the page with your name and year.',
    input: 'Your real name and short bio',
    expected: 'The browser displays your name as the main heading, your introduction, and working links to About and Contact.',
    hints: [
      'Use exactly one <h1> per HTML page for clear heading hierarchy.',
      'Write a real 2-sentence introduction instead of Lorem Ipsum.',
      'Place <footer> outside <main>.',
    ],
    mistakes: 'Putting multiple <h1> tags on one page or placing the hero outside <main>.',
    test: 'Open index.html and confirm the hero heading, bio, button links, and footer are visible.',
    check: [
      'Single <h1> displays your name',
      'Short introduction explains what you learn and build',
      'Call-to-action link opens contact.html',
    ],
    question: 'Why should each HTML page have only one <main> element and one primary <h1>?',
  }),
  step({
    id: 'set1-05',
    phase: P2,
    title: 'Create the About section',
    target: 'frontend/about.html · background, education & interests',
    why: 'Visitors and teachers look at an About page to understand your background, education, interests, and past work.',
    concepts: 'Heading hierarchy (<h1> -> <h2> -> <h3>), <article> cards, lists',
    example: '<section class="about-grid">\n  <article class="card">\n    <h2>Education</h2>\n    <p>Computer Science Student · Learning Full-Stack Web Development</p>\n  </article>\n  <article class="card">\n    <h2>Interests</h2>\n    <ul><li>Web Interfaces</li><li>Databases</li><li>Problem Solving</li></ul>\n  </article>\n</section>',
    build: 'Build the About page with background, education, interests and optional project cards',
    instructions:
      '1. Open `frontend/about.html` and add `<main>` with `<h1>About Me</h1>`.\n2. Add sections for your **Background**, **Education**, **Interests**, and **Featured Projects** (2–3 `<article class="card">` items describing practice projects you have built or plan to build).\n3. Keep headings sequential: `<h1>` -> `<h2>` -> `<h3>` (do not skip levels).',
    input: 'Your background, education, interests, and 2–3 project ideas',
    expected: 'Navigating to About shows clearly organized Background, Education, Interests, and Project cards.',
    hints: [
      'Use <article> for self-contained project cards.',
      'Use <ul> for lists of interests.',
      'Check heading order: h1 for page title, h2 for sections, h3 for individual project titles.',
    ],
    mistakes: 'Skipping from <h1> directly to <h4> just to get smaller text (use CSS for font size instead).',
    test: 'Open about.html in the browser and inspect the heading outline.',
    check: [
      'Background and education sections added',
      'Interests listed inside <ul>',
      'Optional project cards added with clean h1->h2->h3 hierarchy',
    ],
    question: 'When should you use <article> versus <section>?',
  }),
  step({
    id: 'set1-06',
    phase: P2,
    title: 'Add the skills list',
    target: 'frontend/index.html & frontend/about.html · skills list',
    why: 'Grouping skills into clear lists lets visitors quickly scan your technical strengths.',
    concepts: 'Semantic <ul> lists, reusable CSS classes',
    example: '<section class="skills">\n  <h2>Skills</h2>\n  <ul class="skill-list">\n    <li>HTML5 Semantics</li>\n    <li>CSS Flexbox & Grid</li>\n    <li>JavaScript & DOM</li>\n    <li>Node.js & Express</li>\n    <li>MySQL Basics</li>\n  </ul>\n</section>',
    build: 'Add a structured skills section to Home and About',
    instructions:
      '1. In `frontend/index.html` below the hero section, add `<section class="skills">` with `<h2>Skills</h2>` and `<ul class="skill-list">`.\n2. List 6–8 skills you are learning (HTML, CSS, JavaScript, DOM, Node.js, Express, MySQL, Git).\n3. Also include a short skills summary on `about.html`.',
    input: '6–8 technical skills',
    expected: 'Both the homepage and About page show a clean bulleted list of your skills ready for styling.',
    hints: [
      'Use <ul> and <li> so screen readers announce the exact number of skills.',
      'Give the list a class like `skill-list` so CSS can lay it out as pills or cards later.',
      'Keep each skill concise (2–4 words).',
    ],
    mistakes: 'Writing all skills inside one paragraph separated by commas instead of a list.',
    test: 'Refresh index.html and confirm every skill appears inside the Skills section.',
    check: [
      'Skills section added to index.html',
      'Skills rendered as semantic <ul>/<li> items',
      'Skills also summarized on about.html',
    ],
    question: 'Why is a <ul> better than separate <span> tags for a list of skills?',
  }),
  step({
    id: 'set1-07',
    phase: P2,
    title: 'Create the Contact page',
    target: 'frontend/contact.html · <form id="contact-form">',
    why: 'A well-labeled HTML form is the foundation for accessible input collection, validation, and backend submission.',
    concepts: '<form>, <label for="...">, <input>, <textarea>, <button type="submit">, aria-live',
    example: '<form id="contact-form" novalidate>\n  <div class="field">\n    <label for="name">Name</label>\n    <input id="name" name="name" type="text" autocomplete="name" required maxlength="100">\n    <p id="name-error" class="field-error"></p>\n  </div>\n  ...\n  <button type="submit" id="submit-btn">Send Message</button>\n  <p id="form-status" role="status" aria-live="polite"></p>\n</form>',
    build: 'Build the accessible contact form with Name, Email, Message, error slots, and status area',
    instructions:
      '1. Open `frontend/contact.html` and add `<main>` with `<h1>Contact Me</h1>` and a short helper note.\n2. Create `<form id="contact-form" novalidate>` containing:\n   - Name (`<input id="name" name="name" type="text" autocomplete="name" required maxlength="100">`) + `<p id="name-error" class="field-error"></p>`\n   - Email (`<input id="email" name="email" type="email" autocomplete="email" required maxlength="150">`) + `<p id="email-error" class="field-error"></p>`\n   - Message (`<textarea id="message" name="message" rows="5" required maxlength="1000"></textarea>`) + `<p id="message-error" class="field-error"></p>`\n3. Add `<button type="submit" id="submit-btn">Send Message</button>` and `<p id="form-status" role="status" aria-live="polite"></p>`.',
    input: 'Contact form fields: name, email, message',
    expected: 'Opening contact.html shows three clearly labeled inputs, a submit button, and clicking any label focuses its matching input.',
    hints: [
      'Match every <label for="..."> with the exact input id.',
      'Add name="..." to every input and textarea.',
      'Include autocomplete="name" and autocomplete="email" for accessibility.',
    ],
    mistakes: 'Using placeholder text instead of a visible <label>, or forgetting the `for` attribute.',
    test: 'Click each label ("Name", "Email", "Message") and verify the cursor jumps into the matching input box.',
    check: [
      'Form has id="contact-form" and name/email/message fields',
      'Every input has a matching <label for="...">',
      'Dedicated field error paragraphs and form status area added',
    ],
    question: 'Why should placeholder text never replace a visible <label>?',
    lessons: '12',
    quiz: {
      prompt: 'Phase 2 Check: Which HTML attribute connects a <label> element to a specific <input>?',
      options: [
        'The placeholder attribute',
        'The label\'s `for` attribute matching the input\'s `id`',
        'The input\'s `class` attribute',
      ],
      answer: 1,
      explanation: 'Matching `<label for="email">` with `<input id="email">` links them programmatically for screen readers and expands the clickable area.',
    },
  }),

  // Phase 3 — CSS
  step({
    id: 'set1-08',
    phase: P3,
    title: 'Style the navigation bar',
    target: 'frontend/style.css · .site-header & .nav-links',
    why: 'Flexbox aligns your brand name on the left and navigation links cleanly in a horizontal row with comfortable spacing.',
    concepts: 'CSS custom properties (:root), box-sizing, Flexbox, hover & focus-visible states',
    example: ':root { --bg: #f8fafc; --surface: #ffffff; --text: #0f172a; --accent: #2563eb; }\n* { box-sizing: border-box; }\n.site-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: var(--surface); border-bottom: 1px solid #e2e8f0; }\n.nav-links { display: flex; gap: 1rem; list-style: none; margin: 0; padding: 0; }',
    build: 'Define your color palette and style the header and navigation links',
    instructions:
      '1. At the top of `frontend/style.css`, define CSS custom properties (`:root`) for background, surface, text, muted text, border, accent, success, and error colors.\n2. Set `* { box-sizing: border-box; }` and clean body typography (`font-family: system-ui, sans-serif; line-height: 1.6;`).\n3. Style `.site-header` and `.nav-links` with Flexbox, remove list bullets, add link padding, hover color, `:focus-visible` outline, and highlight `[aria-current="page"]`.',
    input: 'Your chosen color palette (design freedom encouraged)',
    expected: 'The header sits cleanly at the top with brand left, nav links right, and the active page visually highlighted.',
    hints: [
      'Use `list-style: none` on `.nav-links` to remove bullet dots.',
      'Keep contrast high between text and background.',
      'Style `a:focus-visible` with a clear 2px outline for keyboard users.',
    ],
    mistakes: 'Removing focus outlines with `outline: none` without adding a visible replacement.',
    test: 'Press Tab repeatedly across the header and confirm every link shows a clear focus ring.',
    check: [
      'Color variables and base typography set',
      'Flexbox aligns brand and navigation links cleanly',
      'Hover, focus-visible, and current-page styles work',
    ],
    question: 'What does `box-sizing: border-box` prevent when you add padding and borders?',
  }),
  step({
    id: 'set1-09',
    phase: P3,
    title: 'Style the hero section',
    target: 'frontend/style.css · .hero & buttons',
    why: 'Typography scale, generous whitespace, and clear button contrast make the homepage inviting and readable.',
    concepts: 'Container max-width, clamp() typography, button styling, border-radius',
    example: 'main { max-width: 960px; margin: 0 auto; padding: 2rem 1.25rem; }\n.hero { padding: 3rem 2rem; border-radius: 16px; background: var(--surface); border: 1px solid #e2e8f0; }\n.hero h1 { font-size: clamp(2rem, 5vw, 3rem); margin: 0.5rem 0; }',
    build: 'Style the centered page container, hero card, and primary/secondary buttons',
    instructions:
      '1. Center `<main>` with `max-width: 960px; margin: 0 auto; padding: 2rem 1.25rem;`.\n2. Style `.hero` with generous padding, subtle border, rounded corners, and clear heading/lead text spacing.\n3. Style `.btn-primary` and `.btn-secondary` with comfortable tap height (`min-height: 44px`), hover transitions, and high text contrast.',
    input: 'index.html hero markup',
    expected: 'The homepage hero looks balanced and centered with a readable heading and standout action buttons.',
    hints: [
      'Use `clamp(2rem, 5vw, 3rem)` so the heading scales smoothly on mobile and desktop.',
      'Use `display: inline-flex; align-items: center;` on button links.',
      'Feel free to customize colors to match your personal style.',
    ],
    mistakes: 'Using fixed pixel widths like `width: 900px` that overflow small phone screens.',
    test: 'View index.html at 1280px desktop width and inspect spacing and readability.',
    check: [
      'Main content centered with max-width',
      'Hero card has balanced typography and spacing',
      'Buttons have clear hover and focus-visible states',
    ],
    question: 'Why is `max-width: 960px` better than `width: 960px`?',
  }),
  step({
    id: 'set1-10',
    phase: P3,
    title: 'Style the skills, About and Contact form sections',
    target: 'frontend/style.css · .skill-list, .card & form styles',
    why: 'Clean grids, cards, and well-spaced form inputs reduce friction and make validation messages immediately noticeable.',
    concepts: 'CSS Grid, card spacing, form control styling, error/success states',
    example: '.skill-list { display: flex; flex-wrap: wrap; gap: 0.75rem; list-style: none; padding: 0; }\n.skill-list li { padding: 0.5rem 0.9rem; border-radius: 999px; background: #eff6ff; color: #1d4ed8; font-weight: 600; }\n.field { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1.1rem; }',
    build: 'Style skill badges, About cards, and the Contact form controls',
    instructions:
      '1. Style `.skill-list` with `display: flex; flex-wrap: wrap; gap: 0.75rem;` so skill pills wrap neatly.\n2. Style `.about-grid` using CSS Grid (`grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))`) and `.card` panels.\n3. Style `#contact-form` inputs and `<textarea>` with `width: 100%; font: inherit; font-size: max(1rem, 1em); padding: 0.75rem; border-radius: 8px; border: 1px solid #cbd5e1;`.\n4. Style `.field-error` in a high-contrast red with text icon support and `.status-success` / `.status-error` banners.',
    input: 'index.html, about.html, contact.html',
    expected: 'Skill pills wrap cleanly, About cards sit in a responsive grid, and the Contact form looks neat and inviting.',
    hints: [
      'Set `font: inherit` on inputs and buttons so they match the body font.',
      'Ensure error messages use clear text, not color alone.',
      'Use `aria-invalid="true"` selector (`input[aria-invalid="true"]`) to highlight invalid borders.',
    ],
    mistakes: 'Forgetting `font-size: max(1rem, 1em)` on inputs (small fonts cause unwanted auto-zoom on mobile Safari).',
    test: 'Visit all three pages and verify cards, pills, and form controls look consistent.',
    check: [
      'Skill pills wrap cleanly on all pages',
      'About cards use responsive CSS Grid',
      'Contact form inputs, labels, and error slots are styled clearly',
    ],
    question: 'Why should error states show visible text messages in addition to a red border?',
  }),
  step({
    id: 'set1-11',
    phase: P3,
    title: 'Make the layout responsive',
    target: 'frontend/style.css · @media (max-width: 640px)',
    why: 'Most visitors open portfolio links on phones. Media queries ensure nothing clips or triggers horizontal scrolling.',
    concepts: 'CSS @media queries, responsive Flexbox wrapping, mobile tap targets',
    example: '@media (max-width: 640px) {\n  .site-header { flex-direction: column; align-items: flex-start; gap: 0.75rem; }\n  .hero { padding: 1.75rem 1.25rem; }\n  .btn-primary { width: 100%; justify-content: center; }\n}',
    build: 'Add mobile media queries and test at 360px viewport width',
    instructions:
      '1. Add a `@media (max-width: 640px)` block at the bottom of `frontend/style.css`.\n2. Stack `.site-header` vertically on narrow screens so brand and nav links never collide.\n3. Reduce large desktop padding and make full-width submit/action buttons easy to tap.\n4. Open browser DevTools -> Toggle Device Toolbar and test Home, About, and Contact at 360px width.',
    input: 'All 3 pages at 360px and 1280px',
    expected: 'Zero horizontal scrollbar at 360px width; header, cards, and contact form remain clean and legible.',
    hints: [
      'Test at 360px width in DevTools.',
      'Use `overflow-wrap: anywhere` if long URLs or emails appear.',
      'Ensure buttons have at least 44px height on touch screens.',
    ],
    mistakes: 'Only testing on a wide laptop monitor and missing overlapping header links on phones.',
    test: 'Inspect `document.documentElement.scrollWidth <= window.innerWidth` in console at 360px width.',
    check: [
      'Media query added for narrow screens',
      'Header and buttons adapt cleanly at 360px',
      'No horizontal overflow on any of the 3 pages',
    ],
    question: 'How can you quickly check in DevTools whether your page works on a mobile phone?',
    quiz: {
      prompt: 'Phase 3 Check: Which CSS rule helps a grid of cards automatically fit desktop and mobile screens without overflowing?',
      options: [
        'grid-template-columns: 400px 400px 400px;',
        'grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
        'position: fixed; width: 1200px;',
      ],
      answer: 1,
      explanation: 'repeat(auto-fit, minmax(240px, 1fr)) automatically creates as many columns as fit and stacks to 1 column on phones.',
    },
  }),

  // Phase 4 — JavaScript and DOM
  step({
    id: 'set1-12',
    phase: P4,
    title: 'Introduce JavaScript event handling',
    target: 'frontend/script.js · addEventListener & preventDefault',
    why: 'Until now you may have only updated the DOM on page load. Events let your code react when a user clicks a button or submits a form — and `event.preventDefault()` stops the browser from reloading the page before JavaScript runs.',
    concepts: 'DOM events, addEventListener("submit", ...), event.preventDefault()',
    example: 'const contactForm = document.getElementById("contact-form");\nif (contactForm) {\n  contactForm.addEventListener("submit", (event) => {\n    event.preventDefault();\n    console.log("Form submit intercepted!");\n  });\n}',
    build: 'Attach a submit event listener to the contact form and prevent default reload',
    instructions:
      '1. Why it is needed: By default, submitting an HTML form refreshes the page and wipes your JavaScript state.\n2. Syntax: `element.addEventListener("eventName", handlerFunction)`.\n3. In `frontend/script.js`, select `#contact-form` with `document.getElementById("contact-form")`.\n4. Guard with `if (contactForm)` so `script.js` does not throw errors on `index.html` or `about.html` where the form does not exist.\n5. Inside the `submit` listener, call `event.preventDefault()` and log `"Form submit intercepted!"`.',
    input: 'Click "Send Message" on contact.html',
    expected: 'The page does NOT reload, and the browser console prints "Form submit intercepted!".',
    hints: [
      'Always wrap page-specific form code in `if (contactForm) { ... }`.',
      'Pass `event` as the parameter to the listener callback.',
      'Call `event.preventDefault()` as the first line inside the listener.',
    ],
    mistakes: 'Listening to `click` on the submit button instead of `submit` on the `<form>` (that misses pressing Enter inside an input).',
    test: 'Open contact.html, press Enter in the Name box or click Send Message, and confirm the console logs without reloading.',
    check: [
      'Selected #contact-form safely with null guard',
      'Attached submit event via addEventListener',
      'Called event.preventDefault() and verified no reload',
    ],
    question: 'Why should we listen for the "submit" event on the <form> rather than "click" on the button?',
    lessons: '10,11',
  }),
  step({
    id: 'set1-13',
    phase: P4,
    title: 'Read the contact form values',
    target: 'frontend/script.js · .value and .trim()',
    why: 'Before validating or sending data, JavaScript must read what the user typed using `.value` and remove accidental leading/trailing spaces using `.trim()`.',
    concepts: 'Reading input .value, String.prototype.trim(), bundling data into an object',
    example: 'const nameValue = document.getElementById("name").value.trim();\nconst emailValue = document.getElementById("email").value.trim();\nconst messageValue = document.getElementById("message").value.trim();\nconsole.log({ name: nameValue, email: emailValue, message: messageValue });',
    build: 'Read and trim Name, Email, and Message values on submit',
    instructions:
      '1. Select `#name`, `#email`, and `#message`.\n2. Inside the `submit` handler, read `.value.trim()` for each field and store them in an object `{ name, email, message }`.\n3. Log the object to the console to verify spaces around inputs are removed cleanly.',
    input: 'Name: "  Aarav  ", Email: " aarav@example.com ", Message: " Hello! "',
    expected: 'Console prints `{ name: "Aarav", email: "aarav@example.com", message: "Hello!" }` with extra spaces trimmed.',
    hints: [
      'Input elements hold their current text in `.value`, NOT `.textContent`.',
      'Call `.trim()` so `"   "` becomes `""` (empty).',
      'Verify each element ID matches contact.html.',
    ],
    mistakes: 'Reading `.value` once when the page first loads (outside the submit handler) — it will always be empty!',
    test: 'Type spaces around your name and email, click Send Message, and inspect the trimmed object in the console.',
    check: [
      'Values are read inside the submit handler',
      'String .trim() removes surrounding whitespace',
      'Console shows the structured payload object',
    ],
    question: 'What bug happens if you read `nameInput.value` at the top of script.js instead of inside the submit handler?',
    lessons: '3,9,12',
  }),
  step({
    id: 'set1-14',
    phase: P4,
    title: 'Validate required fields',
    target: 'frontend/script.js · validateContactForm()',
    why: 'Empty or excessively long submissions waste server requests and frustrate users if not caught immediately with clear guidance.',
    concepts: 'Functions, conditionals, string length limits, collecting field errors in an object',
    example: 'function validateContact({ name, email, message }) {\n  const errors = {};\n  if (!name) errors.name = "Please enter your name.";\n  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";\n  if (!message) errors.message = "Please enter a message.";\n  else if (message.length > 1000) errors.message = "Message must be 1000 characters or fewer.";\n  return errors;\n}',
    build: 'Write a reusable validation function for required fields and length limits',
    instructions:
      '1. Write a pure function `validateContact({ name, email, message })` that returns an `errors` object.\n2. Reject empty `name` (max 100 chars), empty `email` (max 150 chars), and empty `message` (max 1000 chars).\n3. Remember: because `.trim()` ran first, spaces-only input like `"   "` is caught as empty.',
    input: '{ name: "   ", email: "", message: "" }',
    expected: 'validateContact returns an object with helpful error messages for name, email, and message.',
    hints: [
      'Keep validation in its own function so it is easy to read and test.',
      'Check `Object.keys(errors).length === 0` to see if the form is valid.',
      'Add reasonable max lengths matching the database column limits.',
    ],
    mistakes: 'Forgetting to return the `errors` object or returning early after checking only the first field.',
    test: 'Submit an empty form and confirm errors are generated for all three fields.',
    check: [
      'Empty name, email, and message are rejected',
      'Spaces-only values are rejected',
      'Reasonable length limits are enforced',
    ],
    question: 'Why is collecting all field errors in an object better than stopping at the first error?',
    lessons: '5,7,12',
  }),
  step({
    id: 'set1-15',
    phase: P4,
    title: 'Validate the email address',
    target: 'frontend/script.js · email format check',
    why: 'If a visitor mistypes their email without `@` or a domain, you will have no way to reply to their enquiry.',
    concepts: 'Basic email format validation, regular expressions',
    example: 'const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nif (!email) {\n  errors.email = "Please enter your email address.";\n} else if (!EMAIL_PATTERN.test(email)) {\n  errors.email = "Enter a valid email like name@example.com.";\n}',
    build: 'Add plausible email format checking to validateContact()',
    instructions:
      '1. Define `const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;`.\n2. Explain what it checks: non-empty text before `@`, a single `@`, domain text, a dot `.`, and domain ending with no spaces.\n3. Update `validateContact()` to check `!email`, length > 150, and `!EMAIL_PATTERN.test(email)`.',
    input: 'Test "hello", "user@", "user@domain", and "aarav@example.com"',
    expected: 'The first three produce the email format error; "aarav@example.com" passes.',
    hints: [
      'Test both missing `@` and missing domain dot (like `user@test`).',
      'Give a concrete format example in the error message (`name@example.com`).',
      'Check empty first so an empty field says "Please enter your email" rather than "invalid format".',
    ],
    mistakes: 'Only checking `email.includes("@")`, which accepts broken inputs like `"@"` or `"a@b"`.',
    test: 'Try `"test"`, `"test@"`, `"test@site"`, and `"test@site.com"` in the Email input.',
    check: [
      'Rejects emails missing @ or domain extension',
      'Accepts normal valid emails',
      'Gives an actionable format hint in the error text',
    ],
    question: 'Why do we check `!email` before checking `EMAIL_PATTERN.test(email)`?',
  }),
  step({
    id: 'set1-16',
    phase: P4,
    title: 'Display helpful validation errors',
    target: 'frontend/script.js · DOM error rendering & aria-invalid',
    why: 'Console logs are invisible to normal visitors. Displaying inline field errors with `textContent` and `aria-invalid` makes validation accessible and clear.',
    concepts: 'textContent, aria-invalid, focus management, clearing stale errors on input',
    example: 'function showErrors(errors) {\n  for (const field of ["name", "email", "message"]) {\n    const input = document.getElementById(field);\n    const errorEl = document.getElementById(field + "-error");\n    const msg = errors[field] || "";\n    errorEl.textContent = msg;\n    input.setAttribute("aria-invalid", msg ? "true" : "false");\n  }\n}',
    build: 'Render inline errors next to each field and move focus to the first invalid input',
    instructions:
      '1. Write `showErrors(errors)` to set each `<p id="...-error">` using `.textContent` (never `innerHTML` with user data!).\n2. Set `aria-invalid="true"` on invalid inputs and `"false"` when fixed.\n3. If any errors exist, focus the first invalid input and set `#form-status` text to `"Please fix the highlighted fields above."`.\n4. Add an `input` listener on the form so fixing a field clears its error right away.',
    input: 'Submit empty form, then fill fields one by one',
    expected: 'Errors appear neatly below each invalid box, focus moves to the first broken field, and typing clears each error.',
    hints: [
      'Always use `.textContent` for messages so nothing can inject HTML.',
      'Focus the first invalid field using `firstInvalid.focus()`.',
      'Clear old errors before showing new ones.',
    ],
    mistakes: 'Leaving old red error messages visible even after the user fixes the input and submits valid data.',
    test: 'Submit empty -> see 3 errors -> fill valid values -> submit -> errors clear cleanly.',
    check: [
      'Inline errors render via textContent',
      'aria-invalid updates accurately on each input',
      'First invalid field receives focus on failed submit',
    ],
    question: 'Why should we use `.textContent` instead of `.innerHTML` when displaying messages?',
    lessons: '10,12',
    quiz: {
      prompt: 'Phase 4 Check: Why must we STILL validate contact form data on the Node.js server even after writing great browser JavaScript validation?',
      options: [
        'Because browser validation is slow',
        'Because anyone can bypass browser code and send raw HTTP requests directly to the server',
        'Because MySQL cannot store strings validated in the browser',
      ],
      answer: 1,
      explanation: 'Client-side validation improves user experience, while server-side validation enforces real data integrity and security.',
    },
  }),

  // Phase 5 — Node.js, Express and MySQL
  step({
    id: 'set1-17',
    phase: P5,
    title: 'Explain frontend versus backend',
    target: 'Architecture mental model',
    why: 'Before installing Node.js, you need a clear picture of what runs in the visitor\'s browser (frontend) versus what runs on your server machine (backend).',
    concepts: 'Client/server model, HTTP requests, API endpoints, database privacy',
    example: 'Frontend (Browser at http://127.0.0.1:5500)\n   -- POST /api/contact (JSON) -->\nBackend (Node.js/Express at http://localhost:3000)\n   -- Parameterized SQL INSERT -->\nDatabase (MySQL at localhost:3306 · portfolio_db)',
    build: 'Understand the 3 running processes on your computer',
    instructions:
      '1. **Frontend**: HTML/CSS/JS running inside the browser tab. Anyone can view it with DevTools.\n2. **Backend**: A Node.js + Express program listening on a local port (e.g., `3000`). It receives HTTP requests, validates data, reads private `.env` secrets, and runs SQL.\n3. **Database**: MySQL Server running on port `3306`, storing permanent tables on disk.\n4. Remember: JS LAB runs online, while your full-stack project runs locally with its own Node server and local MySQL database.',
    input: 'Three-tier diagram',
    expected: 'You can distinguish which files run in the browser vs Node.js vs MySQL.',
    hints: [
      'Browser = HTML, CSS, frontend/script.js.',
      'Server = backend/server.js running via `node server.js`.',
      'Database = MySQL Server storing `portfolio_db`.',
    ],
    mistakes: 'Trying to `require("mysql2")` inside `frontend/script.js` — browsers cannot run Node modules or connect to MySQL.',
    test: 'Point to each folder (`frontend/`, `backend/`, `database/`) and name where it executes.',
    check: [
      'Understood frontend vs backend responsibilities',
      'Understood why Node.js runs in a terminal, not in the browser',
      'Confirmed this project uses its own local MySQL database',
    ],
    question: 'Why does `require("express")` work in backend/server.js but fail in frontend/script.js?',
  }),
  step({
    id: 'set1-18',
    phase: P5,
    title: 'Install Node.js and initialize npm',
    target: 'backend/package.json',
    why: 'Node.js lets you run JavaScript outside the browser, and npm installs maintained backend packages like Express and mysql2.',
    concepts: 'Node.js runtime, npm init, package.json, dependencies',
    example: 'cd backend\nnode -v\nnpm -v\nnpm init -y\nnpm install express mysql2 dotenv cors',
    build: 'Check Node/npm versions, create package.json, and install backend dependencies',
    instructions:
      '1. Install Node.js LTS from https://nodejs.org (on Windows, keep "Add to PATH" checked; on macOS/Linux use the installer or package manager).\n2. Open a terminal inside `personal-portfolio/backend`.\n3. Run `node -v` and `npm -v` to confirm both print version numbers.\n4. Run `npm init -y` (or inspect the starter `package.json`), then run:\n   `npm install express mysql2 dotenv cors`\n5. Add `"start": "node server.js"` under `"scripts"` in `package.json`.',
    input: 'Terminal in backend/ folder',
    expected: '`node -v` shows v20+ or v22+, `package.json` lists express, mysql2, dotenv, and cors, and `node_modules/` appears.',
    hints: [
      'If `node` is not recognized on Windows, close and reopen VS Code after installing Node.js.',
      'Always run `npm install` inside `backend/`, not the root folder.',
      'Never commit `node_modules/` or `.env` to Git or submission ZIPs.',
    ],
    mistakes: 'Running `npm install` in the wrong folder so `server.js` later throws "Cannot find module \'express\'".',
    test: 'Check `backend/package.json` and confirm all four dependencies appear under `"dependencies"`.',
    check: [
      'node -v and npm -v succeed',
      'backend/package.json created',
      'Installed express, mysql2, dotenv, and cors',
    ],
    question: 'What is the purpose of package.json in a Node.js backend?',
  }),
  step({
    id: 'set1-19',
    phase: P5,
    title: 'Create the Express server',
    target: 'backend/server.js · basic Express server & localhost port',
    why: 'Express makes it simple to listen on a localhost port and respond to HTTP requests.',
    concepts: 'Express app, app.get(), app.listen(), localhost and ports',
    example: 'require("dotenv").config();\nconst express = require("express");\nconst app = express();\nconst PORT = Number(process.env.PORT) || 3000;\n\napp.get("/api/health", (req, res) => {\n  res.json({ ok: true, service: "portfolio-backend" });\n});\n\napp.listen(PORT, () => {\n  console.log(`Server running at http://localhost:${PORT}`);\n});',
    build: 'Write a working Express server with a GET /api/health check route',
    instructions:
      '1. Open `backend/server.js` and load `dotenv` at line 1.\n2. Import `express` and create `const app = express()`.\n3. Add a `GET /api/health` route returning `{ ok: true, service: "portfolio-backend" }`.\n4. Start the server on `process.env.PORT || 3000` with `app.listen(...)`.\n5. Run `npm start` in the `backend/` terminal and open `http://localhost:3000/api/health` in your browser.',
    input: 'Browser visit to http://localhost:3000/api/health',
    expected: 'Terminal prints "Server running at http://localhost:3000" and the browser shows `{"ok":true,"service":"portfolio-backend"}`.',
    hints: [
      'Localhost means "this computer" (127.0.0.1); 3000 is the port number.',
      'Press Ctrl+C in the terminal whenever you want to stop the server.',
      'After editing server.js, stop and run `npm start` again to load your changes.',
    ],
    mistakes: 'Leaving an old server running in another terminal and getting `EADDRINUSE` on port 3000.',
    test: 'Open http://localhost:3000/api/health and verify JSON renders cleanly.',
    check: [
      'Express app listens on localhost:3000',
      'GET /api/health returns JSON',
      'You know how to stop (Ctrl+C) and restart the server',
    ],
    question: 'What do `localhost` and `:3000` mean in `http://localhost:3000`?',
  }),
  step({
    id: 'set1-20',
    phase: P5,
    title: 'Introduce POST requests, JSON and CORS',
    target: 'backend/server.js · express.json() & explicit CORS',
    why: 'GET requests fetch information; POST requests send new data (like a contact message) in the request body as JSON. Explicit CORS allows only your frontend origin to call your API.',
    concepts: 'GET vs POST, JSON, express.json() middleware, explicit CORS origin',
    example: 'const cors = require("cors");\nconst allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500").split(",").map(s => s.trim());\napp.use(cors({ origin: allowedOrigins }));\napp.use(express.json({ limit: "16kb" }));',
    build: 'Add explicit CORS and JSON body parsing middleware to Express',
    instructions:
      '1. Add `cors` middleware restricting origins to `process.env.ALLOWED_ORIGIN` (such as `http://127.0.0.1:5500`).\n2. Add `app.use(express.json({ limit: "16kb" }))` so Express parses incoming JSON bodies into `req.body` and rejects huge payloads.\n3. Add a small JSON syntax error handler middleware so malformed JSON returns `400` instead of crashing or leaking a stack trace.',
    input: 'JSON request body `{ "name": "Aarav" }`',
    expected: 'Express automatically parses JSON into `req.body` and accepts requests from your local frontend origin.',
    hints: [
      'Always register `app.use(express.json())` BEFORE your route handlers.',
      'Include the exact port your Live Server uses (often 5500) in `ALLOWED_ORIGIN`.',
      'Never use `cors()` with `*` blindly when you know your frontend origin.',
    ],
    mistakes: 'Forgetting `app.use(express.json())`, which leaves `req.body` as `undefined`.',
    test: 'Restart the server and confirm no startup errors occur.',
    check: [
      'Explicit CORS middleware configured from environment variable',
      'express.json({ limit: "16kb" }) parses request bodies',
      'Malformed JSON returns a safe 400 JSON error',
    ],
    question: 'Why does `req.body` become `undefined` if you forget `app.use(express.json())`?',
    lessons: '18',
  }),
  step({
    id: 'set1-21',
    phase: P5,
    title: 'Learn fetch() and async/await',
    target: 'Concept lab · Browser fetch() with async/await',
    why: 'Network requests take milliseconds to seconds. `fetch()` returns a Promise, and `async/await` lets you wait for the response cleanly without freezing the browser.',
    concepts: 'fetch(), Promises, async/await, JSON.stringify(), response.ok, try/catch',
    example: 'async function checkServer() {\n  try {\n    const response = await fetch("http://localhost:3000/api/health");\n    if (!response.ok) throw new Error("Server error: " + response.status);\n    const data = await response.json();\n    console.log("Server replied:", data);\n  } catch (err) {\n    console.error("Could not reach server:", err.message);\n  }\n}',
    build: 'Test calling GET /api/health from the browser console using async/await',
    instructions:
      '1. Why it is needed: JavaScript cannot pause the whole browser while waiting for a server reply.\n2. Syntax: Mark the function `async`, use `await fetch(url, options)`, check `response.ok`, and parse `await response.json()` inside `try { ... } catch (err) { ... }`.\n3. Keep your Express server running, open your frontend via Live Server, open DevTools Console, and run `checkServer()`.\n4. Then stop the Express server and run `checkServer()` again to observe how `catch` handles a connection failure.',
    input: 'Running vs stopped local Express server',
    expected: 'When running, console prints `{ ok: true, service: "portfolio-backend" }`. When stopped, catch logs a clean error message.',
    hints: [
      'Remember `fetch()` only rejects on network errors — HTTP 400/500 still resolve, so always check `response.ok`!',
      'Always wrap `await fetch(...)` in `try { ... } catch (err) { ... }`.',
      'For POST requests later, pass `{ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }`.',
    ],
    mistakes: 'Forgetting `await` before `response.json()`, which prints `Promise { <pending> }` instead of the data.',
    test: 'Verify both the success path (server running) and catch path (server stopped).',
    check: [
      'Understood why fetch() is asynchronous',
      'Checked response.ok before assuming success',
      'Tested try/catch when the server is offline',
    ],
    question: 'Why does `fetch()` still enter the `try` block instead of `catch` when the server returns HTTP 400?',
    lessons: '17,18',
  }),
  step({
    id: 'set1-22',
    phase: P5,
    title: 'Install and configure MySQL',
    target: 'Local MySQL Server + backend/.env',
    why: 'Variables in Node.js disappear whenever the server restarts. MySQL stores your contact messages permanently in structured tables on disk.',
    concepts: 'MySQL Community Server, MySQL Workbench / CLI, .env vs .env.example',
    example: '# backend/.env.example (safe template — commit this, NEVER real passwords)\nPORT=3000\nALLOWED_ORIGIN=http://127.0.0.1:5500,http://localhost:5500\nDB_HOST=127.0.0.1\nDB_PORT=3306\nDB_USER=root\nDB_PASSWORD=replace_with_your_local_mysql_password\nDB_NAME=portfolio_db',
    build: 'Verify local MySQL is running and configure backend/.env from .env.example',
    instructions:
      '1. **Windows**: Install MySQL Community Server 8.x + MySQL Workbench from dev.mysql.com. Open Services (`services.msc`) and ensure `MySQL80` is Running. Connect in MySQL Workbench or open Command Prompt and test `mysql -u root -p`.\n2. **macOS / Linux**: Install via `brew install mysql` (`brew services start mysql`) or `sudo apt install mysql-server` (`sudo systemctl start mysql`), then test `mysql -u root -p`.\n3. Copy `backend/.env.example` to `backend/.env` and enter your local MySQL credentials.\n4. Confirm `.gitignore` ignores `.env` so your password is never committed or shared.',
    input: 'Local MySQL credentials in backend/.env',
    expected: 'You can sign in to local MySQL in Workbench or terminal, and `backend/.env` exists locally.',
    hints: [
      'Use `127.0.0.1` as DB_HOST to avoid IPv6 localhost resolution quirks on Windows.',
      'Never paste real passwords into frontend/script.js or .env.example.',
      'If `mysql` is not in Windows PATH, add `C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin` or use MySQL Workbench.',
    ],
    mistakes: 'Putting real database passwords directly inside `server.js` or committing `.env`.',
    test: 'Run `SELECT VERSION();` in MySQL Workbench or CLI and verify MySQL 8.x responds.',
    check: [
      'MySQL service is running locally',
      'Created private backend/.env from .env.example',
      'Confirmed no credentials exist in frontend code',
    ],
    question: 'Why do we commit `.env.example` with placeholders instead of committing `.env`?',
  }),
  step({
    id: 'set1-23',
    phase: P5,
    title: 'Create the portfolio database',
    target: 'database/schema.sql · CREATE DATABASE portfolio_db',
    why: 'Every independent project uses its own dedicated database so tables from different apps never collide.',
    concepts: 'SQL CREATE DATABASE, USE database, UTF-8 character sets',
    example: 'CREATE DATABASE IF NOT EXISTS portfolio_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_unicode_ci;\nUSE portfolio_db;',
    build: 'Write and execute the CREATE DATABASE statement for portfolio_db',
    instructions:
      '1. Open `database/schema.sql`.\n2. Add `CREATE DATABASE IF NOT EXISTS portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;` followed by `USE portfolio_db;`.\n3. Run this SQL in MySQL Workbench or CLI (`mysql -u root -p < database/schema.sql`).\n4. Run `SHOW DATABASES;` to confirm `portfolio_db` appears.',
    input: 'database/schema.sql',
    expected: '`SHOW DATABASES;` lists `portfolio_db`.',
    hints: [
      '`IF NOT EXISTS` makes the script safe to re-run without error.',
      '`utf8mb4` supports international names and emojis properly.',
      'Always run `USE portfolio_db;` before creating tables.',
    ],
    mistakes: 'Creating tables inside the default `sys` or `mysql` database because `USE portfolio_db;` was omitted.',
    test: 'Run `SHOW DATABASES;` in MySQL and check that `portfolio_db` is present.',
    check: [
      'Added CREATE DATABASE IF NOT EXISTS portfolio_db',
      'Selected portfolio_db with USE',
      'Verified portfolio_db exists in MySQL',
    ],
    question: 'Why do we add `IF NOT EXISTS` to CREATE DATABASE?',
  }),
  step({
    id: 'set1-24',
    phase: P5,
    title: 'Create the contact_messages table',
    target: 'database/schema.sql · contact_messages table',
    why: 'Tables define strict column names and data types so every contact enquiry is stored consistently.',
    concepts: 'PRIMARY KEY, AUTO_INCREMENT, VARCHAR, TEXT, NOT NULL, TIMESTAMP',
    example: 'CREATE TABLE IF NOT EXISTS contact_messages (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(150) NOT NULL,\n  message TEXT NOT NULL,\n  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
    build: 'Create the contact_messages table inside portfolio_db',
    instructions:
      '1. In `database/schema.sql` below `USE portfolio_db;`, add the `CREATE TABLE IF NOT EXISTS contact_messages (...)` definition with columns `id`, `name`, `email`, `message`, and `created_at`.\n2. Execute `database/schema.sql` in MySQL.\n3. Run `DESCRIBE contact_messages;` to verify every column type and constraint.',
    input: 'Updated database/schema.sql',
    expected: '`DESCRIBE contact_messages;` shows 5 columns: id (PRI, auto_increment), name, email, message, created_at.',
    hints: [
      'Use `VARCHAR(100)` for name, `VARCHAR(150)` for email, and `TEXT` for message.',
      '`DEFAULT CURRENT_TIMESTAMP` automatically records when each message arrived.',
      'End every SQL statement with a semicolon `;`.',
    ],
    mistakes: 'Missing a comma between columns or putting a trailing comma before the closing `)`.',
    test: 'Run `DESCRIBE portfolio_db.contact_messages;` in MySQL.',
    check: [
      'Table contact_messages created with all 5 required columns',
      'NOT NULL constraints prevent empty required columns',
      'DESCRIBE confirms schema matches specification',
    ],
    question: 'Why does `id` use `AUTO_INCREMENT PRIMARY KEY`?',
  }),
  step({
    id: 'set1-25',
    phase: P5,
    title: 'Connect Node.js to MySQL and build POST /api/contact',
    target: 'backend/server.js · mysql2/promise pool & POST /api/contact',
    why: 'A mysql2/promise connection pool manages database connections reliably and works directly with `async/await`.',
    concepts: 'mysql2/promise, createPool(), async route handlers, HTTP 201 Created',
    example: 'const mysql = require("mysql2/promise");\nconst pool = mysql.createPool({\n  host: process.env.DB_HOST,\n  port: Number(process.env.DB_PORT) || 3306,\n  user: process.env.DB_USER,\n  password: process.env.DB_PASSWORD,\n  database: process.env.DB_NAME,\n  waitForConnections: true,\n  connectionLimit: 10,\n});',
    build: 'Create the MySQL pool from .env and scaffold POST /api/contact',
    instructions:
      '1. Import `mysql2/promise` in `backend/server.js` and create a connection `pool` using `process.env.DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.\n2. Add a check on startup verifying required env variables exist.\n3. Create `app.post("/api/contact", async (req, res) => { ... })` that reads `req.body` inside `try/catch`.',
    input: 'backend/.env credentials',
    expected: 'Express starts cleanly and connects to local `portfolio_db` without error.',
    hints: [
      'Use `require("mysql2/promise")` (not plain `mysql2`) so `await pool.execute(...)` works.',
      'Read all credentials from `process.env` — never hardcode passwords.',
      'Return HTTP 500 with a safe generic message in `catch`, never leaking SQL error details to browsers.',
    ],
    mistakes: 'Importing `mysql2` without `/promise` and getting errors when awaiting `pool.execute()`.',
    test: 'Start the server (`npm start`) and run a quick connection check query `SELECT 1` in `/api/health`.',
    check: [
      'Created mysql2/promise pool using .env variables',
      'POST /api/contact route handler defined as async',
      'Unexpected server errors return safe 500 JSON',
    ],
    question: 'Why do we use a connection pool (`createPool`) instead of opening a single connection once?',
  }),
  step({
    id: 'set1-26',
    phase: P5,
    title: 'Validate incoming data on the server',
    target: 'backend/server.js · server-side validation',
    why: 'Anyone can send requests directly with curl or Postman, bypassing browser JavaScript. Repeating validation on the server protects your database.',
    concepts: 'Trust boundary, typeof checks, trimming, HTTP 400 Bad Request',
    example: 'const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";\nconst email = typeof req.body?.email === "string" ? req.body.email.trim() : "";\nconst message = typeof req.body?.message === "string" ? req.body.message.trim() : "";\nif (!name || name.length > 100) errors.name = "Name is required (max 100 chars).";',
    build: 'Validate name, email format, message, and length limits inside POST /api/contact',
    instructions:
      '1. Inside `POST /api/contact`, safely read `name`, `email`, and `message` as trimmed strings (guarding with `typeof ... === "string"`).\n2. Validate: `name` required (1–100 chars), `email` required (valid format, max 150 chars), `message` required (1–1000 chars).\n3. If any errors exist, return `res.status(400).json({ error: "Validation failed", details: errors })` immediately without touching MySQL.',
    input: 'POST /api/contact with `{ "name": "", "email": "bad", "message": "" }`',
    expected: 'Server responds with HTTP 400 and JSON detailing each field error.',
    hints: [
      'Always check `typeof value === "string"` before calling `.trim()`.',
      'Return immediately (`return res.status(400).json(...)`) so the INSERT never runs on bad input.',
      'Match your length limits with the MySQL column definitions.',
    ],
    mistakes: 'Forgetting `return` before `res.status(400).json(...)`, causing Express to throw "Cannot set headers after they are sent".',
    test: 'Send an invalid POST request using curl or PowerShell Invoke-RestMethod and confirm HTTP 400.',
    check: [
      'Type checks protect against non-string JSON fields',
      'All required, email, and length rules repeated on server',
      'Invalid requests stop with HTTP 400 JSON',
    ],
    question: 'What happens if a client sends `{ "name": 12345 }` and your server calls `req.body.name.trim()` without checking `typeof`?',
  }),
  step({
    id: 'set1-27',
    phase: P5,
    title: 'Save contact messages with parameterized SQL',
    target: 'backend/server.js · pool.execute() with ? placeholders',
    why: 'Parameterized SQL separates SQL commands from user data, completely preventing SQL injection attacks even if someone types quotes or SQL keywords into the form.',
    concepts: 'SQL INSERT, parameterized queries (`?`), SQL injection defense, HTTP 201',
    example: 'const [result] = await pool.execute(\n  "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",\n  [name, email, message]\n);\nreturn res.status(201).json({\n  id: result.insertId,\n  message: "Thank you! Your message has been saved."\n});',
    build: 'Insert validated contact messages using parameterized SQL and return 201 JSON',
    instructions:
      '1. After server validation passes, run `pool.execute("INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)", [name, email, message])`.\n2. NEVER build SQL with template literals like `` `VALUES (\'${name}\')` ``.\n3. Return HTTP `201 Created` with `{ id: result.insertId, message: "Thank you! Your message has been received." }`.\n4. Log real DB errors only on the server console (`console.error`), returning `{ error: "Unable to save your message right now." }` with HTTP `500` to the browser.',
    input: 'Valid POST /api/contact JSON payload',
    expected: 'Server responds 201 with `{ id: 1, message: "..." }` and `SELECT * FROM portfolio_db.contact_messages;` shows the saved row.',
    hints: [
      'Count your `?` placeholders — 3 columns means 3 `?` and an array of 3 values.',
      'Use HTTP 201 (Created) when a new database record is inserted.',
      'Never return stack traces or SQL error messages to the browser.',
    ],
    mistakes: 'Concatenating user input directly into the SQL string, which creates a SQL injection vulnerability.',
    test: 'Insert a test message containing an apostrophe (e.g. `O\'Connor`) and confirm it saves safely without syntax errors.',
    check: [
      'Used pool.execute() with ? placeholders',
      'Returned HTTP 201 Created with new record ID',
      'Tested input containing quotes safely',
    ],
    question: 'Why does a parameterized query safely handle a name like `O\'Connor` or `\'; DROP TABLE contact_messages; --`?',
    quiz: {
      prompt: 'Phase 5 Check: Which SQL call is safe against SQL injection?',
      options: [
        'pool.query(`INSERT INTO contact_messages (name) VALUES (\'${name}\')`)',
        'pool.execute("INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)", [name, email, message])',
        'pool.query("INSERT INTO contact_messages VALUES (" + req.body.name + ")")',
      ],
      answer: 1,
      explanation: 'Parameterized queries send the SQL structure and data values separately so user input can never alter the SQL command.',
    },
  }),

  // Phase 6 — Integration and testing
  step({
    id: 'set1-28',
    phase: P6,
    title: 'Connect the form using fetch()',
    target: 'frontend/script.js · async submit handler with fetch()',
    why: 'Now we connect your validated contact form in the browser to your running Express API endpoint.',
    concepts: 'async event listener, fetch() POST, JSON.stringify(), disabling submit button during request',
    example: 'const API_BASE = "http://localhost:3000";\nsubmitBtn.disabled = true;\nconst response = await fetch(`${API_BASE}/api/contact`, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(payload),\n});',
    build: 'Send valid contact form submissions to POST /api/contact with fetch()',
    instructions:
      '1. Make the `submit` listener `async`.\n2. If `validateContact(payload)` has errors, show them and return early.\n3. Disable `#submit-btn` and show `"Sending your message..."` in `#form-status` to prevent accidental double-clicks.\n4. Send `await fetch("http://localhost:3000/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })`.\n5. Re-enable `#submit-btn` inside a `finally` block so the button never gets stuck disabled.',
    input: 'Filled contact form on contact.html',
    expected: 'Clicking Send Message disables the button briefly, sends POST /api/contact, and receives the JSON response.',
    hints: [
      'Always include `"Content-Type": "application/json"` in headers.',
      'Always re-enable the submit button inside `finally { submitBtn.disabled = false; }`.',
      'Open DevTools -> Network tab to inspect the request payload and status code.',
    ],
    mistakes: 'Forgetting `JSON.stringify(payload)` — sending a plain JS object sends `"[object Object]"`.',
    test: 'Submit a valid message with DevTools Network tab open and verify Status 201 and JSON response.',
    check: [
      'fetch() sends POST with JSON header and stringified body',
      'Submit button disables while request is in flight',
      'finally block always re-enables the button',
    ],
    question: 'Why should we disable the submit button while `fetch()` is waiting, and re-enable it in `finally`?',
    lessons: '17,18,19',
  }),
  step({
    id: 'set1-29',
    phase: P6,
    title: 'Display success and error messages',
    target: 'frontend/script.js · loading, success, validation & network feedback',
    why: 'Users need immediate, honest feedback whether their message succeeded, failed server validation, or could not reach the server.',
    concepts: 'Handling HTTP 201 vs 400 vs 500 vs network catch, form.reset(), aria-live status',
    example: 'const data = await response.json();\nif (!response.ok) {\n  if (data.details) showErrors(data.details);\n  setStatus(data.error || "Could not send message.", "error");\n  return;\n}\ncontactForm.reset();\nsetStatus(data.message || "Message sent!", "success");',
    build: 'Handle loading, success, server validation errors, and offline errors cleanly',
    instructions:
      '1. Create a helper `setStatus(text, kind)` that updates `#form-status` with `.textContent` and applies `.status-success` or `.status-error`.\n2. On `response.ok` (201): call `contactForm.reset()`, clear field errors, and show a friendly confirmation.\n3. On `!response.ok` (400/500): display any `data.details` field errors and show `data.error`.\n4. In `catch`: show `"Cannot reach the server right now. Make sure the backend is running on localhost:3000."`.',
    input: 'Success, 400 error, and stopped-server scenarios',
    expected: 'Every outcome shows a clear, accessible status banner without silent failures.',
    hints: [
      'Reset the form only after `response.ok` is true so users do not lose their typed message on a network error!',
      'Use `role="status"` / `aria-live="polite"` so screen readers announce updates.',
      'Test stopping the server to verify the offline message appears.',
    ],
    mistakes: 'Calling `contactForm.reset()` even when the request failed, forcing the user to retype everything.',
    test: 'Stop backend -> click Send -> verify message text is preserved and offline error appears -> restart backend -> click Send -> succeeds.',
    check: [
      'Success resets form and displays green confirmation',
      'Server 400 errors highlight fields clearly',
      'Network failures preserve user input and show recovery advice',
    ],
    question: 'Why must we NOT reset the form if `fetch()` fails?',
  }),
  step({
    id: 'set1-30',
    phase: P6,
    title: 'Test form submission and database storage',
    target: 'End-to-end verification in Browser + MySQL',
    why: 'A full-stack feature is only complete when you verify both the browser UI and the real database rows.',
    concepts: 'End-to-end testing, SQL SELECT verification, edge-case testing',
    example: 'SELECT id, name, email, message, created_at\nFROM portfolio_db.contact_messages\nORDER BY id DESC;',
    build: 'Run the full test checklist across valid, invalid, offline, and mobile cases',
    instructions:
      '1. Submit a valid enquiry from `contact.html` and confirm the green confirmation appears.\n2. Run `SELECT * FROM portfolio_db.contact_messages ORDER BY id DESC;` in MySQL Workbench/CLI and confirm your exact row was saved.\n3. Test invalid inputs: blank fields, invalid email (`abc`), and spaces-only input.\n4. Test server-side validation by temporarily sending an invalid payload via curl/PowerShell directly to `POST http://localhost:3000/api/contact` and verifying HTTP 400.\n5. Test offline handling (stop backend, submit, observe friendly message) and double-click prevention.\n6. Test responsive layout on Home, About, and Contact at 360px and 1280px.',
    input: 'Test cases from TEST_CASES.md',
    expected: 'Valid rows appear in MySQL; invalid requests are blocked on both client and server; mobile layout has no overflow.',
    hints: [
      'Check the Network tab status code (201 for valid, 400 for invalid).',
      'Verify quotes like `I\'m excited to connect!` store cleanly in MySQL.',
      'Check that clicking Submit twice quickly only creates one request.',
    ],
    mistakes: 'Assuming the database saved the row just because the form cleared, without checking `SELECT * FROM contact_messages`.',
    test: 'Complete every single row in TEST_CASES.md and verify MySQL output.',
    check: [
      'Valid submission confirmed in MySQL contact_messages table',
      'Invalid inputs rejected by both frontend and backend',
      'Offline server error and responsive 360px layout verified',
    ],
    question: 'How did you verify that the backend itself (not only the browser) rejects invalid emails?',
  }),
  step({
    id: 'set1-31',
    phase: P6,
    title: 'Complete the project and review',
    target: 'Final walkthrough, cleanup & submission',
    why: 'Reviewing your architecture, removing secrets/node_modules, and explaining the data flow cements full-stack understanding.',
    concepts: 'Code hygiene, secret hygiene, architectural explanation',
    example: 'Checklist before zipping:\n- Delete backend/node_modules/ from ZIP\n- Exclude backend/.env (keep backend/.env.example)\n- Verify README.md explains how to run your project',
    build: 'Review every requirement, package cleanly without secrets, and submit for teacher feedback',
    instructions:
      '1. Walk through your project from start to finish: Home -> About -> Contact -> Express -> MySQL.\n2. Confirm `backend/.env` is NOT included in any ZIP you share and no passwords appear anywhere in `frontend/` or `backend/server.js`.\n3. Confirm `backend/node_modules/` is excluded so your ZIP stays small (well under 8 MB).\n4. Optionally try one extension (dark mode toggle, project filter tags, or character counter on the message box).\n5. Submit your clean ZIP or screenshots below for teacher feedback.',
    input: 'Completed Personal Portfolio Website',
    expected: 'A responsive personal portfolio website with a working contact form backed by Node.js, Express, and MySQL, cleanly packaged for review.',
    hints: [
      'Keep `.env.example` so your teacher knows what environment variables your server expects.',
      'Practice explaining the entire flow from `submit` event to `INSERT` in 60 seconds.',
      'Revisit any earlier step if a checklist item is still unchecked.',
    ],
    mistakes: 'Accidentally zipping `node_modules/` (thousands of files) or your private `.env` password file.',
    test: 'Inspect your ZIP contents before uploading: confirm `.env` and `node_modules` are absent.',
    check: [
      'All 3 pages responsive and accessible',
      'Contact form validates and saves to portfolio_db.contact_messages',
      'No .env secrets or node_modules in submission package',
      'I can explain the full browser -> Express -> MySQL flow',
    ],
    question: 'If you publish only the frontend folder to Cloudflare Pages, why won\'t your localhost:3000 contact API automatically work for other people online?',
    quiz: {
      prompt: 'Phase 6 Check: Before zipping your full-stack project to submit for review, which two items must NEVER be included in the ZIP?',
      options: [
        'frontend/style.css and database/schema.sql',
        'backend/.env (real passwords) and backend/node_modules/',
        'backend/package.json and backend/.env.example',
      ],
      answer: 1,
      explanation: 'Never share private .env credentials or bulky node_modules/; keep .env.example and package.json so anyone can run `npm install` safely.',
    },
  }),
];

const teacherSolution = `# Teacher Reference Solution — SET 1: Personal Portfolio Website
# Private instructor reference (never exposed to students unless explicitly released after an attempt).

## 1. database/schema.sql
CREATE DATABASE IF NOT EXISTS portfolio_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE portfolio_db;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

## 2. backend/server.js (Key Reference Implementation)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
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
  database: process.env.DB_NAME || "portfolio_db",
  waitForConnections: true,
  connectionLimit: 10,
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

app.post("/api/contact", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

  const details = {};
  if (!name) details.name = "Name is required.";
  else if (name.length > 100) details.name = "Name must be 100 characters or fewer.";
  if (!email) details.email = "Email is required.";
  else if (email.length > 150 || !EMAIL_RE.test(email)) details.email = "Enter a valid email address.";
  if (!message) details.message = "Message is required.";
  else if (message.length > 1000) details.message = "Message must be 1000 characters or fewer.";

  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: "Please fix the invalid fields.", details });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",
      [name, email, message]
    );
    return res.status(201).json({
      id: result.insertId,
      message: "Thank you! Your message has been received.",
    });
  } catch (err) {
    console.error("POST /api/contact failed:", err.code || err.message);
    return res.status(500).json({ error: "Unable to save your message right now." });
  }
});

app.listen(PORT, () => console.log(\`Portfolio backend listening on http://localhost:\${PORT}\`));

## 3. Full runnable teacher reference files
Available in repository under: teacher-solutions/set1-personal-portfolio/
Verify with:
- POST /api/contact with valid payload -> 201 + row in portfolio_db.contact_messages
- POST /api/contact with invalid email / empty fields -> 400 + details object
- POST /api/contact with malformed JSON -> 400
`;

export const set1Portfolio = {
  key: 'set1-portfolio',
  brief: {
    title: 'SET 1 — Personal Portfolio Website',
    description:
      'Build a responsive personal portfolio website (Home, About, and Contact) using semantic HTML, plain CSS, and vanilla JavaScript, connected to your own local Node.js/Express backend and MySQL database to store visitor enquiries safely.',
    difficulty: 'Intermediate (Full-Stack Set 1 of 5)',
    technologies: 'HTML, CSS, Vanilla JavaScript, Node.js, Express, MySQL (mysql2)',
    preview: 'portfolio',
    collection: V3_COLLECTION,
    sequence: '1',
    lockPrerequisite: 'false',
    objectives:
      'Build a multi-page responsive portfolio, learn DOM form events and validation from scratch, create your first Node.js + Express REST endpoint, store enquiries in MySQL with parameterized SQL, and verify end-to-end data flow.',
    prerequisites:
      'HTML fundamentals, CSS fundamentals, JavaScript variables, operators, conditionals, loops, functions, arrays, objects, and basic DOM selection/updates (getElementById, querySelector, textContent). No prior backend or SQL experience required.',
    software: 'VS Code, modern web browser with DevTools, Node.js LTS (v20+), and local MySQL Community Server 8.x (Workbench or CLI)',
    folder:
      'personal-portfolio/\n  frontend/\n    index.html · about.html · contact.html\n    style.css · script.js\n  backend/\n    server.js · package.json · .env.example\n  database/\n    schema.sql\n  README.md',
    architecture: ARCHITECTURE_DIAGRAM + '\n\n' + ARCHITECTURE_EXPLAINED,
    setup: LOCAL_SETUP_GUIDE,
    troubleshooting: COMMON_ERRORS_GUIDE,
    sample:
      'Contact enquiry example:\nName: Aarav Sharma\nEmail: aarav@example.com\nMessage: Hello! I would love to collaborate on a web project.',
    expected:
      'A clean, responsive 3-page personal portfolio where valid contact form submissions return HTTP 201, show a confirmation message, and persist in `portfolio_db.contact_messages`, while invalid inputs are rejected clearly on both client and server.',
    design:
      'Header with brand + Home/About/Contact links. Homepage hero with your intro + skill pills. About page with Education, Interests, and optional project cards. Contact page with single-column accessible form and clear validation states. Customize colors and typography freely.',
    tests:
      '1. Valid submission -> HTTP 201 + confirmation + new row in `portfolio_db.contact_messages`.\n2. Empty name, email, or message -> inline field errors + blocked before fetch.\n3. Invalid email (`hello`, `user@`, `user@domain`) -> rejected by both client and server (HTTP 400).\n4. Direct server test with empty body or >100-char name -> HTTP 400 JSON.\n5. Input with quotes (`O\'Connor`) -> saved safely via parameterized query.\n6. Backend stopped -> user sees friendly offline error and form text is NOT wiped.\n7. Mobile width (360px) -> no horizontal overflow on Home, About, or Contact.',
    improvements:
      'Optional extensions after completing Step 31:\n• Add a live character counter below the Message textarea.\n• Add a light/dark theme toggle saved in localStorage.\n• Add category filter buttons for project cards on About.\n• Add a server-side rate limiter to protect POST /api/contact from spam.',
    links: SUBMISSION_GUIDE,
    lessons: '10,11,12,17,18,19',
    steps,
  },
  solution: teacherSolution,
  state: 'draft',
  audience: [],
  released: false,
  files: [],
};
