create table public.knowledge_bases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text,
  created_at timestamptz not null default now()
);

alter table public.documents
  add column knowledge_base_id uuid references public.knowledge_bases(id) on delete cascade;

alter table public.chats
  add column knowledge_base_id uuid references public.knowledge_bases(id) on delete cascade;

alter table public.chats alter column document_id drop not null;

alter table public.chats add constraint chats_target_check check (
  (document_id is not null and knowledge_base_id is null)
  or (document_id is null and knowledge_base_id is not null)
);

create index documents_knowledge_base_id_idx on public.documents (knowledge_base_id);
create index chats_knowledge_base_id_idx on public.chats (knowledge_base_id);

alter table public.knowledge_bases enable row level security;

create policy "Users can view their own knowledge bases"
  on public.knowledge_bases for select using (auth.uid() = user_id);
create policy "Users can create their own knowledge bases"
  on public.knowledge_bases for insert with check (auth.uid() = user_id);
create policy "Users can update their own knowledge bases"
  on public.knowledge_bases for update using (auth.uid() = user_id);
create policy "Users can delete their own knowledge bases"
  on public.knowledge_bases for delete using (auth.uid() = user_id);

create or replace function public.match_knowledge_base_chunks(
  query_embedding vector(768),
  match_knowledge_base_id uuid,
  match_count int
)
returns table (
  content text,
  document_title text,
  source_url text,
  similarity double precision
)
language sql stable
as $$
  select
    document_chunks.content,
    documents.title as document_title,
    documents.source_url,
    1 - (document_chunks.embedding <=> query_embedding) as similarity
  from public.document_chunks
  join public.documents on documents.id = document_chunks.document_id
  where documents.knowledge_base_id = match_knowledge_base_id
    and documents.status = 'ready'
  order by document_chunks.embedding <=> query_embedding
  limit match_count;
$$;
