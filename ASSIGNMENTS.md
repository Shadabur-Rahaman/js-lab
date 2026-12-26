# Guided projects

Open /#assignments on the private site. Admins use Manage Assignments → New project or Edit project. The five panels cover basics, prerequisites, build steps, resources and preview/distribution. Save a draft with just a title. Add PDFs, screenshots or starter ZIPs from Attachments after saving. Select a step to restrict its file to that step’s availability. Choose students or all students explicitly before publishing. All includes future enrollments. Duplicate creates an unassigned draft. Editing a published project updates it for students on their next load.

EduTrack is an unassigned draft. Its 19 core steps cover a report for five subjects. The percentage on a project card measures completed core steps only. Dashboard subject results belong to the programming exercise. Expand an extension in Build steps and enable Unlock optional phase to offer it. Relocking hides its content and preserves milestone history.

Students start or continue from their saved step. The roadmap supports revisiting steps. Mark as complete saves the milestone in Supabase. Self-check boxes are temporary practice prompts. A review request may include a screenshot, ZIP, GitHub URL or HTTPS site, or no files or links. Teachers can respond with strengths, improvements, suggestions, practice areas and attachments. Request improvement permits another attempt. A manually released solution appears only after a review request. Downloaded copies cannot be recalled.

## Migration and verification

The original assignments migration must precede 20261214182654_guided_projects.sql. Already applied to JS Lab. On another environment review supabase migration list and supabase db push --dry-run, then apply the pending migration once. It keeps previous_brief, historical attempts, enrollment and storage, converts milestone names to stable IDs, adds current_step and replaces the service-only command. It upgrades the original untouched dashboard draft in place. Back up before migrating. Do not restore the old worker against the new schema. Roll back worker and database together from matching backups.

Run npm test, npm run build:private and psql -v ON_ERROR_STOP=1 -f supabase/tests/assignments.sql on the migrated database. The SQL fixtures roll back. Use Wrangler Pages to deploy dist-private to js-lab-private on main. Cloudflare Access remains mandatory. Exercise two separate enrolled accounts and verify upload/download bytes, resume, hidden phases and feedback before classroom rollout.

20 project files maximum, 8 MiB per upload. Use PNG/JPEG for screenshots, ZIP for code and PDF for teaching materials. Downloads are binary attachments. Validation does not include malware scanning. Removed objects may be shared by copies and remain private. The list loads classroom history within the Supabase response row limit.

## Starter kits

No migration is needed. Build and deploy the private worker and client together. Each project generates a seven-file starter in the browser from its available steps. EduTrack uses its existing preview type and stable edu-0 through edu-18 identifiers. The first four tasks now guide inspection of supplied files. Progress continues to use assignment_work.

Save a draft first. Open Upload or replace starter kit to select a ZIP or generate one from flat files. Inspect the manifest, download and review the files before saving. Use a custom ZIP for nested folders. Uploaded packages are static. Replace them when changing instructions or numbering. Keep solutions and locked phases out of all starter materials. Use Resources for screenshots, setup and tests. Custom packages are never executed in the dashboard. Removing the kit under Attachments restores automatic generation. Superseded objects remain in private storage because duplicates may still reference them.

Choose Publish Assignment, select recipients or all students, then confirm publication. Only active eligible students see published assignments. Preview as student before publishing.

## Intermediate Full-Stack Project Academy (V3)

Five complete full-stack guided projects (SET 1 Personal Portfolio, SET 2 Library Management, SET 3 Local Library, SET 4 School Website, and SET 5 Inventory Management; 159 steps total across 6 phases each) are provided as unpublished drafts via `supabase/migrations/20261226200000_fullstack_project_academy.sql` and the admin-only **Seed V3 Full-Stack Drafts** action in **Manage Assignments**.

1. **Seed drafts (if not already present)**: Either apply `supabase/migrations/20261226200000_fullstack_project_academy.sql` with the Supabase CLI or open **Manage Assignments** as an admin on `/#assignments` and click **Seed V3 Full-Stack Drafts**. Both paths are idempotent and save all five sets as `draft` with empty `audience` and `released = false`.
2. **Preview before publishing**: Open any draft project card and use **Preview as student** (or **Edit project** → Preview/Distribution) to inspect all 6 phases, architecture diagrams, design references, knowledge checks, and multi-folder starter ZIP downloads.
3. **Publish intentionally**: Choose **Publish Assignment**, select individual students or **All enrolled students**, optionally enable sequential locking if desired (default off), and confirm. Private teacher reference solutions remain hidden from students unless explicitly released after a student submits work.
4. **Teacher reference apps**: Runnable local reference apps live under `teacher-solutions/` (excluded from frontend builds). Each project runs locally on the student's or teacher's computer with its own Node.js/Express server and local MySQL database — never against JS Lab's production Supabase instance.
