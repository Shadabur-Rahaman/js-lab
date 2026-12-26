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
    id: 'set5-01',
    phase: P1,
    title: 'Understand an inventory system',
    target: 'README.md · Full Read + Write Full-Stack Architecture',
    why: 'Unlike contact or enquiry forms that only write data, an inventory dashboard BOTH reads products (`GET /api/items`) and adds new products (`POST /api/items`), updating totals and stock status automatically!',
    concepts: 'GET + POST full-stack loop, inventory valuation, DECIMAL money storage',
    example: ARCHITECTURE_DIAGRAM + '\nTwo-way flow:\n- Page load: GET /api/items -> SELECT from inventory_db.items -> Render table + totals\n- Add item:  POST /api/items -> INSERT into inventory_db.items -> Refresh live list',
    build: 'Understand how the inventory dashboard reads and writes MySQL records',
    instructions:
      '1. Study the preview reference for the Inventory Management Website.\n2. Identify the two pages: **Home** (`index.html`: store summary cards for total items & total inventory value + product table with Item Name, Quantity, Price, Stock Status) and **Add Item** (`add-item.html`: Item Name, Quantity, Price, optional Notes).\n3. Notice the key upgrade in Set 5: you will build BOTH `POST /api/items` (save) and `GET /api/items` (load live records from MySQL).\n4. Money rule: Store prices in MySQL using `DECIMAL(10,2)` — NEVER `FLOAT` or `DOUBLE`, which cause binary rounding errors like `19.9900000002`.',
    input: 'Project brief and architecture diagram',
    expected: 'You can explain both GET and POST endpoints and why prices use SQL `DECIMAL(10,2)`.',
    hints: [
      'Home starts with sample JS objects in Phase 4, then upgrades to live MySQL data via `GET /api/items` in Phase 6!',
      'Stock status depends on quantity (e.g., `<= 5` Low Stock, `> 5` In Stock).',
      'Always use `DECIMAL(10,2)` for currency values in SQL.',
    ],
    mistakes: 'Using `FLOAT` in MySQL for prices and getting rounding drift when multiplying quantity × price.',
    test: 'Explain aloud what `GET /api/items` and `POST /api/items` each do.',
    check: [
      'Understood both GET (read) and POST (create) endpoints',
      'Understood total items and total inventory value calculations',
      'Understood why SQL DECIMAL(10,2) is required for money',
    ],
    question: 'Why must monetary values use `DECIMAL(10,2)` instead of `FLOAT` in MySQL?',
    lessons: '1,4,8,9,10',
  }),
  step({
    id: 'set5-02',
    phase: P1,
    title: 'Plan the homepage and Add Item page',
    target: 'Layout wireframe & table columns',
    why: 'Mapping your summary cards, table columns, and form fields keeps your frontend calculations and database schema perfectly aligned.',
    concepts: 'Dashboard layout, summary cards, data table structure',
    example: 'Home (index.html): Header -> Summary Cards (Product Count, Total Units, Inventory Value) -> Inventory Table (Item, Qty, Price, Value, Status, Notes)\nAdd Item (add-item.html): Header -> Form (Item Name, Quantity, Price, Notes)',
    build: 'List every summary metric, table column, and form rule',
    instructions:
      '1. Plan Home summary cards: **Products Listed**, **Total Units in Stock** (sum of quantities), **Total Inventory Value** (sum of `quantity * price`), and **Low Stock Alerts** (items with quantity <= 5).\n2. Plan table columns: Item Name, Quantity, Unit Price, Line Value, Stock Status, Notes.\n3. Plan Add Item rules: Item Name required, Quantity integer > 0, Price number > 0, Notes optional.',
    input: 'Dashboard sketch',
    expected: 'Clear specification of cards, table columns, and numeric validation rules.',
    hints: [
      'Stock status thresholds: `0` -> Out of Stock, `1–5` -> Low Stock, `6+` -> In Stock.',
      'Quantity for new items must be a whole integer (`Number.isInteger(qty) && qty > 0`).',
      'Price must be a finite positive number (`Number.isFinite(price) && price > 0`).',
    ],
    mistakes: 'Forgetting to handle empty inventory (`0` items) cleanly in summary cards and table.',
    test: 'Verify your planned columns match `item_name`, `quantity`, `price`, `notes`, `created_at`.',
    check: [
      'Planned summary cards and table columns',
      'Defined stock status thresholds',
      'Defined quantity (> 0 integer) and price (> 0 number) rules',
    ],
    question: 'Why must Quantity be checked with `Number.isInteger()` while Price allows decimals like `12.50`?',
    quiz: {
      prompt: 'Phase 1 Check: Which SQL column type should be used for `price` in `inventory_db.items`?',
      options: ['FLOAT', 'DECIMAL(10,2)', 'VARCHAR(10)'],
      answer: 1,
      explanation: 'DECIMAL(10,2) stores exact base-10 decimal currency values without binary floating-point rounding drift.',
    },
  }),

  // Phase 2 — HTML (Home)
  step({
    id: 'set5-03',
    phase: P2,
    title: 'Create the folder structure',
    target: 'inventory-management/ folder tree',
    why: 'Keeping `frontend/`, `backend/`, and `database/` separate mirrors real full-stack applications and keeps `.env` safe.',
    concepts: 'Project directory structure, HTML5 boilerplate',
    example: 'inventory-management/\n  frontend/ (index.html, add-item.html, style.css, script.js)\n  backend/  (server.js, package.json, .env.example)\n  database/ (schema.sql)',
    build: 'Create folders and base HTML5 files for index.html and add-item.html',
    instructions:
      '1. Create `inventory-management/` (or extract the optional Starter Kit ZIP).\n2. Inside `frontend/`, create `index.html`, `add-item.html`, `style.css`, and `script.js`.\n3. Add valid HTML5 doctype, `<html lang="en">`, viewport meta tag, distinct `<title>`, `<link rel="stylesheet" href="style.css">`, and `<script src="script.js" defer></script>` to both pages.',
    input: 'Workspace directory',
    expected: 'Both `index.html` and `add-item.html` open cleanly with zero console errors.',
    hints: [
      'Use `defer` on `<script>`.',
      'Check exact filenames (`add-item.html`).',
      'Verify CSS and JS load with status 200 in DevTools Network tab.',
    ],
    mistakes: 'Misspelling `add-item.html` vs `addItem.html` in navigation links.',
    test: 'Open both pages in the browser and verify DevTools Console is clear.',
    check: [
      'Created frontend/, backend/, database/ folders',
      'Added HTML5 boilerplate to index.html and add-item.html',
      'Linked style.css and script.js without 404s',
    ],
    question: 'Why are lowercase hyphenated filenames (`add-item.html`) a strong web convention?',
  }),
  step({
    id: 'set5-04',
    phase: P2,
    title: 'Build the navigation',
    target: 'frontend/index.html & add-item.html · <header> & <nav>',
    why: 'Store staff need one-click movement between viewing inventory and adding new items.',
    concepts: 'Semantic <header>, <nav>, <ul>, aria-current="page"',
    example: '<header class="site-header">\n  <a class="brand" href="index.html">Metro Supply Store</a>\n  <nav aria-label="Primary">\n    <ul class="nav-links">\n      <li><a href="index.html" aria-current="page">Inventory</a></li>\n      <li><a href="add-item.html">Add Item</a></li>\n    </ul>\n  </nav>\n</header>',
    build: 'Build the store navigation bar on both index.html and add-item.html',
    instructions:
      '1. Add `<header class="site-header">` with your store name and `<nav aria-label="Primary">` linking to `index.html` (Inventory) and `add-item.html` (Add Item).\n2. Copy the header into `add-item.html`, setting `aria-current="page"` on Add Item.',
    input: 'Both HTML pages',
    expected: 'Clicking Inventory and Add Item navigates cleanly in both directions.',
    hints: [
      'Use `aria-current="page"` on the current page link.',
      'Use `<a>` links inside `<ul><li>`.',
      'Check both links work from both pages.',
    ],
    mistakes: 'Leaving `aria-current="page"` on Inventory when inside `add-item.html`.',
    test: 'Navigate Inventory -> Add Item -> Inventory.',
    check: [
      'Semantic header and nav added on both pages',
      'Active page indicated properly',
    ],
    question: 'Why should `<nav>` live inside `<header>` at the top of both pages?',
  }),
  step({
    id: 'set5-05',
    phase: P2,
    title: 'Create the inventory table and summary cards',
    target: 'frontend/index.html · summary cards & <table id="inventory-table">',
    why: 'Semantic HTML tables (`<caption>`, `<thead>`, `<th scope="col">`, `<tbody>`) make tabular inventory data crystal clear to both sighted and screen-reader users.',
    concepts: '<table>, <caption>, <thead>, <tbody>, <th scope="col">, summary cards',
    example: '<div class="table-wrap">\n  <table id="inventory-table">\n    <caption>Current Store Product Inventory</caption>\n    <thead>\n      <tr>\n        <th scope="col">Item Name</th>\n        <th scope="col">Quantity</th>\n        <th scope="col">Unit Price</th>\n        <th scope="col">Line Value</th>\n        <th scope="col">Stock Status</th>\n        <th scope="col">Notes</th>\n      </tr>\n    </thead>\n    <tbody id="inventory-body"></tbody>\n  </table>\n</div>',
    build: 'Build the summary stat cards, status banner, and accessible inventory table in index.html',
    instructions:
      '1. Inside `<main>` of `index.html`, add `<h1>Store Inventory Dashboard</h1>`, a quick link `"Add New Item"` to `add-item.html`, and a status line `<p id="inventory-status" role="status" aria-live="polite"></p>`.\n2. Add a `.summary-grid` with 4 cards containing spans/strongs with IDs: `#stat-products`, `#stat-units`, `#stat-value`, and `#stat-low`.\n3. Add `<div class="table-wrap">` wrapping `<table id="inventory-table">` with `<caption>`, `<thead>` using `<th scope="col">`, and `<tbody id="inventory-body"></tbody>`.\n4. Add `<footer>` below `<main>`.',
    input: 'index.html',
    expected: 'Opening index.html displays the heading, 4 summary metric placeholders, and table headers ready for styling and JS.',
    hints: [
      'Wrapping `<table>` in `<div class="table-wrap">` with `overflow-x: auto` prevents wide tables from breaking narrow mobile screens!',
      'Always include `scope="col"` on column header cells `<th>`.',
      'Keep `#inventory-body` empty because JS will populate rows dynamically.',
    ],
    mistakes: 'Using `<div>` grids to fake a data table instead of a real `<table>` with `<caption>` and `<th scope="col">`.',
    test: 'Verify `#stat-products`, `#stat-units`, `#stat-value`, `#stat-low`, and `#inventory-body` all exist in DevTools.',
    check: [
      '4 summary card IDs added',
      'Accessible <table> with <caption> and <th scope="col"> added',
      'Wrapped table in responsive .table-wrap container',
    ],
    question: 'Why is wrapping a `<table>` in an `overflow-x: auto` container helpful on mobile phones?',
  }),

  // Phase 3 — CSS Dashboard
  step({
    id: 'set5-06',
    phase: P3,
    title: 'Style the dashboard',
    target: 'frontend/style.css · summary cards, table & stock badges',
    why: 'Right-aligned numbers, zebra row hover, and distinct stock badges make scanning an inventory dashboard fast and error-free.',
    concepts: 'CSS Grid summary cards, table styling, tabular-nums, responsive overflow',
    example: '.summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin: 1.5rem 0; }\n.table-wrap { overflow-x: auto; background: var(--surface); border: 1px solid #e2e8f0; border-radius: 12px; }\ntable { width: 100%; border-collapse: collapse; }\n.num { text-align: right; font-variant-numeric: tabular-nums; }',
    build: 'Style the header, summary cards, table, stock badges, and mobile layout',
    instructions:
      '1. Set `:root` theme variables, base typography, `.site-header`, `.nav-links`, and `.summary-grid` stat cards in `frontend/style.css`.\n2. Style `.table-wrap`, `table`, `caption`, `th`, `td`, and right-aligned `.num` cells with `font-variant-numeric: tabular-nums` so currency decimals align vertically.\n3. Style stock status pills: `.status-in` (green), `.status-low` (amber), `.status-out` (red).\n4. Add `@media (max-width: 640px)` rules for clean mobile spacing.',
    input: 'frontend/style.css',
    expected: 'Dashboard cards and table look crisp and legible at both 1280px and 360px widths.',
    hints: [
      '`font-variant-numeric: tabular-nums` gives every digit the same width so prices line up cleanly in columns!',
      'Always pair status colors with clear text labels ("In Stock", "Low Stock").',
      'Ensure `.table-wrap` scrolls horizontally smoothly on small phones without stretching the whole page.',
    ],
    mistakes: 'Using `text-align: left` on price columns so `$9.50` and `$120.00` decimal points look jagged.',
    test: 'Inspect `index.html` at 1280px and 360px widths.',
    check: [
      'Summary cards grid styled cleanly',
      'Table uses tabular-nums and responsive .table-wrap',
      'Distinct In Stock / Low Stock / Out of Stock badge styles added',
    ],
    question: 'What visual improvement does `font-variant-numeric: tabular-nums` give to a Price column?',
  }),

  // Phase 4 — JS Inventory Dashboard + Add Item HTML/CSS/Validation
  step({
    id: 'set5-07',
    phase: P4,
    title: 'Store sample inventory in JavaScript objects',
    target: 'frontend/script.js · sampleItems array',
    why: 'Starting with a sample array of product objects lets you build and verify all rendering, totals, and stock-status logic immediately before connecting MySQL.',
    concepts: 'Arrays of objects, numeric properties',
    example: 'const sampleItems = [\n  { id: 1, item_name: "Notebook A4 Pack", quantity: 24, price: 4.50, notes: "Ruled 200 pages" },\n  { id: 2, item_name: "Whiteboard Markers", quantity: 4, price: 6.25, notes: "Reorder soon" },\n  { id: 3, item_name: "USB-C Cable 2m", quantity: 12, price: 9.99, notes: "Braided" }\n];',
    build: 'Create sampleItems array with 4–5 realistic products (including at least one low-stock item)',
    instructions:
      '1. In `frontend/script.js`, create `const sampleItems = [...]` with 4–5 products.\n2. Use the exact property names MySQL will later return (`id`, `item_name`, `quantity`, `price`, `notes`) so switching from `sampleItems` to `GET /api/items` in Step 29 is effortless!\n3. Include at least one item with `quantity <= 5` so Low Stock logic is visibly tested.',
    input: '4–5 product objects',
    expected: 'Sample inventory array loads cleanly with zero syntax errors.',
    hints: [
      'Keep `quantity` and `price` as numbers, not quoted strings.',
      'Matching property names (`item_name`, `quantity`, `price`, `notes`) to the SQL columns avoids rewriting your render function later!',
      'Include one item with empty `notes: ""` to test how blank notes render (e.g., `"—"`).',
    ],
    mistakes: 'Using `name` in sample objects while the database column is `item_name`, causing `undefined` cells when MySQL is connected.',
    test: 'Log `sampleItems` in DevTools Console and verify every object has `item_name`, `quantity`, `price`, `notes`.',
    check: [
      'sampleItems array uses exact DB property names',
      'Includes both normal-stock and low-stock items',
      'Numbers are stored as numeric values',
    ],
    question: 'Why does naming JS properties `item_name` to match the MySQL column save work in Phase 6?',
    lessons: '8,9',
  }),
  step({
    id: 'set5-08',
    phase: P4,
    title: 'Display inventory using DOM',
    target: 'frontend/script.js · renderInventory(items)',
    why: 'Building `<tr>` and `<td>` rows with `document.createElement()` and `textContent` safely renders product names and notes — even when they come from user input in MySQL!',
    concepts: 'DOM table rows, document.createElement(), textContent, empty state handling',
    example: 'function renderInventory(items) {\n  const tbody = document.getElementById("inventory-body");\n  if (!tbody) return;\n  tbody.textContent = "";\n  if (!items.length) {\n    const tr = document.createElement("tr");\n    const td = document.createElement("td");\n    td.colSpan = 6;\n    td.textContent = "No inventory items yet. Add your first product!";\n    tr.appendChild(td); tbody.appendChild(tr); return;\n  }\n  ...\n}',
    build: 'Write renderInventory(items) to populate #inventory-body safely via DOM creation',
    instructions:
      '1. Write `renderInventory(items)` in `frontend/script.js` guarded by `if (!tbody) return;`.\n2. Handle empty arrays (`items.length === 0`) with a friendly 6-column table row.\n3. For each item, create `<tr>` and 6 `<td>` cells: `item_name`, `quantity`, formatted unit price (`"$" + Number(item.price).toFixed(2)`), formatted line value (`"$" + (item.quantity * Number(item.price)).toFixed(2)`), stock badge (Step 11), and `item.notes || "—"`.\n4. NEVER use `innerHTML` with user-entered item names or notes — always use `.textContent` to prevent XSS!',
    input: 'sampleItems array',
    expected: 'Opening index.html displays every sample product neatly in the table with aligned prices.',
    hints: [
      'Notice `Number(item.price).toFixed(2)`: MySQL returns `DECIMAL` values as strings in mysql2 by default (to preserve exact precision!), so converting with `Number(item.price)` before `.toFixed(2)` prevents errors in Step 29!',
      'Add class `"num"` to quantity, price, and line value cells.',
      'Clear `tbody.textContent = ""` before rendering.',
    ],
    mistakes: 'Calling `item.price.toFixed(2)` directly without `Number(...)` — when MySQL returns `DECIMAL` as `"4.50"`, `"4.50".toFixed` throws a TypeError!',
    test: 'Test `renderInventory([])` in console to verify empty state, then restore `renderInventory(sampleItems)`.',
    check: [
      'renderInventory() creates rows safely with textContent',
      'Prices formatted with Number(item.price).toFixed(2)',
      'Empty inventory displays a clear friendly row',
    ],
    question: 'Why is `Number(item.price).toFixed(2)` safer than `item.price.toFixed(2)` when MySQL returns DECIMAL columns?',
    lessons: '6,10',
  }),
  step({
    id: 'set5-09',
    phase: P4,
    title: 'Calculate total items',
    target: 'frontend/script.js · calculateTotalUnits(items)',
    why: 'Warehouse managers need to see both how many distinct products exist and the total number of units on the shelves.',
    concepts: 'Functions, loops / accumulator pattern, DOM updates',
    example: 'function calculateTotalUnits(items) {\n  let total = 0;\n  for (const item of items) {\n    total += Number(item.quantity);\n  }\n  return total;\n}',
    build: 'Calculate total products and total units in stock and update #stat-products and #stat-units',
    instructions:
      '1. Write `calculateTotalUnits(items)` that sums `Number(item.quantity)` across all items.\n2. Inside `renderInventory(items)`, update `#stat-products` with `String(items.length)` and `#stat-units` with `String(calculateTotalUnits(items))`.\n3. Verify with your sample data by hand!',
    input: 'sampleItems (e.g. quantities 24 + 4 + 12 = 40)',
    expected: 'Summary cards show exact product count and exact summed unit count.',
    hints: [
      'Start the accumulator at `0` before the loop.',
      'Verify with `[]` (empty array) — it should return `0`.',
      'Guard DOM lookups in case `index.html` elements are not on `add-item.html`.',
    ],
    mistakes: 'Concatenating strings instead of adding numbers when a quantity is a string.',
    test: 'Change one sample quantity by +1, refresh, and verify `#stat-units` increases by exactly 1.',
    check: [
      'calculateTotalUnits() sums quantities accurately',
      '#stat-products and #stat-units update automatically',
    ],
    question: 'What is the difference between `items.length` and `calculateTotalUnits(items)`?',
    lessons: '6,7',
  }),
  step({
    id: 'set5-10',
    phase: P4,
    title: 'Calculate inventory value',
    target: 'frontend/script.js · calculateInventoryValue(items)',
    why: 'Total inventory value (`sum of quantity * price`) tells the store owner how much capital is currently sitting on the shelves.',
    concepts: 'Arithmetic, floating-point display formatting (.toFixed(2))',
    example: 'function calculateInventoryValue(items) {\n  let totalCents = 0;\n  for (const item of items) {\n    totalCents += Math.round(Number(item.price) * 100) * Number(item.quantity);\n  }\n  return totalCents / 100;\n}',
    build: 'Compute total inventory value and update #stat-value formatted to 2 decimal places',
    instructions:
      '1. Write `calculateInventoryValue(items)` summing `quantity * price` (bonus: summing integer cents avoids binary float noise like `0.1 + 0.2 = 0.30000000000000004`!).\n2. Update `#stat-value` with `"$" + calculateInventoryValue(items).toFixed(2)`.\n3. Check the calculation manually against your sample items.',
    input: '24 × 4.50 + 4 × 6.25 + 12 × 9.99 = 108.00 + 25.00 + 119.88 = 252.88',
    expected: '`#stat-value` shows `"$252.88"` (matching your sample items accurately).',
    hints: [
      'Remember to multiply EACH item\'s `quantity * price` — NOT `(sum of quantities) * (sum of prices)`!',
      'Using `Math.round(price * 100)` works in whole cents cleanly.',
      'Format output with `.toFixed(2)` for 2 decimal places.',
    ],
    mistakes: 'Summing all prices without multiplying by each item\'s `quantity`!',
    test: 'Calculate your sample inventory value on a calculator and confirm `#stat-value` matches to the penny.',
    check: [
      'Multiplies each item quantity by its unit price',
      'Formats total value cleanly to 2 decimal places',
      'Verified accuracy by hand',
    ],
    question: 'Why does `0.1 + 0.2` equal `0.30000000000000004` in JavaScript, and how does working in cents help?',
    lessons: '4,6,7',
  }),
  step({
    id: 'set5-11',
    phase: P4,
    title: 'Show stock status using conditions',
    target: 'frontend/script.js · getStockStatus(quantity) & #stat-low',
    why: 'Automatic Low Stock warnings help store managers reorder products before shelves run empty.',
    concepts: 'if / else if / else conditions, status objects, badge rendering',
    example: 'function getStockStatus(quantity) {\n  if (quantity <= 0) return { label: "Out of Stock", cls: "badge status-out" };\n  if (quantity <= 5) return { label: "Low Stock", cls: "badge status-low" };\n  return { label: "In Stock", cls: "badge status-in" };\n}',
    build: 'Write getStockStatus() and display status badges plus Low Stock alert count',
    instructions:
      '1. Create `getStockStatus(quantity)` returning `{ label, cls }` for `<= 0` ("Out of Stock"), `<= 5` ("Low Stock"), and `> 5` ("In Stock").\n2. Render `<span class="...">` inside each row\'s Stock Status `<td>`.\n3. Count items with `quantity <= 5` and display that count in `#stat-low`.',
    input: 'Quantities 0, 5, 6',
    expected: '0 -> Out of Stock, 5 -> Low Stock, 6 -> In Stock, and `#stat-low` matches accurately.',
    hints: [
      'Test exact boundary values: `5` (Low Stock) vs `6` (In Stock).',
      'Check `<= 0` BEFORE `<= 5`, otherwise `0` would be mislabeled "Low Stock"!',
      'Pair badge colors with clear text labels.',
    ],
    mistakes: 'Checking `if (quantity <= 5)` first, which prevents `quantity <= 0` from ever running.',
    test: 'Temporarily set one item\'s quantity to `5`, then `6`, and verify both the badge and `#stat-low` update.',
    check: [
      'Boundaries 0, 5, and 6 produce exact status labels',
      'Badges styled distinctly with text + color',
      '#stat-low shows accurate low-stock count',
    ],
    question: 'Why must `quantity <= 0` be checked BEFORE `quantity <= 5`?',
    lessons: '5,7',
  }),
  step({
    id: 'set5-12',
    phase: P2,
    title: 'Create the Add Item page',
    target: 'frontend/add-item.html · page structure',
    why: 'A dedicated Add Item page keeps adding products focused and easy to validate.',
    concepts: 'Semantic landmarks, navigation link back to Inventory',
    example: '<main>\n  <h1>Add Inventory Item</h1>\n  <p class="lead">Enter a new product below. It will be validated and saved to your MySQL inventory database.</p>\n</main>',
    build: 'Set up the main structure and heading on frontend/add-item.html',
    instructions:
      '1. Open `frontend/add-item.html`.\n2. Confirm the shared header marks Add Item with `aria-current="page"`.\n3. Add `<main>` with `<h1>Add Inventory Item</h1>`, a brief helper sentence, and a `<footer>` below `<main>`.',
    input: 'frontend/add-item.html',
    expected: 'Add Item page displays cleanly with matching header and heading.',
    hints: [
      'Keep one `<h1>` per page.',
      'Ensure `style.css` and `script.js` (`defer`) are linked.',
      'Confirm clicking Inventory returns to `index.html`.',
    ],
    mistakes: 'Forgetting `<script src="script.js" defer></script>` on `add-item.html`.',
    test: 'Navigate from Inventory to Add Item and verify zero console errors.',
    check: [
      'Add Item heading and intro added inside <main>',
      'Navigation links work cleanly',
    ],
    question: 'Why do we keep `<main>` focused on a single primary task per page?',
  }),
  step({
    id: 'set5-13',
    phase: P2,
    title: 'Build the Add Item form',
    target: 'frontend/add-item.html · <form id="item-form">',
    why: 'Clear input types, step attributes, and visible helper hints make entering quantities and prices straightforward.',
    concepts: 'Form inputs, inputmode="numeric" & "decimal", optional fields',
    example: '<form id="item-form" class="form-card" novalidate>\n  <div class="field">\n    <label for="item-name">Item Name</label>\n    <input id="item-name" name="item_name" type="text" required maxlength="120">\n    <p id="item-name-error" class="field-error"></p>\n  </div>\n  <div class="field">\n    <label for="quantity">Quantity (whole number > 0)</label>\n    <input id="quantity" name="quantity" type="text" inputmode="numeric" required>\n    <p id="quantity-error" class="field-error"></p>\n  </div>\n  <div class="field">\n    <label for="price">Unit Price (e.g. 12.50)</label>\n    <input id="price" name="price" type="text" inputmode="decimal" required>\n    <p id="price-error" class="field-error"></p>\n  </div>\n  <div class="field">\n    <label for="notes">Notes (optional)</label>\n    <textarea id="notes" name="notes" rows="3" maxlength="300"></textarea>\n    <p id="notes-error" class="field-error"></p>\n  </div>\n  <button type="submit" id="save-item-btn">Add Item to Inventory</button>\n  <p id="form-status" role="status" aria-live="polite"></p>\n</form>',
    build: 'Build the Add Item form with Item Name, Quantity, Price, and optional Notes',
    instructions:
      '1. Add `<form id="item-form" class="form-card" novalidate>` inside `<main>` on `add-item.html`.\n2. Add clearly labeled fields for `item-name`, `quantity`, `price`, and `notes` (marked clearly as optional!).\n3. Notice why `type="text"` with `inputmode="numeric"` / `inputmode="decimal"` is so reliable: it shows numeric keypads on phones, avoids scroll-wheel accidents, and lets your JavaScript explicitly detect invalid text like `"abc"` or `"2.5"` for quantity!\n4. Add `.field-error` paragraphs, Submit button, and `#form-status` live region.',
    input: '4 inventory form fields',
    expected: 'Add Item page shows all 4 labeled fields and Add Item to Inventory button.',
    hints: [
      'Click every `<label>` to confirm it focuses its input.',
      'Mark `notes` clearly as `(optional)` without `required`.',
      'Ensure IDs match: `item-name`, `quantity`, `price`, `notes`.',
    ],
    mistakes: 'Marking `notes` as `required` even though the spec says Notes are optional.',
    test: 'Open `add-item.html` and click each of the 4 labels.',
    check: [
      'All 4 fields added with matching labels',
      'Notes clearly marked optional',
      'Error containers and form status region present',
    ],
    question: 'Why does `inputmode="decimal"` help mobile users entering prices?',
    lessons: '12',
  }),
  step({
    id: 'set5-14',
    phase: P3,
    title: 'Style the Add Item form',
    target: 'frontend/style.css · .form-card & form controls',
    why: 'A crisp, accessible single-column form makes adding inventory items quick and reduces entry mistakes.',
    concepts: 'Form styling, error borders, responsive button width',
    example: '.form-card { max-width: 580px; background: var(--surface); border: 1px solid #e2e8f0; border-radius: 14px; padding: 1.75rem; }\n.field input, .field textarea { width: 100%; font: inherit; font-size: max(1rem, 1em); padding: 0.75rem; border-radius: 8px; border: 1px solid #cbd5e1; }',
    build: 'Style the Add Item form card, inputs, field errors, and status banners',
    instructions:
      '1. Add `.form-card`, `.field`, `.field-error`, `[aria-invalid="true"]`, `.status-success`, and `.status-error` styles in `frontend/style.css`.\n2. Verify the form looks balanced on desktop and 360px mobile screens.',
    input: 'frontend/add-item.html',
    expected: 'Add Item form matches the dashboard styling cleanly across screen sizes.',
    hints: [
      'Keep comfortable 44px+ control height.',
      'Use clear focus-visible outlines.',
      'Test at 360px mobile width.',
    ],
    mistakes: 'Using subtle low-contrast error colors.',
    test: 'Tab through all 4 fields and the submit button on `add-item.html`.',
    check: [
      'Form card and inputs styled consistently with dashboard',
      'Error and success feedback styles have strong contrast',
      'Mobile 360px layout verified',
    ],
    question: 'Why should error styling change borders AND display descriptive text?',
  }),
  step({
    id: 'set5-15',
    phase: P4,
    title: 'Introduce JavaScript submit events',
    target: 'frontend/script.js · itemForm submit listener',
    why: 'Intercepting `#item-form` submit lets JavaScript convert numeric text, validate every rule, and send JSON to Express.',
    concepts: 'addEventListener("submit"), event.preventDefault()',
    example: 'const itemForm = document.getElementById("item-form");\nif (itemForm) {\n  itemForm.addEventListener("submit", (event) => {\n    event.preventDefault();\n    console.log("Add Item submit intercepted!");\n  });\n}',
    build: 'Attach a submit listener to #item-form with null guard',
    instructions:
      '1. Select `#item-form` inside `if (itemForm)` in `frontend/script.js`.\n2. Call `event.preventDefault()` inside the `submit` listener.\n3. Confirm `index.html` and `add-item.html` both run with zero console errors.',
    input: 'Submit button click on add-item.html',
    expected: 'Page does not reload; console logs the submit event.',
    hints: [
      'Always wrap page-specific listeners in `if (itemForm)`.',
      'Call `event.preventDefault()` first.',
      'Test pressing Enter inside Item Name.',
    ],
    mistakes: 'Crashing `index.html` by calling `document.getElementById("item-form").addEventListener(...)` without checking if it exists.',
    test: 'Check DevTools Console on both `index.html` and `add-item.html`.',
    check: [
      'Submit listener attached safely',
      'event.preventDefault() stops page refresh',
    ],
    question: 'Why does `document.getElementById("item-form")` return `null` on `index.html`?',
    lessons: '11,12',
  }),
  step({
    id: 'set5-16',
    phase: P4,
    title: 'Read the form values',
    target: 'frontend/script.js · reading raw string values',
    why: 'Remember: `.value` ALWAYS returns a string — even when the user types `10` or `19.99`! Reading raw trimmed strings first makes checking blanks easy.',
    concepts: 'Input .value is always string, .trim()',
    example: 'const itemName = document.getElementById("item-name").value.trim();\nconst rawQty = document.getElementById("quantity").value.trim();\nconst rawPrice = document.getElementById("price").value.trim();\nconst notes = document.getElementById("notes").value.trim();',
    build: 'Read and trim itemName, rawQty, rawPrice, and notes inside the submit handler',
    instructions:
      '1. Inside the submit listener, read `.value.trim()` from `#item-name`, `#quantity`, `#price`, and `#notes`.\n2. Keep `rawQty` and `rawPrice` as trimmed strings first so `""` (blank) is NEVER accidentally converted by `Number("")` into `0`!',
    input: 'Item form values',
    expected: 'All 4 raw trimmed strings are captured cleanly.',
    hints: [
      'Watch out! In JavaScript, `Number("")` equals `0` and `Number("   ")` equals `0` — always check `raw === ""` BEFORE calling `Number(raw)`!',
      'Allow `notes` to be `""` (empty) because notes are optional.',
      'Log the 4 strings to verify.',
    ],
    mistakes: 'Calling `Number(qtyInput.value)` immediately — blank input turns into `0` instead of "Quantity is required".',
    test: 'Submit blank Quantity and verify `rawQty === ""`.',
    check: [
      'All 4 fields read via .value.trim()',
      'Blank checks happen before numeric conversion',
    ],
    question: 'What surprising value does `Number("")` return in JavaScript?',
  }),
  step({
    id: 'set5-17',
    phase: P4,
    title: 'Convert numerical input',
    target: 'frontend/script.js · safe Number() conversion',
    why: 'Converting trimmed strings with `Number(...)` (instead of `parseInt()`, which silently ignores trailing letters like `"12abc"` -> `12`) catches invalid text reliably.',
    concepts: 'Number() vs parseInt(), NaN, Number.isFinite()',
    example: 'const quantity = rawQty === "" ? NaN : Number(rawQty);\nconst price = rawPrice === "" ? NaN : Number(rawPrice);\nconsole.log({ quantity, price, isInt: Number.isInteger(quantity), isNum: Number.isFinite(price) });',
    build: 'Convert rawQty and rawPrice safely with Number() while preserving blank detection',
    instructions:
      '1. Convert `rawQty` and `rawPrice` using `raw === "" ? NaN : Number(raw)`.\n2. Compare `parseInt("12abc", 10)` (returns `12` — sneaky bug!) vs `Number("12abc")` (returns `NaN` — cleanly rejected!).\n3. Log the converted values in console while testing `"10"`, `"2.5"`, `"abc"`, and `""`.',
    input: '"10", "12abc", "19.99", ""',
    expected: '"10" -> 10, "19.99" -> 19.99, "12abc" -> NaN, "" -> NaN.',
    hints: [
      '`Number("12abc")` is `NaN`, catching typos immediately.',
      '`Number.isFinite(x)` rejects `NaN`, `Infinity`, and `-Infinity` all at once.',
      'Check `rawQty === ""` separately so blank inputs show a clear "required" message.',
    ],
    mistakes: 'Using `parseInt("10xyz", 10)` which silently accepts `"10xyz"` as `10`!',
    test: 'Try `"10abc"` in Quantity and verify `Number("10abc")` produces `NaN`.',
    check: [
      'Uses Number() instead of parseInt() for strict conversion',
      'Blank values become NaN instead of 0',
      'Verified "10abc" produces NaN',
    ],
    question: 'Why is `Number("10abc")` safer than `parseInt("10abc", 10)` for form validation?',
    lessons: '3,4',
  }),
  step({
    id: 'set5-18',
    phase: P4,
    title: 'Validate quantity',
    target: 'frontend/script.js · positive integer quantity validation',
    why: 'New inventory items cannot have 0, negative, or fractional quantities like `-3` or `2.5` notebooks.',
    concepts: 'Number.isInteger(), positive range bounds',
    example: 'if (!rawQty) {\n  errors.quantity = "Quantity is required.";\n} else if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000000) {\n  errors.quantity = "Quantity must be a whole number greater than 0.";\n}',
    build: 'Validate that quantity is a whole integer greater than 0',
    instructions:
      '1. Inside `validateItem({ itemName, rawQty, rawPrice, notes })`, validate `itemName` (required, <= 120 chars) and `notes` (optional, <= 300 chars).\n2. Validate `quantity`: must be non-empty, `Number.isInteger(quantity)`, `> 0`, and `<= 1000000`.\n3. Test `""`, `"0"`, `"-5"`, `"2.5"`, `"abc"`, and `"10"`.',
    input: '"", "0", "-5", "2.5", "abc", "10"',
    expected: 'Only `"10"` passes; every other value produces a clear quantity error.',
    hints: [
      'Remember `Number.isInteger(NaN)` is `false`, so non-numeric text is automatically rejected too.',
      'Check `!rawQty` first so blank says "Quantity is required."',
      'Also reject decimals like `"3.5"`.',
    ],
    mistakes: 'Allowing `0` or `2.5` by only checking `quantity >= 0` without `Number.isInteger`.',
    test: 'Test `0`, `-1`, `2.5`, `abc`, and `8` in Quantity.',
    check: [
      'Blank, zero, negative, decimal, and alphabetic quantities rejected',
      'Positive whole integers accepted',
    ],
    question: 'What does `Number.isInteger(2.5)` return?',
  }),
  step({
    id: 'set5-19',
    phase: P4,
    title: 'Validate price',
    target: 'frontend/script.js · positive decimal price validation',
    why: 'Prices must be valid numbers greater than zero with at most 2 decimal places so they fit `DECIMAL(10,2)` cleanly.',
    concepts: 'Number.isFinite(), positive currency bounds, decimal precision check',
    example: 'const PRICE_DECIMALS = /^\\d+(\\.\\d{1,2})?$/;\nif (!rawPrice) {\n  errors.price = "Price is required.";\n} else if (!Number.isFinite(price) || price <= 0 || price > 99999999.99 || !PRICE_DECIMALS.test(rawPrice)) {\n  errors.price = "Enter a valid price greater than 0 (up to 2 decimal places, e.g. 12.50).";\n}',
    build: 'Validate price is a positive number with up to 2 decimal places',
    instructions:
      '1. Add `price` validation to `validateItem()`.\n2. Reject empty, `<= 0`, non-numeric (`"abc"`), `> 99999999.99`, or >2 decimal places (`"12.999"`).\n3. Test `""`, `"0"`, `"-4.50"`, `"abc"`, `"12.999"`, and `"14.99"`.',
    input: '"0", "-5", "12.999", "14.99"',
    expected: 'Only `"14.99"` passes.',
    hints: [
      '`/^\\d+(\\.\\d{1,2})?$/` accepts `"15"`, `"15.5"`, and `"15.50"` while rejecting `"15.555"` or `"-5"`.',
      'Check `price <= 0` so `"0"` and `"0.00"` are rejected.',
      'Limit max price to `99999999.99` to match MySQL `DECIMAL(10,2)`.',
    ],
    mistakes: 'Accepting `"0.00"` because it matches `/^\\d+(\\.\\d{1,2})?$/` without checking `price > 0`.',
    test: 'Test `"0"`, `"0.00"`, `"-1"`, `"10.123"`, and `"10.50"`.',
    check: [
      'Zero, negative, and non-numeric prices rejected',
      'More than 2 decimal places rejected',
      'Valid positive prices accepted',
    ],
    question: 'What is the largest value a MySQL `DECIMAL(10,2)` column can store?',
  }),
  step({
    id: 'set5-20',
    phase: P4,
    title: 'Display field errors',
    target: 'frontend/script.js · showItemErrors() & input cleanup',
    why: 'Inline validation messages with `aria-invalid` and focus routing help staff fix mistakes right away.',
    concepts: 'textContent, aria-invalid, focus(), clearing errors on input',
    example: 'function showErrors(errors) {\n  let first = null;\n  for (const field of ["item-name", "quantity", "price", "notes"]) {\n    const el = document.getElementById(field);\n    const err = document.getElementById(field + "-error");\n    const msg = errors[field] || "";\n    err.textContent = msg;\n    el.setAttribute("aria-invalid", msg ? "true" : "false");\n    if (msg && !first) first = el;\n  }\n  if (first) first.focus();\n}',
    build: 'Display inline errors for item-name, quantity, price, and notes and clear them on edit',
    instructions:
      '1. Write `showErrors(errors)` updating all 4 `.field-error` paragraphs with `.textContent` and setting `aria-invalid`.\n2. Focus the first invalid input and set `#form-status` text.\n3. Add an `input` listener on `#item-form` to clear a field\'s error as the user edits it.',
    input: 'Invalid form submission',
    expected: 'Errors show below each invalid field, focus moves to the first broken field, and typing clears each error.',
    hints: [
      'Always use `.textContent`.',
      'Make sure empty Notes does NOT trigger an error.',
      'Check `index.html` still loads with zero errors.',
    ],
    mistakes: 'Putting an error on Notes when Notes is blank.',
    test: 'Submit blank form -> Item Name, Quantity, and Price show errors, while Notes stays valid.',
    check: [
      'Field errors render cleanly via textContent',
      'Notes remains optional with no false error',
      'Editing clears stale field errors',
    ],
    question: 'Why does leaving Notes blank still pass validation?',
    lessons: '10,12',
    quiz: {
      prompt: 'Phase 4 Check: Which check correctly ensures a user\'s Quantity input is a positive whole integer?',
      options: [
        'parseInt(rawQty) > 0',
        'rawQty !== "" && Number.isInteger(Number(rawQty)) && Number(rawQty) > 0',
        'typeof rawQty === "number"',
      ],
      answer: 1,
      explanation: 'Checking non-empty, `Number.isInteger(Number(rawQty))`, and `> 0` rejects blanks, `"10abc"`, `"2.5"`, `"0"`, and negatives.',
    },
  }),

  // Phase 5 — Node.js, Express and MySQL (POST + GET)
  step({
    id: 'set5-21',
    phase: P5,
    title: 'Set up Node.js and Express',
    target: 'backend/package.json & backend/server.js',
    why: 'We initialize a dedicated Express server on localhost (e.g. port `3004`) to serve both `GET /api/items` and `POST /api/items`.',
    concepts: 'Node.js, npm, Express, explicit CORS, express.json()',
    example: 'cd backend\nnode -v && npm -v\nnpm init -y\nnpm install express mysql2 dotenv cors',
    build: 'Install backend packages, configure .env, and start Express with /api/health',
    instructions:
      '1. Inside `inventory-management/backend`, run `npm install express mysql2 dotenv cors`.\n2. Copy `backend/.env.example` to `backend/.env` and fill in your local MySQL credentials.\n3. Configure `backend/server.js` with `dotenv`, explicit CORS, `express.json({ limit: "16kb" })`, malformed JSON error handling, `mysql2/promise` pool, and `GET /api/health`.\n4. Run `npm start` and test `http://localhost:3004/api/health`.',
    input: 'Terminal in backend/',
    expected: 'Express runs on port 3004 and `/api/health` responds with JSON.',
    hints: [
      'Add `"start": "node server.js"` to `package.json`.',
      'Never expose `.env` credentials in frontend code.',
      'Check `ALLOWED_ORIGIN` matches your Live Server URL.',
    ],
    mistakes: 'Forgetting `express.json()` middleware.',
    test: 'Open `http://localhost:3004/api/health` in the browser.',
    check: [
      'Backend dependencies installed',
      'Explicit CORS and express.json() configured',
      '/api/health works cleanly',
    ],
    question: 'Why must `ALLOWED_ORIGIN` in `.env` match your frontend Live Server URL?',
  }),
  step({
    id: 'set5-22',
    phase: P5,
    title: 'Create the inventory database',
    target: 'database/schema.sql · CREATE DATABASE inventory_db',
    why: 'Creating `inventory_db` isolates store inventory records in their own local MySQL database.',
    concepts: 'MySQL Community Server, CREATE DATABASE, USE',
    example: 'CREATE DATABASE IF NOT EXISTS inventory_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_unicode_ci;\nUSE inventory_db;',
    build: 'Create inventory_db in local MySQL',
    instructions:
      '1. Ensure local MySQL 8.x service is running.\n2. Add `CREATE DATABASE IF NOT EXISTS inventory_db ...;` and `USE inventory_db;` in `database/schema.sql`.\n3. Execute via MySQL Workbench or `mysql -u root -p < database/schema.sql`.',
    input: 'database/schema.sql',
    expected: '`SHOW DATABASES;` lists `inventory_db`.',
    hints: [
      'Set `DB_NAME=inventory_db` in `backend/.env`.',
      'Keep `DB_HOST=127.0.0.1`.',
      'Confirm `/api/health` reports `"database": "connected"`.',
    ],
    mistakes: 'Leaving `DB_NAME=portfolio_db` in `.env` by mistake.',
    test: 'Run `SHOW DATABASES;` in MySQL.',
    check: [
      'inventory_db created in MySQL',
      'backend/.env points to inventory_db',
    ],
    question: 'How can you verify right away that Express connected to `inventory_db`?',
  }),
  step({
    id: 'set5-23',
    phase: P5,
    title: 'Create the items table',
    target: 'database/schema.sql · items table with DECIMAL(10,2)',
    why: 'Using `INT` for quantity and `DECIMAL(10,2)` for price guarantees exact currency math and clean inventory rows.',
    concepts: 'CREATE TABLE, INT, DECIMAL(10,2), optional notes column, TIMESTAMP',
    example: 'CREATE TABLE IF NOT EXISTS items (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  item_name VARCHAR(120) NOT NULL,\n  quantity INT NOT NULL,\n  price DECIMAL(10, 2) NOT NULL,\n  notes VARCHAR(300) NOT NULL DEFAULT "",\n  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
    build: 'Create the items table with DECIMAL(10,2) price and optional notes',
    instructions:
      '1. Add `CREATE TABLE IF NOT EXISTS items (...)` with columns `id`, `item_name`, `quantity`, `price` (`DECIMAL(10, 2)`), `notes`, and `created_at` to `database/schema.sql`.\n2. Execute `database/schema.sql` in MySQL.\n3. Run `DESCRIBE inventory_db.items;` and verify `price` is `decimal(10,2)`.',
    input: 'database/schema.sql',
    expected: '`DESCRIBE items;` displays all 6 columns with `price` typed as `decimal(10,2)`.',
    hints: [
      '`DECIMAL(10, 2)` stores up to 10 total digits with 2 digits after the decimal point.',
      'Optional `notes` defaults to `""` cleanly.',
      'Optionally seed 2 starter rows in SQL or add them through your form in Phase 6!',
    ],
    mistakes: 'Using `FLOAT` or `DOUBLE` for `price`, which introduces binary floating-point rounding inaccuracies.',
    test: 'Run `DESCRIBE inventory_db.items;` in MySQL.',
    check: [
      'items table created with all 6 required columns',
      'price uses DECIMAL(10,2), not FLOAT',
      'DESCRIBE confirms schema',
    ],
    question: 'What does `(10, 2)` mean in `DECIMAL(10, 2)`?',
  }),
  step({
    id: 'set5-24',
    phase: P5,
    title: 'Implement POST /api/items',
    target: 'backend/server.js · POST /api/items route',
    why: 'A dedicated `POST /api/items` endpoint receives new product JSON from `add-item.html`, validates it, and saves it to MySQL.',
    concepts: 'Express POST route, async/await, HTTP 201',
    example: 'app.post("/api/items", async (req, res) => {\n  // 1. Validate item_name, quantity, price, notes (Step 25)\n  // 2. Insert with parameterized SQL (Step 26)\n});',
    build: 'Create the async POST /api/items route handler in backend/server.js',
    instructions:
      '1. Add `app.post("/api/items", async (req, res) => { ... })` to `backend/server.js`.\n2. Parse `item_name`, `quantity`, `price`, and `notes` from `req.body` inside `try/catch`.\n3. Proceed to Step 25 and 26 to add server validation and parameterized SQL.',
    input: 'POST /api/items JSON payload',
    expected: 'Route handler is registered cleanly in Express.',
    hints: [
      'Always wrap DB queries in `try/catch`.',
      'Keep route paths consistent (`/api/items` for both GET and POST).',
      'Restart Express after edits.',
    ],
    mistakes: 'Using `/api/item` (singular) on POST and `/api/items` (plural) on GET.',
    test: 'Verify Express restarts with zero syntax errors.',
    check: [
      'POST /api/items handler added',
      'Route path matches frontend fetch URL',
    ],
    question: 'Why is using the same REST collection path `/api/items` for both `GET` (list) and `POST` (create) standard practice?',
  }),
  step({
    id: 'set5-25',
    phase: P5,
    title: 'Validate item data server-side',
    target: 'backend/server.js · server validation for item_name, quantity, price, notes',
    why: 'Strict server-side type and range validation protects `inventory_db.items` from negative quantities, zero prices, booleans (`true` converts to `1` if unchecked!), or oversized strings.',
    concepts: 'Server-side numeric validation, rejecting booleans/strings, HTTP 400',
    example: 'const itemName = typeof req.body?.item_name === "string" ? req.body.item_name.trim() : "";\nconst rawQty = req.body?.quantity;\nconst quantity = typeof rawQty === "boolean" || rawQty === "" || rawQty === null || rawQty === undefined ? NaN : Number(rawQty);\nif (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000000) details.quantity = "Quantity must be an integer greater than 0.";',
    build: 'Validate item_name, positive integer quantity, positive decimal price, and optional notes on Express',
    instructions:
      '1. Validate `item_name` (non-empty string, <= 120 chars).\n2. Validate `quantity`: reject booleans/null/empty, convert with `Number()`, require `Number.isInteger(quantity) && quantity > 0 && quantity <= 1000000`.\n3. Validate `price`: reject booleans/null/empty, convert with `Number()`, require `Number.isFinite(price) && price > 0 && price <= 99999999.99` and max 2 decimal places (`Math.round(price * 100) === Number((price * 100).toFixed(6))`).\n4. Validate `notes`: optional string (`""` if omitted), <= 300 chars.\n5. Return HTTP `400` with `{ error: "Please fix the invalid fields.", details }` on failure.',
    input: 'Direct POST with `{ "item_name": "Pen", "quantity": -5, "price": 0 }` or `{ "quantity": true }`',
    expected: 'Express rejects with HTTP 400 JSON and never touches MySQL.',
    hints: [
      'Watch out for JavaScript quirk: `Number(true)` is `1`! Always guard `typeof raw !== "boolean"` on server inputs!',
      'Round/format price to 2 decimal places (`price.toFixed(2)`) when inserting into `DECIMAL(10,2)`.',
      'Return immediately on any validation error.',
    ],
    mistakes: 'Forgetting `typeof raw !== "boolean"`, allowing `{ "quantity": true, "price": true }` to pass as `1`!',
    test: 'Send a direct POST with `quantity: 0`, `quantity: 2.5`, `quantity: true`, and `price: -10` — every one must return HTTP 400.',
    check: [
      'Rejects empty item_name, zero/negative/decimal/boolean quantity',
      'Rejects zero/negative/non-numeric/boolean price',
      'Allows optional empty notes up to 300 chars',
    ],
    question: 'Why must server numeric checks explicitly reject booleans like `true`?',
  }),
  step({
    id: 'set5-26',
    phase: P5,
    title: 'Insert items using parameterized SQL',
    target: 'backend/server.js · parameterized INSERT INTO items',
    why: 'Parameterized SQL inserts validated inventory items safely and returns the created record so the frontend can show instant confirmation.',
    concepts: 'Parameterized INSERT, HTTP 201 Created, DECIMAL string formatting',
    example: 'const [result] = await pool.execute(\n  "INSERT INTO items (item_name, quantity, price, notes) VALUES (?, ?, ?, ?)",\n  [itemName, quantity, price.toFixed(2), notes]\n);\nreturn res.status(201).json({\n  id: result.insertId,\n  item: { id: result.insertId, item_name: itemName, quantity, price: price.toFixed(2), notes },\n  message: "Item added to inventory!"\n});',
    build: 'Insert validated items with pool.execute() and return HTTP 201 JSON',
    instructions:
      '1. Execute `pool.execute("INSERT INTO items (item_name, quantity, price, notes) VALUES (?, ?, ?, ?)", [itemName, quantity, price.toFixed(2), notes])`.\n2. Return HTTP `201` with the created item object and confirmation message.\n3. Handle unexpected DB errors safely with HTTP `500`.',
    input: 'Valid POST /api/items request',
    expected: 'HTTP 201 returned with created item and new row appears in `inventory_db.items`.',
    hints: [
      'Passing `price.toFixed(2)` sends an exact decimal string like `"12.50"` to MySQL `DECIMAL(10,2)`.',
      'Verify 4 `?` placeholders match the 4 values.',
      'Never interpolate variables directly into SQL.',
    ],
    mistakes: 'Swapping `quantity` and `price` order in the parameter array.',
    test: 'Send a valid POST and verify the row in MySQL.',
    check: [
      'Parameterized INSERT uses 4 ? placeholders',
      'Returns HTTP 201 with created item summary',
      'MySQL stores exact DECIMAL(10,2) price',
    ],
    question: 'Why is passing `price.toFixed(2)` clean for a `DECIMAL(10,2)` column?',
  }),
  step({
    id: 'set5-27',
    phase: P5,
    title: 'Implement GET /api/items',
    target: 'backend/server.js · GET /api/items SELECT endpoint',
    why: 'Now your backend does BOTH sides of CRUD: `GET /api/items` reads live rows from MySQL so the inventory dashboard always reflects real database state!',
    concepts: 'Express GET route, SQL SELECT, ORDER BY, HTTP 200 OK',
    example: 'app.get("/api/items", async (_req, res) => {\n  try {\n    const [rows] = await pool.execute(\n      "SELECT id, item_name, quantity, price, notes, created_at FROM items ORDER BY id DESC"\n    );\n    return res.json({ items: rows });\n  } catch (err) {\n    console.error("GET /api/items failed:", err.code || err.message);\n    return res.status(500).json({ error: "Unable to load inventory right now." });\n  }\n});',
    build: 'Implement GET /api/items returning live MySQL records as JSON',
    instructions:
      '1. Add `app.get("/api/items", async (_req, res) => { ... })` to `backend/server.js`.\n2. Select explicit columns (`id, item_name, quantity, price, notes, created_at`) ordered newest-first (`ORDER BY id DESC`).\n3. Return `{ items: rows }` with HTTP `200 OK`.\n4. Restart Express and open `http://localhost:3004/api/items` in your browser!',
    input: 'Browser GET http://localhost:3004/api/items',
    expected: 'Browser displays JSON `{ "items": [ ... ] }` showing every item currently stored in `inventory_db.items`.',
    hints: [
      'Selecting explicit column names is cleaner and safer than `SELECT *`.',
      'Remember `await pool.execute(...)` returns `[rows, fields]`, so destructure `const [rows] = ...`!',
      'Returning `{ items: rows }` gives a predictable object envelope.',
    ],
    mistakes: 'Forgetting array destructuring (`const rows = await pool.execute(...)`), which returns `[rows, fieldMetadata]` instead of just `rows`!',
    test: 'Visit `http://localhost:3004/api/items` in the browser and verify clean JSON array inside `items`.',
    check: [
      'GET /api/items queries inventory_db.items',
      'Destructured [rows] cleanly',
      'Browser displays valid JSON at /api/items',
    ],
    question: 'Why do we write `const [rows] = await pool.execute(...)` with square brackets around `rows`?',
    lessons: '18',
  }),
  step({
    id: 'set5-28',
    phase: P5,
    title: 'Retrieve items from MySQL and inspect JSON shape',
    target: 'Verify GET /api/items response shape & types',
    why: 'Inspecting the exact JSON returned by MySQL (`price` as `"12.50"` string, `quantity` as integer, `created_at` ISO timestamp) ensures your frontend handles every field cleanly.',
    concepts: 'API contract inspection, DECIMAL string serialization in mysql2',
    example: '{\n  "items": [\n    { "id": 1, "item_name": "Notebook A4 Pack", "quantity": 24, "price": "4.50", "notes": "Ruled", "created_at": "..." }\n  ]\n}',
    build: 'Verify GET /api/items returns expected columns when empty and when populated',
    instructions:
      '1. Open `http://localhost:3004/api/items` when the table has 0 rows (confirm `{ "items": [] }`) and after inserting 1–2 rows.\n2. Notice that `price` comes back as `"4.50"` — which is why Step 08 used `Number(item.price).toFixed(2)`!\n3. Confirm `created_at` and `id` appear on every item.',
    input: 'GET /api/items response',
    expected: 'JSON structure matches `{ items: [...] }` cleanly for both empty and populated states.',
    hints: [
      'Checking API JSON directly in the browser or DevTools saves huge debugging time before wiring the UI.',
      'Ensure empty table returns `200` with `{ "items": [] }`, NOT a 404 or 500 error!',
      'Confirm zero database credentials or SQL details appear in the response.',
    ],
    mistakes: 'Returning HTTP 404 when the items table is empty — an empty inventory list is a valid `200 OK` with `[]`!',
    test: 'Inspect `http://localhost:3004/api/items` JSON in the browser.',
    check: [
      'Verified empty table returns 200 with items: []',
      'Verified populated table returns exact columns',
      'Noted DECIMAL string format for price',
    ],
    question: 'Why should an empty inventory table return HTTP 200 `{ "items": [] }` instead of HTTP 404?',
    quiz: {
      prompt: 'Phase 5 Check: In `mysql2/promise`, what does `await pool.execute("SELECT ...")` resolve to?',
      options: [
        'A single object',
        'A two-element array `[rows, fields]`, where `rows` is the array of database records',
        'A raw HTML table string',
      ],
      answer: 1,
      explanation: '`pool.execute()` resolves to `[rows, fields]`, so we destructure `const [rows] = await pool.execute(...)`.',
    },
  }),

  // Phase 6 — Integration and testing
  step({
    id: 'set5-29',
    phase: P6,
    title: 'Display database records in the frontend',
    target: 'frontend/script.js · loadInventory() using GET /api/items',
    why: 'Replacing static `sampleItems` with `fetch("http://localhost:3004/api/items")` connects your live dashboard directly to MySQL!',
    concepts: 'async loadInventory(), GET fetch(), loading & error states',
    example: 'const API_BASE = "http://localhost:3004";\nasync function loadInventory() {\n  const status = document.getElementById("inventory-status");\n  if (!document.getElementById("inventory-body")) return;\n  status.textContent = "Loading inventory from database...";\n  try {\n    const res = await fetch(`${API_BASE}/api/items`);\n    if (!res.ok) throw new Error("Server error");\n    const data = await res.json();\n    renderInventory(data.items || []);\n    status.textContent = `Loaded ${(data.items || []).length} product(s) from MySQL.`;\n  } catch {\n    status.textContent = "Cannot connect to inventory server on localhost:3004. Start backend/server.js and refresh.";\n  }\n}',
    build: 'Fetch live products from GET /api/items when index.html loads',
    instructions:
      '1. Write `async function loadInventory()` in `frontend/script.js`.\n2. Show `"Loading inventory from database..."` while waiting.\n3. Fetch `GET http://localhost:3004/api/items`, check `res.ok`, parse JSON, and pass `data.items` straight into `renderInventory(...)`.\n4. Call `loadInventory()` on page load (and add an optional Refresh button!).\n5. In `catch`, display a clear offline banner explaining how to start the backend.',
    input: 'index.html with Express + MySQL running',
    expected: 'Refreshing index.html loads real rows directly from MySQL and recalculates all 4 summary cards.',
    hints: [
      'Because Step 07 used exact DB property names (`item_name`, `quantity`, `price`, `notes`), `renderInventory()` works with ZERO changes!',
      'Keep `Number(item.price).toFixed(2)` so MySQL DECIMAL strings render cleanly.',
      'Test stopping Express and refreshing `index.html` to confirm the offline message appears.',
    ],
    mistakes: 'Forgetting `if (!document.getElementById("inventory-body")) return;` and running `loadInventory()` unnecessarily on `add-item.html`.',
    test: 'Insert a row via MySQL Workbench or POST, refresh `index.html`, and see it appear automatically!',
    check: [
      'loadInventory() fetches GET /api/items on index.html',
      'Summary cards and stock badges compute from real MySQL data',
      'Offline backend shows clear recovery message',
    ],
    question: 'How do you know `index.html` is displaying live MySQL data rather than the old `sampleItems` array?',
    lessons: '17,18,19',
  }),
  step({
    id: 'set5-30',
    phase: P6,
    title: 'Connect Add Item and refresh the product list',
    target: 'frontend/script.js · POST /api/items + live refresh',
    why: 'Connecting `add-item.html` to `POST /api/items` and letting users jump straight back to the refreshed Inventory table completes the full create-and-read loop!',
    concepts: 'fetch() POST, JSON.stringify(), refreshing live state after creation',
    example: 'const res = await fetch(`${API_BASE}/api/items`, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ item_name: itemName, quantity, price, notes }),\n});',
    build: 'Wire #item-form submit to POST /api/items and verify the product list updates immediately',
    instructions:
      '1. Make the `#item-form` submit listener `async`.\n2. Validate locally first; if invalid, show errors and return.\n3. Disable `#save-item-btn`, show `"Saving item..."`, and `POST` JSON `{ item_name, quantity, price, notes }` to `http://localhost:3004/api/items`.\n4. On `res.ok` (201): call `itemForm.reset()`, show confirmation with a link `"View updated inventory"` (`index.html`), and if you also render a quick recent-items preview or single-page view, call `await loadInventory()` to refresh immediately!\n5. Re-enable `#save-item-btn` inside `finally`.',
    input: 'New item added via add-item.html',
    expected: 'Item saves with HTTP 201, confirmation appears, and navigating to Inventory immediately displays the new item and updated totals.',
    hints: [
      'Always send numbers (`quantity`, `price`) cleanly inside `JSON.stringify(...)`.',
      'If you also show a mini inventory list below the form, calling `await loadInventory()` refreshes it without reloading the page.',
      'Navigating to `index.html` runs `loadInventory()` fresh from MySQL every time.',
    ],
    mistakes: 'Sending `itemName` (camelCase) in JSON while Express reads `req.body.item_name` (snake_case).',
    test: 'Add `"Desk Lamp"`, qty `3`, price `24.50` -> click Inventory -> verify Desk Lamp appears with `"Low Stock"` and totals increased by 3 units and `$73.50`!',
    check: [
      'POST /api/items sends exact JSON keys',
      'Form resets on 201 success only',
      'Inventory table and summary cards reflect newly added items immediately',
    ],
    question: 'Why must the JSON key names sent by `fetch()` match the exact property names read by `req.body` in Express?',
  }),
  step({
    id: 'set5-31',
    phase: P6,
    title: 'Handle loading, success and error states',
    target: 'frontend/script.js · complete UX state handling',
    why: 'Clear loading, success, validation error, and server-offline states make your inventory app feel reliable and professional.',
    concepts: 'UI state machine (idle -> loading -> success / error), button locking',
    example: 'if (!res.ok) {\n  if (data.details) showErrors(data.details);\n  setStatus(data.error || "Could not add item.", "error");\n  return;\n}\nitemForm.reset();\nsetStatus(`Saved "${data.item.item_name}" (#${data.id}) to inventory!`, "success");',
    build: 'Verify loading, 201 success, 400 validation, 500 server, and offline states on both pages',
    instructions:
      '1. Verify `index.html` shows loading text while fetching, empty-table message when 0 items exist, live table when populated, and friendly offline error if Express is stopped.\n2. Verify `add-item.html` disables the button while saving, shows green confirmation on 201, shows field details on 400, and preserves inputs on network failure.\n3. Confirm all status elements use `.textContent` and `role="status"`.',
    input: 'All UI states across both pages',
    expected: 'No silent failures, no stuck disabled buttons, and no lost inputs on error.',
    hints: [
      'Stop Express and test BOTH pages (`index.html` and `add-item.html`) to verify friendly recovery messages.',
      'Restart Express and click Retry/Refresh to confirm recovery works.',
      'Never use `innerHTML` with API strings.',
    ],
    mistakes: 'Leaving `"Saving item..."` stuck on screen when `fetch()` throws a network error.',
    test: 'Simulate offline server on both pages and confirm clean error banners.',
    check: [
      'Loading, empty, populated, and error states verified on Inventory page',
      'Loading, 201, 400, and offline states verified on Add Item page',
      'Submit button never gets stuck disabled',
    ],
    question: 'Why is handling an empty inventory list (`items: []`) cleanly just as important as handling errors?',
  }),
  step({
    id: 'set5-32',
    phase: P6,
    title: 'Test invalid quantities and prices',
    target: 'Full numeric boundary & XSS test matrix',
    why: 'Numeric and security boundary tests verify your validation holds on both the browser and the Express server.',
    concepts: 'Boundary testing, client vs server checks, XSS safety check',
    example: 'Test cases:\n- quantity = 0, -3, 2.5, "abc", true -> rejected (400)\n- price = 0, -10, "free", 12.999 -> rejected (400)\n- item_name = "<b>Tape</b>" -> rendered literally as text, NOT bold HTML!\n- valid item (qty 3, price 19.99) -> 201 + Low Stock + $59.97 value',
    build: 'Run every invalid numeric, direct server, XSS safety, and mobile test case',
    instructions:
      '1. On `add-item.html`, test blank fields, quantity `0`, `-2`, `1.5`, `"abc"`, price `0`, `-5`, `"12.999"`, `"abc"`.\n2. Bypass browser JS by sending invalid POST payloads directly to `http://localhost:3004/api/items` (including `quantity: true` and `price: -1`) and verify Express returns HTTP 400.\n3. Test adding an item named `"<b>Safe Test</b>"` and open `index.html` — confirm the literal text `<b>Safe Test</b>` appears (proving `.textContent` blocked HTML injection!).\n4. Test both pages at 360px mobile width.',
    input: 'TEST_CASES.md',
    expected: 'All invalid numeric inputs rejected client + server; HTML tags render harmlessly as text; mobile table scrolls smoothly inside `.table-wrap`.',
    hints: [
      'Testing `"<b>Safe Test</b>"` is a classic way to prove your table does not have an XSS bug.',
      'Verify total inventory value updates with exact 2-decimal accuracy after adding an item.',
      'Check double-clicking Add Item only creates one row.',
    ],
    mistakes: 'Seeing bold `Safe Test` in the table — that means `innerHTML` was used unsafely and must be changed to `textContent`!',
    test: 'Complete every case in TEST_CASES.md.',
    check: [
      'Invalid quantities and prices rejected client + server',
      'HTML-like item name renders safely as plain text (XSS-safe)',
      'Exact currency totals verified',
      'Responsive 360px layout verified',
    ],
    question: 'Why did testing an item named `"<b>Safe Test</b>"` prove whether your table rendering is safe from XSS?',
  }),
  step({
    id: 'set5-33',
    phase: P6,
    title: 'Verify MySQL storage',
    target: 'MySQL Workbench / CLI · SELECT on inventory_db.items',
    why: 'Comparing the browser table against `SELECT * FROM inventory_db.items` proves end-to-end persistence and exact `DECIMAL(10,2)` storage.',
    concepts: 'SQL SELECT, persistence across server restart',
    example: 'SELECT id, item_name, quantity, price, (quantity * price) AS line_value, notes, created_at\nFROM inventory_db.items\nORDER BY id DESC;',
    build: 'Query inventory_db.items, restart Express, and confirm browser data persists',
    instructions:
      '1. Run `SELECT id, item_name, quantity, price, (quantity * price) AS line_value, notes, created_at FROM inventory_db.items ORDER BY id DESC;` in MySQL.\n2. Confirm SQL `line_value` matches your browser\'s Line Value column to the penny.\n3. Stop Express (Ctrl+C), start Express again (`npm start`), refresh `index.html`, and verify every item is still displayed!',
    input: 'MySQL query + server restart test',
    expected: 'Browser totals match MySQL `SUM(quantity * price)` exactly and survive server restarts.',
    hints: [
      'Bonus SQL check: run `SELECT SUM(quantity) AS total_units, SUM(quantity * price) AS total_value FROM inventory_db.items;` and compare with your summary cards!',
      'Clean up any scratch test rows (like `"<b>Safe Test</b>"`) if you want a neat demo dataset.',
      'Confirm zero invalid rows exist in the table.',
    ],
    mistakes: 'Forgetting to restart Express during testing to prove data lives in MySQL, not in a server JS array.',
    test: 'Compare `SELECT SUM(quantity * price) FROM inventory_db.items;` with `#stat-value` on `index.html`.',
    check: [
      'Queried inventory_db.items in MySQL',
      'Browser totals match SQL SUM() exactly',
      'Verified data survives restarting Express and refreshing browser',
    ],
    question: 'What did stopping and restarting `node server.js` prove about where your inventory data is stored?',
  }),
  step({
    id: 'set5-34',
    phase: P6,
    title: 'Complete the project and review',
    target: 'Final capstone walkthrough & submission',
    why: 'Congratulations — completing Set 5 means you have built a genuine two-way full-stack application (GET + POST) backed by Express and MySQL!',
    concepts: 'Full-stack capstone reflection, clean submission packaging',
    example: 'Exclude before zipping:\n- backend/node_modules/\n- backend/.env (keep backend/.env.example)',
    build: 'Review every checklist item, package cleanly without secrets, and submit for teacher feedback',
    instructions:
      '1. Walk through the complete two-way flow: `index.html` (`GET /api/items`) -> `add-item.html` (`POST /api/items`) -> `inventory_db.items` -> refreshed `index.html`.\n2. Verify `backend/.env` and `backend/node_modules/` are NOT inside your submission ZIP.\n3. Optionally explore extensions: search/filter inventory by name, Low Stock filter toggle, or `PATCH /api/items/:id` to update stock quantities.\n4. Submit your clean ZIP or screenshots below for teacher review.',
    input: 'Completed Inventory Management Website',
    expected: 'A complete, responsive, XSS-safe Inventory Management full-stack web application reading and writing real MySQL records.',
    hints: [
      'Keep `database/schema.sql`, `backend/.env.example`, and `README.md` in your ZIP.',
      'Be ready to explain GET vs POST, DECIMAL(10,2), parameterized SQL, and XSS-safe DOM rendering.',
      'Remember static hosting like Cloudflare Pages only serves `frontend/`; local Node + MySQL run on your machine.',
    ],
    mistakes: 'Including `backend/.env` or `backend/node_modules/` in the uploaded ZIP.',
    test: 'Inspect the ZIP file contents before uploading.',
    check: [
      'GET /api/items loads live MySQL rows into table and summary cards',
      'POST /api/items validates positive integer qty & DECIMAL price client + server',
      'Table renders user strings safely with textContent',
      'ZIP excludes .env and node_modules',
    ],
    question: 'How would you add a "Restock +1" button later using HTTP `PATCH` and parameterized SQL `UPDATE`?',
    quiz: {
      prompt: 'Phase 6 Check: Why must `renderInventory()` use `.textContent` instead of `.innerHTML` when displaying `item.item_name` and `item.notes` loaded from MySQL?',
      options: [
        'Because `.innerHTML` cannot display numbers',
        'Because database values came from user input — putting them into `.innerHTML` creates a Cross-Site Scripting (XSS) vulnerability',
        'Because `.textContent` automatically sorts the table',
      ],
      answer: 1,
      explanation: 'Any user-supplied data stored in a database and rendered back to the browser must be inserted as plain text (`.textContent`), never executable HTML.',
    },
  }),
];

const teacherSolution = `# Teacher Reference Solution — SET 5: Inventory Management Website
# Private instructor reference (never exposed to students unless explicitly released after an attempt).

## 1. database/schema.sql
CREATE DATABASE IF NOT EXISTS inventory_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE inventory_db;

CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_name VARCHAR(120) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  notes VARCHAR(300) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

## 2. backend/server.js (Key Reference Implementation)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3004;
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
  database: process.env.DB_NAME || "inventory_db",
  waitForConnections: true,
  connectionLimit: 10,
});

const PRICE_RE = /^\\d+(\\.\\d{1,2})?$/;

app.get("/api/health", async (_req, res) => {
  try {
    await pool.execute("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, error: "Database unavailable." });
  }
});

app.get("/api/items", async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, item_name, quantity, price, notes, created_at FROM items ORDER BY id DESC"
    );
    return res.json({ items: rows });
  } catch (err) {
    console.error("GET /api/items failed:", err.code || err.message);
    return res.status(500).json({ error: "Unable to load inventory right now." });
  }
});

app.post("/api/items", async (req, res) => {
  const itemName = typeof req.body?.item_name === "string" ? req.body.item_name.trim() : "";
  const notes = req.body?.notes === undefined || req.body?.notes === null
    ? ""
    : typeof req.body.notes === "string" ? req.body.notes.trim() : null;
  const rawQty = req.body?.quantity;
  const rawPrice = req.body?.price;

  const quantity = typeof rawQty === "boolean" || rawQty === "" || rawQty === null || rawQty === undefined
    ? NaN : Number(rawQty);
  const priceStr = typeof rawPrice === "number" ? String(rawPrice) : typeof rawPrice === "string" ? rawPrice.trim() : "";
  const price = typeof rawPrice === "boolean" || !priceStr ? NaN : Number(priceStr);

  const details = {};
  if (!itemName) details["item-name"] = "Item name is required.";
  else if (itemName.length > 120) details["item-name"] = "Item name must be 120 characters or fewer.";
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000000) {
    details.quantity = "Quantity must be an integer greater than 0.";
  }
  if (!Number.isFinite(price) || price <= 0 || price > 99999999.99 || !PRICE_RE.test(priceStr)) {
    details.price = "Price must be a valid number greater than 0 (up to 2 decimal places).";
  }
  if (notes === null || notes.length > 300) {
    details.notes = "Notes must be text of 300 characters or fewer.";
  }

  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: "Please fix the invalid fields.", details });
  }

  try {
    const fixedPrice = price.toFixed(2);
    const [result] = await pool.execute(
      "INSERT INTO items (item_name, quantity, price, notes) VALUES (?, ?, ?, ?)",
      [itemName, quantity, fixedPrice, notes]
    );
    return res.status(201).json({
      id: result.insertId,
      item: { id: result.insertId, item_name: itemName, quantity, price: fixedPrice, notes },
      message: "Item added to inventory!",
    });
  } catch (err) {
    console.error("POST /api/items failed:", err.code || err.message);
    return res.status(500).json({ error: "Unable to save inventory item right now." });
  }
});

app.listen(PORT, () => console.log(\`Inventory backend listening on http://localhost:\${PORT}\`));

## 3. Full runnable teacher reference files
Available in repository under: teacher-solutions/set5-inventory-management/
`;

export const set5Inventory = {
  key: 'set5-inventory',
  brief: {
    title: 'SET 5 — Inventory Management Website',
    description:
      'Build a complete two-way Inventory Management Website that fetches live products from MySQL (`GET /api/items`), calculates totals, inventory value, and stock status, and adds new items via a validated form (`POST /api/items`) stored with `DECIMAL(10,2)` pricing.',
    difficulty: 'Intermediate (Full-Stack Set 5 of 5)',
    technologies: 'HTML, CSS, Vanilla JavaScript, Node.js, Express, MySQL (mysql2)',
    preview: 'inventory',
    collection: V3_COLLECTION,
    sequence: '5',
    prerequisiteProject: 'SET 4 — School Website',
    lockPrerequisite: 'false',
    objectives:
      'Build an accessible inventory dashboard with summary metrics and conditional stock badges, perform strict numeric integer/decimal validation on both client and server, store currency with SQL `DECIMAL(10,2)`, and implement full `GET` + `POST` live synchronization with MySQL.',
    prerequisites:
      'HTML, CSS, JavaScript variables, arithmetic, conditionals, loops, functions, arrays of objects, and basic DOM updates. All form event handling, numeric parsing, Express GET/POST, and MySQL steps are taught completely inside this project.',
    software: 'VS Code, modern browser with DevTools, Node.js LTS (v20+), and local MySQL Community Server 8.x',
    folder:
      'inventory-management/\n  frontend/\n    index.html · add-item.html\n    style.css · script.js\n  backend/\n    server.js · package.json · .env.example\n  database/\n    schema.sql\n  README.md',
    architecture: ARCHITECTURE_DIAGRAM + '\n\n' + ARCHITECTURE_EXPLAINED,
    setup: LOCAL_SETUP_GUIDE,
    troubleshooting: COMMON_ERRORS_GUIDE,
    sample:
      'Inventory item example:\nItem Name: Notebook A4 Pack\nQuantity: 24\nPrice: 4.50\nNotes: Ruled 200 pages (optional)',
    expected:
      'A responsive Inventory Management dashboard that reads live products from `inventory_db.items` via `GET /api/items`, computes total units, exact total value, and In Stock / Low Stock badges, and saves validated new items via `POST /api/items`.',
    design:
      'Header with Inventory and Add Item links. Four summary cards (Products, Total Units, Inventory Value, Low Stock) above a clean responsive `<table>` with right-aligned currency columns and color+text status pills. Single-column Add Item form.',
    tests:
      '1. `GET /api/items` on empty table -> HTTP 200 `{ items: [] }` + friendly empty row in UI.\n2. Valid `POST /api/items` -> HTTP 201 + new row in `inventory_db.items` with exact `DECIMAL(10,2)` price.\n3. Inventory page refreshes and displays newly added item + accurate total units and total value.\n4. Invalid quantity (`0`, `-5`, `2.5`, `"abc"`, `true`) -> rejected client & server (HTTP 400).\n5. Invalid price (`0`, `-1`, `"abc"`, `"12.999"`, `true`) -> rejected client & server (HTTP 400).\n6. Optional empty notes -> accepted cleanly.\n7. Item named `"<b>Safe</b>"` -> rendered as plain text (XSS-safe).\n8. Data survives restarting Express and refreshing browser.',
    improvements:
      'Optional extensions after completing Step 34:\n• Add a live search bar and "Low Stock Only" toggle on the dashboard.\n• Add a `PATCH /api/items/:id` endpoint to adjust stock quantity in MySQL.\n• Add CSV export of current inventory rows.',
    links: SUBMISSION_GUIDE,
    lessons: '4,5,6,7,8,9,10,11,12,17,18,19',
    steps,
  },
  solution: teacherSolution,
  state: 'draft',
  audience: [],
  released: false,
  files: [],
};
