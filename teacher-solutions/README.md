# Teacher-Only Reference Solutions — JS LAB V3

These five folders contain **private instructor reference implementations** for testing, live classroom demos, and grading/feedback review:

1. `set1-personal-portfolio/` (`portfolio_db` · `contact_messages` · `POST /api/contact`)
2. `set2-library-management/` (`library_management_db` · `members` · `POST /api/members`)
3. `set3-local-library/` (`local_library_db` · `users` · `POST /api/register` with `bcrypt` + rate limiting)
4. `set4-school-website/` (`school_db` · `admission_enquiries` · `POST /api/admissions`)
5. `set5-inventory-management/` (`inventory_db` · `items` · `GET /api/items` + `POST /api/items`)

**Security boundary:**
- Never bundle `teacher-solutions/` into `dist/` or `dist-private/`.
- Never commit `.env` files containing real local MySQL passwords.
- Each project runs independently against its own local MySQL database — never against JS LAB's production Supabase database.
