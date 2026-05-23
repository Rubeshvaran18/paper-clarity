
-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Papers
create table public.papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Paper',
  authors text[] not null default '{}',
  year int,
  journal text,
  abstract text,
  summary text,
  key_takeaways text[] not null default '{}',
  methodology text,
  results text,
  conclusion text,
  keywords text[] not null default '{}',
  tags text[] not null default '{}',
  pages int,
  status text not null default 'queued' check (status in ('queued','processing','processed','failed')),
  progress int not null default 0,
  file_path text,
  source_url text,
  error text,
  raw_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index papers_user_idx on public.papers(user_id, created_at desc);
alter table public.papers enable row level security;
create policy "papers_select_own" on public.papers for select using (auth.uid() = user_id);
create policy "papers_insert_own" on public.papers for insert with check (auth.uid() = user_id);
create policy "papers_update_own" on public.papers for update using (auth.uid() = user_id);
create policy "papers_delete_own" on public.papers for delete using (auth.uid() = user_id);

-- Paper chats
create table public.paper_chats (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz not null default now()
);
create index paper_chats_paper_idx on public.paper_chats(paper_id, created_at);
alter table public.paper_chats enable row level security;
create policy "chats_select_own" on public.paper_chats for select using (auth.uid() = user_id);
create policy "chats_insert_own" on public.paper_chats for insert with check (auth.uid() = user_id);
create policy "chats_delete_own" on public.paper_chats for delete using (auth.uid() = user_id);

-- Visuals
create table public.visuals (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('flowchart','mindmap','timeline','architecture','comparison','infographic')),
  title text not null default 'Untitled',
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index visuals_paper_idx on public.visuals(paper_id);
alter table public.visuals enable row level security;
create policy "visuals_select_own" on public.visuals for select using (auth.uid() = user_id);
create policy "visuals_insert_own" on public.visuals for insert with check (auth.uid() = user_id);
create policy "visuals_delete_own" on public.visuals for delete using (auth.uid() = user_id);

-- Flashcards
create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null,
  answer text not null,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  created_at timestamptz not null default now()
);
create index flashcards_paper_idx on public.flashcards(paper_id);
alter table public.flashcards enable row level security;
create policy "flash_select_own" on public.flashcards for select using (auth.uid() = user_id);
create policy "flash_insert_own" on public.flashcards for insert with check (auth.uid() = user_id);
create policy "flash_delete_own" on public.flashcards for delete using (auth.uid() = user_id);

-- Citations
create table public.citations (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  cited_title text not null,
  cited_authors text,
  year int,
  relation text,
  created_at timestamptz not null default now()
);
create index citations_paper_idx on public.citations(paper_id);
alter table public.citations enable row level security;
create policy "cit_select_own" on public.citations for select using (auth.uid() = user_id);
create policy "cit_insert_own" on public.citations for insert with check (auth.uid() = user_id);
create policy "cit_delete_own" on public.citations for delete using (auth.uid() = user_id);

-- Presentations
create table public.presentations (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Presentation',
  slides jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index pres_paper_idx on public.presentations(paper_id);
alter table public.presentations enable row level security;
create policy "pres_select_own" on public.presentations for select using (auth.uid() = user_id);
create policy "pres_insert_own" on public.presentations for insert with check (auth.uid() = user_id);
create policy "pres_delete_own" on public.presentations for delete using (auth.uid() = user_id);

-- Storage bucket (private)
insert into storage.buckets (id, name, public) values ('papers','papers', false)
on conflict (id) do nothing;

create policy "papers_bucket_select_own" on storage.objects for select
  using (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "papers_bucket_insert_own" on storage.objects for insert
  with check (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "papers_bucket_delete_own" on storage.objects for delete
  using (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
