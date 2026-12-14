create table public.assignments (
 id uuid primary key default gen_random_uuid(), brief jsonb not null,
 state text not null default 'draft' check(state in ('draft','published','archived')),
 audience uuid[], solution text not null default '', released boolean not null default false,
 files jsonb not null default '[]', revision int not null default 1,
 created_at timestamptz not null default now()
);
create table public.assignment_work (
 assignment uuid references public.assignments on delete cascade,
 student uuid references public.student_enrollments,
 done text[] not null default '{}', attempts jsonb not null default '[]',
 revision int not null default 1, primary key(assignment,student)
);
alter table public.assignments enable row level security;
alter table public.assignment_work enable row level security;
revoke all on public.assignments, public.assignment_work from public,anon,authenticated;
grant all on public.assignments, public.assignment_work to service_role;
insert into storage.buckets(id,name,public,file_size_limit) values('jslab-projects','jslab-projects',false,8388608);

-- The worker supplies the verified member. Serialize edits and submissions against publication changes.
create function public.project_command(actor uuid, cmd text, payload jsonb) returns uuid
language plpgsql set search_path=public,pg_temp as $$
declare a assignments; w assignment_work; m student_enrollments; target uuid; last_attempt jsonb; n int;
begin
 select * into strict m from student_enrollments where id=actor and status='approved' and revoked_at is null
 and (role='admin' or (starts_at<=now() and expires_at>now())) for share;
 if cmd='create' and m.role='admin' then
  insert into assignments(brief,solution,audience,files) values(payload->'brief',payload->>'solution',
   case when jsonb_typeof(payload->'audience')='array' then array(select jsonb_array_elements_text(payload->'audience')::uuid) end,
   coalesce(payload->'files','[]')) returning id into target;
  return target;
 end if;
 select * into strict a from assignments where id=(payload->>'id')::uuid for update;
 if a.revision is distinct from (payload->>'revision')::int then raise serialization_failure; end if;
 if m.role='admin' and cmd='save' then
  if (a.brief->>'marks')::int<>(payload->'brief'->>'marks')::int and exists(select from assignment_work where assignment=a.id and attempts<>'[]') then raise exception 'marks_locked'; end if;
  update assignments set brief=payload->'brief',solution=payload->>'solution',released=(payload->>'released')::boolean,
   state=payload->>'state',revision=revision+1,files=payload->'files',
   audience=case when jsonb_typeof(payload->'audience')='array' then array(select jsonb_array_elements_text(payload->'audience')::uuid) end
   where id=a.id;
  return a.id;
 end if;
 if m.role='student' then
  if a.state<>'published' or (a.audience is not null and not actor=any(a.audience)) or cmd not in ('progress','submit') then raise insufficient_privilege; end if;
  target:=actor;
 elsif cmd='review' then target:=(payload->>'student')::uuid;
 else raise insufficient_privilege; end if;
 insert into assignment_work(assignment,student) values(a.id,target) on conflict do nothing;
 select * into strict w from assignment_work where assignment=a.id and student=target for update;
 if w.revision is distinct from (payload->>'version')::int then raise serialization_failure; end if;
 n:=jsonb_array_length(w.attempts);
 last_attempt:=w.attempts->-1;
 if cmd='review' then
  if n=0 or (payload->>'score')::int not between 0 and (a.brief->>'marks')::int then raise invalid_parameter_value; end if;
  w.attempts:=jsonb_set(w.attempts,array[(n-1)::text],last_attempt||jsonb_build_object('review',payload->'review','reviewed',now(),'teacher',actor));
 else
  if n>0 and (last_attempt#>>'{review,retry}') is distinct from 'true' then raise insufficient_privilege; end if;
  if cmd='progress' then
   w.done:=array(select distinct jsonb_array_elements_text(payload->'done'));
  else
   w.attempts:=w.attempts||jsonb_build_array(payload->'submission'||jsonb_build_object('sent',now(),'due',a.brief->'deadline','rubric',a.brief->'rubric'));
  end if;
 end if;
 update assignment_work set attempts=w.attempts,done=w.done,revision=revision+1 where assignment=a.id and student=target;
 return a.id;
end $$;
revoke all on function public.project_command(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.project_command(uuid,text,jsonb) to service_role;
insert into public.assignments(brief) values($brief${"title":"Student Performance Dashboard","description":"Phase 1 · HTML, CSS and vanilla JavaScript. Build a responsive report for one student from fixed data. No events, forms, input fields, browser storage, APIs, advanced DOM methods or frameworks required.","difficulty":"Beginner to Intermediate","duration":"3 days","marks":100,"deadline":"","objectives":"Model student records, calculate results and turn data into a clear visual report.","prerequisites":"HTML, CSS, variables, data types, operators, conditions, loops, functions, arrays, objects and basic DOM manipulation.","requirements":"Show a profile and a five-subject marks table with pass/fail per row. Use a student object and an array of subject objects. Use functions, loops and conditions for all calculations.\nShow total, average, percentage and grade cards. Each subject is out of 100. Any mark below 35 means overall Fail and grade F, regardless of average. Otherwise grade A ≥ 80%, B ≥ 60%, C ≥ 45%, D ≥ 35%.\nShow strongest and weakest subjects, proportional bars and a generated remark. Use getElementById, querySelector, querySelectorAll, textContent, innerHTML (trusted static markup only) and DOM styling. Test narrow and wide screens.","sample":"const student = {name: \"Asha\", roll: 12, className: \"10B\"};\nconst subjects = [{name:\"Math\",marks:90},{name:\"English\",marks:75},{name:\"Science\",marks:85},{name:\"History\",marks:70},{name:\"Art\",marks:80}];","expected":"400/500 · Average 80 · 80% · A · All five pass · Overall Pass. Highest Math 90, lowest History 70. Example remark: Excellent work!\nChange History to 34 → 364/500, 72.8%, F, Fail. Suggest History revision. At 35 it passes and the overall grade becomes B.","design":"Place the profile above four summary cards. Follow with a marks table and labeled horizontal bars. Stack cards on phones. Pair color with text labels.","milestones":"Day 1 · Build the profile and five-row layout\nDay 1 · Model the data\nDay 2 · Calculate summaries and test 34 vs 35\nDay 2 · Render the table, status and bars\nDay 3 · Check mobile layout, remarks and submit","rubric":"Data structures — 15\nTotals, grades and 35-point rule — 30\nFunctions, loops and conditions — 15\nDOM rendering and performance bars — 25\nResponsive layout, clarity and remarks — 15","hints":"Start with the first subject as both highest and lowest.\nKeep a separate failure flag. A later pass must never erase an earlier failure.\nA mark out of 100 can also be the bar width in percent.","starter":"// Copy the sample data above your functions.\nfunction summarize(subjects) {\n  // Calculate the report here.\n}\n","phases":""}$brief$::jsonb);
