drop table if exists tasks;

create table tasks (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  priority text not null default 'Medium' check (priority in ('Low','Medium','High')),
  "dueDate" date not null,
  status text not null default 'Pending' check (status in ('Pending','Done')),
  created_at timestamptz not null default now()
);

alter table tasks enable row level security;

insert into tasks (title, description, priority, "dueDate", status) values
  ('Lab project', 'Build Task Mate app', 'High', '2026-12-23', 'Pending'),
  ('Test API', 'Test all endpoints', 'Medium', '2026-12-23', 'Pending'),
  ('Prepare report', 'Add screenshots', 'Low', '2026-12-23', 'Done');