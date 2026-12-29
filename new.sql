create table if not exists admin_messages(id bigint generated always as identity primary key,body text not null check(char_length(body)<=500),created_at timestamptz default now());
alter table admin_messages enable row level security;
create policy am_read on admin_messages for select to authenticated using(true);
create or replace function admin_message_all(p_body text) returns void language plpgsql security definer set search_path=public as $$begin
if not exists(select 1 from profiles where id=auth.uid() and is_admin) then raise exception 'not allowed';end if;
insert into admin_messages(body) values(p_body);end$$;
create table if not exists reactions(key text,msg_id bigint,user_id uuid references auth.users on delete cascade,emoji text check(emoji in('👍','❤️','😂','😮','😢','🔥')),primary key(key,msg_id,user_id));
alter table reactions enable row level security;
create or replace function react_list(p_key text) returns table(msg_id bigint,emoji text) language sql security definer set search_path=public as $$select msg_id,emoji from reactions where key=p_key and auth.uid() is not null$$;
create or replace function react_toggle(p_key text,p_msg bigint,p_emoji text) returns void language plpgsql security definer set search_path=public as $$begin
if auth.uid() is null then raise exception 'not allowed';end if;
delete from reactions where key=p_key and msg_id=p_msg and user_id=auth.uid() and emoji=p_emoji;
if not found then insert into reactions values(p_key,p_msg,auth.uid(),p_emoji) on conflict(key,msg_id,user_id) do update set emoji=excluded.emoji;end if;end$$;
create or replace function total_study_seconds(p_username text) returns bigint language sql security definer set search_path=public as $$select coalesce(sum(s.seconds),0) from study_sessions s join profiles p on p.id=s.user_id where p.username=p_username and auth.uid() is not null$$;
