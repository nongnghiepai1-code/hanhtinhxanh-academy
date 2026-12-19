-- Hành Tinh Xanh Academy: lược đồ Supabase (PostgreSQL) cho bản đầy đủ.
-- Bản demo hiện chạy hoàn toàn trên trình duyệt (localStorage); file này là nền để chuyển sang backend thật.
create extension if not exists pgcrypto;
create type app_role as enum ('employee','manager','admin','content_editor');

create table teams (id uuid primary key default gen_random_uuid(), name text not null, manager_id uuid, created_at timestamptz default now());
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, display_name text, avatar_url text, role app_role not null default 'employee',
  team_id uuid references teams(id), role_track text, hired_at date, is_newbie boolean default false, active boolean default true, created_at timestamptz default now());
create table questions (
  id uuid primary key default gen_random_uuid(), topic text not null, crop text default 'all', difficulty int default 2,
  stem text not null, options jsonb not null, answer_index int not null, explanation text,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  ai_generated boolean default false, author_id uuid, created_at timestamptz default now());
create view questions_public as select id, topic, crop, difficulty, stem, options, explanation from questions where status='published';
create table user_stats (user_id uuid primary key references profiles(id), xp int default 0, coins int default 0, streak int default 0, longest_streak int default 0, freeze_count int default 0, last_quiz_date date, water int default 8, fertilizer int default 2, sun int default 2);
create table garden_plots (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), slot int, crop text, growth_points int default 0, thirst boolean default false, harvest_count int default 0, unique(user_id, slot));
create table quiz_sessions (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), kind text, score int, xp_gained int, counted_for_streak boolean, created_at timestamptz default now());
create table quiz_answers (id uuid primary key default gen_random_uuid(), session_id uuid references quiz_sessions(id), question_id uuid references questions(id), is_correct boolean, time_ms int);
create table coin_ledger (id uuid primary key default gen_random_uuid(), user_id uuid, delta int, reason text, created_at timestamptz default now());
create table rewards (id uuid primary key default gen_random_uuid(), name text, cost_coins int, stock int, active boolean default true);
create table reward_requests (id uuid primary key default gen_random_uuid(), user_id uuid, reward_id uuid references rewards(id), status text default 'pending', decided_by uuid, created_at timestamptz default now());
create table roleplay_sessions (id uuid primary key default gen_random_uuid(), user_id uuid, scenario text, turns jsonb, rubric jsonb, total_score int, shared_with_manager boolean default false, created_at timestamptz default now());
create table taboo_terms (id uuid primary key default gen_random_uuid(), term text, kind text, suggestion text);
create table app_settings (key text primary key, value jsonb);

-- RLS mẫu: mọi bảng bật RLS; nhân viên chỉ đọc/ghi dữ liệu của mình
alter table profiles enable row level security; alter table user_stats enable row level security; alter table garden_plots enable row level security;
alter table quiz_sessions enable row level security; alter table roleplay_sessions enable row level security; alter table questions enable row level security;
create policy own_profile on profiles for select using (id = auth.uid());
create policy own_stats on user_stats for select using (user_id = auth.uid());
create policy own_plots on garden_plots for select using (user_id = auth.uid());
create policy own_sessions on quiz_sessions for select using (user_id = auth.uid());
create policy own_roleplay on roleplay_sessions for select using (user_id = auth.uid());
-- Ghi điểm/streak chỉ qua hàm RPC security definer hoặc server (service role), không cho client ghi trực tiếp.
