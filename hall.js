const hallKey='sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
const hallUrl='https://evvdcntejoxrhtnorwhh.supabase.co/rest/v1/rpc/sqg_';
function token(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
}
function saved(key,value){
  try{
    if(value!==undefined)localStorage.setItem('sqg.'+key,value);
    return localStorage.getItem('sqg.'+key);
  }catch{return null;}
}
const playerId=saved('player')||token();
saved('player',playerId);
let runId=token(), pending=saved('finish'), reply=null, listing=0;
async function rpc(method,data={}){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),8000);
  try{
    const response=await fetch(hallUrl+method,{
      method:'POST',headers:{apikey:hallKey,'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:controller.signal
    });
    if(!response.ok)throw new Error((await response.json()).message);
    return await response.json();
  }finally{clearTimeout(timeout);}
}
async function recordTurn(answer){
  if(!runId)return;
  $('feedback').textContent='탐험 기록을 확인하고 있어요…';
  while(runId){
    try{
      reply=await rpc('turn',{run_id:runId,player_id:playerId,num:turn,quiz:pool.indexOf(question),choice:answer,bank_size:pool.length});
      return;
    }catch{
      const retry=await new Promise(resolve=>{
        $('connection').onclose=()=>resolve($('connection').returnValue!=='offline');
        $('connection').returnValue='retry';
        $('connection').showModal();
      });
      if(!retry){runId=null;reply=null;}
    }
  }
}
const koreanTime=new Intl.DateTimeFormat('ko-KR',{
  timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
});
async function refreshHall(){
  const request=++listing;
  $('hallState').textContent='명단을 불러오는 중…';
  try{
    const entries=await rpc('list');
    if(request!==listing)return;
    $('hallList').replaceChildren();
    for(const entry of entries){
      const row=document.createElement('li');
      const name=document.createElement('strong');
      const time=document.createElement('time');
      name.textContent=entry.rank+'. '+entry.name;
      time.dateTime=entry.registered;
      time.textContent=koreanTime.format(new Date(entry.registered));
      row.append(name,time);$('hallList').append(row);
    }
    $('hallState').textContent=entries.length+' / 20명 · 한국 시간'+(entries.length===20?' · 등록 마감':entries.length?'':' · 첫 완주자를 기다려요.');
    $('engrave').hidden=!pending||entries.length===20;
  }catch{
    if(request===listing)$('hallState').textContent='명단을 불러오지 못했어요. 연결 후 새로고침을 눌러 주세요.';
  }
}
function openHall(){
  if(!$('hall').open)$('hall').showModal();
  $('engrave').hidden=!pending;
  refreshHall();
}
function celebrate(){
  if(!runId||reply?.tile!==100){
    $('feedback').textContent+=' 오프라인 판은 명예의 전당에 등록할 수 없어요.';
    return;
  }
  pending=runId;saved('finish',pending);
  $('hallMessage').textContent='100번 칸 완주! 등록 순서대로 이름을 새겨요.';
  openHall();
}
$('engrave').onsubmit=async event=>{
  event.preventDefault();
  const name=$('nickname').value.trim().normalize('NFC');
  if(!/^[가-힣a-zA-Z0-9 _-]{1,16}$/.test(name)){
    $('hallMessage').textContent='한글, 영문, 숫자, 공백, 밑줄, 하이픈으로 1~16자를 입력해 주세요.';return;
  }
  if(!pending||$('saveName').disabled)return;
  $('saveName').disabled=true;
  try{
    const place=await rpc('register',{run_id:pending,player_id:playerId,display_name:name});
    $('hallMessage').textContent=place>0?place+'번째로 이름을 새겼어요!':place===0?'20명 등록이 마감됐어요.':(-place)+'번째로 이미 등록했어요.';
    pending=null;saved('finish','');$('engrave').hidden=true;await refreshHall();
  }catch(error){
    $('hallMessage').textContent=error.message==='finish required'?'완주 기록이 만료됐어요. 다시 완주해 주세요.':'등록을 확인하지 못했어요. 다시 시도해 주세요.';
    if(error.message==='finish required'){pending=null;saved('finish','');$('engrave').hidden=true;}
  }finally{$('saveName').disabled=false;}
};
$('hallOpen').onclick=openHall;
$('hallRefresh').onclick=refreshHall;
$('hallClose').onclick=()=>$('hall').close();
$('overHall').onclick=openHall;
