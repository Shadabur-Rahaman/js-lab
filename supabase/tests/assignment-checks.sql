do $$
declare teacher uuid; s uuid; other_student uuid; a uuid; b jsonb; p jsonb; result jsonb;
begin
insert into student_enrollments(name,email,role,status,starts_at,expires_at) values('QA','qa-'||gen_random_uuid()||'@example.invalid','admin','approved',now()-interval '1 day',now()+interval '1 day') returning id into teacher;
insert into student_enrollments(name,email,status,starts_at,expires_at) values('QA','qa-'||gen_random_uuid()||'@example.invalid','approved',now()-interval '1 day',now()+interval '1 day') returning id into s;
insert into student_enrollments(name,email,status,starts_at,expires_at) values('QA','qa-'||gen_random_uuid()||'@example.invalid','approved',now()-interval '1 day',now()+interval '1 day') returning id into other_student;
b:='{"title":"QA","marks":100,"milestones":"Test"}';
p:=jsonb_build_object('brief',b,'solution','hidden','audience',array[s],'released',false,'files','[]'::jsonb,'state','published');
a:=project_command(teacher,'create',p);
p:=p||jsonb_build_object('id',a,'revision',1,'version',1,'done',array['Test']);
begin perform project_command(s,'progress',p);raise exception 'draft';exception when insufficient_privilege then null;end;
perform project_command(teacher,'save',p);
p:=p||'{"revision":2}';
begin perform project_command(other_student,'progress',p);raise exception 'allocation';exception when insufficient_privilege then null;end;
perform project_command(s,'progress',p);
if not exists(select from assignment_work where assignment=a and student=s and done=array['Test']) then raise exception 'progress';end if;
p:=p||'{"version":2,"submission":{"repo":"https://github.com/example/project"}}';
perform project_command(s,'submit',p);
p:=p||jsonb_build_object('version',3,'student',s,'score',78,'review','{"feedback":"Revise","score":78,"retry":true}'::jsonb);
begin perform project_command(s,'submit',p);raise exception 'retry';exception when insufficient_privilege then null;end;
begin perform project_command(s,'review',p);raise exception 'role';exception when insufficient_privilege then null;end;
perform project_command(teacher,'review',p);
perform project_command(s,'submit',p||'{"version":4}');
select attempts into result from assignment_work where assignment=a and student=s;
if jsonb_array_length(result)<>2 or result#>>'{0,review,feedback}' is distinct from 'Revise' then raise exception 'history';end if;
if has_function_privilege('authenticated','public.project_command(uuid,text,jsonb)','EXECUTE') or has_table_privilege('anon','assignments','SELECT') then raise exception 'grants';end if;
end $$;
