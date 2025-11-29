-- Create projects table
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add project_id to components table
alter table components 
add column if not exists project_id uuid references projects(id);

-- Create index for performance
create index if not exists components_project_id_idx on components(project_id);

-- Insert a default project
insert into projects (name, description)
values ('Default Project', 'General container for components')
on conflict do nothing;
