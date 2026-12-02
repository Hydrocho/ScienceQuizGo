begin;
create schema sciencequizgo;
revoke all on schema sciencequizgo from public,anon,authenticated;
create table sciencequizgo.runs(
 id uuid primary key, player uuid not null, step integer not null default 0,
 tile int not null default 1, lives int not null default 3, peak int not null default 1,
 remaining int[] not null default '{}', reply jsonb, last_input jsonb,
 touched timestamptz not null default now()
);
create index on sciencequizgo.runs(touched);
create table sciencequizgo.hall(
 rank int primary key check(rank between 1 and 20), player uuid unique not null,
 name text not null, registered timestamptz not null default clock_timestamp()
);
alter table sciencequizgo.runs enable row level security;
alter table sciencequizgo.hall enable row level security;

create function public.sqg_turn(run_id uuid, player_id uuid, num int, quiz int, choice text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r sciencequizgo.runs;
 ladders jsonb := '{"4":14,"12":22,"23":38,"36":47,"48":62,"64":77,"78":89}';
 slides jsonb := '{"9":3,"18":7,"31":20,"43":32,"56":45,"69":58,"83":72,"95":84}';
 bombs int[] := array[16,21,29,33,39,41,49,54,60,63,67,75,80,82,87,92,94,98,99];
 answers text[] := array['목성','이산화 탄소','진공','융해','낮과 밤의 반복','심장','서로 밀어낸다','H₂O','태양','개구리','암페어','기화','질소','뿌리','프리즘','소금','수성','6개','중력','빨간색','화성암','아가미','진동수','액화','달','엽록소','빛','산소','진원','고래','반사','100 ℃','화성','폐포','속력','승화하는 드라이아이스'];
 roll int := 0;
 chance float;
 original int;
 input jsonb := jsonb_build_array(quiz,choice);
begin
 if quiz is null or quiz not between 0 and 35 or choice is null or length(choice)>80 or num is null then
   raise exception 'invalid answer';
 end if;
 if num=1 then
   delete from sciencequizgo.runs where touched<now()-interval '30 days';
   insert into sciencequizgo.runs(id,player,remaining)
   values(run_id,player_id,array[quiz]||array(select i from generate_series(0,35) i where i<>quiz order by random()))
   on conflict do nothing;
 end if;
 select * into strict r from sciencequizgo.runs where id=run_id and player=player_id for update;
 if num=r.step and input=r.last_input then return r.reply; end if;
 if num<>r.step+1 or r.tile=100 or r.lives=0 or quiz is distinct from r.remaining[1] then
   raise exception 'invalid turn';
 end if;
 original:=r.tile;
 if choice<>answers[quiz+1] then r.lives:=r.lives-1;
 elsif ladders ? r.tile::text then r.tile:=(ladders->>r.tile::text)::int;
 else
   chance:=random();
   if chance<0.75 then
     roll:=1+floor(random()*6)::int;
     r.tile:=least(100,r.tile+roll);
   elsif chance<0.90 then roll:=7; r.lives:=least(3,r.lives+1);
   else
     roll:=8;
     if r.tile>5 then r.tile:=10*((r.tile-1)/5)+1-r.tile; end if;
   end if;
 end if;
 if r.tile<>original then
   if (r.peak<36 and r.tile>=36) or (r.peak<71 and r.tile>=71) then r.lives:=least(3,r.lives+1); end if;
   r.peak:=greatest(r.peak,r.tile);
   while r.tile=any(bombs) loop r.tile:=10*((r.tile-1)/5)+1-r.tile; end loop;
   r.tile:=coalesce((slides->>r.tile::text)::int,r.tile);
 end if;
 r.remaining:=r.remaining[2:];
 if cardinality(r.remaining)=0 then r.remaining:=array(select i from generate_series(0,35) i order by random()); end if;
 r.reply:=jsonb_build_object('roll',roll,'next',r.remaining[1],'tile',r.tile,'lives',r.lives);
 update sciencequizgo.runs set step=num,tile=r.tile,lives=r.lives,peak=r.peak,remaining=r.remaining,
   reply=r.reply,last_input=input,touched=now() where id=run_id;
 return r.reply;
end $$;

create function public.sqg_list() returns table(rank int,name text,registered timestamptz)
language sql stable security definer set search_path='' as $$
 select rank,name,registered from sciencequizgo.hall order by rank
$$;
create function public.sqg_register(run_id uuid,player_id uuid,display_name text)
returns int language plpgsql security definer set search_path='' as $$
declare place int;
begin
 if not exists(select from sciencequizgo.runs where id=run_id and player=player_id and tile=100) then
   raise exception 'finish required';
 end if;
 if display_name is null or display_name !~ '^[가-힣a-zA-Z0-9 _-]{1,16}$' or btrim(display_name)='' then
   raise exception 'invalid name';
 end if;
 lock table sciencequizgo.hall in exclusive mode;
 select rank into place from sciencequizgo.hall where player=player_id;
 if found then return -place; end if;
 select count(*)+1 into place from sciencequizgo.hall;
 if place>20 then return 0; end if;
 insert into sciencequizgo.hall(rank,player,name) values(place,player_id,btrim(display_name));
 return place;
end $$;
revoke all on function public.sqg_turn(uuid,uuid,int,int,text),public.sqg_list(),public.sqg_register(uuid,uuid,text) from public;
grant execute on function public.sqg_turn(uuid,uuid,int,int,text),public.sqg_list(),public.sqg_register(uuid,uuid,text) to anon,authenticated;
notify pgrst,'reload schema';
commit;
