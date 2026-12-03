// Shared state and the canvas drawing for the strip.
const S={layout:'strip',frame:'blush',filter:'none',sticker:'hearts',timer:'10',shots:[]};
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
let stream=null,busy=false;


function geom(){
  const L=LAYOUTS[S.layout],pad=36,gap=18,pw=L.cols===2?250:440,ph=pw*3/4;
  const rows=Math.ceil(L.n/L.cols);
  const w=pad*2+L.cols*pw+(L.cols-1)*gap;
  const foot=110;
  const h=pad+rows*ph+(rows-1)*gap+foot;
  const slots=[];
  for(let i=0;i<L.n;i++){const c=i%L.cols,r=Math.floor(i/L.cols);slots.push({x:pad+c*(pw+gap),y:pad+r*(ph+gap),w:pw,h:ph});}
  return{w,h,slots,foot,pad};
}
function cover(img,s){
  const iw=img.videoWidth||img.width,ih=img.videoHeight||img.height,t=s.w/s.h;
  let sw=iw,sh=ih;
  if(iw/ih>t)sw=ih*t;else sh=iw/t;
  return[(iw-sw)/2,(ih-sh)/2,sw,sh];
}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);}
function deco(c,g,fr){
  if(S.sticker==='none')return;
  c.save();c.fillStyle=fr.fg;c.globalAlpha=.85;
  const spots=[[g.w-26,22],[22,g.h-g.foot+10],[g.w-34,g.h-26],[26,g.h-30],[16,g.h*0.42],[g.w-16,g.h*0.3],[g.w-16,g.h*0.62]];
  if(S.sticker==='dots'){
    c.globalAlpha=.18;
    for(let x=14;x<g.w;x+=22)for(let y=g.h-g.foot+16;y<g.h-6;y+=22){c.beginPath();c.arc(x,y,2.2,0,7);c.fill();}
  }else{
    c.font='700 30px Gaegu,sans-serif';c.textAlign='center';
    const set=STICKER_CH[S.sticker]||['★'];
    spots.forEach(([x,y],i)=>{c.save();c.translate(x,y);c.rotate((i%2?.3:-.3));c.fillText(set[i%set.length],0,0);c.restore();});
  }
  c.restore();
}
function draw(){
  if(typeof syncTabs==='function')syncTabs();
  const g=geom(),fr=FRAMES[S.frame],L=LAYOUTS[S.layout];
  cv.width=g.w;cv.height=g.h;
  ctx.fillStyle=fr.bg;ctx.fillRect(0,0,g.w,g.h);
  g.slots.forEach((s,i)=>{
    const img=S.shots[i];
    ctx.save();rr(ctx,s.x,s.y,s.w,s.h,22);ctx.clip();
    if(img){
      ctx.filter=FILTERS[S.filter][1]||'none';
      const[a,b,c2,d]=cover(img,s);ctx.drawImage(img,a,b,c2,d,s.x,s.y,s.w,s.h);
      ctx.filter='none';
    }else{
      ctx.fillStyle=fr.fg;ctx.globalAlpha=.1;ctx.fillRect(s.x,s.y,s.w,s.h);ctx.globalAlpha=.5;
      ctx.font='700 44px Gaegu,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(String(i+1),s.x+s.w/2,s.y+s.h/2);
    }
    ctx.restore();
  });
  deco(ctx,g,fr);
  ctx.fillStyle=fr.fg;ctx.textAlign='center';ctx.textBaseline='alphabetic';
  const cap=$('cap').value.trim(),d=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric'}).replace(/\//g,'.');
  let y=g.h-g.foot+50;
  if(cap){ctx.font='700 40px Gaegu,cursive';ctx.fillText(cap,g.w/2,y);y+=34;}
  if($('date').checked){ctx.font='400 22px Gaegu,cursive';ctx.globalAlpha=.7;ctx.fillText(d,g.w/2,cap?y:y+10);ctx.globalAlpha=1;}
}
document.fonts&&document.fonts.ready.then(draw);
draw();

