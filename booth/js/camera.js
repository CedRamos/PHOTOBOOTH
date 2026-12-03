// Camera access, countdown, capture, upload and retake.
let replaceIdx=-1;
cv.onclick=e=>{
  const r=cv.getBoundingClientRect(),k=cv.width/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
  const i=geom().slots.findIndex(s=>x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h);
  if(i<0||busy)return;
  if(role!=='solo'){const m='Use Retake all to shoot again together.';$('editHint').textContent=m;lst(m);return;}
  if(stream){setView('shoot');run([i]);}else{replaceIdx=i;$('file').click();}
};

$('camBtn').onclick=async()=>{
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}},audio:false});
    const v=$('vid');v.srcObject=stream;await v.play();
    $('stage').classList.add('live');$('snapBtn').disabled=false;$('camBtn').textContent='Camera on';$('camBtn').disabled=true;
  }catch(err){
    $('msg').textContent='Camera is blocked or unavailable. Allow camera access in your browser, or use Add photos instead.';
  }
};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function shoot(){
  const v=$('vid'),c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
  const x=c.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(v,0,0);
  const f=$('flash');f.style.opacity=.9;await wait(120);f.style.opacity=0;
  return c;
}
async function run(idx){
  busy=true;$('snapBtn').disabled=true;const cn=$('count');
  for(const i of idx){
    for(let t=+S.timer;t>0;t--){cn.style.display='grid';cn.textContent=t;await wait(1000);}
    cn.style.display='none';
    S.shots[i]=await shoot();draw();await wait(500);
  }
  busy=false;$('snapBtn').disabled=false;$('status').textContent='Nice! Taking you to the editor.';if(filled())setView('edit');
}
$('snapBtn').onclick=()=>{if(busy)return;if(role!=='solo'){if(conn&&conn.open){conn.send({t:'start',layout:S.layout,timer:S.timer});liveRun();}else $('lstat').textContent='Waiting for your partner to join.';return;}S.shots=[];draw();run([...Array(LAYOUTS[S.layout].n).keys()]);};
$('upBtn').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const n=LAYOUTS[S.layout].n,files=[...e.target.files];
  for(const f of files){
    let i=replaceIdx>=0?replaceIdx:0;
    if(replaceIdx<0){while(i<n&&S.shots[i])i++;if(i>=n)break;}
    try{S.shots[i]=await createImageBitmap(f);}catch(_){}
    if(replaceIdx>=0)break;
  }
  e.target.value='';replaceIdx=-1;draw();if(filled())setView('edit');
};
$('clrBtn').onclick=()=>{S.shots=[];draw();};

