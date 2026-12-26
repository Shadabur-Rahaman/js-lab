// Shared Beginner-Friendly Full-Stack Teaching References for JS LAB V3
// Each project remains independently understandable even if started out of sequence.

export const V3_COLLECTION = 'Intermediate Full-Stack Web Development — Set 1 to Set 5';

export const ARCHITECTURE_DIAGRAM =
  'Browser (HTML + CSS + JavaScript) -> HTTP Request (JSON via fetch) -> Node.js + Express Server (localhost) -> MySQL Database (Tables & SQL) -> JSON API Response -> Browser Updates Page';

export const ARCHITECTURE_EXPLAINED = [
  '1. Browser (Frontend): Shows your HTML structure, CSS styling, and runs client-side JavaScript to validate forms and send requests.',
  '2. JavaScript fetch(): Packages form values as JSON and sends an HTTP request (GET or POST) to your local Express server.',
  '3. Node.js + Express (Backend): Runs on your computer (for example http://localhost:3000), checks every input again for security, and talks to MySQL.',
  '4. MySQL (Database): Permanently stores structured rows inside tables on disk so records survive page refreshes and server restarts.',
  '5. API Response: Express sends back an HTTP status code (such as 201 Created, 200 OK, or 400 Bad Request) and a JSON message so the browser can show clear feedback.',
  'Security rule: Browser JavaScript must NEVER connect directly to MySQL or contain database passwords. Only your Node.js backend reads credentials from a private .env file.',
].join('\n');

export const LOCAL_SETUP_GUIDE = [
  '1. Install Node.js LTS (v20 or v22) from https://nodejs.org — keep "Add to PATH" checked on Windows. Close and reopen your terminal, then run: node -v and npm -v.',
  '2. Install MySQL Community Server 8.x (Windows: MySQL Installer with Server + MySQL Workbench; macOS: Homebrew `brew install mysql` or official DMG; Linux: `sudo apt install mysql-server`). Remember the local root password or create a dedicated local user.',
  '3. Download and extract the optional Starter Kit ZIP (or create the project folders yourself following Phase 2 and Phase 5). Open the project folder in VS Code.',
  '4. Database setup: Open MySQL Workbench (or run `mysql -u root -p` in terminal) and execute `database/schema.sql` to create this project\'s own local database and table.',
  '5. Backend setup: Open a terminal in `backend/`, copy `.env.example` to `.env`, fill in your own local MySQL credentials, run `npm install`, then start the server with `npm start`.',
  '6. Frontend preview: Open `frontend/index.html` using VS Code Live Server (e.g. http://127.0.0.1:5500) or serve it on a local port allowed by your backend CORS origin.',
  '7. Important hosting note: Publishing static HTML/CSS/JS to Cloudflare Pages does NOT deploy a local Node.js server or local MySQL database. Never connect student projects to JS LAB\'s production database.',
].join('\n');

export const COMMON_ERRORS_GUIDE = [
  '• "node is not recognized" / "command not found": Node.js is not installed or PATH has not refreshed. Reinstall Node.js LTS, restart VS Code and your terminal, then run `node -v`.',
  '• "Error: Cannot find module \'express\'" (or mysql2/dotenv/cors/bcrypt): You ran `node server.js` outside `backend/` or skipped `npm install`. Run `cd backend` then `npm install`.',
  '• "ECONNREFUSED 127.0.0.1:3306" (Cannot connect to MySQL): The MySQL service is stopped. On Windows open Services (services.msc) and start MySQL80; on macOS run `brew services start mysql`; on Linux run `sudo systemctl start mysql`.',
  '• "ER_ACCESS_DENIED_ERROR" (Access denied for user): DB_USER or DB_PASSWORD in `backend/.env` does not match your MySQL account. Recheck `.env` without sharing or committing it.',
  '• "ER_BAD_DB_ERROR" (Unknown database): You have not created the project database yet. Run `database/schema.sql` in MySQL Workbench or the MySQL CLI first.',
  '• "ER_NO_SUCH_TABLE" (Table does not exist): The database exists, but the `CREATE TABLE` statement was not executed inside it. Run `USE <db_name>;` and re-run `database/schema.sql`.',
  '• "EADDRINUSE" (Port already in use): Another Node server is already using that port. Stop the old terminal with Ctrl+C or set a free PORT in `.env`.',
  '• "Cannot POST /api/..." (404): Check that your Express route path and HTTP method (`app.post(...)`) match the exact URL in `fetch()`. Restart the server after editing `server.js`.',
  '• "TypeError: Failed to fetch": The backend server is stopped, the URL/port is wrong, or CORS blocked the request. Confirm `node server.js` is running and inspect the browser Network tab.',
  '• "CORS policy: No Access-Control-Allow-Origin": Your frontend origin (e.g. `http://127.0.0.1:5500`) is not listed in `ALLOWED_ORIGIN` in `backend/.env`. Update `.env` and restart Express.',
  '• "SyntaxError: Unexpected token ... in JSON" (Invalid JSON): The backend returned HTML (such as a 404 page) or you forgot `express.json()` middleware or the `Content-Type: application/json` header.',
  '• "Missing environment variables" / undefined `process.env.DB_HOST`: Make sure `backend/.env` exists (copied from `.env.example`), `require("dotenv").config()` (or `import "dotenv/config"`) runs at the top of `server.js`, and you started Node from inside `backend/`.',
].join('\n');

export const SUBMISSION_GUIDE = [
  '1. Confirm every phase checklist item is verified locally (valid submission saved in MySQL, invalid inputs rejected by both frontend and backend, responsive layout checked at mobile and desktop widths).',
  '2. Remove `backend/node_modules/` and NEVER include `backend/.env` (keep only `backend/.env.example`) before creating your submission ZIP.',
  '3. Attach your clean project ZIP or screenshots (plus an optional HTTPS GitHub link) under "Submit completed project" below for teacher review.',
].join('\n');

export function step({
  id,
  phase,
  title,
  target,
  why,
  concepts,
  example,
  build,
  instructions,
  input = '',
  expected,
  hints,
  mistakes,
  test,
  check,
  question,
  lessons = '',
  quiz = '',
  video = '',
}) {
  const out = {
    id,
    phase,
    title,
    target,
    why,
    concepts,
    example,
    build,
    instructions,
    input,
    expected,
    hints: Array.isArray(hints) ? hints.join('\n') : hints,
    mistakes,
    test,
    check: Array.isArray(check) ? check.join('\n') : check,
    question,
  };
  if (lessons) out.lessons = lessons;
  if (quiz) out.quiz = typeof quiz === 'string' ? quiz : JSON.stringify(quiz);
  if (video) out.video = video;
  return out;
}
