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
    id: 'set4-01',
    phase: P1,
    title: 'Understand the school website',
    target: 'README.md · Goals & Student Privacy Rules',
    why: 'Parents visit a school website to learn about classes and facilities and submit an admission enquiry for their child. Because enquiries contain children\'s names and parent emails, privacy is essential.',
    concepts: 'Audience needs, privacy-by-design, full-stack architecture',
    example: ARCHITECTURE_DIAGRAM + '\nPrivacy rule: Admission enquiries are PRIVATE — never create a public page or GET endpoint exposing parent/student enquiries!',
    build: 'Identify the website audience, pages, data handled, and privacy boundary',
    instructions:
      '1. Study the preview reference for the School Website.\n2. Identify the two pages: **Home** (`index.html`: school banner, introduction, list of classes, facilities & activities cards) and **Admissions** (`admissions.html`: Student Name, Parent Email, Class selector, Message).\n3. Trace the full-stack flow: Browser form -> `fetch()` POST `/api/admissions` -> Express server validation -> MySQL `school_db.admission_enquiries` -> HTTP 201 confirmation.\n4. Privacy rule: Treat admission enquiries as strictly private. Do NOT build a public page showing submitted enquiries.',
    input: 'Project brief and architecture diagram',
    expected: 'You can explain both pages, the full-stack data flow, and why admission records must never be shown publicly.',
    hints: [
      'Home informs families about academics and facilities.',
      'Admissions collects private enquiries safely via POST /api/admissions.',
      'Only school staff inspecting MySQL (or a future authenticated admin portal) should read enquiries.',
    ],
    mistakes: 'Adding a public "Recent Enquiries" table on the homepage, which would leak children\'s names and parent emails to everyone!',
    test: 'Explain aloud why `GET /api/admissions` is NOT built in this public website.',
    check: [
      'Understood Home and Admissions page purposes',
      'Traced Browser -> Express -> MySQL architecture',
      'Understood privacy requirement for admission enquiries',
    ],
    question: 'Why must a public school website NOT expose submitted admission enquiries on a public page?',
    lessons: '1,10',
  }),
  step({
    id: 'set4-02',
    phase: P1,
    title: 'Plan the page layout',
    target: 'Wireframe & class options list',
    why: 'Planning your sections, class list, and form fields before writing HTML keeps both pages consistent.',
    concepts: 'Layout planning, controlled dropdown options (<select>)',
    example: 'Home (index.html): Header -> Hero Banner -> Introduction -> Classes Offered -> Facilities & Activities -> Footer\nAdmissions (admissions.html): Header -> Enquiry Form (Student Name, Parent Email, Class dropdown, Message) -> Footer',
    build: 'List the classes offered, 4 school facilities, and the 4 enquiry form fields',
    instructions:
      '1. Choose an allowed list of classes (for example: `Class 1` through `Class 10`, or `Grade 1` through `Grade 12`).\n2. List 4 school facilities or activities (e.g., Science Lab, Computer Lab, Library, Sports Ground).\n3. Map the exact 4 form fields and database columns: `student_name`, `parent_email`, `class_name`, `message`.',
    input: 'School info & class list',
    expected: 'A clear list of homepage sections, allowed classes, and form/database field names.',
    hints: [
      'Keeping an explicit list of valid classes lets BOTH the HTML `<select>` and the Express backend reject invalid class strings!',
      'Keep field names clear and consistent.',
      'Plan where confirmation and error messages will appear.',
    ],
    mistakes: 'Using a free-text box for Class when a controlled `<select>` prevents typos like `"Cls 99"`.',
    test: 'Verify your planned columns match `student_name`, `parent_email`, `class_name`, `message`, `created_at`.',
    check: [
      'Planned Home and Admissions page sections',
      'Defined explicit allowed class options',
      'Matched form fields with database columns',
    ],
    question: 'Why is a `<select>` dropdown better than a free-text input when choosing from 10 school classes?',
    quiz: {
      prompt: 'Phase 1 Check: How should submitted admission enquiries be treated in SET 4?',
      options: [
        'Displayed in a public feed on the homepage',
        'Stored privately in MySQL via POST /api/admissions without exposing a public list page',
        'Saved in frontend/script.js',
      ],
      answer: 1,
      explanation: 'Admission enquiries contain private student and parent information and must never be publicly displayed.',
    },
  }),

  // Phase 2 — HTML (Home)
  step({
    id: 'set4-03',
    phase: P2,
    title: 'Create the HTML files',
    target: 'school-website/ folder structure',
    why: 'Organizing frontend, backend, and database folders from day one keeps server secrets isolated from browser files.',
    concepts: 'Directory structure, HTML5 boilerplate, script defer',
    example: 'school-website/\n  frontend/ (index.html, admissions.html, style.css, script.js)\n  backend/  (server.js, package.json, .env.example)\n  database/ (schema.sql)',
    build: 'Create folders and base HTML5 documents for index.html and admissions.html',
    instructions:
      '1. Create `school-website/` (or extract the optional Starter Kit ZIP).\n2. Inside `frontend/`, create `index.html`, `admissions.html`, `style.css`, and `script.js`.\n3. Add valid HTML5 doctype, `<html lang="en">`, viewport meta tag, `<link rel="stylesheet" href="style.css">`, and `<script src="script.js" defer></script>` to both pages.',
    input: 'Workspace folder',
    expected: 'Both HTML pages load cleanly with zero 404 or console errors.',
    hints: [
      'Give `index.html` title `"Sunrise Public School | Home"` and `admissions.html` `"Admissions | Sunrise Public School"`.',
      'Always include `defer` on `<script>`.',
      'Verify stylesheet and script load in DevTools Network tab.',
    ],
    mistakes: 'Giving both pages the exact same `<title>` so browser tabs look identical.',
    test: 'Open both HTML files and verify distinct tab titles and zero console errors.',
    check: [
      'Created frontend/, backend/, and database/ directories',
      'Added distinct <title> tags and valid HTML5 boilerplate',
      'Linked style.css and script.js cleanly',
    ],
    question: 'Why should every HTML page have its own descriptive `<title>`?',
  }),
  step({
    id: 'set4-04',
    phase: P2,
    title: 'Build navigation and header',
    target: 'frontend/index.html & admissions.html · <header> & <nav>',
    why: 'Clear, consistent navigation lets parents jump straight to Admissions from anywhere on the site.',
    concepts: 'Semantic <header>, <nav>, <ul>, <a>, aria-current="page"',
    example: '<header class="site-header">\n  <a class="brand" href="index.html">Sunrise Public School</a>\n  <nav aria-label="Primary">\n    <ul class="nav-links">\n      <li><a href="index.html" aria-current="page">Home</a></li>\n      <li><a href="admissions.html">Admissions</a></li>\n    </ul>\n  </nav>\n</header>',
    build: 'Add the school header and navigation bar to both pages',
    instructions:
      '1. Add `<header class="site-header">` with school name and `<nav aria-label="Primary">` linking to `index.html` and `admissions.html`.\n2. Copy it to `admissions.html`, moving `aria-current="page"` to the Admissions link.',
    input: 'Both HTML pages',
    expected: 'Clicking Home and Admissions navigates seamlessly between pages.',
    hints: [
      'Use semantic `<ul>` and `<li>` inside `<nav>`.',
      'Keep link text clear and consistent across both pages.',
      'Check links work in both directions.',
    ],
    mistakes: 'Using `<div>` instead of `<nav>` or forgetting `aria-current="page"`.',
    test: 'Click back and forth between Home and Admissions.',
    check: [
      'Header and navigation added to both pages',
      'Active page marked with aria-current="page"',
      'All links resolve cleanly',
    ],
    question: 'Why should links pointing to the same page use the same label across the site?',
  }),
  step({
    id: 'set4-05',
    phase: P2,
    title: 'Build the homepage banner',
    target: 'frontend/index.html · hero banner section',
    why: 'A welcoming banner immediately introduces the school\'s name, mission, and admissions call to action.',
    concepts: '<main>, single <h1>, semantic <section>, CTA link',
    example: '<main>\n  <section class="banner">\n    <p class="eyebrow">Admissions Open · Academic Year 2026–27</p>\n    <h1>Sunrise Public School</h1>\n    <p class="lead">Nurturing curious learners from Class 1 to Class 10 through hands-on science, arts, and technology.</p>\n    <a class="btn-primary" href="admissions.html">Submit Admission Enquiry</a>\n  </section>\n</main>',
    build: 'Create the school hero banner inside <main> on index.html',
    instructions:
      '1. Add one `<main>` landmark inside `index.html`.\n2. Build `<section class="banner">` containing an announcement eyebrow, one `<h1>` with your school name, a short tagline paragraph, and a primary link to `admissions.html`.\n3. Add a `<footer>` below `<main>` with school contact hours and address.',
    input: 'School name and tagline',
    expected: 'Browser shows the school banner with main heading, intro text, and Admissions link.',
    hints: [
      'Keep only one `<h1>` per page.',
      'Use `<a href="admissions.html">` styled like a button because it navigates to another page.',
      'Place `<footer>` outside `<main>`.',
    ],
    mistakes: 'Using `<button onclick="location.href=...">` instead of a standard `<a href="admissions.html">` link.',
    test: 'Click "Submit Admission Enquiry" and verify it opens `admissions.html`.',
    check: [
      'Banner built inside <main>',
      'Single <h1> displays school name',
      'CTA link opens admissions.html',
    ],
    question: 'When should you use `<a href="...">` versus `<button>`?',
  }),
  step({
    id: 'set4-06',
    phase: P2,
    title: 'Create the school introduction',
    target: 'frontend/index.html · About / Mission section',
    why: 'Parents want to understand the school\'s teaching approach, values, and learning environment before enquiring.',
    concepts: 'Semantic <section>, <h2>, readable paragraphs',
    example: '<section class="intro">\n  <h2>Learning With Curiosity and Care</h2>\n  <p>Our classrooms blend strong foundations in mathematics, languages, and sciences with practical projects and supportive mentorship.</p>\n</section>',
    build: 'Write a clear 2-paragraph school introduction section below the banner',
    instructions:
      '1. Below `.banner` in `index.html`, add `<section class="intro">` with an `<h2>` heading and 1–2 concise paragraphs describing the school\'s teaching philosophy and student support.\n2. Keep line lengths readable (we will constrain width in CSS).',
    input: 'School introduction copy',
    expected: 'The homepage displays a well-structured introduction section directly below the banner.',
    hints: [
      'Use `<h2>` so headings follow `h1 -> h2` cleanly.',
      'Write concise, plain English.',
      'Avoid giant walls of text.',
    ],
    mistakes: 'Using `<h3>` or `<h4>` before any `<h2>` exists on the page.',
    test: 'Refresh `index.html` and read the introduction section.',
    check: [
      'Introduction section added with <h2>',
      'Clear, parent-friendly description written',
    ],
    question: 'Why does sequential heading hierarchy (`h1` -> `h2` -> `h3`) help screen reader users?',
  }),
  step({
    id: 'set4-07',
    phase: P2,
    title: 'Display the class list',
    target: 'frontend/index.html · classes offered list',
    why: 'A structured list of classes (Primary, Middle, Secondary) helps parents quickly confirm their child\'s grade level is offered.',
    concepts: 'Semantic <ul> / <li> lists, grouping information',
    example: '<section class="classes">\n  <h2>Classes Offered</h2>\n  <ul class="class-grid">\n    <li><strong>Primary Wing</strong><span>Class 1 – Class 5 · Foundational literacy, numeracy & discovery</span></li>\n    <li><strong>Middle Wing</strong><span>Class 6 – Class 8 · Science labs, coding & analytical thinking</span></li>\n    <li><strong>Secondary Wing</strong><span>Class 9 – Class 10 · Board readiness & project studios</span></li>\n  </ul>\n</section>',
    build: 'Add the Classes Offered section listing Class 1 through Class 10',
    instructions:
      '1. Below the introduction, add `<section class="classes">` with `<h2>Classes Offered</h2>`.\n2. Display the grade levels offered (Primary Class 1–5, Middle Class 6–8, Secondary Class 9–10, or individual class chips Class 1–10) inside a semantic `<ul>`.',
    input: 'List of school classes',
    expected: 'Parents can scan all offered classes clearly on the homepage.',
    hints: [
      'Use `<ul>` and `<li>` so assistive tech counts the items.',
      'Make sure the class names match the `<select>` options you will add on `admissions.html`.',
      'Keep descriptions concise.',
    ],
    mistakes: 'Listing Class 1–12 on Home while only offering Class 1–8 in the Admissions dropdown.',
    test: 'Verify the classes shown on Home match your planned dropdown options.',
    check: [
      'Classes Offered section built with semantic <ul>',
      'Class ranges clearly described',
    ],
    question: 'Why should the classes listed on Home match the options in the Admissions form?',
  }),
  step({
    id: 'set4-08',
    phase: P2,
    title: 'Create school facilities cards',
    target: 'frontend/index.html · facilities & activities <article> cards',
    why: 'Highlight cards showcase labs, library, sports, and arts activities visually so families get a real feel for campus life.',
    concepts: '<article> cards, heading hierarchy (<h2> -> <h3>)',
    example: '<section class="facilities">\n  <h2>Facilities & Activities</h2>\n  <div class="card-grid">\n    <article class="card"><h3>Science & Robotics Lab</h3><p>Hands-on experiments every week.</p></article>\n    <article class="card"><h3>Computer Studio</h3><p>Modern workstations for coding and design.</p></article>\n    <article class="card"><h3>School Library</h3><p>Over 6,000 books and quiet reading corners.</p></article>\n    <article class="card"><h3>Sports & Arts</h3><p>Athletics, music, painting, and debate clubs.</p></article>\n  </div>\n</section>',
    build: 'Add 4 facility/activity cards inside index.html',
    instructions:
      '1. Add `<section class="facilities">` with `<h2>Facilities & Activities</h2>` and `<div class="card-grid">`.\n2. Create 4 `<article class="card">` cards, each with an `<h3>` title and a short description paragraph.',
    input: '4 facilities or co-curricular activities',
    expected: 'Homepage shows 4 clearly structured facility cards ready for Grid styling.',
    hints: [
      'Use `<h3>` inside each card because the section heading is `<h2>`.',
      'Keep card descriptions roughly similar in length so the grid looks balanced.',
      'Feel free to add your school\'s real activities.',
    ],
    mistakes: 'Using `<h2>` for every card title when they belong under `<h2>Facilities & Activities</h2>`.',
    test: 'Open `index.html` and verify all 4 cards appear.',
    check: [
      '4 facility/activity cards added as <article>',
      'Proper h2 -> h3 heading hierarchy maintained',
    ],
    question: 'Why is `<article>` appropriate for each facility card?',
  }),

  // Phase 3 — CSS (Home + Responsive)
  step({
    id: 'set4-09',
    phase: P3,
    title: 'Style the homepage',
    target: 'frontend/style.css · theme colors, banner, classes & cards',
    why: 'A calm academic palette, clear spacing, and CSS Grid turn raw HTML into a trustworthy school website.',
    concepts: 'CSS custom properties, Flexbox, CSS Grid, hover & focus states',
    example: ':root { --bg: #f8fafc; --surface: #ffffff; --text: #0f172a; --accent: #1d4ed8; --warm: #eff6ff; }\n.banner { background: linear-gradient(135deg, #1e3a8a, #1d4ed8); color: #ffffff; padding: 3rem 2rem; border-radius: 18px; }\n.card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }',
    build: 'Style the header, banner, class list, facility cards, and footer in style.css',
    instructions:
      '1. Define `:root` theme variables, `* { box-sizing: border-box; }`, and base body typography in `frontend/style.css`.\n2. Style `.site-header`, `.nav-links`, `.banner` (ensure high contrast white text on deep accent background!), `.class-grid`, `.card-grid`, `.card`, and `footer`.\n3. Add clear `:focus-visible` outlines on every link and button.',
    input: 'frontend/style.css',
    expected: 'Homepage looks polished and balanced with strong contrast and clean grids.',
    hints: [
      'Verify text contrast inside `.banner` — white text on dark navy/blue is crisp and readable.',
      'Use `repeat(auto-fit, minmax(220px, 1fr))` for `.card-grid` and `.class-grid`.',
      'Feel free to pick your own school colors as long as contrast is accessible.',
    ],
    mistakes: 'Placing dark text on a dark blue banner or forgetting `list-style: none; padding: 0;` on `.class-grid`.',
    test: 'View `index.html` at desktop width and verify all sections look cohesive.',
    check: [
      'Banner has high contrast and balanced padding',
      'Classes and facilities render in clean CSS Grids',
      'Links and buttons have clear hover and focus-visible states',
    ],
    question: 'Why is high color contrast especially important on a hero banner?',
  }),
  step({
    id: 'set4-10',
    phase: P3,
    title: 'Make the website responsive',
    target: 'frontend/style.css · @media (max-width: 640px)',
    why: 'Parents frequently view school websites on mobile phones. Responsive CSS guarantees readability on any screen size.',
    concepts: 'Media queries, clamp() fluid headings, touch-friendly tap targets',
    example: '.banner h1 { font-size: clamp(1.85rem, 5vw, 2.85rem); }\n@media (max-width: 640px) {\n  .site-header { flex-direction: column; align-items: flex-start; gap: 0.75rem; }\n  .banner { padding: 1.75rem 1.25rem; }\n  .btn-primary { width: 100%; justify-content: center; }\n}',
    build: 'Add responsive rules and test index.html at 360px mobile width',
    instructions:
      '1. Use `clamp()` for banner heading sizing and add `@media (max-width: 640px)` rules in `frontend/style.css`.\n2. Stack the header vertically on phones and make primary CTA buttons full-width.\n3. Test `index.html` in DevTools Device Toolbar at 360px and 768px widths.',
    input: 'index.html across viewports',
    expected: 'Zero horizontal scrolling at 360px; cards stack into a clean single column.',
    hints: [
      'Check `document.documentElement.scrollWidth <= window.innerWidth` in console at 360px.',
      'Ensure minimum tap height is 44px on buttons and nav links.',
      'Test both portrait phone (360px) and tablet (768px).',
    ],
    mistakes: 'Using fixed `min-width: 400px` on cards, causing horizontal scrolling on 360px phones.',
    test: 'Toggle DevTools device toolbar to 360px and scroll from top to footer.',
    check: [
      'Fluid heading sizing added',
      'Header and CTA adapt cleanly at 360px',
      'Zero horizontal overflow on mobile',
    ],
    question: 'What happens on a 360px phone if a CSS grid uses `minmax(400px, 1fr)` instead of `minmax(220px, 1fr)`?',
  }),

  // Phase 2/3/4 — Admissions Form
  step({
    id: 'set4-11',
    phase: P2,
    title: 'Create the admission enquiry page',
    target: 'frontend/admissions.html · main layout & privacy notice',
    why: 'A calm privacy reassurance lets parents know their enquiry is received only by the school admissions office.',
    concepts: 'Page structure, privacy note, semantic landmarks',
    example: '<main>\n  <h1>Admission Enquiry</h1>\n  <p class="lead">Complete the form below and our admissions office will contact you. Submitted details are kept private.</p>\n</main>',
    build: 'Set up the main structure and privacy notice on admissions.html',
    instructions:
      '1. Open `frontend/admissions.html`.\n2. Below the shared header, add `<main>` with `<h1>Admission Enquiry</h1>` and a brief note stating that parent/student details are kept private.\n3. Add `<footer>` at the bottom.',
    input: 'frontend/admissions.html',
    expected: 'Opening admissions.html displays the header, heading, privacy note, and footer.',
    hints: [
      'Confirm Admissions is marked `aria-current="page"` in the nav bar.',
      'Keep only one `<h1>` on `admissions.html`.',
      'Ensure `<script src="script.js" defer></script>` is linked.',
    ],
    mistakes: 'Forgetting to link `style.css` or `script.js` on the second HTML page.',
    test: 'Navigate from Home -> Admissions and confirm styling matches.',
    check: [
      'Main heading and privacy note added',
      'Header active link set to Admissions',
      'Stylesheet and script linked',
    ],
    question: 'Why is stating a short privacy notice helpful on a school admission form?',
  }),
  step({
    id: 'set4-12',
    phase: P2,
    title: 'Build the admission enquiry form',
    target: 'frontend/admissions.html · <form id="admission-form">',
    why: 'Structured inputs (`text`, `email`, `<select>`, `<textarea>`) collect clean enquiry records with clear accessible labels.',
    concepts: '<form>, <select>, <option>, <textarea>, <label for="...">',
    example: '<div class="field">\n  <label for="class-name">Class Applying For</label>\n  <select id="class-name" name="class_name" required>\n    <option value="">-- Select a class --</option>\n    <option value="Class 1">Class 1</option>\n    ...\n    <option value="Class 10">Class 10</option>\n  </select>\n  <p id="class-name-error" class="field-error"></p>\n</div>',
    build: 'Add Student Name, Parent Email, Class dropdown (Class 1–10), and Message fields',
    instructions:
      '1. Inside `<main>` of `admissions.html`, add `<form id="admission-form" class="form-card" novalidate>`.\n2. Add four labeled fields:\n   - Student Name (`id="student-name"`, `name="student_name"`, `type="text"`, `required`, `maxlength="100"`)\n   - Parent Email (`id="parent-email"`, `name="parent_email"`, `type="email"`, `autocomplete="email"`, `required`, `maxlength="150"`)\n   - Class (`<select id="class-name" name="class_name" required>` with default empty option `value=""` plus `Class 1` through `Class 10`)\n   - Message (`<textarea id="message" name="message" rows="4" required maxlength="1000"></textarea>`)\n3. Add `.field-error` paragraphs under each field, `<button type="submit" id="submit-btn">Submit Enquiry</button>`, and `<p id="form-status" role="status" aria-live="polite"></p>`.',
    input: '4 admission enquiry fields',
    expected: 'Opening admissions.html shows all 4 labeled controls, a working Class 1–10 dropdown, and Submit Enquiry button.',
    hints: [
      'Always include a placeholder first option `<option value="">-- Select a class --</option>` so nothing is pre-selected by accident!',
      'Notice the IDs (`student-name`, `parent-email`, `class-name`, `message`) match what JS will read.',
      'Click every `<label>` to confirm it focuses its input or dropdown.',
    ],
    mistakes: 'Putting a real class like `"Class 1"` as the first option with no blank prompt — parents might accidentally submit Class 1 without noticing!',
    test: 'Open admissions.html, click each label, and inspect all 10 class options in the dropdown.',
    check: [
      'All 4 fields added with matching <label for="...">',
      'Class <select> starts with empty value="" prompt and lists Class 1–10',
      'Error slots and aria-live status element added',
    ],
    question: 'Why should a required `<select>` start with `<option value="">-- Select a class --</option>`?',
    lessons: '12',
  }),
  step({
    id: 'set4-13',
    phase: P3,
    title: 'Style the form',
    target: 'frontend/style.css · .form-card, select & validation styles',
    why: 'Consistent styling across inputs, `<select>`, and `<textarea>` makes the enquiry form calm and accessible on mobile and desktop.',
    concepts: 'Styling select/textarea/input consistently, aria-invalid borders',
    example: '.form-card { max-width: 600px; background: var(--surface); border: 1px solid #e2e8f0; border-radius: 14px; padding: 1.75rem; }\n.field input, .field select, .field textarea { width: 100%; font: inherit; font-size: max(1rem, 1em); padding: 0.75rem; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; }',
    build: 'Style the admission form card, controls, error states, and confirmation banner',
    instructions:
      '1. Add `.form-card`, `.field`, `.field-error`, `[aria-invalid="true"]`, `.status-success`, and `.status-error` styles in `frontend/style.css`.\n2. Ensure `<select>` has the same height, font, and border contrast as text inputs.\n3. Verify at 360px mobile width.',
    input: 'frontend/admissions.html',
    expected: 'The admission form looks crisp and aligned at both mobile and desktop widths.',
    hints: [
      'Include `.field select` alongside `.field input` and `.field textarea`.',
      'Set `min-height: 44px` on all controls.',
      'Keep clear focus-visible outlines.',
    ],
    mistakes: 'Forgetting to style `<select>` so it renders with tiny default browser fonts.',
    test: 'Tab through all 4 controls and the Submit button on admissions.html.',
    check: [
      'Input, select, and textarea share clean consistent styling',
      'Error and success states have strong contrast',
      'Responsive at 360px width',
    ],
    question: 'Why should `<select>` controls have `font: inherit` and `font-size: max(1rem, 1em)`?',
  }),
  step({
    id: 'set4-14',
    phase: P4,
    title: 'Introduce submit events',
    target: 'frontend/script.js · admissionForm submit listener',
    why: 'Listening for the form `submit` event and calling `event.preventDefault()` hands control to JavaScript for validation and `fetch()`.',
    concepts: 'addEventListener("submit"), event.preventDefault()',
    example: 'const admissionForm = document.getElementById("admission-form");\nif (admissionForm) {\n  admissionForm.addEventListener("submit", (event) => {\n    event.preventDefault();\n    console.log("Admission submit intercepted!");\n  });\n}',
    build: 'Attach a submit listener to #admission-form with null guard',
    instructions:
      '1. Select `#admission-form` in `frontend/script.js` inside `if (admissionForm)`.\n2. Attach a `submit` event listener that calls `event.preventDefault()`.\n3. Test clicking Submit Enquiry and confirm the page does not reload.',
    input: 'Submit button click on admissions.html',
    expected: 'No page refresh; console prints `"Admission submit intercepted!"`.',
    hints: [
      'Verify `index.html` still loads with zero console errors.',
      'Always put `event.preventDefault()` first.',
      'Pressing Enter inside Student Name should also trigger the listener.',
    ],
    mistakes: 'Attaching the listener without checking `if (admissionForm)`, crashing `index.html`.',
    test: 'Check console on both `index.html` and `admissions.html`.',
    check: [
      'Null guard prevents errors on index.html',
      'Submit event intercepted with preventDefault()',
    ],
    question: 'What happens if you click Submit without `event.preventDefault()`?',
    lessons: '11,12',
  }),
  step({
    id: 'set4-15',
    phase: P4,
    title: 'Read form values',
    target: 'frontend/script.js · reading text, email, select & textarea values',
    why: 'Just like `<input>`, a `<select>` dropdown exposes its chosen `<option value="...">` through `.value`.',
    concepts: 'Reading input/select/textarea .value, .trim()',
    example: 'const enquiry = {\n  student_name: document.getElementById("student-name").value.trim(),\n  parent_email: document.getElementById("parent-email").value.trim(),\n  class_name: document.getElementById("class-name").value.trim(),\n  message: document.getElementById("message").value.trim(),\n};',
    build: 'Read and trim all four admission enquiry fields into an object',
    instructions:
      '1. Inside the submit listener, read `.value.trim()` for `#student-name`, `#parent-email`, `#class-name`, and `#message`.\n2. Store them in an `enquiry` object matching the API keys `student_name`, `parent_email`, `class_name`, `message`.\n3. Log the object in console to verify selecting a class updates `class_name`.',
    input: 'Sample student enquiry',
    expected: 'Console logs `{ student_name, parent_email, class_name, message }` with trimmed strings.',
    hints: [
      'When `"-- Select a class --"` is still selected, `classSelect.value` is `""` (empty string).',
      'Double-check every hyphenated ID (`student-name`, `parent-email`, `class-name`).',
      'Read values inside the submit listener.',
    ],
    mistakes: 'Reading `classSelect.textContent` (which dumps ALL 11 options concatenated!) instead of `classSelect.value`.',
    test: 'Choose `Class 5`, click Submit, and verify console shows `class_name: "Class 5"`.',
    check: [
      'All 4 fields read via .value.trim()',
      'Default unselected dropdown reads as ""',
      'Keys match backend payload format',
    ],
    question: 'What does `document.getElementById("class-name").value` return when the default `"-- Select a class --"` option is chosen?',
  }),
  step({
    id: 'set4-16',
    phase: P4,
    title: 'Validate required fields',
    target: 'frontend/script.js · validateEnquiry()',
    why: 'Requiring student name, parent email, class, and message ensures the admissions team has enough context to respond.',
    concepts: 'Validation helper, length bounds',
    example: 'function validateEnquiry({ student_name, parent_email, class_name, message }) {\n  const errors = {};\n  if (!student_name) errors["student-name"] = "Please enter the student\'s name.";\n  else if (student_name.length > 100) errors["student-name"] = "Student name must be 100 characters or fewer.";\n  if (!message) errors.message = "Please include a short enquiry message.";\n  else if (message.length > 1000) errors.message = "Message must be 1000 characters or fewer.";\n  return errors;\n}',
    build: 'Create validateEnquiry() checking required fields and length limits',
    instructions:
      '1. Write `validateEnquiry(enquiry)` checking empty values and maximum lengths (`student_name` <= 100, `parent_email` <= 150, `message` <= 1000).\n2. Return an `errors` object keyed by field ID (`student-name`, `parent-email`, `class-name`, `message`).',
    input: 'Empty enquiry object',
    expected: 'Returns errors for all missing fields.',
    hints: [
      'Use separate `if` checks so all invalid fields are reported together.',
      'Spaces-only strings are already turned into `""` by `.trim()`.',
      'We will add email and allowed-class checks in Steps 17–18.',
    ],
    mistakes: 'Forgetting to return `errors` from `validateEnquiry()`.',
    test: 'Submit an empty form and log the returned `errors` object.',
    check: [
      'Required checks added for all fields',
      'Length limits match database schema',
    ],
    question: 'Why do we check both `!student_name` and `student_name.length > 100`?',
  }),
  step({
    id: 'set4-17',
    phase: P4,
    title: 'Validate parent email',
    target: 'frontend/script.js · parent email validation',
    why: 'A valid parent email guarantees the admissions office can actually reach the family.',
    concepts: 'Email regex check, actionable error text',
    example: 'const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nif (!parent_email) errors["parent-email"] = "Please enter a parent email address.";\nelse if (parent_email.length > 150 || !EMAIL_PATTERN.test(parent_email)) {\n  errors["parent-email"] = "Enter a valid email like parent@example.com.";\n}',
    build: 'Add parent email format validation to validateEnquiry()',
    instructions:
      '1. Add the `EMAIL_PATTERN` check inside `validateEnquiry()`.\n2. Reject empty, >150 char, or malformed email inputs with a clear format hint.',
    input: '"parent", "parent@", "parent@example.com"',
    expected: 'Only valid email addresses pass.',
    hints: [
      'Test both missing `@` and missing domain dot.',
      'Check empty first so blank inputs give a "required" message.',
      'Include a clear example format in the message.',
    ],
    mistakes: 'Checking only `.includes("@")` without verifying domain formatting.',
    test: 'Try `"abc@def"` and `"parent@example.com"` in Parent Email.',
    check: [
      'Empty and malformed parent emails rejected',
      'Valid parent emails accepted',
    ],
    question: 'Why does `"parent@school"` fail `/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`?',
  }),
  step({
    id: 'set4-18',
    phase: P4,
    title: 'Validate the selected class',
    target: 'frontend/script.js · ALLOWED_CLASSES check',
    why: 'Verifying that the selected class is non-empty AND exists in the school\'s allowed list catches unselected dropdowns and tampered values.',
    concepts: 'Array.prototype.includes(), allowlist validation',
    example: 'const ALLOWED_CLASSES = [\n  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",\n  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10"\n];\nif (!class_name) errors["class-name"] = "Please select a class.";\nelse if (!ALLOWED_CLASSES.includes(class_name)) errors["class-name"] = "Choose a valid class from Class 1 to Class 10.";',
    build: 'Validate class_name against ALLOWED_CLASSES',
    instructions:
      '1. Define `ALLOWED_CLASSES` containing `"Class 1"` through `"Class 10"`.\n2. In `validateEnquiry()`, reject empty `class_name` or any value not included in `ALLOWED_CLASSES`.\n3. We will enforce the exact same allowlist on Express in Step 25!',
    input: '"" (unselected), "Class 99", "Class 6"',
    expected: '"" and "Class 99" fail; "Class 6" passes.',
    hints: [
      '`ALLOWED_CLASSES.includes(class_name)` checks exact membership cleanly.',
      'Ensure spelling matches the `<option value="...">` values in `admissions.html`.',
      'Add a `change` listener on `<select>` so selecting a class immediately clears its error.',
    ],
    mistakes: 'Putting `"Class 1"` in HTML and `"Grade 1"` in `ALLOWED_CLASSES` so every valid choice fails!',
    test: 'Submit without selecting a class -> error appears -> select Class 6 -> error clears.',
    check: [
      'Unselected dropdown rejected with clear prompt',
      'Allowlist validates exact offered classes',
      'Option values match ALLOWED_CLASSES exactly',
    ],
    question: 'Why is validating against an `ALLOWED_CLASSES` allowlist safer than only checking `class_name.length > 0`?',
    lessons: '8,12',
  }),
  step({
    id: 'set4-19',
    phase: P4,
    title: 'Display helpful feedback',
    target: 'frontend/script.js · inline DOM errors & change/input cleanup',
    why: 'Accessible error messages and immediate error clearing on edit give parents a smooth experience.',
    concepts: 'textContent, aria-invalid, focus(), input & change events',
    example: 'function showErrors(errors) {\n  let first = null;\n  for (const field of ["student-name", "parent-email", "class-name", "message"]) {\n    const el = document.getElementById(field);\n    const err = document.getElementById(field + "-error");\n    const msg = errors[field] || "";\n    err.textContent = msg;\n    el.setAttribute("aria-invalid", msg ? "true" : "false");\n    if (msg && !first) first = el;\n  }\n  if (first) first.focus();\n}',
    build: 'Render inline errors for all 4 controls and clear errors on input/change',
    instructions:
      '1. Implement `showErrors(errors)` using `.textContent` and `aria-invalid`.\n2. Move focus to the first invalid control on failed submit.\n3. Listen to both `input` and `change` events on `#admission-form` so typing OR picking a `<select>` option clears that control\'s error.',
    input: 'Blank submit followed by editing',
    expected: 'All 4 errors display inline, first invalid field focuses, and fixing each field clears its error.',
    hints: [
      '`<select>` fires `change` when an option is picked — listening to both `input` and `change` handles every control cleanly.',
      'Use `.textContent`, never `.innerHTML`.',
      'Clear `#form-status` before re-submitting.',
    ],
    mistakes: 'Listening only to `input` and wondering why `<select>` errors stay stuck in some browsers.',
    test: 'Submit blank -> see 4 errors -> select Class 3 -> confirm the Class error clears immediately.',
    check: [
      'All 4 field errors render cleanly via textContent',
      'First invalid field focuses on failed submit',
      'Both input and change events clear fixed field errors',
    ],
    question: 'Why do we listen for `change` in addition to `input` when a form includes a `<select>` dropdown?',
    quiz: {
      prompt: 'Phase 4 Check: How do you read the currently selected value of `<select id="class-name">` in JavaScript?',
      options: [
        'document.getElementById("class-name").textContent',
        'document.getElementById("class-name").value',
        'document.getElementById("class-name").innerHTML',
      ],
      answer: 1,
      explanation: 'Just like `<input>` and `<textarea>`, `<select>` exposes the selected `<option>` value through `.value`.',
    },
  }),

  // Phase 5 — Node.js, Express and MySQL
  step({
    id: 'set4-20',
    phase: P5,
    title: 'Explain backend form processing',
    target: 'Full-stack architecture & privacy design',
    why: 'Before building `backend/server.js`, review how the enquiry flows safely from the browser to MySQL without ever exposing private student data.',
    concepts: 'POST-only public enquiry pattern, server validation, .env secrets',
    example: 'admissions.html -> POST http://localhost:3003/api/admissions (JSON)\n  -> Express validates student_name, parent_email, class_name, message\n  -> MySQL INSERT INTO school_db.admission_enquiries\n  -> HTTP 201 { id, message } (no public GET route!)',
    build: 'Review the private POST-only backend flow for admission enquiries',
    instructions:
      '1. Trace the request from `admissions.html` to `POST /api/admissions` on local port `3003`.\n2. Confirm why we build `POST /api/admissions` (write-only for parents) and do NOT build a public `GET /api/admissions` (which would leak private student and parent records!).\n3. Confirm database credentials live ONLY in `backend/.env`.',
    input: 'Architecture diagram',
    expected: 'You understand why admission enquiries use a write-only public POST endpoint and local MySQL storage.',
    hints: [
      'Parents need to submit enquiries, not browse other families\' enquiries.',
      'Only school administrators reviewing MySQL directly (or a future authenticated staff login) should query `admission_enquiries`.',
      'Remember static Cloudflare Pages sites do NOT run local Express servers.',
    ],
    mistakes: 'Adding `app.get("/api/admissions", ...)` that dumps all rows to any browser.',
    test: 'Verify your planned API routes are only `GET /api/health` and `POST /api/admissions`.',
    check: [
      'Understood POST-only public enquiry design',
      'Confirmed no public listing of student/parent records',
      'Confirmed local Node + MySQL separation',
    ],
    question: 'Why is omitting a public `GET /api/admissions` route an important privacy decision?',
  }),
  step({
    id: 'set4-21',
    phase: P5,
    title: 'Set up Node.js and Express',
    target: 'backend/package.json & backend/server.js',
    why: 'Initializing npm and Express with explicit CORS and JSON size limits gives you a reliable local API server.',
    concepts: 'Node.js, npm install, Express, CORS, express.json()',
    example: 'cd backend\nnode -v && npm -v\nnpm init -y\nnpm install express mysql2 dotenv cors',
    build: 'Install backend packages, configure .env, and start Express on localhost:3003',
    instructions:
      '1. Inside `school-website/backend`, run `npm install express mysql2 dotenv cors`.\n2. Copy `backend/.env.example` to `backend/.env` with your local MySQL password and `ALLOWED_ORIGIN`.\n3. In `backend/server.js`, load `dotenv`, add explicit CORS, `express.json({ limit: "16kb" })`, malformed JSON error handling, `GET /api/health`, and `app.listen(PORT)`.\n4. Run `npm start` and test `http://localhost:3003/api/health`.',
    input: 'Terminal in backend/',
    expected: 'Server starts on port 3003 and `/api/health` responds with JSON.',
    hints: [
      'Add `"start": "node server.js"` to `package.json`.',
      'Ensure `.env` is excluded from Git and submission ZIPs.',
      'Verify `node -v` works before running `npm install`.',
    ],
    mistakes: 'Running `npm start` outside `backend/`.',
    test: 'Open `http://localhost:3003/api/health` in the browser.',
    check: [
      'Dependencies installed in backend/',
      'Explicit CORS and express.json() configured',
      '/api/health responds cleanly',
    ],
    question: 'What happens if someone sends broken JSON like `{bad` and you have a JSON parse error handler?',
  }),
  step({
    id: 'set4-22',
    phase: P5,
    title: 'Create the school database',
    target: 'database/schema.sql · CREATE DATABASE school_db',
    why: 'Creating `school_db` keeps school admission enquiries in their own dedicated MySQL database.',
    concepts: 'MySQL Community Server, CREATE DATABASE, USE',
    example: 'CREATE DATABASE IF NOT EXISTS school_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_unicode_ci;\nUSE school_db;',
    build: 'Create school_db in local MySQL',
    instructions:
      '1. Confirm local MySQL 8.x service is running.\n2. Add `CREATE DATABASE IF NOT EXISTS school_db ...;` and `USE school_db;` in `database/schema.sql`.\n3. Execute in MySQL Workbench or `mysql -u root -p < database/schema.sql`.',
    input: 'database/schema.sql',
    expected: '`SHOW DATABASES;` lists `school_db`.',
    hints: [
      'Verify `DB_NAME=school_db` in `backend/.env`.',
      'Use `127.0.0.1` for `DB_HOST`.',
      'Never point local school projects to JS LAB\'s production database.',
    ],
    mistakes: 'Forgetting `USE school_db;` before running `CREATE TABLE`.',
    test: 'Run `SHOW DATABASES;` in MySQL.',
    check: [
      'school_db created in local MySQL',
      'backend/.env points to school_db',
    ],
    question: 'Which MySQL error appears if `school_db` was not created yet when Node tries to connect?',
  }),
  step({
    id: 'set4-23',
    phase: P5,
    title: 'Create the admission_enquiries table',
    target: 'database/schema.sql · admission_enquiries table',
    why: 'Strict `NOT NULL` columns guarantee every stored admission enquiry contains student name, parent email, class, message, and submission timestamp.',
    concepts: 'CREATE TABLE, VARCHAR, TEXT, TIMESTAMP',
    example: 'CREATE TABLE IF NOT EXISTS admission_enquiries (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  student_name VARCHAR(100) NOT NULL,\n  parent_email VARCHAR(150) NOT NULL,\n  class_name VARCHAR(30) NOT NULL,\n  message TEXT NOT NULL,\n  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
    build: 'Create the admission_enquiries table inside school_db',
    instructions:
      '1. Add `CREATE TABLE IF NOT EXISTS admission_enquiries (...)` with columns `id`, `student_name`, `parent_email`, `class_name`, `message`, `created_at` to `database/schema.sql`.\n2. Run the SQL script in MySQL and inspect with `DESCRIBE school_db.admission_enquiries;`.',
    input: 'database/schema.sql',
    expected: '`DESCRIBE admission_enquiries;` shows all 6 columns with exact names and types.',
    hints: [
      'Use snake_case column names (`student_name`, `parent_email`, `class_name`) matching the spec.',
      'Use `TEXT` for `message` and `TIMESTAMP DEFAULT CURRENT_TIMESTAMP` for `created_at`.',
      'Confirm `id` is `AUTO_INCREMENT PRIMARY KEY`.',
    ],
    mistakes: 'Using camelCase (`studentName`) in SQL while `server.js` inserts into `student_name`, causing `ER_BAD_FIELD_ERROR`.',
    test: 'Run `DESCRIBE school_db.admission_enquiries;`.',
    check: [
      'admission_enquiries table created with all 6 columns',
      'Column names match server SQL exactly',
    ],
    question: 'What MySQL error occurs if a column name in your INSERT does not match the CREATE TABLE column name?',
  }),
  step({
    id: 'set4-24',
    phase: P5,
    title: 'Build POST /api/admissions',
    target: 'backend/server.js · mysql2/promise pool & POST /api/admissions',
    why: 'Connecting Express to `school_db` via `mysql2/promise` allows async inserts inside `POST /api/admissions`.',
    concepts: 'mysql2/promise createPool, async Express routes',
    example: 'const mysql = require("mysql2/promise");\nconst pool = mysql.createPool({\n  host: process.env.DB_HOST || "127.0.0.1",\n  port: Number(process.env.DB_PORT) || 3306,\n  user: process.env.DB_USER,\n  password: process.env.DB_PASSWORD,\n  database: process.env.DB_NAME || "school_db",\n});\napp.post("/api/admissions", async (req, res) => { ... });',
    build: 'Create the MySQL pool and scaffold POST /api/admissions',
    instructions:
      '1. Create the `mysql2/promise` connection pool in `backend/server.js` using `.env` variables.\n2. Update `GET /api/health` to check `await pool.execute("SELECT 1")`.\n3. Add `app.post("/api/admissions", async (req, res) => { ... })`.',
    input: 'backend/server.js + backend/.env',
    expected: '`/api/health` returns `{ ok: true, database: "connected" }`.',
    hints: [
      'Never hardcode database passwords in `server.js`.',
      'Restart Express after editing `server.js`.',
      'Keep `pool` created once at module level, not inside each request.',
    ],
    mistakes: 'Creating a brand-new `mysql.createPool()` inside `app.post(...)` on every single request (leaks connections!).',
    test: 'Visit `http://localhost:3003/api/health` and confirm `"database": "connected"`.',
    check: [
      'MySQL pool created once using .env',
      '/api/health verifies database connection',
      'POST /api/admissions registered',
    ],
    question: 'Why should `mysql.createPool(...)` be called once when the server starts rather than inside every route handler?',
  }),
  step({
    id: 'set4-25',
    phase: P5,
    title: 'Validate incoming enquiries',
    target: 'backend/server.js · server validation + ALLOWED_CLASSES',
    why: 'Repeating every required, email, length, and allowed-class check on Express stops bad data from ever reaching `admission_enquiries`.',
    concepts: 'Server validation, allowlist validation, HTTP 400',
    example: 'const ALLOWED_CLASSES = new Set(["Class 1","Class 2","Class 3","Class 4","Class 5","Class 6","Class 7","Class 8","Class 9","Class 10"]);\nif (!ALLOWED_CLASSES.has(className)) details["class-name"] = "Select a valid class (Class 1 to Class 10).";',
    build: 'Validate student_name, parent_email, class_name (allowlist), and message on Express',
    instructions:
      '1. Safely read `student_name`, `parent_email`, `class_name`, and `message` as trimmed strings.\n2. Validate: `student_name` (1–100 chars), `parent_email` (valid format, <= 150 chars), `class_name` (in `ALLOWED_CLASSES`), `message` (1–1000 chars).\n3. If any errors exist, return HTTP `400` with `{ error: "Please fix the invalid fields.", details }`.',
    input: 'Direct POST with `{ "class_name": "Class 99" }`',
    expected: 'Express responds HTTP 400 and rejects the invalid class.',
    hints: [
      'Check `typeof` before `.trim()` on every field.',
      'Return immediately on validation errors.',
      'Use field error keys matching your HTML IDs (`student-name`, `parent-email`, `class-name`, `message`).',
    ],
    mistakes: 'Validating `student_name` and `parent_email` on the server while forgetting to check `class_name` against the allowed list.',
    test: 'Send a direct POST with `class_name: "InvalidClass"` and verify HTTP 400.',
    check: [
      'All 4 fields validated server-side',
      'class_name checked against ALLOWED_CLASSES',
      'Invalid requests return HTTP 400 JSON',
    ],
    question: 'How could someone submit `class_name: "Class 99"` even though your HTML `<select>` only lists Class 1–10?',
  }),
  step({
    id: 'set4-26',
    phase: P5,
    title: 'Save enquiries using parameterized SQL',
    target: 'backend/server.js · parameterized INSERT INTO admission_enquiries',
    why: 'Parameterized SQL protects `school_db` from SQL injection and safely stores any parent message text.',
    concepts: 'SQL INSERT, parameterized queries (`?`), HTTP 201 Created',
    example: 'const [result] = await pool.execute(\n  "INSERT INTO admission_enquiries (student_name, parent_email, class_name, message) VALUES (?, ?, ?, ?)",\n  [studentName, parentEmail, className, message]\n);\nreturn res.status(201).json({\n  id: result.insertId,\n  message: "Thank you! Your admission enquiry has been received privately."\n});',
    build: 'Insert validated enquiries using pool.execute() with ? placeholders and return 201 JSON',
    instructions:
      '1. Run `pool.execute("INSERT INTO admission_enquiries (student_name, parent_email, class_name, message) VALUES (?, ?, ?, ?)", [studentName, parentEmail, className, message])`.\n2. Return HTTP `201` with `{ id: result.insertId, message: "Thank you! Your admission enquiry has been received privately." }`.\n3. Catch unexpected DB errors safely and return HTTP `500` without leaking SQL details.',
    input: 'Valid admission enquiry payload',
    expected: 'HTTP 201 returned and row inserted into `school_db.admission_enquiries`.',
    hints: [
      'Match all 4 `?` placeholders with `[studentName, parentEmail, className, message]` in exact order.',
      'Never log sensitive parent/student data unnecessarily.',
      'Never add a public GET route listing enquiries.',
    ],
    mistakes: 'Interpolating `${message}` directly into the SQL string instead of passing `[message]` as a parameter.',
    test: 'Submit a test enquiry containing quotes (`Child\'s sibling is in Class 4`) and verify it saves cleanly.',
    check: [
      'Parameterized INSERT uses 4 ? placeholders',
      'Returns HTTP 201 with reference ID',
      'Errors handled safely without leaking stack traces',
    ],
    question: 'Why does returning only `{ id, message }` keep the API response minimal and privacy-friendly?',
    quiz: {
      prompt: 'Phase 5 Check: Why do we validate `class_name` against `ALLOWED_CLASSES` on the Express server?',
      options: [
        'Because HTML `<select>` does not work in Chrome',
        'Because someone can craft a direct HTTP POST request with any string, bypassing the browser dropdown',
        'Because MySQL cannot store strings with spaces',
      ],
      answer: 1,
      explanation: 'HTML `<select>` constrains normal browser users, while server-side allowlist validation guarantees data integrity against direct API requests.',
    },
  }),

  // Phase 6 — Integration and testing
  step({
    id: 'set4-27',
    phase: P6,
    title: 'Connect frontend and backend using fetch()',
    target: 'frontend/script.js · async submit -> POST /api/admissions',
    why: 'Connecting `admissions.html` to `POST /api/admissions` via `fetch()` turns the enquiry form into a full-stack workflow.',
    concepts: 'async/await, fetch() POST, JSON.stringify(), submit lock',
    example: 'const API_BASE = "http://localhost:3003";\nsubmitBtn.disabled = true;\nconst response = await fetch(`${API_BASE}/api/admissions`, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(enquiry),\n});',
    build: 'Wire #admission-form submit handler to POST /api/admissions using fetch()',
    instructions:
      '1. Make the `#admission-form` submit listener `async`.\n2. Validate locally first; if errors exist, render them and return.\n3. Disable `#submit-btn`, display `"Submitting your enquiry..."`, and send `POST /api/admissions` with JSON.\n4. Re-enable `#submit-btn` inside `finally`.',
    input: 'Filled admission form',
    expected: 'DevTools Network tab shows POST `/api/admissions` returning 201.',
    hints: [
      'Confirm `API_BASE` port matches `PORT=3003` in `backend/.env`.',
      'Serve `frontend/` with Live Server so CORS allows the origin.',
      'Re-enable `#submit-btn` inside `finally`.',
    ],
    mistakes: 'Forgetting `headers: { "Content-Type": "application/json" }`, causing Express to receive an empty `req.body`.',
    test: 'Submit an enquiry and verify Status 201 in DevTools Network tab.',
    check: [
      'fetch() sends POST JSON to /api/admissions',
      'Submit button disables while awaiting server',
      'finally block restores button cleanly',
    ],
    question: 'What happens in Express if `fetch()` sends `JSON.stringify(enquiry)` without the `Content-Type: application/json` header?',
    lessons: '17,18,19',
  }),
  step({
    id: 'set4-28',
    phase: P6,
    title: 'Display confirmation',
    target: 'frontend/script.js · success, validation & offline status banners',
    why: 'Parents need immediate confirmation (with an enquiry reference number) when their message arrives safely.',
    concepts: 'Response status handling, form.reset(), accessible aria-live feedback',
    example: 'const data = await response.json();\nif (!response.ok) {\n  if (data.details) showErrors(data.details);\n  setStatus(data.error || "Could not submit enquiry.", "error");\n  return;\n}\nadmissionForm.reset();\nsetStatus(`${data.message} (Reference #${data.id})`, "success");',
    build: 'Show confirmation with reference ID on success and preserve input on errors',
    instructions:
      '1. On `response.ok` (201): call `admissionForm.reset()`, clear field errors, and show the confirmation message plus `Reference #${data.id}`.\n2. On `!response.ok` (400/500): highlight any `data.details` errors and display `data.error`.\n3. In `catch`: keep the form inputs intact and show a clear offline message.',
    input: 'Success, invalid, and server-stopped states',
    expected: 'Confirmation banner displays reference ID on success; failures keep user text intact.',
    hints: [
      'Use `.textContent` for `#form-status`.',
      'Only call `admissionForm.reset()` after `response.ok` is true.',
      'Test stopping the server to confirm the offline message works.',
    ],
    mistakes: 'Resetting the form before checking `response.ok`.',
    test: 'Test both online success and offline failure.',
    check: [
      'Success shows reference ID and resets form',
      'Server validation errors map cleanly to fields',
      'Offline failure preserves user input',
    ],
    question: 'Why does showing a Reference ID give parents confidence without exposing private data?',
  }),
  step({
    id: 'set4-29',
    phase: P6,
    title: 'Test required fields and edge cases',
    target: 'End-to-end validation & responsive QA',
    why: 'Systematic testing confirms every required field, invalid email, unselected class, and mobile layout works properly.',
    concepts: 'Edge-case test matrix, direct server verification, mobile testing',
    example: 'Test cases:\n1. Blank submit -> 4 inline errors\n2. Unselected Class dropdown -> class error\n3. Invalid parent email -> rejected client & server (400)\n4. Direct POST with class_name="Class 99" -> rejected by server (400)\n5. Valid enquiry -> 201 + saved in MySQL',
    build: 'Verify all required fields, invalid inputs, server bypass rejection, and 360px layout',
    instructions:
      '1. Test empty submission, invalid email (`parent@`), unselected class, and spaces-only student name.\n2. Send a direct POST to `http://localhost:3003/api/admissions` with `class_name: "Class 99"` and confirm HTTP 400.\n3. Submit a valid enquiry and test double-click protection.\n4. Check Home and Admissions at 360px mobile width.',
    input: 'TEST_CASES.md',
    expected: 'All invalid inputs blocked cleanly on client and server; valid enquiry succeeds; mobile layout clean.',
    hints: [
      'Verify no public page or endpoint lists submitted enquiries.',
      'Test keyboard Tab navigation across every control.',
      'Check DevTools Console stays error-free.',
    ],
    mistakes: 'Skipping the direct server test and only verifying browser validation.',
    test: 'Complete every check in TEST_CASES.md.',
    check: [
      'Required fields and email validated client + server',
      'Invalid class rejected by server allowlist',
      'Responsive 360px layout verified on both pages',
    ],
    question: 'How does testing with DevTools closed on mobile width complement testing with curl on the backend?',
  }),
  step({
    id: 'set4-30',
    phase: P6,
    title: 'Verify stored MySQL records',
    target: 'MySQL Workbench / CLI · SELECT on school_db.admission_enquiries',
    why: 'Querying `school_db.admission_enquiries` directly proves the backend persisted the exact enquiry privately in MySQL.',
    concepts: 'SQL SELECT, ORDER BY, data verification',
    example: 'SELECT id, student_name, parent_email, class_name, message, created_at\nFROM school_db.admission_enquiries\nORDER BY id DESC;',
    build: 'Query school_db.admission_enquiries and confirm saved rows match your submissions',
    instructions:
      '1. Open MySQL Workbench or CLI and run `SELECT id, student_name, parent_email, class_name, message, created_at FROM school_db.admission_enquiries ORDER BY id DESC;`.\n2. Confirm valid enquiries appear with exact trimmed values and timestamps, and no invalid test requests entered the table.',
    input: 'SQL SELECT query',
    expected: 'Exact valid rows appear in `school_db.admission_enquiries`.',
    hints: [
      'Check `class_name` matches the exact option selected.',
      'Confirm `created_at` is populated automatically.',
      'Verify quotes/apostrophes in messages stored cleanly.',
    ],
    mistakes: 'Querying `contact_messages` instead of `school_db.admission_enquiries`.',
    test: 'Match the highest `id` in MySQL with the Reference # shown in the browser confirmation.',
    check: [
      'Verified rows in school_db.admission_enquiries',
      'Confirmed Reference ID matches MySQL primary key',
      'Confirmed zero invalid rows exist',
    ],
    question: 'Why does matching the browser Reference ID to `SELECT id FROM admission_enquiries` prove true end-to-end integration?',
  }),
  step({
    id: 'set4-31',
    phase: P6,
    title: 'Complete and review',
    target: 'Final walkthrough & submission',
    why: 'A clean final review verifies privacy, code hygiene, and your understanding of the full-stack architecture.',
    concepts: 'Privacy audit, packaging without .env or node_modules',
    example: 'Exclude before zipping:\n- backend/node_modules/\n- backend/.env (keep backend/.env.example)',
    build: 'Run the final checklist, package cleanly, and submit for teacher review',
    instructions:
      '1. Verify Home (banner, intro, classes, facilities) and Admissions (validation, POST `/api/admissions`, confirmation, privacy).\n2. Confirm `backend/.env` and `backend/node_modules/` are NOT inside your submission ZIP.\n3. Optionally explore an improvement: academic calendar section, FAQ accordion using `<details>/<summary>`, or photo gallery with descriptive `alt` text.\n4. Submit your clean ZIP or screenshots below for teacher review.',
    input: 'Completed School Website',
    expected: 'A responsive school website with private MySQL-backed admission enquiries, packaged cleanly for review.',
    hints: [
      'Keep `database/schema.sql`, `backend/.env.example`, and `README.md` in your ZIP.',
      'Be ready to explain the privacy rule and how `POST /api/admissions` validates `class_name`.',
      'Check ZIP size is small (well under 8 MB).',
    ],
    mistakes: 'Including `node_modules/` or `.env` inside the uploaded ZIP.',
    test: 'Inspect the ZIP archive listing before uploading.',
    check: [
      'Homepage responsive with banner, intro, classes, and facilities',
      'Admission enquiry form validates and saves privately to school_db',
      'No public page exposes admission records',
      'ZIP excludes .env and node_modules',
    ],
    question: 'How would a school safely view enquiries in a future version of this project?',
    quiz: {
      prompt: 'Phase 6 Check: If a school later adds a page for staff to read `admission_enquiries`, what MUST be built before exposing that endpoint?',
      options: [
        'A brighter CSS color theme',
        'Proper staff authentication and authorization (login + role verification) on the backend',
        'Moving database passwords into frontend/script.js',
      ],
      answer: 1,
      explanation: 'Private enquiries may only be read behind verified server-side staff authentication and authorization.',
    },
  }),
];

const teacherSolution = `# Teacher Reference Solution — SET 4: School Website
# Private instructor reference (never exposed to students unless explicitly released after an attempt).

## 1. database/schema.sql
CREATE DATABASE IF NOT EXISTS school_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE school_db;

CREATE TABLE IF NOT EXISTS admission_enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  parent_email VARCHAR(150) NOT NULL,
  class_name VARCHAR(30) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

## 2. backend/server.js (Key Reference Implementation)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3003;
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
  database: process.env.DB_NAME || "school_db",
  waitForConnections: true,
  connectionLimit: 10,
});

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const ALLOWED_CLASSES = new Set([
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10",
]);

app.get("/api/health", async (_req, res) => {
  try {
    await pool.execute("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, error: "Database unavailable." });
  }
});

app.post("/api/admissions", async (req, res) => {
  const studentName = typeof req.body?.student_name === "string" ? req.body.student_name.trim() : "";
  const parentEmail = typeof req.body?.parent_email === "string" ? req.body.parent_email.trim() : "";
  const className = typeof req.body?.class_name === "string" ? req.body.class_name.trim() : "";
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

  const details = {};
  if (!studentName) details["student-name"] = "Student name is required.";
  else if (studentName.length > 100) details["student-name"] = "Student name must be 100 characters or fewer.";
  if (!parentEmail) details["parent-email"] = "Parent email is required.";
  else if (parentEmail.length > 150 || !EMAIL_RE.test(parentEmail)) details["parent-email"] = "Enter a valid parent email address.";
  if (!className) details["class-name"] = "Please select a class.";
  else if (!ALLOWED_CLASSES.has(className)) details["class-name"] = "Select a valid class between Class 1 and Class 10.";
  if (!message) details.message = "Enquiry message is required.";
  else if (message.length > 1000) details.message = "Message must be 1000 characters or fewer.";

  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: "Please fix the invalid fields.", details });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO admission_enquiries (student_name, parent_email, class_name, message) VALUES (?, ?, ?, ?)",
      [studentName, parentEmail, className, message]
    );
    return res.status(201).json({
      id: result.insertId,
      message: "Thank you! Your admission enquiry has been received privately.",
    });
  } catch (err) {
    console.error("POST /api/admissions failed:", err.code || err.message);
    return res.status(500).json({ error: "Unable to submit enquiry right now." });
  }
});

app.listen(PORT, () => console.log(\`School Website backend listening on http://localhost:\${PORT}\`));

## 3. Full runnable teacher reference files
Available in repository under: teacher-solutions/set4-school-website/
`;

export const set4School = {
  key: 'set4-school',
  brief: {
    title: 'SET 4 — School Website',
    description:
      'Build a responsive School Website featuring a banner, introduction, classes offered, facilities cards, and a private Admission Enquiry form stored in local MySQL (`school_db.admission_enquiries`) via Node.js and Express.',
    difficulty: 'Intermediate (Full-Stack Set 4 of 5)',
    technologies: 'HTML, CSS, Vanilla JavaScript, Node.js, Express, MySQL (mysql2)',
    preview: 'school',
    collection: V3_COLLECTION,
    sequence: '4',
    prerequisiteProject: 'SET 3 — Local Library Website',
    lockPrerequisite: 'false',
    objectives:
      'Design a multi-section responsive school homepage, build an accessible admission enquiry form with controlled `<select>` class validation, enforce privacy-by-design (no public exposure of student enquiries), and persist records safely in MySQL.',
    prerequisites:
      'HTML, CSS, JavaScript fundamentals, arrays, objects, conditionals, and basic DOM selection. All event handling, `<select>` validation, Express, and MySQL setup steps are taught completely inside this project.',
    software: 'VS Code, modern browser with DevTools, Node.js LTS (v20+), and local MySQL Community Server 8.x',
    folder:
      'school-website/\n  frontend/\n    index.html · admissions.html\n    style.css · script.js\n  backend/\n    server.js · package.json · .env.example\n  database/\n    schema.sql\n  README.md',
    architecture: ARCHITECTURE_DIAGRAM + '\n\n' + ARCHITECTURE_EXPLAINED,
    setup: LOCAL_SETUP_GUIDE,
    troubleshooting: COMMON_ERRORS_GUIDE,
    sample:
      'Admission enquiry example:\nStudent Name: Kabir Verma\nParent Email: parent.verma@example.com\nClass: Class 6\nMessage: We would like to schedule a campus visit next week.',
    expected:
      'A responsive school website with banner, introduction, classes, and facilities on Home, plus a private Admission Enquiry form that validates all 4 fields (including an explicit Class 1–10 allowlist) and saves records in `school_db.admission_enquiries`.',
    design:
      'Clean academic header (Home, Admissions). High-contrast hero banner, school introduction, Classes Offered grid, and 4 Facilities cards. Single-column Admissions enquiry card with clear privacy notice.',
    tests:
      '1. Valid enquiry -> HTTP 201 + Reference ID + row in `school_db.admission_enquiries`.\n2. Blank fields or unselected Class dropdown -> inline errors and focus on first invalid field.\n3. Invalid parent email -> rejected client & server (HTTP 400).\n4. Direct server POST with `class_name: "Class 99"` -> rejected by server allowlist (HTTP 400).\n5. No public `GET /api/admissions` endpoint or public listing exists (privacy preserved).\n6. Offline backend -> friendly error message; form inputs preserved.\n7. Mobile width (360px) -> clean single-column flow with zero overflow.',
    improvements:
      'Optional extensions after completing Step 31:\n• Add an Admissions FAQ accordion using native `<details>` and `<summary>`.\n• Add a downloadable school prospectus note or academic calendar table.\n• Add optional phone number validation as a 5th field.',
    links: SUBMISSION_GUIDE,
    lessons: '5,8,10,11,12,17,18,19',
    steps,
  },
  solution: teacherSolution,
  state: 'draft',
  audience: [],
  released: false,
  files: [],
};
