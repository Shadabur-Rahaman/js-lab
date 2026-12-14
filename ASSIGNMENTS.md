# Guided projects

Open /#assignments on the private site. Admins use Manage Assignments → New project or Edit project. The five panels cover basics, prerequisites, build steps, resources and preview/distribution. Save a draft with just a title. Add PDFs, screenshots or starter ZIPs from Attachments after saving. Select a step to restrict its file to that step’s availability. Choose students or all students explicitly before publishing. All includes future enrollments. Duplicate creates an unassigned draft. Editing a published project updates it for students on their next load.

EduTrack is an unassigned draft. Its 19 core steps cover a report for five subjects. The percentage on a project card measures completed core steps only. Dashboard subject results belong to the programming exercise. Expand an extension in Build steps and enable Unlock optional phase to offer it. Relocking hides its content and preserves milestone history.

Students start or continue from their saved step. The roadmap supports revisiting steps. Mark as complete saves the milestone in Supabase. Self-check boxes are temporary practice prompts. A review request may include a screenshot, ZIP, GitHub URL or HTTPS site, or no files or links. Teachers can respond with strengths, improvements, suggestions, practice areas and attachments. Request improvement permits another attempt. A manually released solution appears only after a review request. Downloaded copies cannot be recalled.

## Migration and verification

The original assignments migration must precede 20261214182654_guided_projects.sql. Already applied to JS Lab. On another environment review supabase migration list and supabase db push --dry-run, then apply the pending migration once. It keeps previous_brief, historical attempts, enrollment and storage, converts milestone names to stable IDs, adds current_step and replaces the service-only command. It upgrades the original untouched dashboard draft in place. Back up before migrating. Do not restore the old worker against the new schema. Roll back worker and database together from matching backups.

Run npm test, npm run build:private and psql -v ON_ERROR_STOP=1 -f supabase/tests/assignments.sql on the migrated database. The SQL fixtures roll back. Use Wrangler Pages to deploy dist-private to js-lab-private on main. Cloudflare Access remains mandatory. Exercise two separate enrolled accounts and verify upload/download bytes, resume, hidden phases and feedback before classroom rollout.

20 project files maximum, 8 MiB per upload. Use PNG/JPEG for screenshots, ZIP for code and PDF for teaching materials. Downloads are binary attachments. Validation does not include malware scanning. Removed objects may be shared by copies and remain private. The list loads classroom history within the Supabase response row limit.
