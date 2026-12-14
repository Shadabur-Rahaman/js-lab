# Projects & Assignments

Open /#assignments on the private site. An enrolled admin sees Manage Assignments. Students see only published projects assigned to them. The existing classroom code cannot elevate a student.

The Student Performance Dashboard starts in draft. Edit the deadline and audience before publishing. All students includes future enrollments. Dates are entered in the teacher's local time and saved in UTC. Late attempts remain possible and carry a late label. A review with Request resubmission allows one further attempt. Maximum marks lock after the first submission. Milestone text identifies progress, so renaming a milestone creates a new task. Use Additional phases for extensions or duplicate a project for a separately graded phase. Copies start in draft with solutions hidden. Released content and downloaded files cannot be recalled.

## Database and deployment

The existing JS Lab Supabase project already has migration 20261214170906. Do not apply it twice. For another environment with the existing resource and private access migrations, review supabase migration list and supabase db push --dry-run, then apply supabase/migrations/20261214170906_assignments.sql once using the SQL editor or supabase db push if the pending set matches. The migration creates assignments, assignment_work, the service-only project_command function and the private jslab-projects bucket. Allocation uses student IDs, with null representing all students. Attempts include review, rubric snapshot and server timestamps. No new secrets are needed.

Run npm test and npm run build:private. Deploy dist-private with Wrangler Pages to js-lab-private on main. Keep Cloudflare Access enabled. To roll back the app, restore the prior Pages deployment and leave the additive tables and bucket intact.

## Verification and limits

Run supabase/tests/assignments.sql on the migrated database in one session. Test fixtures roll back. Test a fresh teacher and student session separately before classroom use. Check milestones after reload, PDF and ZIP downloads, publication, private links, reviews and release with a second student outside the audience.

Uploads are limited to 8 MiB each and 20 teaching attachments per project. The server inspects file signatures and ZIP directory metadata and serves attachments as binary downloads. It does not extract, execute or malware-scan submissions. Removed attachments remain private in storage because duplicates can share objects. Review storage usage periodically. The list loads classroom history in one request and is intended for small classes within the Supabase response row limit.
