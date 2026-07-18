-- Supabase Database Schema for AI-Powered Personal Finance & Expense Tracker

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text not null,
    display_name text,
    avatar_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;

create policy "Users can view their own profile" 
    on public.profiles for select 
    using (auth.uid() = id);

create policy "Users can update their own profile" 
    on public.profiles for update 
    using (auth.uid() = id);

-- 2. SETTINGS TABLE
create table public.settings (
    profile_id uuid references public.profiles(id) on delete cascade primary key,
    currency text default 'INR' not null,
    theme text default 'system' not null,
    monthly_start_day integer default 1 not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Settings
alter table public.settings enable row level security;

create policy "Users can view their own settings" 
    on public.settings for select 
    using (auth.uid() = profile_id);

create policy "Users can update their own settings" 
    on public.settings for update 
    using (auth.uid() = profile_id);

-- 3. CATEGORIES TABLE
create table public.categories (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade, -- Nullable for default global categories
    name text not null,
    type text check (type in ('income', 'expense')) not null,
    icon text not null, -- Lucide icon identifier (e.g. 'Coffee', 'Home')
    color text not null, -- Hex color (e.g. '#EF4444')
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Categories
alter table public.categories enable row level security;

create policy "Users can view global or their own categories" 
    on public.categories for select 
    using (profile_id is null or auth.uid() = profile_id);

create policy "Users can insert their own categories" 
    on public.categories for insert 
    with check (auth.uid() = profile_id);

create policy "Users can update their own categories" 
    on public.categories for update 
    using (auth.uid() = profile_id);

create policy "Users can delete their own categories" 
    on public.categories for delete 
    using (auth.uid() = profile_id);

-- 4. INCOME TABLE
create table public.income (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    category_id uuid references public.categories(id) on delete set null,
    amount numeric(12, 2) not null check (amount > 0),
    description text,
    date date default current_date not null,
    recurring boolean default false not null,
    recurrence_period text check (recurrence_period in ('weekly', 'monthly', 'yearly')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Income
alter table public.income enable row level security;

create policy "Users can view their own income" 
    on public.income for select 
    using (auth.uid() = profile_id);

create policy "Users can insert their own income" 
    on public.income for insert 
    with check (auth.uid() = profile_id);

create policy "Users can update their own income" 
    on public.income for update 
    using (auth.uid() = profile_id);

create policy "Users can delete their own income" 
    on public.income for delete 
    using (auth.uid() = profile_id);

-- 5. EXPENSES TABLE
create table public.expenses (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    category_id uuid references public.categories(id) on delete set null,
    amount numeric(12, 2) not null check (amount > 0),
    description text,
    date date default current_date not null,
    recurring boolean default false not null,
    recurrence_period text check (recurrence_period in ('weekly', 'monthly', 'yearly')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Expenses
alter table public.expenses enable row level security;

create policy "Users can view their own expenses" 
    on public.expenses for select 
    using (auth.uid() = profile_id);

create policy "Users can insert their own expenses" 
    on public.expenses for insert 
    with check (auth.uid() = profile_id);

create policy "Users can update their own expenses" 
    on public.expenses for update 
    using (auth.uid() = profile_id);

create policy "Users can delete their own expenses" 
    on public.expenses for delete 
    using (auth.uid() = profile_id);

-- 6. BUDGETS TABLE
create table public.budgets (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    category_id uuid references public.categories(id) on delete cascade, -- Nullable for a general overall budget
    limit_amount numeric(12, 2) not null check (limit_amount > 0),
    period text default 'monthly' check (period in ('monthly', 'yearly')) not null,
    start_date date default current_date not null,
    end_date date,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(profile_id, category_id, period)
);

-- Enable RLS for Budgets
alter table public.budgets enable row level security;

create policy "Users can view their own budgets" 
    on public.budgets for select 
    using (auth.uid() = profile_id);

create policy "Users can insert their own budgets" 
    on public.budgets for insert 
    with check (auth.uid() = profile_id);

create policy "Users can update their own budgets" 
    on public.budgets for update 
    using (auth.uid() = profile_id);

create policy "Users can delete their own budgets" 
    on public.budgets for delete 
    using (auth.uid() = profile_id);

-- 7. NOTIFICATIONS TABLE
create table public.notifications (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    message text not null,
    read boolean default false not null,
    type text default 'general' check (type in ('general', 'budget_alert', 'ai_suggestion')) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Notifications
alter table public.notifications enable row level security;

create policy "Users can view their own notifications" 
    on public.notifications for select 
    using (auth.uid() = profile_id);

create policy "Users can update their own notifications" 
    on public.notifications for update 
    using (auth.uid() = profile_id);

create policy "Users can delete their own notifications" 
    on public.notifications for delete 
    using (auth.uid() = profile_id);

-- 8. AI HISTORY TABLE
create table public.ai_history (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    prompt text not null,
    response text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for AI History
alter table public.ai_history enable row level security;

create policy "Users can view their own AI history" 
    on public.ai_history for select 
    using (auth.uid() = profile_id);

create policy "Users can insert their own AI history" 
    on public.ai_history for insert 
    with check (auth.uid() = profile_id);


-- =======================================================
-- TRIGGERS & FUNCTIONS
-- =======================================================

-- Auto-create profile and settings on signup
create or replace function public.handle_new_user()
returns trigger as $$
declare
    new_profile_id uuid;
begin
    -- Insert profile
    insert into public.profiles (id, email, display_name, avatar_url)
    values (
        new.id,
        new.email,
        coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
        new.raw_user_meta_data->>'avatar_url'
    )
    returning id into new_profile_id;

    insert into public.settings (profile_id, currency, theme, monthly_start_day)
    values (new_profile_id, 'INR', 'system', 1);

    return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- Seed Default Categories
insert into public.categories (profile_id, name, type, icon, color) values
-- Income
(null, 'Salary', 'income', 'Briefcase', '#10B981'),
(null, 'Freelance', 'income', 'Laptop', '#3B82F6'),
(null, 'Investments', 'income', 'TrendingUp', '#8B5CF6'),
(null, 'Other Income', 'income', 'DollarSign', '#EC4899'),
-- Expenses
(null, 'Housing & Rent', 'expense', 'Home', '#EF4444'),
(null, 'Groceries', 'expense', 'ShoppingBag', '#F59E0B'),
(null, 'Dining Out', 'expense', 'Utensils', '#F97316'),
(null, 'Utilities', 'expense', 'Zap', '#06B6D4'),
(null, 'Transportation', 'expense', 'Car', '#14B8A6'),
(null, 'Entertainment', 'expense', 'Film', '#EC4899'),
(null, 'Shopping', 'expense', 'Gift', '#6366F1'),
(null, 'Healthcare', 'expense', 'Heart', '#10B981'),
(null, 'Education', 'expense', 'BookOpen', '#8B5CF6'),
(null, 'Travel', 'expense', 'Plane', '#22C55E'),
(null, 'Other Expense', 'expense', 'HelpCircle', '#64748B');
