-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Components Table
create table components (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  keywords text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  provider_used text
);

-- Workflows Table
create table workflows (
  id uuid primary key default uuid_generate_v4(),
  component_id uuid references components(id) on delete cascade not null,
  step_number int not null,
  content text not null
);

-- Variants Table
create table variants (
  id uuid primary key default uuid_generate_v4(),
  component_id uuid references components(id) on delete cascade not null,
  type text not null, -- 'backend_express', 'backend_next_api', 'frontend_react', 'frontend_next', 'db_schema_supabase', 'typescript_backend', 'typescript_frontend'
  code text not null
);

-- Tags Table
create table tags (
  id uuid primary key default uuid_generate_v4(),
  component_id uuid references components(id) on delete cascade not null,
  label text not null
);

-- Indexes
create index components_name_idx on components using gin(to_tsvector('english', name));
create index components_keywords_idx on components using gin(keywords);
create index tags_label_idx on tags(label);

-- RLS (Row Level Security)
alter table components enable row level security;
alter table workflows enable row level security;
alter table variants enable row level security;
alter table tags enable row level security;

-- Policies
-- Public read access
create policy "Public components are viewable by everyone" on components for select using (true);
create policy "Public workflows are viewable by everyone" on workflows for select using (true);
create policy "Public variants are viewable by everyone" on variants for select using (true);
create policy "Public tags are viewable by everyone" on tags for select using (true);

-- Admin write access (simplified for now, assumes service role or authenticated admin)
-- For simplicity in this demo, we'll allow all inserts/updates if authenticated, 
-- but in production you'd check for a specific role.
create policy "Authenticated users can insert components" on components for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update components" on components for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete components" on components for delete using (auth.role() = 'authenticated');

create policy "Authenticated users can insert workflows" on workflows for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update workflows" on workflows for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete workflows" on workflows for delete using (auth.role() = 'authenticated');

create policy "Authenticated users can insert variants" on variants for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update variants" on variants for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete variants" on variants for delete using (auth.role() = 'authenticated');

create policy "Authenticated users can insert tags" on tags for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update tags" on tags for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete tags" on tags for delete using (auth.role() = 'authenticated');
