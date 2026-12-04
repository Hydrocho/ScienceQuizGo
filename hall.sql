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
 rank int primary key check(rank between 1 and 30), player uuid unique not null,
 name text not null, registered timestamptz not null default clock_timestamp()
);
alter table sciencequizgo.runs enable row level security;
alter table sciencequizgo.hall enable row level security;

create function public.sqg_turn(run_id uuid, player_id uuid, num int, quiz int, choice text, bank_size int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r sciencequizgo.runs;
 ladders jsonb := '{"4":14,"12":22,"23":38,"36":47,"48":62,"64":77,"78":89}';
 slides jsonb := '{"9":3,"18":7,"31":20,"43":32,"56":45,"69":58,"83":72,"95":84}';
 bombs int[] := array[16,21,29,33,39,41,49,54,60,63,67,75,80,82,87,92,94,98,99];
 answers text[] := array['목성','이산화 탄소','진공','융해','낮과 밤의 반복','심장','서로 밀어낸다','H₂O','태양','개구리','암페어','기화','질소','뿌리','프리즘','소금','수성','6개','중력','빨간색','화성암','아가미','진동수','액화','달','엽록소','빛','산소','진원','고래','반사','100 ℃','화성','폐포','속력','승화하는 드라이아이스','뉴턴','관성','미끄러지는 방향의 반대','닿는 면적이 작을 때','커진다','위쪽','탄성력','오른쪽 2 N','서로 반대','속도','6 m/s','0 m','더 빠른 공','더 높은 선반','힘을 주는 방향','받침점','길어진다','전도','대류','복사','높은 온도에서 낮은 온도로','온도 변화에 따른 팽창 때문','온도계','끊김 없이 이어져야 한다','두 전구를 지나는 전류','전압','볼트','옴','두 배가 된다','전류가 잘 흐른다','전류가 밖으로 흐르기 어렵게 한다','자기장','코일의 전류를 끊는다','전기 에너지를 운동 에너지로','전기 에너지','소리가 지형에 반사돼서','진폭','100 Hz','파장','위아래','30°','2 m 줄어든다','빛의 굴절','한곳으로 모인다','노란빛','빛이 곧게 가다가 막혀서','접안렌즈','2 g/cm³','30 J','동시에 땅에 닿는다','원소','철','나트륨','구리','금','Cl','양성자','전자','양성자와 전자','양성자 수','중성자 수','양이온','족','2개','3개','3개','서로 다른 원소가 결합해서','공기','소금','설탕을 녹이는 물','10%','포화 용액','물에 닿는 면적이 커져서','확산','모래 알갱이가 구멍보다 커서','자석에 붙는 성질','증류','크로마토그래피','서로 섞이지 않고 층이 나뉘어서','더 작다','응고','기체에서 고체로','표면에서 물이 증발해서','일정하게 유지된다','수소와 산소','2 대 1','새로운 물질이 생겨서','전체 질량','화학식 앞의 계수','발열 반응','탈 물질·산소·발화점 이상의 온도','산소 공급이 제한돼서','산성','7','분홍색이 된다','중화 반응','이산화 탄소','입자 사이 빈 공간이 커서','두 배가 된다','촉매','세포','세포막','세포벽','엽록체','미토콘드리아','리보솜','DNA','조직','공변세포','증산 작용','물관','체관','흙과 닿는 표면적이 커져서','줄기','뿌리','꽃밥','수분','씨','발아','아이오딘-아이오딘화 칼륨 용액','녹말','펩신','소장','표면적이 넓어서','간','적혈구','혈소판','백혈구','동맥','모세혈관','아래로 내려간다','콩팥','망막','작아진다','고막','반사 행동','관절','근육 수축으로 열이 생긴다','인슐린','생산자','곰팡이','토끼','개체군','햇빛','보호색','균류','문어','네 쌍','종 다양성','23개','지구','해왕성','토성','금성','화성과 목성','혜성','유성','운석','우리은하','광년','더 높다','온도가 주위보다 낮아서','대기에서 흩어진 햇빛이 밝아서','북극성','지구가 서쪽에서 동쪽으로 자전해서','약 1년','자전축이 기울어진 채 지구가 공전해서','겨울','하지','달이 공전하며 밝은 부분을 보는 방향이 달라져서','해가 질 무렵','달','지구','조석','염화 나트륨','해류','바다','빙하','지하수','태양','대류권','성층권','기압','낮아진다','북쪽','고기압에서 저기압 쪽','바다에서 육지로','이슬점','작은 물방울이나 얼음 결정','우량계','기단','전선','풍화','퇴적','퇴적암','대리암','마그마가 땅속에서 천천히 식어서','화석','단층','외핵'];
 roll int := 0;
 chance float;
 original int;
 input jsonb := jsonb_build_array(quiz,choice);
begin
 if quiz is null or bank_size is null or bank_size not in (36,236) or quiz not between 0 and bank_size-1 or choice is null or length(choice)>80 or num is null then
   raise exception 'invalid answer';
 end if;
 if num=1 then
   delete from sciencequizgo.runs where touched<now()-interval '30 days';
   insert into sciencequizgo.runs(id,player,remaining)
   values(run_id,player_id,array[quiz]||array(select i from generate_series(0,bank_size-1) i where i<>quiz order by random()))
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
 if cardinality(r.remaining)=0 then r.remaining:=array(select i from generate_series(0,bank_size-1) i order by random()); end if;
 r.reply:=jsonb_build_object('roll',roll,'next',r.remaining[1],'tile',r.tile,'lives',r.lives);
 update sciencequizgo.runs set step=num,tile=r.tile,lives=r.lives,peak=r.peak,remaining=r.remaining,
   reply=r.reply,last_input=input,touched=now() where id=run_id;
 return r.reply;
end $$;

create function public.sqg_turn(run_id uuid, player_id uuid, num int, quiz int, choice text)
returns jsonb language sql security invoker set search_path='' as $$
 select public.sqg_turn(run_id,player_id,num,quiz,choice,36)
$$;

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
 if place>30 then return 0; end if;
 insert into sciencequizgo.hall(rank,player,name) values(place,player_id,btrim(display_name));
 return place;
end $$;
revoke all on function public.sqg_turn(uuid,uuid,int,int,text,int),public.sqg_turn(uuid,uuid,int,int,text),public.sqg_list(),public.sqg_register(uuid,uuid,text) from public;
grant execute on function public.sqg_turn(uuid,uuid,int,int,text,int),public.sqg_turn(uuid,uuid,int,int,text),public.sqg_list(),public.sqg_register(uuid,uuid,text) to anon,authenticated;
alter table sciencequizgo.hall add column received boolean not null default false;
create table sciencequizgo.prize_access(
 singleton boolean primary key default true check(singleton),
 pin_hash text not null, failures int not null default 0, since timestamptz
);
create table sciencequizgo.prize_sessions(id uuid primary key, expires timestamptz not null);
alter table sciencequizgo.prize_access enable row level security;
alter table sciencequizgo.prize_sessions enable row level security;
revoke all on sciencequizgo.prize_access, sciencequizgo.prize_sessions from public,anon,authenticated;
-- Provision the administrator's salted PIN hash separately, through a private DB connection.
create function public.sqg_prize_unlock(pin text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a sciencequizgo.prize_access; session_id uuid;
begin
 select * into strict a from sciencequizgo.prize_access for update;
 if a.since is null or a.since<=now()-interval '5 minutes' then
   a.failures:=0; a.since:=now();
 end if;
 if a.failures>=5 then return '{"status":"limited"}'::jsonb; end if;
 if pin is null or pin !~ '^[0-9]{4}$' or extensions.crypt(pin,a.pin_hash) is distinct from a.pin_hash then
   update sciencequizgo.prize_access set failures=a.failures+1,since=a.since where singleton;
   return jsonb_build_object('status',case when a.failures+1>=5 then 'limited' else 'invalid' end);
 end if;
 update sciencequizgo.prize_access set failures=0,since=null where singleton;
 delete from sciencequizgo.prize_sessions where expires<=now();
 session_id:=gen_random_uuid();
 insert into sciencequizgo.prize_sessions values(session_id, now()+interval '10 minutes');
 return jsonb_build_object('status','ok','session',session_id);
end $$;
create function public.sqg_prize_close(session_id uuid) returns void
language sql security definer set search_path='' as $$
 delete from sciencequizgo.prize_sessions where id=session_id
$$;
create function public.sqg_prize_set(session_id uuid, student_rank int, collected boolean) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from sciencequizgo.prize_sessions where id=session_id and expires>now() for share;
 if not found then raise exception 'session expired'; end if;
 update sciencequizgo.hall set received=collected where rank=student_rank;
 if not found then raise exception 'entry missing'; end if;
 return collected;
end $$;
create function public.sqg_prize_list() returns table(rank int,name text,registered timestamptz,received boolean)
language sql stable security definer set search_path='' as $$
 select rank,name,registered,received from sciencequizgo.hall order by rank
$$;
revoke all on function public.sqg_prize_unlock(text),public.sqg_prize_close(uuid),public.sqg_prize_set(uuid,int,boolean),public.sqg_prize_list() from public;
grant execute on function public.sqg_prize_unlock(text),public.sqg_prize_close(uuid),public.sqg_prize_set(uuid,int,boolean),public.sqg_prize_list() to anon,authenticated;

create function public.sqg_prize_rename(session_id uuid, student_rank int, previous_name text, display_name text)
returns text language plpgsql security definer set search_path='' as $$
declare new_name text := btrim(display_name);
begin
 perform 1 from sciencequizgo.prize_sessions where id=session_id and expires>now() for share;
 if not found then raise exception 'session expired'; end if;
 if new_name is null or new_name !~ '^[가-힣a-zA-Z0-9 _-]{1,16}$' then raise exception 'invalid name'; end if;
 update sciencequizgo.hall set name=new_name where rank=student_rank and name in (previous_name,new_name);
 if not found then raise exception 'name changed'; end if;
 return new_name;
end $$;
revoke all on function public.sqg_prize_rename(uuid,int,text,text) from public;
grant execute on function public.sqg_prize_rename(uuid,int,text,text) to anon,authenticated;

notify pgrst,'reload schema';
commit;
