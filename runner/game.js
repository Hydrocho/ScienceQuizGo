'use strict';
const $=id=>document.getElementById(id);
const finish=900, speed=10, scale=8;
const forks=[210,680], checkpoint=450, shortcutLength=47;
const hazards=[55,98,152,226,244,306,362,411,503,557,615,696,714,768,823,865];
const magnet=['자석의 같은 극을 가까이하면 어떻게 될까요?','서로 밀어낸다','서로 끌어당긴다','자석이 녹는다','같은 극끼리 밀어내는 힘으로 구름다리를 건너요!'];
const wind=['바람에 실린 글라이더를 위로 떠받치는 힘은?','양력','중력','마찰력','날개에 작용하는 양력으로 골짜기를 건너요!'];
const questions=[
 ['나침반 바늘이 방향을 가리키는 데 영향을 주는 것은?','지구의 자기장','달빛','구름의 높이','나침반 바늘은 지구 자기장에 반응해요.'],
 ['공기 중에서 빛과 소리 중 어느 쪽이 더 빠를까요?','빛','소리','속력이 같다','먼 곳의 번개가 보인 뒤에 천둥이 들려요.'],
 ['식물이 광합성을 할 때 흡수하는 기체는?','이산화 탄소','산소','헬륨','식물은 빛에너지를 이용해 이산화 탄소와 물로 양분을 만들어요.']
];
const ctx=$('track').getContext('2d');
const sprites={};
for(const pose of ['idle','stride','climb']){
 const sprite=document.createElement('canvas');paintPlayer(sprite,pose);sprites[pose]=sprite;
}
paintPlayer($('avatar'));
let width,height,ground,heroX,phase,meters,hearts,stars,solved,heightAbove,velocity,elapsed,invulnerable;
let visited,hit,flight,activeFork,notice,noticeUntil,previous=0;
function layout(){
 const box=$('field').getBoundingClientRect();
 const unit=Math.min(2.8,Math.max(1,box.width/500));
 width=$('track').width=Math.round(box.width/unit);height=$('track').height=Math.round(box.height/unit);
 ground=Math.floor(height*.78);heroX=Math.round(width*.18);
 paintLandscape($('sky'),'meadow');draw();
}
function hud(){
 $('health').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts);
 $('health').setAttribute('aria-label','남은 하트 '+hearts+'개');
 $('meters').textContent=Math.floor(meters);$('progress').style.width=meters/finish*100+'%';
 $('pause').disabled=!['run','paused'].includes(phase);$('jump').disabled=phase!=='run';
}
function reset(){
 phase='intro';meters=0;hearts=3;stars=0;solved=0;heightAbove=0;velocity=0;elapsed=0;invulnerable=0;
 visited=new Set();hit=new Set();flight=null;activeFork=null;notice='';noticeUntil=0;
 $('intro').hidden=false;$('overlay').hidden=true;$('hint').hidden=true;$('pause').textContent='Ⅱ 일시정지';hud();
}
function begin(){reset();$('intro').hidden=true;phase='run';hud();}
function say(message,seconds=2){notice=message;noticeUntil=elapsed+seconds;}
function panel(tag,title,description,buttons){
 $('hint').hidden=true;$('overlay').hidden=false;$('tag').textContent=tag;$('title').textContent=title;
 $('description').textContent=description;$('machine').hidden=true;$('actions').replaceChildren();
 for(const [label,fn] of buttons){
  const button=document.createElement('button');button.textContent=label;button.onclick=fn;$('actions').append(button);
 }
 $('actions').firstChild?.focus({preventScroll:true});hud();
}
function resume(){
 $('overlay').hidden=true;phase='run';previous=performance.now();$('pause').textContent='Ⅱ 일시정지';hud();
}
function togglePause(){
 if(phase==='paused'){resume();return;}
 if(phase!=='run')return;
 phase='paused';panel('잠시 멈춤','일시정지','',[['계속 달리기',resume]]);$('pause').textContent='▶ 계속';
}
function shuffled(items){
 const list=[...items];for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;
}
function quiz(at){
 visited.add(at);activeFork=at===checkpoint?null:at;phase='quiz';heightAbove=0;velocity=0;
 const q=at===checkpoint?shuffled(questions)[0]:at===forks[0]?magnet:wind;
 const buttons=shuffled(q.slice(1,4)).map(value=>[value,()=>{
  if(phase!=='quiz')return;
  const correct=value===q[1];phase='feedback';if(correct){solved++;stars++;}
  const shortcut=activeFork!==null&&correct;
  panel(correct?'정답 · 별 +1':'정답은 '+q[1],shortcut?'지름길이 열렸어요!':correct?'탐사 성공!':'일반길로 출발',
    correct?q[4]:'다음에 기억해요. '+q[1]+'. 하트는 그대로예요.',[[shortcut?'다리 건너기':'계속 달리기',()=>{
    if(shortcut)flight={from:meters,to:activeFork+shortcutLength,time:0};
    activeFork=null;resume();
   }]]);
 }]);
 panel(at===checkpoint?'초원 탐사소':at===forks[0]?'지름길 · 자석 다리':'지름길 · 바람 다리',q[0],'',buttons);
}
function jump(){
 if(phase!=='run'||flight||heightAbove>0)return;
 const fork=forks.find(f=>!visited.has(f)&&meters>=f-15&&meters<=f+2);
 if(fork!==undefined){quiz(fork);return;}
 velocity=132;heightAbove=.01;
}
function update(dt){
 elapsed+=dt;
 if(flight){
  flight.time=Math.min(1,flight.time+dt/2.1);meters=flight.from+(flight.to-flight.from)*flight.time;
  heightAbove=45*Math.sin(Math.PI*flight.time)+17*Math.sin(Math.PI*flight.time)**.4;
  if(flight.time===1){flight=null;heightAbove=0;}
 }else{
  meters=Math.min(finish,meters+dt*speed);
  if(heightAbove>0){velocity-=dt*268;heightAbove=Math.max(0,heightAbove+velocity*dt);}
  for(const h of hazards){
   if(!hit.has(h)&&Math.abs(meters-h)<1.3&&heightAbove<13&&elapsed>=invulnerable){
    hit.add(h);hearts--;invulnerable=elapsed+1.5;say('장애물 충돌 · 하트 −1');
    if(hearts===0){phase='over';panel('GAME OVER','탐험 종료',Math.floor(meters)+' m 도달 · 정답 '+solved+'개',[['다시 도전',begin]]);return;}
   }
  }
 }
 if(!visited.has(checkpoint)&&meters>=checkpoint){quiz(checkpoint);return;}
 if(meters>=finish){reward();return;}
 const at=forks.find(f=>!visited.has(f)&&meters>=f-15&&meters<=f+2);
 const hint=at!==undefined?'갈림길! 지금 점프하면 지름길 퀴즈':elapsed<noticeUntil?notice:'';
 $('hint').hidden=!hint;$('hint').textContent=hint;hud();
}
function reward(){
 phase='reward';panel('900 m · 결승 게이트','초원 완주!','정비소의 손잡이를 당겨 완주 보상을 받으세요.',[['손잡이 당기기',spin]]);
 $('machine').hidden=false;paintMachine([0,1,2]);
}
async function spin(){
 if(phase!=='reward')return;phase='spinning';$('actions').firstChild.disabled=true;
 const heartsReward=Math.random()<.2;
 const reels=Array.from({length:3},()=>heartsReward?'heart':Math.floor(Math.random()*3));
 const start=performance.now();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  await new Promise(resolve=>{
   function frame(now){
    const t=now-start;
    paintMachine(reels,t,reels.map((v,i)=>{const f=Math.min(1,t/(1650+i*300));return i+((4+i)*reelStrip.length+reelStrip.indexOf(v)-i)*(1-(1-f)**1.6);}));
    if(t<2250)requestAnimationFrame(frame);else resolve();
   }requestAnimationFrame(frame);
  });
 }
 paintMachine(reels);
 let bonus=0,message;
 if(heartsReward&&hearts<3){hearts++;message='하트 하나 회복!';}
 else{bonus=heartsReward?3:reels.reduce((a,b)=>a+b,0);stars+=bonus;message=(heartsReward?'하트 만충 보너스':reels.join(' + '))+' · 별 +'+bonus;}
 phase='done';panel('완주 기록','햇살 초원 완주',message+' / 획득한 별 '+stars+'개 · 정답 '+solved+'개 · 남은 하트 '+hearts+'개',[['다시 달리기',begin]]);
 $('machine').hidden=false;
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function sign(x,y,text){
 ctx.font='bold 9px sans-serif';const wide=Math.ceil(ctx.measureText(text).width)+12;
 rect(x+3,y,3,22,'#78533a');rect(x-wide/2,y-9,wide,14,'#563e30');rect(x-wide/2+1,y-8,wide-2,12,'#ffdf8a');
 ctx.fillStyle='#503d2b';ctx.textAlign='center';ctx.fillText(text,Math.round(x),Math.round(y+1));
}
function tree(x,y,s){
 rect(x-2*s,y-12*s,4*s,12*s,'#735744');
 for(let i=0;i<4;i++){rect(x-(3+i*2)*s,y-(30-i*5)*s,(6+i*4)*s,7*s,i%2?'#4c8469':'#659975');}
}
function obstacle(x,bomb){
 if(bomb){rect(x-6,ground-9,13,8,'#282e40');rect(x-4,ground-12,9,12,'#34404a');rect(x-3,ground-10,3,2,'#abb8ad');rect(x+1,ground-15,3,4,'#634732');rect(x+3,ground-17,3,3,Math.floor(elapsed*8)%2?'#e08738':'#fff193');}
 else{rect(x-10,ground-10,21,10,'#694733');rect(x-9,ground-9,17,5,'#9f6c47');rect(x+6,ground-8,5,7,'#d4a76a');rect(x+7,ground-6,2,3,'#996c4c');}
}
function draw(){
 if(!width)return;ctx.clearRect(0,0,width,height);
 const offset=meters*scale;
 for(let i=-1;i<width/85+2;i++){const x=i*85-(offset*.35%85);tree(x,ground+1,i%2?1:.8);}
 rect(0,ground,width,height-ground,'#997552');rect(0,ground,width,4,'#4c7945');rect(0,ground+1,width,2,'#b4d372');
 rect(0,ground+6,width,3,'#c29a65');rect(0,ground+10,width,2,'#8c684d');
 for(let i=Math.floor(offset/13);i<(offset+width)/13+2;i++){
  const x=i*13-offset;rect(x,ground+2,5,3,'#82aa5d');rect(x+3,ground+16+(i%4)*5,4,2,'#b78c60');
  if(i%4===0){rect(x,ground-3,1,3,'#668646');rect(x-1,ground-5,3,2,i%8?'#ffe8a1':'#ffd0a0');}
 }
 const screen=m=>heroX+(m-meters)*scale;
 for(const at of forks){
  const x=screen(at);if(x>width+140||screen(at+shortcutLength)<-40)continue;
  sign(x-85,ground-18,'↗ 지름길');
  for(let j=0;j<=shortcutLength*scale;j+=9){
   const arch=Math.sin(Math.PI*j/(shortcutLength*scale));const y=ground-18-arch*28;
   rect(x+j,y,8,3,'#a8774e');rect(x+j,y-1,8,1,'#ffe1a2');
   if(j%45===0){rect(x+j,y-9,2,10,'#765843');}
  }
  rect(x-4,ground-25,9,9,'#4b5662');rect(x-3,ground-28,3,6,'#c74f4b');rect(x+2,ground-28,3,6,'#547dbe');
 }
 for(const at of [checkpoint,finish]){
  const x=screen(at);if(x<-45||x>width+45)continue;
  rect(x-16,ground-45,4,45,'#6a513d');rect(x+16,ground-45,4,45,'#6a513d');sign(x,ground-46,at===finish?'FINISH':'탐사소');
 }
 hazards.forEach((h,i)=>{const x=screen(h);if(x>-16&&x<width+16)obstacle(x,i%3===1);});
 if(phase==='intro')sign(Math.min(width*.76,heroX+140),ground-18,'초원 탐사로 →');
 const bob=phase==='run'&&!heightAbove?Math.floor(elapsed*9)%2:0;
 if(invulnerable<=elapsed||Math.floor(elapsed*10)%2===0){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(sprites[heightAbove?'climb':bob?'stride':'idle'],heroX-16,ground-36-heightAbove-bob,34,36);
 }
}
function frame(now){
 const dt=Math.min(.05,(now-(previous||now))/1000);previous=now;
 if(phase==='run')update(dt);draw();requestAnimationFrame(frame);
}
$('start').onclick=begin;$('jump').onclick=jump;$('pause').onclick=togglePause;
$('track').onpointerdown=jump;
document.addEventListener('keydown',e=>{
 if($('rules').open||e.repeat)return;
 if(e.code==='Escape'&&['run','paused'].includes(phase)){togglePause();return;}
 if((e.code==='Space'||e.code==='ArrowUp')&&phase==='run'){e.preventDefault();jump();}
});
$('help').onclick=()=>{if(phase==='run')togglePause();$('rules').showModal();};
$('close').onclick=()=>$('rules').close();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='run')togglePause();});
reset();layout();new ResizeObserver(layout).observe($('field'));requestAnimationFrame(frame);
