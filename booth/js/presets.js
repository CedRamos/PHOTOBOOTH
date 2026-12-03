// Layouts, frames, filters and stickers. Add new ones here.
const LAYOUTS={strip:{name:'Strip of 4',n:4,cols:1},duo:{name:'Strip of 2',n:2,cols:1},grid:{name:'Grid of 4',n:4,cols:2}};
const FRAMES={
 snow:{name:'Snow',bg:'#ffffff',fg:'#2a2932'},
 blush:{name:'Blush',bg:'#ffd6e3',fg:'#7a3550'},
 peach:{name:'Peach',bg:'#ffe0cf',fg:'#7a4532'},
 sky:{name:'Sky',bg:'#d3e6fb',fg:'#2f4f7a'},
 butter:{name:'Butter',bg:'#fdf1b8',fg:'#6b5a1c'},
 mint:{name:'Mint',bg:'#d4f1e2',fg:'#2d6650'},
 lilac:{name:'Lilac',bg:'#e3dcfa',fg:'#4b3f86'},
 ink:{name:'Ink',bg:'#25242c',fg:'#f5f3f8'}
};
const FILTERS={none:['Natural',''],mono:['Mono','grayscale(1) contrast(1.05)'],warm:['Warm','sepia(.25) saturate(1.2) brightness(1.04)'],soft:['Soft','brightness(1.08) contrast(.92) saturate(.9)'],cool:['Cool','hue-rotate(-12deg) saturate(1.1) brightness(1.03)']};
const STICKERS={none:'None',hearts:'♥ Hearts',stars:'★ Stars',sparkle:'✦ Sparkles',flowers:'❀ Flowers',bows:'🎀 Bows',cats:'🐱 Cats',bunny:'🐰 Bunnies',clouds:'☁ Clouds',moon:'☾ Moon',fruit:'🍓 Fruit',mix:'✿ Mix',dots:'Dots'};
const STICKER_CH={hearts:['♥','♡'],stars:['★','☆'],sparkle:['✦','✧'],flowers:['❀','✿'],bows:['🎀','♥'],cats:['🐱','🐾'],bunny:['🐰','🥕'],clouds:['☁','☀'],moon:['☾','★'],fruit:['🍓','🍒','🍑'],mix:['♥','★','✦','❀','🎀','☁']};
const TIMERS={3:'3 sec',5:'5 sec',10:'10 sec'}; // seconds before each photo
