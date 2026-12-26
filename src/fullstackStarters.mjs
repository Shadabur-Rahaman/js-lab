// Multi-folder structural starter kit templates for JS LAB V3 Full-Stack Projects.
// IMPORTANT: Student starter kits contain ONLY structural skeletons and commented TODO markers.
// NEVER place complete working solutions or real database credentials in this file.

const FULLSTACK_META = {
  portfolio: {
    root: 'personal-portfolio-starter',
    siteTitle: 'My Personal Portfolio',
    port: 3000,
    dbName: 'portfolio_db',
    tableName: 'contact_messages',
    endpoint: 'POST /api/contact',
    deps: {cors: '^2.8.5', dotenv: '^16.4.7', express: '^4.21.2', mysql2: '^3.12.0'},
    extraPages: {
      'frontend/about.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>About | My Personal Portfolio</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <!-- TODO: Add your brand name and primary navigation (Home, About, Contact) -->
    <a class="brand" href="index.html">Your Name</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html" aria-current="page">About</a></li>
        <li><a href="contact.html">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>About Me</h1>
    <!-- TODO: Add Background, Education, Skills, Interests, and optional Project cards -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
      'frontend/contact.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contact | My Personal Portfolio</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Your Name</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html">About</a></li>
        <li><a href="contact.html" aria-current="page">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Contact Me</h1>
    <!-- TODO: Build <form id="contact-form" novalidate> with Name, Email, Message, error slots, submit button, and #form-status -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    },
    indexHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Home | My Personal Portfolio</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <!-- TODO: Build your navigation bar (Home, About, Contact) -->
    <a class="brand" href="index.html">Your Name</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html" aria-current="page">Home</a></li>
        <li><a href="about.html">About</a></li>
        <li><a href="contact.html">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <!-- TODO: Build Hero introduction section (one <h1>) -->
    <!-- TODO: Add Skills list section (<ul>) -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    schemaStub: `-- SET 1: Personal Portfolio Database Schema Skeleton
-- TODO: Run in MySQL Workbench or: mysql -u root -p < database/schema.sql

-- TODO 23: Create portfolio_db (utf8mb4) and select it with USE portfolio_db;

-- TODO 24: Create table contact_messages with:
--   id (INT AUTO_INCREMENT PRIMARY KEY)
--   name (VARCHAR(100) NOT NULL)
--   email (VARCHAR(150) NOT NULL)
--   message (TEXT NOT NULL)
--   created_at (TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)
`,
  },

  'library-mgmt': {
    root: 'library-management-starter',
    siteTitle: 'City Central Library',
    port: 3001,
    dbName: 'library_management_db',
    tableName: 'members',
    endpoint: 'POST /api/members',
    deps: {cors: '^2.8.5', dotenv: '^16.4.7', express: '^4.21.2', mysql2: '^3.12.0'},
    extraPages: {
      'frontend/membership.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Membership | City Central Library</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">City Central Library</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html">Home</a></li>
        <li><a href="membership.html" aria-current="page">Membership</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Library Membership Registration</h1>
    <!-- TODO: Build <form id="membership-form" novalidate> with Name, Email, 10-digit Phone (type="tel"), Address, error slots, and #form-status -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    },
    indexHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Home | City Central Library</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">City Central Library</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html" aria-current="page">Home</a></li>
        <li><a href="membership.html">Membership</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <!-- TODO: Add welcome hero section -->
    <!-- TODO: Add Book Catalogue section with #book-summary and #book-list -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    schemaStub: `-- SET 2: Library Management Database Schema Skeleton
-- TODO: Run in MySQL Workbench or: mysql -u root -p < database/schema.sql

-- TODO 21: Create library_management_db (utf8mb4) and USE library_management_db;

-- TODO 22: Create table members with:
--   id (INT AUTO_INCREMENT PRIMARY KEY)
--   name (VARCHAR(100) NOT NULL)
--   email (VARCHAR(150) NOT NULL)
--   phone (VARCHAR(15) NOT NULL)  -- IMPORTANT: Always VARCHAR, never INT!
--   address (VARCHAR(300) NOT NULL)
--   created_at (TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)
`,
  },

  'local-library': {
    root: 'local-library-starter',
    siteTitle: 'Neighborhood Local Library',
    port: 3002,
    dbName: 'local_library_db',
    tableName: 'users',
    endpoint: 'POST /api/register',
    deps: {
      bcrypt: '^5.1.1',
      cors: '^2.8.5',
      dotenv: '^16.4.7',
      express: '^4.21.2',
      'express-rate-limit': '^7.5.0',
      mysql2: '^3.12.0',
    },
    extraPages: {
      'frontend/signup.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign Up | Neighborhood Local Library</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Neighborhood Local Library</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html">Home</a></li>
        <li><a href="signup.html" aria-current="page">Sign Up</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Create Library Account</h1>
    <!-- TODO: Build <form id="signup-form" novalidate> with Name, Email, Password (type="password" + guidance hint + Show/Hide toggle), Register button, and #form-status -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    },
    indexHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Home | Neighborhood Local Library</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Neighborhood Local Library</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html" aria-current="page">Home</a></li>
        <li><a href="signup.html">Sign Up</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <!-- TODO: Add library introduction hero -->
    <!-- TODO: Add Available Books section with #books-count and #books-list -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    schemaStub: `-- SET 3: Local Library Database Schema Skeleton
-- TODO: Run in MySQL Workbench or: mysql -u root -p < database/schema.sql

-- TODO 20: Create local_library_db (utf8mb4) and USE local_library_db;

-- TODO 21: Create table users with:
--   id (INT AUTO_INCREMENT PRIMARY KEY)
--   name (VARCHAR(100) NOT NULL)
--   email (VARCHAR(150) NOT NULL UNIQUE)
--   password_hash (VARCHAR(255) NOT NULL)  -- NEVER store plaintext passwords!
--   created_at (TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)
`,
  },

  school: {
    root: 'school-website-starter',
    siteTitle: 'Sunrise Public School',
    port: 3003,
    dbName: 'school_db',
    tableName: 'admission_enquiries',
    endpoint: 'POST /api/admissions',
    deps: {cors: '^2.8.5', dotenv: '^16.4.7', express: '^4.21.2', mysql2: '^3.12.0'},
    extraPages: {
      'frontend/admissions.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admissions | Sunrise Public School</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Sunrise Public School</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html">Home</a></li>
        <li><a href="admissions.html" aria-current="page">Admissions</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Admission Enquiry</h1>
    <!-- TODO: Add privacy notice and <form id="admission-form" novalidate> with Student Name, Parent Email, Class <select>, Message, and #form-status -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    },
    indexHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Home | Sunrise Public School</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Sunrise Public School</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html" aria-current="page">Home</a></li>
        <li><a href="admissions.html">Admissions</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <!-- TODO: Add School Banner, Introduction, Classes Offered list, and Facilities cards -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    schemaStub: `-- SET 4: School Website Database Schema Skeleton
-- TODO: Run in MySQL Workbench or: mysql -u root -p < database/schema.sql

-- TODO 22: Create school_db (utf8mb4) and USE school_db;

-- TODO 23: Create table admission_enquiries with:
--   id (INT AUTO_INCREMENT PRIMARY KEY)
--   student_name (VARCHAR(100) NOT NULL)
--   parent_email (VARCHAR(150) NOT NULL)
--   class_name (VARCHAR(30) NOT NULL)
--   message (TEXT NOT NULL)
--   created_at (TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)
`,
  },

  inventory: {
    root: 'inventory-management-starter',
    siteTitle: 'Metro Supply Store',
    port: 3004,
    dbName: 'inventory_db',
    tableName: 'items',
    endpoint: 'GET /api/items and POST /api/items',
    deps: {cors: '^2.8.5', dotenv: '^16.4.7', express: '^4.21.2', mysql2: '^3.12.0'},
    extraPages: {
      'frontend/add-item.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Add Item | Metro Supply Store</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Metro Supply Store</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html">Inventory</a></li>
        <li><a href="add-item.html" aria-current="page">Add Item</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Add Inventory Item</h1>
    <!-- TODO: Build <form id="item-form" novalidate> with Item Name, Quantity, Price, optional Notes, error slots, and #form-status -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    },
    indexHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Inventory | Metro Supply Store</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html">Metro Supply Store</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="index.html" aria-current="page">Inventory</a></li>
        <li><a href="add-item.html">Add Item</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Store Inventory Dashboard</h1>
    <!-- TODO: Add summary stat cards (#stat-products, #stat-units, #stat-value, #stat-low) -->
    <!-- TODO: Add responsive <div class="table-wrap"><table id="inventory-table"> with #inventory-body -->
  </main>
  <footer><!-- TODO: Add footer --></footer>
</body>
</html>
`,
    schemaStub: `-- SET 5: Inventory Management Database Schema Skeleton
-- TODO: Run in MySQL Workbench or: mysql -u root -p < database/schema.sql

-- TODO 22: Create inventory_db (utf8mb4) and USE inventory_db;

-- TODO 23: Create table items with:
--   id (INT AUTO_INCREMENT PRIMARY KEY)
--   item_name (VARCHAR(120) NOT NULL)
--   quantity (INT NOT NULL)
--   price (DECIMAL(10, 2) NOT NULL)  -- IMPORTANT: Always DECIMAL for money, never FLOAT!
--   notes (VARCHAR(300) NOT NULL DEFAULT '')
--   created_at (TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)
`,
  },
};

export function isFullstackPreview(preview) {
  return Boolean(preview && Object.prototype.hasOwnProperty.call(FULLSTACK_META, preview));
}

export function buildFullstackBundle(b) {
  const meta = FULLSTACK_META[b.preview];
  const steps = (b.steps || []).filter((s) => !s.extension || s.unlocked);
  const title = (s, i) => `TODO ${String(i + 1).padStart(2, '0')} · ${s.title}`;
  const notes = steps.map((s, i) =>
    [
      title(s, i),
      s.phase ? `Phase: ${s.phase}` : '',
      s.target ? `Target: ${s.target}` : '',
      s.instructions || s.build || '',
      s.expected ? `Expected: ${s.expected}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  );

  const frontendSteps = steps
    .map((s, i) => ({s, i}))
    .filter(({s}) => (s.phase || '').includes('Phase 4') || (s.phase || '').includes('Phase 6'));
  const backendSteps = steps
    .map((s, i) => ({s, i}))
    .filter(({s}) => (s.phase || '').includes('Phase 5'));

  const toComments = (list) =>
    list
      .map(({s, i}) =>
        `// ${title(s, i)}\n// Target: ${s.target || 'See INSTRUCTIONS.md'}\n// Task: ${s.build || s.title}\n`
      )
      .join('\n');

  const envExample = [
    `# Copy this file to .env (inside backend/) and fill in your OWN local MySQL password.`,
    `# NEVER commit .env or put database credentials into frontend/script.js.`,
    `PORT=${meta.port}`,
    `ALLOWED_ORIGIN=http://127.0.0.1:5500,http://localhost:5500`,
    `DB_HOST=127.0.0.1`,
    `DB_PORT=3306`,
    `DB_USER=root`,
    `DB_PASSWORD=replace_with_your_local_mysql_password`,
    `DB_NAME=${meta.dbName}`,
  ].join('\n') + '\n';

  const packageJson = JSON.stringify(
    {
      name: meta.root + '-backend',
      version: '1.0.0',
      private: true,
      description: `Local Express + MySQL backend starter for ${b.title}`,
      main: 'server.js',
      scripts: {
        start: 'node server.js',
      },
      dependencies: meta.deps,
    },
    null,
    2
  ) + '\n';

  const serverStub = [
    `// ${b.title} — Backend Starter Skeleton`,
    `// Follow Phase 5 steps in INSTRUCTIONS.md to implement ${meta.endpoint}.`,
    `// Remember: NEVER hardcode DB passwords here — always read from process.env.`,
    ``,
    `require("dotenv").config();`,
    `// TODO: Import express, cors, mysql2/promise${b.preview === 'local-library' ? ', bcrypt, and express-rate-limit' : ''}`,
    ``,
    `const PORT = Number(process.env.PORT) || ${meta.port};`,
    ``,
    toComments(backendSteps),
    `// TODO: Start listening on PORT with app.listen(PORT, ...)`,
    `console.log("Starter backend loaded. Follow Phase 5 in INSTRUCTIONS.md to start Express on port", PORT);`,
  ].join('\n') + '\n';

  const frontendJsStub = [
    `// ${b.title} — Frontend Starter Skeleton`,
    `// Follow Phase 4 and Phase 6 steps in INSTRUCTIONS.md one TODO at a time.`,
    `// Security rule: NEVER put MySQL passwords or database connections in browser JavaScript.`,
    ``,
    `const API_BASE = "http://localhost:${meta.port}";`,
    ``,
    toComments(frontendSteps),
  ].join('\n') + '\n';

  const cssStub = [
    `/* ${b.title} — Stylesheet Starter Skeleton */`,
    `/* Follow Phase 3 steps in INSTRUCTIONS.md. Customize colors and typography freely! */`,
    ``,
    `:root {`,
    `  --bg: #f8fafc;`,
    `  --surface: #ffffff;`,
    `  --text: #0f172a;`,
    `  --muted: #475569;`,
    `  --accent: #2563eb;`,
    `  --error: #b91c1c;`,
    `  --success: #166534;`,
    `}`,
    ``,
    `* { box-sizing: border-box; }`,
    `body { margin: 0; font-family: system-ui, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }`,
    ``,
    `/* TODO: Style .site-header, .nav-links, main container, cards/table, form controls, and @media (max-width: 640px) */`,
  ].join('\n') + '\n';

  const fileListExplanation = [
    `- \`frontend/index.html\`${Object.keys(meta.extraPages).map((p) => `, \`${p}\``).join('')}: Semantic HTML page skeletons to complete in Phase 2.`,
    `- \`frontend/style.css\`: Base theme variables and reset; add responsive layout and component styles in Phase 3.`,
    `- \`frontend/script.js\`: Commented TODO markers for DOM rendering, form validation, and \`fetch()\` integration in Phases 4 & 6.`,
    `- \`backend/server.js\`: Commented Express + MySQL skeleton to build in Phase 5 (\`${meta.endpoint}\`).`,
    `- \`backend/package.json\`: Lists maintained backend packages; run \`npm install\` inside \`backend/\`.`,
    `- \`backend/.env.example\`: Safe template showing required environment variables. Copy to \`backend/.env\` with your own local MySQL password (never commit \`.env\`).`,
    `- \`database/schema.sql\`: SQL blueprint for \`${meta.dbName}.${meta.tableName}\`.`,
    `- \`INSTRUCTIONS.md\`, \`TEST_CASES.md\`, \`PROGRESS_CHECKLIST.md\`: Offline copy of your guided steps, test matrix, and milestone checklist.`,
  ].join('\n');

  const readme = [
    `# ${b.title}`,
    b.description,
    `## Included Files Explained`,
    fileListExplanation,
    `## Local Setup (Node.js + MySQL)`,
    b.setup || 'Install Node.js LTS and local MySQL 8.x, run database/schema.sql, configure backend/.env, run npm install && npm start inside backend/, and open frontend/index.html with VS Code Live Server.',
    `## Architecture`,
    b.architecture || '',
    `## Common Errors & Troubleshooting`,
    b.troubleshooting || '',
    `## Important Note About Static Hosting`,
    `Publishing \`frontend/\` to Cloudflare Pages or another static host does NOT deploy your local Node.js backend or local MySQL database. Each student project runs independently on your local machine — never connect student projects to JS LAB's production database.`,
    `## Submitting Your Completed Project`,
    `Delete \`backend/node_modules/\` and NEVER include \`backend/.env\` in your submission ZIP. Keep \`backend/.env.example\`, \`backend/package.json\`, \`database/schema.sql\`, and your \`frontend/\` and \`backend/server.js\` files.`,
  ]
    .filter(Boolean)
    .join('\n\n') + '\n';

  const files = {
    'frontend/index.html': meta.indexHtml,
    ...meta.extraPages,
    'frontend/style.css': cssStub,
    'frontend/script.js': frontendJsStub,
    'backend/server.js': serverStub,
    'backend/package.json': packageJson,
    'backend/.env.example': envExample,
    'database/schema.sql': meta.schemaStub,
    'README.md': readme,
    'INSTRUCTIONS.md': [b.objectives, b.sample, ...notes].filter(Boolean).join('\n\n') + '\n',
    'TEST_CASES.md': (b.tests || notes.join('\n\n')) + '\n',
    'PROGRESS_CHECKLIST.md': steps.map((s, i) => `- [ ] ${title(s, i)}`).join('\n') + '\n',
  };

  return {root: meta.root, files};
}
