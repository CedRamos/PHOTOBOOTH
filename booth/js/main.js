// Controls, screen switching, download and startup. Loaded last.
function chips(el,obj,key,label){
  const box=$(el);box.innerHTML='';
  Object.entries(obj).forEach(([k,v])=>{
    const b=document.createElement('button');
    if(el==='frames'){b.className='sw';b.style.background=v.bg;b.title=v.name;b.setAttribute('aria-label',v.name);}
    else{b.className='chip';b.textContent=label(v);}
    b.setAttribute('aria-pressed',S[key]===k);
    b.onclick=()=>{S[key]=k;if(key==='layout')S.shots=S.shots.slice(0,LAYOUTS[k].n);
      [...box.children].forEach(c=>c.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');draw();sync();};
    box.appendChild(b);
  });
}
chips('layouts',LAYOUTS,'layout',v=>v.name);
chips('frames',FRAMES,'frame');
chips('filters',FILTERS,'filter',v=>v[0]);
chips('stickers',STICKERS,'sticker',v=>v);
chips('timers',TIMERS,'timer',v=>v);
$('cap').oninput=()=>{draw();sync();};$('date').onchange=draw;
const gp=id=>document.getElementById(id);
function show(w){gp('landing').hidden=w!=='landing';gp('mode').hidden=w!=='mode';document.querySelector('header').hidden=w!=='booth';document.querySelector('main').hidden=w!=='booth';if(w==='booth')setView('shoot');window.scrollTo(0,0);}
function liveUI(on){gp('liveBar').hidden=!on;gp('stage').classList.toggle('two',on);gp('upBtn').hidden=on;}
$('startBtn').onclick=()=>show('mode');
$('soloBtn').onclick=()=>{role='solo';liveUI(false);show('booth');draw();};
$('liveBtn').onclick=hostRoom;
$('homeBtn').onclick=()=>{try{peer&&peer.destroy();}catch(_){}peer=conn=null;role='solo';liveUI(false);gp('remote');show('landing');};
$('copyBtn').onclick=async()=>{const l=$('link');try{await navigator.clipboard.writeText(l.value);}catch(_){l.select();document.execCommand('copy');}$('copyBtn').textContent='Copied';setTimeout(()=>$('copyBtn').textContent='Copy link',1500);};
$('dl').onclick=()=>{
  cv.toBlob(async blob=>{
    if(!blob)return;
    const name='booth-strip.png';
    try{
      const d=await (window.claude&&claude.use?claude.use('downloads'):null);
      if(d){await d.save({filename:name,data:blob});return;}
    }catch(err){if(err&&err.code==='declined')return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  },'image/png');
};
if(location.hash.indexOf('#join-')===0)joinRoom(location.hash.slice(6));


// ---- Steps: take photos, then edit
function filled(){const n=LAYOUTS[S.layout].n;for(let i=0;i<n;i++)if(!S.shots[i])return false;return true;}
function syncTabs(){$('tabEdit').disabled=!filled();}
function setView(v){
  document.querySelector('main').dataset.view=v;
  $('tabShoot').setAttribute('aria-pressed',v==='shoot');$('tabEdit').setAttribute('aria-pressed',v==='edit');
  syncTabs();window.scrollTo(0,0);
}
$('tabShoot').onclick=()=>setView('shoot');
$('tabEdit').onclick=()=>{if(filled())setView('edit');};
$('retakeAll').onclick=()=>{S.shots=[];draw();if(conn&&conn.open)conn.send({t:'reset'});setView('shoot');};
