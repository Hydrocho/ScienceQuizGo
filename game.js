'use strict';
const $ = id => document.getElementById(id);
const ladders = new Map([[4,14],[12,22],[23,38],[36,47],[48,62],[64,77],[78,89]]);
const slides = new Map([[9,3],[18,7],[31,20],[43,32],[56,45],[69,58],[83,72],[95,84]]);
const bombs = new Set([16,21,29,33,39,41,49,54,60,63,67,75,80,82,87,92,94,98,99]);
// Each line contains a topic, a question, the correct answer and two distractors.
const pool = `지구과학|태양계에서 가장 큰 행성은 무엇일까요?|목성|지구|토성
생명과학|식물이 광합성을 할 때 공기에서 흡수하는 기체는?|이산화 탄소|산소|질소
물리|소리가 전달될 수 없는 곳은 어디일까요?|진공|바닷물|공기
화학|얼음이 녹아 물이 되는 변화는?|융해|응고|승화
지구과학|지구의 자전 때문에 나타나는 현상은?|낮과 밤의 반복|달 표면의 운석 충돌|태양의 수소 핵융합
생명과학|우리 몸에서 혈액을 온몸으로 보내는 기관은?|심장|위|폐
물리|자석의 같은 극끼리 가까이하면 어떻게 될까요?|서로 밀어낸다|서로 끌어당긴다|두 극이 사라진다
화학|물의 화학식은 무엇일까요?|H₂O|CO₂|O₂
지구과학|스스로 빛을 내는 천체는 무엇일까요?|태양|달|금성
생명과학|올챙이가 자라면 어떤 동물이 될까요?|개구리|도마뱀|거북
물리|전류의 세기를 나타내는 단위는?|암페어|미터|킬로그램
화학|액체가 기체로 변하는 현상은?|기화|응고|융해
지구과학|공기 중 가장 많은 양을 차지하는 기체는?|질소|산소|이산화 탄소
생명과학|식물에서 물을 주로 흡수하는 부분은?|뿌리|꽃잎|열매
물리|빛을 여러 색으로 나누는 데 쓰는 기구는?|프리즘|저울|나침반
화학|소금물에서 물을 증발시키면 남는 물질은?|소금|설탕|녹말
지구과학|태양에 가장 가까운 행성은?|수성|화성|해왕성
생명과학|곤충의 다리는 모두 몇 개일까요?|6개|8개|4개
물리|물체를 지구 중심 쪽으로 끌어당기는 힘은?|중력|마찰력|부력
화학|산성 용액에서 파란색 리트머스 종이의 색은?|빨간색|초록색|검은색
지구과학|마그마가 식어 굳으면 어떤 암석이 될까요?|화성암|퇴적암|변성암
생명과학|물고기가 물속에서 호흡할 때 쓰는 기관은?|아가미|지느러미|비늘
물리|소리의 높낮이를 결정하는 것은?|진동수|진폭|물체의 색
화학|기체가 액체로 변하는 현상은?|액화|승화|기화
지구과학|지구의 자연 위성은 무엇일까요?|달|화성|태양
생명과학|잎을 초록색으로 보이게 하는 색소는?|엽록소|헤모글로빈|멜라닌
물리|빛과 소리 중 공기에서 더 빠른 것은?|빛|소리|두 속도가 같다
화학|철이 녹슬 때 철과 결합하는 기체는?|산소|헬륨|아르곤
지구과학|지진이 지구 내부에서 처음 발생한 지점은?|진원|진앙|분화구
생명과학|포유류에 속하는 동물은?|고래|상어|참치
물리|거울에서 빛이 되돌아 나오는 현상은?|반사|굴절|흡수
화학|순수한 물이 1기압에서 끓는 온도는?|100 ℃|0 ℃|50 ℃
지구과학|태양계에서 붉은 행성이라 불리는 것은?|화성|천왕성|수성
생명과학|사람의 폐에서 기체 교환이 일어나는 작은 주머니는?|폐포|성대|식도
물리|시간당 이동한 거리를 나타내는 양은?|속력|질량|부피
화학|고체에서 기체로 바로 변하는 물질의 예는?|승화하는 드라이아이스|녹는 얼음|끓는 물`.split('\n').map(line => line.split('|'));

const regions = [
  {id:'meadow', name:'햇살 초원'},
  {id:'cloud', name:'구름섬'},
  {id:'observatory', name:'별빛 천문대'}
];
const regionOf = level => regions[level < 8 ? 0 : level < 15 ? 1 : 2];
const levelOf = n => Math.ceil(n / 5);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pause = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms));
const tiles = new Map(), rows = [];
let pos=1, turn=1, question, deck=[], phase='answer', sound=false, audio;
let hearts=3, correctCount=0, highest=1, recovery='';
const visited=new Set(['meadow']);
function drawHearts(){
  $('hearts').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts);
  $('hearts').setAttribute('aria-label','남은 하트 '+hearts+'개');
}
function restart(){
  runId=token();reply=null;
  $('pullLabel').textContent='슬롯 대기';$('pull').disabled=true;
  paintMachine([0,1,2]);
  hearts=3;correctCount=0;highest=1;recovery='';
  visited.clear();visited.add('meadow');turn=1;deck=[];
  land(1);ask();$('choices').firstChild.focus({preventScroll:true});
}
let margin, span, gap, topPad, currentRegion, movingPoint, currentPose;
function point(n){
  const level=levelOf(n), index=(n-1)%5;
  const col=level%2 ? index : 4-index;
  return {x:margin+span*(col+.5)/5, y:topPad+(20-level)*gap};
}
function setPose(pose){
  if(currentPose===pose)return;
  currentPose=pose;
  paintPlayer($('player'),pose);
}
function buildBoard(){
  for(let level=20;level>=1;level--){
    const row=document.createElement('div');row.className='row';
    const terrain=document.createElement('canvas');terrain.className='terrain';
    const label=document.createElement('span');label.className='floorLabel';
    label.textContent=level+'F';row.append(terrain,label);
    for(let col=0;col<5;col++){
      const n=(level-1)*5+(level%2 ? col+1 : 5-col);
      const cell=document.createElement('div');cell.className='tile';
      const number=document.createElement('strong');number.textContent=n;cell.append(number);
      const ladder=ladders.has(n), slide=slides.has(n);
      if(ladder || slide || n===1 || n===100){
        const marker=document.createElement('span');marker.className='marker'+(slide?' down':'');
        const icon=document.createElement('canvas');paintIcon(icon,ladder?'ladder':slide?'slide':'flag');
        marker.append(icon,ladder?'↑'+ladders.get(n):slide?'↓'+slides.get(n):n===1?'출발':'정상');cell.append(marker);
      }
      if(bombs.has(n)){
        const icon=document.createElement('canvas');
        icon.className='boardBomb';
        icon.setAttribute('role','img');
        icon.setAttribute('aria-label','폭탄칸');
        paintBoardBomb(icon);
        cell.append(icon);
      }
      tiles.set(n,cell);row.append(cell);
    }
    $('board').append(row);rows.push({level,row,terrain});
  }
}
function updateScene(force=false){
  const level=Math.max(1,Math.min(20,20-Math.round(($('scroll').scrollTop+cameraAnchor()-topPad)/gap)));
  const region=regionOf(level);
  if(force || region!==currentRegion){
    currentRegion=region;paintLandscape($('landscape'),region.id);
    $('stage').textContent=region.name;$('stageNo').textContent='WORLD 0'+(regions.indexOf(region)+1);
  }
}
function routePoint(from,to,t,slide){
  const a=point(from),b=point(to);
  return {x:a.x+(b.x-a.x)*t+(slide?Math.sin(t*Math.PI)*span*.055*(a.x>margin+span*.5?-1:1):0),
    y:a.y+(b.y-a.y)*(slide?t*t*(3-2*t):t)};
}
function drawRoutes(){
  const canvas=$('routes');canvas.width=Math.ceil($('world').clientWidth/2);canvas.height=Math.ceil($('world').clientHeight/2);
  canvas.style.width='100%';canvas.style.height='100%';
  const c=canvas.getContext('2d');c.scale(.5,.5);
  function stroke(points,color,width){
    c.beginPath();points.forEach(({x,y},i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  for(const [a,b] of ladders){
    const start=point(a),end=point(b);
    for(const offset of [-7,7]){
      const pts=[start,end].map(p=>({x:p.x+offset,y:p.y}));
      stroke(pts,'#365e44',5);stroke(pts,'#d2c076',2);
    }
    const steps=Math.ceil(Math.hypot(end.x-start.x,end.y-start.y)/14);
    for(let i=0;i<steps;i++){const p=routePoint(a,b,i/steps,false);stroke([{x:p.x-6,y:p.y},{x:p.x+6,y:p.y}],'#63855b',4);}
  }
  for(const [a,b] of slides){
    const pts=Array.from({length:65},(_,i)=>routePoint(a,b,i/64,true));
    stroke(pts,'#965749',12);stroke(pts,'#e7a174',8);stroke(pts,'#ffdb9b',3);
  }
}
function cameraAnchor(){
  const height=$('scroll').clientHeight;
  return Math.min(height*.73, height-document.querySelector('.dock').offsetHeight-32);
}
function drawActor(p,follow=true){
  $('player').style.left=p.x+'px';$('player').style.top=p.y+'px';
  if(follow)$('scroll').scrollTop=p.y-cameraAnchor();
}
function placeBubble(){
  const bubble=$('bubble'), p=point(pos);
  if(bubble.hidden)return;
  const left=Math.max(8,Math.min(p.x-bubble.offsetWidth*.4,$('world').clientWidth-bubble.offsetWidth-8));
  const above=p.y-$('player').offsetHeight-9;
  const below=above-bubble.offsetHeight<document.querySelector('.hud').getBoundingClientRect().bottom+6;
  bubble.classList.toggle('below',below);
  bubble.style.left=left+'px';
  bubble.style.top=(below?p.y+43:above)+'px';
  bubble.style.setProperty('--tail',Math.max(8,Math.min(bubble.offsetWidth-22,p.x-left-7))+'px');
}
function speech(tag,message){
  $('bubble').hidden=false;$('category').textContent=tag;$('question').textContent=message;placeBubble();
}
function sizeWorld(){
  const dockTop=document.querySelector('.dock').getBoundingClientRect().top;
  const bottomSpace=$('scene').getBoundingClientRect().bottom-dockTop+48;
  $('world').style.height=point(1).y+bottomSpace+'px';
}
function layout(){
  const area=$('scroll');
  gap=area.clientWidth<620?94:105;
  topPad=Math.ceil(document.querySelector('.hud').getBoundingClientRect().bottom)+$('player').offsetHeight+6;
  margin=area.clientWidth<620?26:Math.max(55,area.clientWidth*.085);span=area.clientWidth-2*margin;
  sizeWorld();
  rows.forEach(({level,row,terrain})=>{
    Object.assign(row.style,{left:margin+'px',width:span+'px',top:point(level*5).y+'px',height:'40px'});
    paintPlatform(terrain,regionOf(level).id,level);
  });
  drawRoutes();drawActor(movingPoint||point(pos));placeBubble();updateScene(true);
}
function land(n){
  tiles.get(pos).classList.remove('active');pos=n;tiles.get(pos).classList.add('active');
  highest=Math.max(highest,n);
  const region=regionOf(levelOf(n));
  if(!visited.has(region.id)){
    visited.add(region.id);
    if(hearts<3){hearts++;recovery=region.name+' 첫 진입! 하트 +1';}
  }
  drawHearts();
  $('position').textContent=String(n).padStart(2,'0');$('floor').textContent=levelOf(n)+'F / 20F';
  drawActor(point(n));setPose(ladders.has(n)?'look':'idle');updateScene();
}
function shuffle(items){
  const arr=[...items];
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
  return arr;
}
function tone(freq){
  if(!sound||!audio)return;
  const osc=audio.createOscillator(),g=audio.createGain();osc.type='square';osc.frequency.value=freq;
  g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);
  osc.connect(g);g.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.11);
}
function ask(){
  phase='answer';if(!deck.length)deck=shuffle(pool);question=turn>1&&reply?pool[reply.next]:deck.pop();
  $('turn').textContent='TURN '+String(turn).padStart(2,'0');
  speech(ladders.has(pos)?'사다리를 타자! · '+question[0]:'탐험가 · '+question[0],question[1]);
  $('feedback').textContent=ladders.has(pos)?'정답을 고르면 '+ladders.get(pos)+'번까지 올라가요.':'정답을 맞히고 슬롯 손잡이를 당기세요.';
  if(recovery){$('feedback').textContent=recovery+' · '+$('feedback').textContent;recovery='';}
  $('choices').replaceChildren();$('submit').hidden=true;
  shuffle(question.slice(2)).forEach((answer,i)=>{
    const b=document.createElement('button');b.className='answer';b.dataset.value=answer;
    const letter=document.createElement('span');letter.textContent=String.fromCharCode(65+i);b.append(letter,answer);
    b.onclick=()=>answerQuestion(answer);$('choices').append(b);
  });
  drawActor(point(pos));placeBubble();
}
function travel(to,mode){
  const from=pos,duration=mode==='hop'?320:mode==='climb'?1450:950;
  return new Promise(resolve=>{
    const start=performance.now();
    function frame(now){
      const t=reduced.matches?1:Math.min(1,(now-start)/duration);
      const p=routePoint(from,to,t,mode==='slide');
      if(mode==='hop')p.y-=Math.sin(t*Math.PI)*29;
      if(mode==='climb')p.x+=Math.sin(t*Math.PI*10)*2;
      movingPoint=p;drawActor(p);
      setPose(mode==='climb'?(Math.floor(t*10)%2?'look':'climb'):mode==='hop'?'stride':'idle');
      if(t<1){requestAnimationFrame(frame);return;}
      movingPoint=null;land(to);resolve();
    }requestAnimationFrame(frame);
  });
}
function finish(tag,message){
  speech(tag,message);$('feedback').textContent=message;$('submit').hidden=false;
  $('submit').textContent=phase==='win'?'다시 플레이':'다음 문제';
}
async function animateHeartChange(change){
  const overlay=document.createElement('div');
  overlay.className='heartChange';
  overlay.setAttribute('aria-hidden','true');
  const sprite=document.createElement('canvas');
  sprite.width=13;
  sprite.height=11;
  const ctx=sprite.getContext('2d');
  const palette={d:'#522d40',r:'#ef5262',s:'#b72f51',h:'#ffaaa2',w:'#fff2da'};
  const pixels=[
    '  ddd   ddd  ',
    ' dhhhd dhhhd ',
    'dhwwrrdrrrrsd',
    'dhwrrrrrrrrsd',
    'drrrrrrrrrssd',
    ' drrrrrrrssd ',
    '  drrrrrssd  ',
    '   drrrssd   ',
    '    drssd    ',
    '     dsd     ',
    '      d      '
  ];
  pixels.forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if(pixel===' ')return;
    ctx.fillStyle=palette[pixel];
    ctx.fillRect(x,y,1,1);
  }));
  overlay.style.setProperty('--sprite','url('+sprite.toDataURL()+')');
  for(let i=0;i<Math.max(hearts,hearts+change);i++){
    const heart=document.createElement('span');
    heart.className='life';
    overlay.append(heart);
  }
  const changing=overlay.lastChild;
  if(change>0)changing.classList.add('emptyHeart');
  document.body.append(overlay);
  await pause(420);
  changing.classList.remove('emptyHeart');
  changing.classList.add(change>0?'gained':'split');
  hearts+=change;
  drawHearts();
  tone(change>0?800:190);
  await new Promise(resolve=>setTimeout(resolve,reduced.matches?350:950));
  overlay.remove();
}
async function answerQuestion(answer){
  if(phase!=='answer')return;
  phase='moving';drawActor(point(pos));
  for(const b of $('choices').children){
    b.disabled=true;
    if(b.dataset.value===question[2])b.classList.add('correct');
    else if(b.dataset.value===answer)b.classList.add('wrong');
  }
  await recordTurn(answer);
  if(answer!==question[2]){
    await animateHeartChange(-1);
    if(hearts===0){
      phase='over';
      $('lastCorrect').textContent='마지막 문제의 정답은 '+question[2]+'입니다.';
      $('result').textContent='최고 도달 '+highest+'번 칸 · 맞힌 문제 '+correctCount+'개';
      $('over').showModal();
      return;
    }
    phase='next';
    finish('정답 확인','정답은 '+question[2]+'! 남은 하트 '+hearts+'개');
    return;
  }
  correctCount++;
  tone(690);$('bubble').hidden=true;
  if(ladders.has(pos)){
    $('feedback').textContent='정답! 사다리를 타고 올라갑니다.';await travel(ladders.get(pos),'climb');
    await endMovement();
    return;
  }
  paintMachine([0,1,2]);$('station').hidden=false;
  phase='ready';$('choices').replaceChildren();
  $('feedback').textContent='정답! 손잡이를 당겨 슬롯을 돌리세요.';
  $('pullLabel').textContent='손잡이 당기기';$('pull').disabled=false;
  $('pull').focus({preventScroll:true});
}
function rollNumberReels(){
  // Pick the sum first so totals with more combinations aren't more likely.
  const total=reply?.roll || 1+Math.floor(Math.random()*6);
  const combinations=[];
  for(let first=0;first<=2;first++){
    for(let second=0;second<=2;second++){
      const third=total-first-second;
      if(third>=0 && third<=2)combinations.push([first,second,third]);
    }
  }
  return combinations[Math.floor(Math.random()*combinations.length)];
}
async function spinMachine(){
  if(phase!=='ready')return;
  phase='moving';$('pull').disabled=true;$('pullLabel').textContent='회전 중';
  const origin=pos;
  const chance=Math.random();
  const symbol=reply ? (reply.roll===8?'bomb':reply.roll===7?'heart':'move')
    : (chance<.75?'move':chance<.90?'heart':'bomb');
  const reels=symbol==='move'?rollNumberReels():[symbol,symbol,symbol];
  if(!reduced.matches){
    const started=performance.now();
    const durations=[1750,2130,2500];
    const stops=reels.map((symbol,i)=>(4+i)*reelStrip.length+reelStrip.indexOf(symbol));
    await new Promise(resolve=>{
      function frame(now){
        const elapsed=now-started;
        const positions=stops.map((stop,i)=>{
          const t=Math.min(1,elapsed/durations[i]);
          return i+(stop-i)*(1-(1-t)**1.6);
        });
        paintMachine(reels,elapsed,positions);
        if(elapsed<durations[2]&&!reduced.matches)requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }
  paintMachine(reels);
  let message, distance=0;
  if(symbol==='move'){
    distance=reels.reduce((sum,n)=>sum+n,0);
    message=reels.join(' + ')+' = '+distance+'칸 전진!';
  }else if(symbol==='heart'){
    message=hearts===3?'하트가 이미 가득해요.':'하트 하나 회복!';
  }else{
    message=levelOf(pos)===1?'폭탄! 1층이라 제자리에 머물러요.':'폭탄! 한 층 아래로 떨어져요.';
  }
  $('pullLabel').textContent=message;$('feedback').textContent=message;
  await new Promise(resolve=>setTimeout(resolve,1050));
  $('station').hidden=true;
  if(symbol==='move'){
    const destination=Math.min(100,pos+distance),lit=[];
    for(let n=pos+1;n<=destination;n++){tiles.get(n).classList.add('lit');lit.push(n);await pause(65);}
    while(pos<destination){await travel(pos+1,'hop');tone(370+pos%5*65);}
    lit.forEach(n=>tiles.get(n).classList.remove('lit'));
  }else if(symbol==='heart'){
    if(hearts<3)await animateHeartChange(1);
  }else{
    await explode();
  }
  await endMovement(pos!==origin);
}
async function explode(){
  const level=levelOf(pos);
  const burst=document.createElement('span');
  burst.className='burst';
  burst.setAttribute('aria-hidden','true');
  const p=point(pos);
  burst.style.left=p.x+'px';
  burst.style.top=p.y-24+'px';
  $('world').append(burst);
  tone(110);
  await pause(500);
  burst.remove();
  if(level>1)await travel((level-2)*5+5-(pos-1)%5,'fall');
}
async function endMovement(landed=true){
  while(landed&&bombs.has(pos)){
    const from=pos;
    const icon=tiles.get(pos).querySelector('.boardBomb');
    icon.hidden=true;
    $('feedback').textContent=pos+'번 폭탄칸! 한 층 아래로 떨어져요.';
    await explode();
    icon.hidden=false;
    landed=pos!==from;
    await pause(380);
  }
  if(slides.has(pos)){
    $('feedback').textContent='미끄럼틀! 아래로 내려갑니다.';await travel(slides.get(pos),'slide');
  }
  if(pos===100){phase='win';tone(940);$('choices').replaceChildren();finish('탐험 성공!',turn+'턴 만에 정상에 도착했어요!');celebrate();return;}
  turn++;ask();
}
paintMachine([0,1,2]);
$('pull').onclick=spinMachine;
buildBoard();document.querySelectorAll('[data-icon]').forEach(el=>paintIcon(el,el.dataset.icon));
layout();land(1);ask();new ResizeObserver(layout).observe($('scene'));
new ResizeObserver(()=>{
  sizeWorld();
  drawActor(movingPoint||point(pos));
}).observe(document.querySelector('.dock'));
$('menu').addEventListener('click',event=>{
  if(event.target.closest('button'))$('menu').open=false;
});
document.addEventListener('pointerdown',event=>{
  if(!$('menu').contains(event.target))$('menu').open=false;
});
$('scroll').addEventListener('scroll',()=>updateScene(),{passive:true});
$('submit').onclick=()=>{
  if(phase==='win'){restart();return;}
  if(phase!=='next')return;
  turn++;
  ask();$('choices').firstChild.focus({preventScroll:true});
};
$('help').onclick=()=>$('rules').showModal();$('close').onclick=()=>$('rules').close();
$('sound').onclick=()=>{
  sound=!sound;if(sound){audio||=new AudioContext();audio.resume();tone(660);}
  $('sound').querySelector('span').textContent='효과음 '+(sound?'ON':'OFF');
  $('sound').setAttribute('aria-pressed',sound);$('sound').setAttribute('aria-label','효과음 '+(sound?'끄기':'켜기'));
};

paintGameOver($('gameOverArt'));
$('over').oncancel=e=>e.preventDefault();
$('restart').onclick=()=>{$('over').close();restart();};

if(document.fullscreenEnabled){
  const button=$('fullscreen');
  button.hidden=false;
  button.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{
      $('feedback').textContent='이 창에서는 전체 화면 전환을 사용할 수 없어요.';
    }
  };
  document.addEventListener('fullscreenchange',()=>{
    button.textContent=document.fullscreenElement?'화면 축소':'전체 화면';
  });
}

$('creditsOpen').onclick=()=>{
  paintClub($('clubArt'));
  $('credits').showModal();
};
$('credits').onclose=()=>$('menu').querySelector('summary').focus({preventScroll:true});
