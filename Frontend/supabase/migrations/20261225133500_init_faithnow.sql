-- FaithNow: accounts, course progress, exams and prayer requests.
-- Functions that need elevated rights live in "private", which the API does not expose.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- ---------- Tables ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  course_id smallint not null check (course_id between 1 and 5),
  lesson_id smallint not null check (lesson_id between 1 and 8),
  completed_at timestamptz not null default now(),
  primary key (user_id, course_id, lesson_id)
);

create table public.exam_questions (
  id bigint generated always as identity primary key,
  course_id smallint not null check (course_id between 1 and 5),
  position smallint not null default 0,
  question text not null,
  options text[] not null check (cardinality(options) between 2 and 6),
  correct_index smallint not null, -- 0-based position in "options"
  check (correct_index >= 0 and correct_index < cardinality(options))
);
create index exam_questions_course_idx on public.exam_questions (course_id, position);

create table public.exam_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id smallint not null check (course_id between 1 and 5),
  score smallint not null check (score between 0 and 100),
  passed boolean not null,
  created_at timestamptz not null default now()
);
create index exam_attempts_user_idx on public.exam_attempts (user_id, course_id);

create table public.prayer_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  status text not null default 'new' check (status in ('new', 'prayed')),
  created_at timestamptz not null default now()
);
create index prayer_requests_user_idx on public.prayer_requests (user_id);

-- Emails that become admin the first time they are confirmed. Rows are used once.
create table private.admin_invites (email text primary key check (email = lower(email)));
alter table private.admin_invites enable row level security;

-- ---------- Functions ----------
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Basic 1 is open; each later level needs a pass in the one before it.
create function private.course_unlocked(p_course int) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    p_course = 1 or exists (
      select 1 from public.exam_attempts
      where user_id = (select auth.uid()) and course_id = p_course - 1 and passed
    )
  );
$$;

create function private.handle_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.profiles (id, full_name)
    values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 100));
  elsif old.email_confirmed_at is not null then
    return new;
  end if;

  if new.email_confirmed_at is not null then
    delete from private.admin_invites where email = lower(new.email);
    if found then
      update public.profiles set role = 'admin' where id = new.id;
    end if;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_auth_user();
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row execute function private.handle_auth_user();

-- Questions without the answers, so answers never reach the browser.
create function private.get_exam(p_course int)
returns table (id bigint, question text, options text[])
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.course_unlocked(p_course) then
    raise exception 'This level is locked' using errcode = '42501';
  end if;
  return query
    select q.id, q.question, q.options from public.exam_questions q
    where q.course_id = p_course order by q.position, q.id;
end;
$$;

-- Marks the exam in the database. p_answers is {"<question id>": <option index>}.
create function private.submit_exam(p_course int, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_total int;
  v_correct int;
  v_score int;
begin
  if not private.course_unlocked(p_course) then
    raise exception 'This level is locked' using errcode = '42501';
  end if;
  select count(*), count(*) filter (where p_answers ->> q.id::text = q.correct_index::text)
    into v_total, v_correct
    from public.exam_questions q where q.course_id = p_course;
  if v_total = 0 then
    raise exception 'This exam has no questions yet';
  end if;
  -- Round down so 69.9% is never shown as a pass.
  v_score := floor(v_correct * 100.0 / v_total);
  insert into public.exam_attempts (user_id, course_id, score, passed)
  values ((select auth.uid()), p_course, v_score, v_score >= 70);
  return jsonb_build_object('score', v_score, 'passed', v_score >= 70);
end;
$$;

-- API-facing wrappers.
create function public.get_exam(p_course int)
returns table (id bigint, question text, options text[])
language sql stable security invoker set search_path = '' as $$
  select * from private.get_exam(p_course);
$$;
create function public.submit_exam(p_course int, p_answers jsonb) returns jsonb
language sql security invoker set search_path = '' as $$
  select private.submit_exam(p_course, p_answers);
$$;

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin(), private.course_unlocked(int),
  private.get_exam(int), private.submit_exam(int, jsonb) to authenticated;
revoke execute on function public.get_exam(int), public.submit_exam(int, jsonb) from public, anon;
grant execute on function public.get_exam(int), public.submit_exam(int, jsonb) to authenticated;

-- ---------- Access ----------
revoke all on public.profiles, public.lesson_progress, public.exam_questions,
  public.exam_attempts, public.prayer_requests from anon, authenticated;

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.prayer_requests enable row level security;

-- Members can rename themselves but never change their role.
grant select, update (full_name) on public.profiles to authenticated;
create policy "Read own profile, admins read all" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert (course_id, lesson_id) on public.lesson_progress to authenticated;
create policy "Read own progress, admins read all" on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "Complete lessons in unlocked levels" on public.lesson_progress for insert to authenticated
  with check (user_id = (select auth.uid()) and private.course_unlocked(course_id));

grant select, insert, update, delete on public.exam_questions to authenticated;
create policy "Admins manage questions" on public.exam_questions for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.exam_attempts to authenticated;
create policy "Read own attempts, admins read all" on public.exam_attempts for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Members can send a request; only admins can read them.
grant insert (message), select, update (status) on public.prayer_requests to authenticated;
create policy "Send own prayer request" on public.prayer_requests for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Admins read prayer requests" on public.prayer_requests for select to authenticated
  using ((select private.is_admin()));
create policy "Admins update prayer requests" on public.prayer_requests for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
