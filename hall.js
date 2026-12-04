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
let prizeSession=null, sessionTimer, unlockAttempt=0, taps=0, lastTap=0;
function lockPrizes(){
  if($('renameDialog').open)$('renameDialog').close();
  unlockAttempt++;
  clearTimeout(sessionTimer);
  const old=prizeSession;
  prizeSession=null;taps=0;
  $('prizeForm').reset();$('prizeForm').hidden=true;$('prizeConfirm').disabled=false;
  $('hallList').querySelectorAll('button').forEach(b=>b.remove());
  if(old)rpc('prize_close',{session_id:old}).catch(()=>{});
}
$('hall').addEventListener('close',()=>{listing++;lockPrizes();$('hallMessage').textContent='';});
$('hall').addEventListener('click',event=>{if(!event.target.closest('#prizeTrigger'))taps=0;});
$('prizeTrigger').onclick=()=>{
  if(prizeSession||!$('prizeForm').hidden)return;
  const now=performance.now();taps=now-lastTap<=1200?taps+1:1;lastTap=now;
  if(taps===5){taps=0;$('prizeForm').hidden=false;$('prizePin').focus();}
};
$('prizeCancel').onclick=lockPrizes;
$('prizeForm').onsubmit=async e=>{
  e.preventDefault();
  if($('prizeConfirm').disabled)return;
  const attempt=++unlockAttempt;
  $('prizeConfirm').disabled=true;
  const pin=$('prizePin').value;$('prizePin').value='';
  try{
    const result=await rpc('prize_unlock',{pin});
    if(attempt!==unlockAttempt){
      if(result.session)rpc('prize_close',{session_id:result.session}).catch(()=>{});
      return;
    }
    if(result.status!=='ok'){
      $('hallMessage').textContent=result.status==='limited'?'입력 횟수를 초과했어요. 5분 후 다시 시도하세요.':'암호가 맞지 않아요.';
      $('prizePin').focus();return;
    }
    prizeSession=result.session;
    sessionTimer=setTimeout(()=>{lockPrizes();$('hallMessage').textContent='관리 시간이 끝났어요.';},600000);
    $('prizeForm').hidden=true;$('hallMessage').textContent='명예의 전당 관리 중';
    await refreshHall();
  }catch{if(attempt===unlockAttempt)$('hallMessage').textContent='연결 후 다시 시도해 주세요.';}
  finally{if(attempt===unlockAttempt)$('prizeConfirm').disabled=false;}
};
async function changeReceipt(entry,button){
  const session=prizeSession;
  if(!session||button.disabled)return;
  button.disabled=true;
  try{
    const received=await rpc('prize_set',{session_id:session,student_rank:entry.rank,collected:!entry.received});
    if(session!==prizeSession)return;
    $('hallMessage').textContent=entry.name+(received?' · 상품수령 처리했어요.':' · 수령을 취소했어요.');
    await refreshHall();
  }catch(error){
    if(session!==prizeSession)return;
    if(error.message==='session expired')lockPrizes();
    $('hallMessage').textContent=error.message==='session expired'?'관리 시간이 끝났어요. 다시 인증해 주세요.':'처리 결과를 확인하지 못했어요. 새로고침해 주세요.';
  }finally{button.disabled=false;}
}
function editName(entry){
  const session=prizeSession;
  if(!session)return;
  const dialog=$('renameDialog'),input=$('newName'),save=$('renameSave');
  $('renameStudent').textContent=entry.rank+'위 · '+entry.name;
  $('renameMessage').textContent='';
  input.value=entry.name;save.disabled=false;
  dialog.showModal();input.select();
  $('renameForm').onsubmit=async event=>{
    event.preventDefault();
    if(save.disabled||session!==prizeSession)return;
    const name=input.value.trim().normalize('NFC');
    if(!validHallName(name)){
      $('renameMessage').textContent=nameHint;input.focus();return;
    }
    save.disabled=true;$('renameCancel').disabled=true;
    try{
      await rpc('prize_rename',{session_id:session,student_rank:entry.rank,previous_name:entry.name,display_name:name});
      if(session!==prizeSession)return;
      dialog.close();$('hallMessage').textContent=entry.rank+'위 이름 변경 완료 · '+name;
      await refreshHall();
    }catch(error){
      if(session!==prizeSession)return;
      if(error.message==='session expired'){
        lockPrizes();$('hallMessage').textContent='관리 시간이 끝났어요. 다시 인증해 주세요.';
      }else if(error.message==='name changed'){
        dialog.close();$('hallMessage').textContent='다른 관리자가 이름을 변경했어요. 최신 이름을 확인해 주세요.';await refreshHall();
      }else{
        $('renameMessage').textContent='저장 결과를 확인하지 못했어요. 다시 시도하거나 취소 후 새로고침하세요.';
      }
    }finally{save.disabled=false;$('renameCancel').disabled=false;}
  };
}
$('renameDialog').oncancel=event=>{if($('renameSave').disabled)event.preventDefault();};
$('renameCancel').onclick=()=>$('renameDialog').close();
const validHallName=name=>/^[가-힣a-zA-Z0-9 _-]{1,16}$/.test(name);
const nameHint='한글, 영문, 숫자, 공백, 밑줄, 하이픈으로 1~16자를 입력해 주세요.';
async function refreshHall(){
  const request=++listing;
  $('hallState').textContent='명단을 불러오는 중…';
  try{
    const entries=await rpc('prize_list');
    if(request!==listing)return;
    $('hallList').replaceChildren();
    for(const entry of entries){
      const row=document.createElement('li');
      const name=document.createElement('strong');
      const time=document.createElement('time');
      name.textContent=entry.rank+'. '+entry.name+(entry.received?'(상품수령)':'');
      time.dateTime=entry.registered;
      time.textContent=koreanTime.format(new Date(entry.registered));
      const heading=document.createElement('div');heading.className='prizeRow';heading.append(name);
      if(prizeSession){
        const button=document.createElement('button');button.textContent=entry.received?'수령취소':'상품수령';
        button.setAttribute('aria-label',entry.name+' '+button.textContent);
        button.onclick=()=>changeReceipt(entry,button);const rename=document.createElement('button');
        rename.textContent='이름 변경';rename.setAttribute('aria-label',entry.name+' 이름 변경');
        rename.onclick=()=>editName(entry);
        const controls=document.createElement('span');controls.className='prizeControls';
        controls.append(rename,button);heading.append(controls);
      }
      row.append(heading,time);$('hallList').append(row);
    }
    $('hallState').textContent=entries.length+' / 30명 · 한국 시간'+(entries.length>=30?' · 등록 마감':entries.length?'':' · 첫 완주자를 기다려요.');
    $('engrave').hidden=!pending||entries.length>=30;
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
  if(!validHallName(name)){
    $('hallMessage').textContent=nameHint;return;
  }
  if(!pending||$('saveName').disabled)return;
  $('saveName').disabled=true;
  try{
    const place=await rpc('register',{run_id:pending,player_id:playerId,display_name:name});
    $('hallMessage').textContent=place>0?place+'번째로 이름을 새겼어요!':place===0?'30명 등록이 마감됐어요.':(-place)+'번째로 이미 등록했어요.';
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
