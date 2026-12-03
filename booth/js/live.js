// With someone mode: rooms, invite link, PeerJS, photo sync.
let peer=null,conn=null,role='solo';
const lst=t=>gp('lstat').textContent=t;
function mkPeer(){return new Promise((ok,no)=>{
  if(typeof Peer==='undefined')return no();
  const p=new Peer({config:{iceServers:ICE}});
  p.on('open',()=>ok(p));
  p.on('error',e=>{no(e);if(e&&e.type==='peer-unavailable')lst('That room is not open. Ask for a new link, and keep the booth tab open on the other phone.');});
  p.on('disconnected',()=>{try{p.reconnect();}catch(_){}});
});}
// Phones pause a tab when you switch apps. Reconnect when you come back.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&peer&&peer.disconnected){try{peer.reconnect();}catch(_){}}});
async function ensureCam(){if(!stream)await $('camBtn').onclick();return !!stream;}
function watch(cl){const t=setTimeout(()=>lst('Video is not connecting. Open the link in Chrome or Safari (not inside Messenger), or try both devices on the same Wi-Fi.'),15000);cl.on('stream',()=>clearTimeout(t));}
function remoteIn(rs){const v=$('vid2');v.muted=true;v.srcObject=rs;v.play().catch(()=>lst('Tap your partner video to start it.'));lst('Connected. Press Start photos when you are both ready.');}
async function hostRoom(){
  role='host';liveUI(true);show('booth');draw();
  if(!(await ensureCam()))return lst('Allow camera access to start a room.');
  try{peer=await mkPeer();}catch(_){return lst('Could not open a room. Check your connection and try again.');}
  $('link').value=location.href.split('#')[0]+'#join-'+peer.id;
  lst('Send this link to your partner. Waiting for them to join.');
  peer.on('connection',c=>{conn=c;wire(c);c.on('open',()=>{lst('Partner joined. Connecting video...');const cl=peer.call(c.peer,stream);watch(cl);cl.on('stream',remoteIn);sync();});});
}
async function joinRoom(hid){
  role='guest';liveUI(true);show('booth');draw();$('link').parentNode.hidden=true;
  if(!(await ensureCam()))return lst('Allow camera access to join.');
  try{peer=await mkPeer();}catch(_){return lst('Could not connect. Check your connection and try again.');}
  peer.on('call',cl=>{cl.answer(stream);watch(cl);cl.on('stream',remoteIn);});
  conn=peer.connect(hid,{reliable:true});wire(conn);
  conn.on('open',()=>lst('Joined. Waiting for the host to connect video.'));
  conn.on('error',()=>lst('Could not reach that room. Ask for a new link.'));
}
function wire(c){
  c.on('data',async d=>{
    if(d.t==='start'){S.layout=d.layout;S.timer=d.timer;rebuild();draw();liveRun();}
    else if(d.t==='shot'){S.shots[d.i]=await createImageBitmap(new Blob([d.buf],{type:'image/jpeg'}));draw();if(filled()&&!busy)setView('edit');}
    else if(d.t==='reset'){S.shots=[];draw();setView('shoot');}
    else if(d.t==='set'){Object.assign(S,d.s);S.shots=S.shots.slice(0,LAYOUTS[S.layout].n);$('cap').value=d.cap;rebuild();draw();}
  });
  c.on('close',()=>lst('Your partner left the room.'));
}
function rebuild(){chips('layouts',LAYOUTS,'layout',v=>v.name);chips('frames',FRAMES,'frame');chips('filters',FILTERS,'filter',v=>v[0]);chips('stickers',STICKERS,'sticker',v=>v);chips('timers',TIMERS,'timer',v=>v);}
function sync(){if(conn&&conn.open)conn.send({t:'set',s:{timer:S.timer,layout:S.layout,frame:S.frame,filter:S.filter,sticker:S.sticker},cap:$('cap').value});}
async function liveRun(){
  if(busy)return;busy=true;$('snapBtn').disabled=true;S.shots=[];draw();
  const cn=$('count'),rounds=LAYOUTS[S.layout].n/2;
  for(let r=0;r<rounds;r++){
    for(let t=+S.timer;t>0;t--){cn.style.display='grid';cn.textContent=t;await wait(1000);}
    cn.style.display='none';
    const c=await shoot(),i=role==='host'?2*r:2*r+1;
    S.shots[i]=c;draw();
    const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.85));
    if(conn&&conn.open)conn.send({t:'shot',i,buf:await b.arrayBuffer()});
    await wait(600);
  }
  busy=false;$('snapBtn').disabled=false;lst('Done. Taking you to the editor.');if(filled())setView('edit');
}
