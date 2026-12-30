const NS='http://www.w3.org/2000/svg', INK='#1D1D1F', OR='#F57F40', SK='#E3B68E', SK2='#C98F66';
const $=id=>document.getElementById(id);
const p=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const eo=x=>1-Math.pow(1-x,3), ei=x=>x*x*x, eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>{const c1=1.70158,c3=c1+1;return x<=0?0:1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const fade=(t,a,b,c,d)=>Math.min(p(t,a,b),1-p(t,c,d));
const lerp=(a,b,q)=>a+(b-a)*q;
function el(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e;}
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const m=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)));return '#'+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(b)).toString(16).slice(1);}
function H(id,o,tf){const e=$(id);if(o!==undefined)e.style.opacity=o;if(tf!==undefined)e.style.transform=tf;}
function show(id,on){$(id).style.display=on?'':'none';}
function rnd(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}

/* ---------------- PERSON RIG ---------------- */
function legShape(g,col){el('rect',{x:-12,y:0,width:24,height:122,rx:11,fill:col},g);el('ellipse',{cx:10,cy:122,rx:22,ry:10,fill:INK},g);}
function armShape(g,col,skin){el('rect',{x:-10,y:0,width:20,height:108,rx:10,fill:col},g);el('circle',{cx:0,cy:112,r:12.5,fill:skin},g);}
function makePerson(par,o){
  const g=el('g',{},par), P={g,o,seed:Math.random()*3};
  el('ellipse',{cx:0,cy:0,rx:58,ry:10,fill:'#000',opacity:.12},g);
  const B=P.body=el('g',{},g);
  const sleeve=o.sleeve||o.jacket||o.coat||o.shirt;
  const skinD=shade(o.skin,-0.12);
  P.legB=el('g',{},B);legShape(P.legB,o.pantsD||shade(o.pants,-0.2));
  P.armB=el('g',{},B);armShape(P.armB,shade(sleeve,-0.15),o.skin);
  if(o.propB==='cane'){el('path',{d:'M0 112 L0 252 M0 112 Q0 92 -18 96',stroke:INK,'stroke-width':7,fill:'none','stroke-linecap':'round'},P.armB);}
  P.legF=el('g',{},B);legShape(P.legF,o.pants);
  el('rect',{x:-11,y:-274,width:22,height:26,fill:o.skin},B);
  if(o.thobe){el('path',{d:'M-40 -254 Q0 -266 40 -254 L56 -26 Q0 -14 -56 -26 Z',fill:o.thobe,stroke:'#C9C6C0','stroke-width':4},B);el('path',{d:'M0 -250 V-200',stroke:'#C9C6C0','stroke-width':4},B);el('circle',{cx:0,cy:-236,r:3.5,fill:'#BDBAB4'},B);el('circle',{cx:0,cy:-216,r:3.5,fill:'#BDBAB4'},B);}
  else if(o.dress){el('path',{d:'M-36 -252 Q0 -262 36 -252 L58 -92 Q0 -78 -58 -92 Z',fill:o.dress},B);
    el('path',{d:'M-38 -150 L38 -150',stroke:OR,'stroke-width':8},B);}
  else{
    el('rect',{x:-40,y:-256,width:80,height:138,rx:28,fill:o.shirt},B);
    if(o.susp) el('path',{d:'M-22 -252 L-17 -134 M22 -252 L17 -134',stroke:INK,'stroke-width':7},B);
    if(o.jacket) el('path',{d:'M-40 -226 Q-40 -256 -12 -256 L0 -204 L12 -256 Q40 -256 40 -226 L40 -130 Q40 -118 28 -118 L-28 -118 Q-40 -118 -40 -130 Z',fill:o.jacket},B);
    if(o.coat) el('path',{d:'M-42 -230 Q-42 -258 -12 -258 L4 -206 L14 -258 Q42 -258 42 -230 L46 -96 L-46 -96 Z',fill:o.coat},B);
    if(o.tie) el('path',{d:'M-5 -250 L5 -250 L8 -208 L0 -195 L-8 -208 Z',fill:o.tie},B);
    if(!o.coat) el('rect',{x:-40,y:-136,width:80,height:12,fill:INK},B);
  }
  if(o.scarf){P.scarf=el('g',{},B);el('path',{d:'M-16 -264 Q0 -252 18 -264 L16 -244 Q0 -236 -16 -244Z',fill:OR},P.scarf);P.scarfT=el('path',{d:'M-12 -252 Q-40 -246 -60 -228',stroke:OR,'stroke-width':13,fill:'none','stroke-linecap':'round'},P.scarf);}
  const Hd=P.head=el('g',{transform:'translate(0,-314)'},B);
  if(o.hat==='cloche') el('path',{d:'M-48 10 Q-54 -30 -22 -44 L-8 34 Q-32 40 -48 10 Z',fill:o.hair||INK},Hd);
  el('circle',{r:44,fill:o.skin},Hd);
  el('circle',{cx:-12,cy:6,r:9,fill:skinD},Hd);
  el('ellipse',{cx:45,cy:8,rx:9,ry:8,fill:skinD},Hd);
  P.eyes=el('g',{},Hd);
  el('ellipse',{cx:12,cy:-4,rx:4.5,ry:6.5,fill:INK},P.eyes);el('ellipse',{cx:31,cy:-4,rx:4,ry:6,fill:INK},P.eyes);
  P.mouth=el('path',{d:'M18 23 Q27 30 36 22',stroke:INK,'stroke-width':3.6,fill:'none','stroke-linecap':'round'},Hd);
  P.sun=el('g',{opacity:0},Hd);el('path',{d:'M2 -14 H44 V-2 Q44 8 34 8 Q26 8 24 -2 L22 -6 L20 -2 Q18 8 10 8 Q2 8 2 -2 Z',fill:INK},P.sun);el('path',{d:'M2 -12 L-36 -14',stroke:INK,'stroke-width':4},P.sun);
  P.mouthO=el('ellipse',{cx:28,cy:25,rx:6,ry:6.5,fill:INK,opacity:0},Hd);
  if(o.mustache) el('path',{d:'M14 18 Q24 10 34 14 Q42 11 48 18 Q37 23 30 19 Q22 23 14 18Z',fill:INK},Hd);
  const hat=P.hat=el('g',{},Hd), hc=o.hatColor||INK;
  if(o.hat==='cap'){el('path',{d:'M-47 -6 Q-47 -50 -2 -53 Q38 -53 46 -18 Q68 -16 78 -8 Q60 0 30 -6 L-47 -1 Z',fill:hc},hat);el('path',{d:'M-30 -38 Q0 -50 30 -36',stroke:shade(hc,-0.25),'stroke-width':4,fill:'none'},hat);}
  if(o.hat==='bowler'){el('path',{d:'M-34 -20 Q-34 -78 4 -78 Q42 -78 42 -20 Z',fill:hc},hat);el('ellipse',{cx:4,cy:-20,rx:58,ry:9,fill:hc},hat);el('rect',{x:-34,y:-36,width:76,height:9,fill:'#4A4A4F'},hat);}
  if(o.hat==='fedora'){el('path',{d:'M-34 -20 L-28 -64 Q4 -78 36 -64 L42 -20 Z',fill:hc},hat);el('path',{d:'M-62 -18 Q4 -34 72 -18 Q4 -4 -62 -18 Z',fill:hc},hat);el('rect',{x:-33,y:-36,width:74,height:10,fill:OR},hat);}
  if(o.hat==='pilot'){el('path',{d:'M-47 12 Q-52 -52 0 -52 Q44 -52 47 -14 L40 -12 Q18 -20 -2 -16 L-18 34 Q-40 36 -47 12Z',fill:hc},hat);
    el('path',{d:'M-30 -26 L46 -26',stroke:INK,'stroke-width':6},hat);el('circle',{cx:16,cy:-27,r:10,fill:'#DCE3E8',stroke:INK,'stroke-width':4},hat);el('circle',{cx:37,cy:-27,r:9,fill:'#DCE3E8',stroke:INK,'stroke-width':4},hat);}
  if(o.hat==='hair'){el('path',{d:'M-46 6 Q-50 -48 -4 -50 Q40 -50 46 -18 Q30 -30 10 -27 Q-6 -24 -14 -8 Q-22 10 -28 26 Q-44 24 -46 6Z',fill:hc},hat);}
  if(o.hat==='ghutra'){el('path',{d:'M50 -14 Q52 -58 0 -60 Q-56 -58 -58 0 L-64 92 Q-40 104 -12 94 L-14 40 Q-20 10 -14 -16 Q10 -32 50 -14 Z',fill:'#fff',stroke:'#BDBAB4','stroke-width':4},hat);el('path',{d:'M-54 -26 Q-4 -52 46 -32',stroke:INK,'stroke-width':8,fill:'none','stroke-linecap':'round'},hat);el('path',{d:'M-56 -12 Q-6 -38 48 -20',stroke:INK,'stroke-width':8,fill:'none','stroke-linecap':'round'},hat);}
  if(o.hat==='bun'){el('circle',{cx:-38,cy:-36,r:19,fill:hc},hat);el('path',{d:'M-46 12 Q-52 -48 0 -50 Q44 -50 46 -16 Q24 -34 0 -28 Q-14 -10 -22 32 Q-42 32 -46 12Z',fill:hc},hat);}
  if(o.hat==='cloche'){el('path',{d:'M-49 0 Q-51 -64 2 -64 Q52 -64 52 -10 Q56 0 44 -1 Q10 -10 -49 0 Z',fill:hc},hat);el('path',{d:'M-46 -14 Q4 -26 50 -16',stroke:INK,'stroke-width':6,fill:'none'},hat);}
  P.armF=el('g',{},B);armShape(P.armF,sleeve,o.skin);
  P.prop=el('g',{},P.armF);
  if(o.prop==='wrench'){el('rect',{x:-6,y:104,width:12,height:62,rx:5,fill:'#8E8E93'},P.prop);el('path',{d:'M-15 160 A17 17 0 1 0 15 160 L8 172 L8 186 L-8 186 L-8 172 Z',fill:'#8E8E93'},P.prop);}
  if(o.prop==='key'){P.keyG=el('g',{transform:'translate(0,128)'},P.prop);keyShape(P.keyG);}
  el('circle',{cx:0,cy:112,r:12.5,fill:o.skin},P.armF);
  return P;
}
function keyShape(g){el('circle',{cx:0,cy:-6,r:13,fill:'none',stroke:OR,'stroke-width':7},g);el('path',{d:'M0 7 V40 M0 28 h10 M0 38 h12',stroke:OR,'stroke-width':7,'stroke-linecap':'round',fill:'none'},g);}
// pose: {x,y,s,face,ph,amt,aF,aB,talk,blink,t}
function pose(P,q){
  const s=q.s||1, f=q.face||1, amt=q.amt||0, ph=q.ph||0, t=q.t||0;
  P.g.setAttribute('transform',`translate(${q.x},${q.y}) scale(${s*f},${s})`);
  const breath=Math.sin(t*2.2+P.seed)*1.5;
  const bob=-Math.abs(Math.sin(ph))*7*amt + breath*(1-amt);
  P.body.setAttribute('transform',`translate(0,${bob})`);
  const la=26*Math.sin(ph)*amt;
  P.legF.setAttribute('transform',`translate(7,-130) rotate(${la})`);
  P.legB.setAttribute('transform',`translate(-7,-130) rotate(${-la})`);
  const aa=-24*Math.sin(ph)*amt;
  P.armF.setAttribute('transform',`translate(5,-238) rotate(${q.aF!==undefined?q.aF:aa})`);
  P.armB.setAttribute('transform',`translate(-5,-238) rotate(${q.aB!==undefined?q.aB:-aa})`);
  const bl=((t+P.seed*1.7)%3.4)<0.12 || q.blink;
  P.eyes.setAttribute('transform',bl?'translate(0,-4) scale(1,0.12) translate(0,4)':'');
  const open=q.talk?(Math.sin(t*22)>0?1:0):0;
  P.mouthO.setAttribute('opacity',open); P.mouth.setAttribute('opacity',1-open);
  P.hat.setAttribute('transform',`translate(0,${q.hatY||0})`);
  P.g.style.display=q.hide?'none':'';
}
// walking helper -> {x, amt, ph}
function walk(t,x0,x1,t0,t1,s){
  const q=p(t,t0,t1); const e=q<0.15?q*q/0.3: q>0.85? 1-(1-q)*(1-q)/0.3 : (q-0.075)/0.85; // ~linear with soft ends
  const ee=Math.max(0,Math.min(1,(e-0.0)/(1)));
  const x=lerp(x0,x1,ee); const moving=t>t0&&t<t1?1:0;
  const amt=moving*Math.min(1,p(t,t0,t0+0.15)*1,1-p(t,t1-0.12,t1));
  return {x,amt,ph:Math.abs(x-x0)/((s||1)*34)};
}

/* ---------------- CAR RIG (Model T style) ---------------- */
function makeCar(par,o){
  o=o||{};const g=el('g',{},par), C={g};
  el('ellipse',{cx:0,cy:0,rx:215,ry:13,fill:'#000',opacity:.13},g);
  const B=C.body=el('g',{},g);
  C.driver=el('g',{transform:'translate(-70,-12) scale(.62)'},B);
  if(o.driver){const d=makePerson(C.driver,o.driver);C.dP=d;pose(d,{x:0,y:0,s:1});d.legF.style.display='none';d.legB.style.display='none';d.g.firstChild.style.display='none';
    // hide legs/arms: only upper body visible above tub
  }
  el('path',{d:'M-198 -150 C-206 -205 -186 -246 -150 -252 L-150 -238 C-174 -232 -181 -200 -180 -150 Z',fill:INK},B);
  el('rect',{x:-160,y:-254,width:212,height:16,rx:5,fill:INK},B);
  el('path',{d:'M48 -240 L58 -150',stroke:INK,'stroke-width':6},B);
  el('path',{d:'M42 -238 L52 -238 L60 -152 L50 -152 Z',fill:'#DCE3E8',opacity:.8},B);
  el('path',{d:'M-205 -152 L56 -152 L62 -94 L-205 -94 Q-212 -122 -205 -152Z',fill:INK},B);
  el('rect',{x:-200,y:-130,width:258,height:6,fill:OR},B);
  el('path',{d:'M54 -148 L178 -138 L180 -94 L60 -94 Z',fill:INK},B);
  el('path',{d:'M90 -134 v30 M110 -132 v30 M130 -130 v30',stroke:'#4A4A4F','stroke-width':4},B);
  el('rect',{x:176,y:-154,width:22,height:64,rx:4,fill:'#8E8E93'},B);
  el('circle',{cx:187,cy:-158,r:6,fill:'#8E8E93'},B);
  el('path',{d:'M-208 -62 Q-202 -128 -120 -128 Q-40 -128 -34 -62',stroke:INK,'stroke-width':15,fill:'none','stroke-linecap':'round'},B);
  el('path',{d:'M66 -62 Q72 -128 135 -128 Q204 -128 212 -62',stroke:INK,'stroke-width':15,fill:'none','stroke-linecap':'round'},B);
  el('rect',{x:-40,y:-74,width:112,height:10,rx:4,fill:INK},B);
  el('rect',{x:-200,y:-98,width:400,height:10,fill:INK},B);
  el('path',{d:'M206 -118 h-10',stroke:INK,'stroke-width':5},B);
  el('circle',{cx:208,cy:-118,r:13,fill:'#fff',stroke:INK,'stroke-width':4},B);
  el('path',{d:'M20 -150 L-4 -186',stroke:INK,'stroke-width':5},B);
  el('ellipse',{cx:-6,cy:-189,rx:17,ry:5,fill:'none',stroke:INK,'stroke-width':5},B);
  C.wheels=[];
  for(const wx of [-120,135]){
    const w=el('g',{transform:`translate(${wx},-58)`},g); const r=el('g',{},w);
    el('circle',{r:40,fill:'#F4F3F0'},r);
    for(let k=0;k<10;k++){const a=k*Math.PI/5;el('line',{x1:0,y1:0,x2:(38*Math.cos(a)).toFixed(1),y2:(38*Math.sin(a)).toFixed(1),stroke:OR,'stroke-width':4.5},r);}
    el('circle',{r:50,fill:'none',stroke:INK,'stroke-width':14},r);
    el('circle',{r:10,fill:INK},r);
    C.wheels.push(r);
  }
  C.puffs=[];const pg=el('g',{},par);for(let k=0;k<7;k++)C.puffs.push(el('circle',{r:10,fill:'#BDBAB4',opacity:0},pg));
  return C;
}
// car pose: x(t) function, dir, s, y, t
function poseCar(C,{xf,t,y,s,dir,tilt,hide}){
  const x=xf(t); s=s||1; dir=dir||1;
  const v=(xf(t+0.03)-xf(t-0.03))/0.06; const moving=Math.min(1,Math.abs(v)/150);
  C.g.setAttribute('transform',`translate(${x},${y}) scale(${s*dir},${s})`);
  const bounce=-Math.abs(Math.sin(t*17))*3*moving + Math.sin(t*40)*0.6*(moving>0?1:0.25);
  C.body.setAttribute('transform',`translate(0,${bounce}) rotate(${tilt||0} -120 -58)`);
  const rot=(x-xf(0))*dir/(50*s)*57.3;
  C.wheels.forEach(w=>w.setAttribute('transform',`rotate(${rot})`));
  C.g.style.display=hide?'none':'';
  // exhaust puffs
  C.puffs.forEach((c,k)=>{
    const per=0.5, te=Math.floor((t-k*per/7)/per)*per+k*per/7, age=t-te;
    const xe=xf(te), ve=(xf(te+0.03)-xf(te-0.03))/0.06;
    if(Math.abs(ve)<60||hide||age>per*1.4){c.setAttribute('opacity',0);return;}
    const ex=xe-dir*210*s, ey=y-80*s;
    c.setAttribute('cx',ex-dir*age*90*s); c.setAttribute('cy',ey-age*70*s);
    c.setAttribute('r',(8+age*40)*s); c.setAttribute('opacity',(0.7*(1-age/(per*1.4))).toFixed(2));
  });
}

