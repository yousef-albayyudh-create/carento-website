/* شخصيات كارنتو الثابتة (اعتمدها بيق بوس 2026-12-26). تحمّل بعد rig.js.
   لا تغيّر الشكل أو الألوان. */
function makeAbuMuftah(par){ // (الاسم القديم أبو رواق) // راوي قصص السيارات
  return makePerson(par,{skin:SK,thobe:'#fff',pants:'#E5E3DE',shirt:'#fff',hat:'ghutra',mustache:1,prop:'key'});
}
function makeSanad(par){ // شاب الرحلات والفعاليات
  return makePerson(par,{skin:SK2,shirt:'#1D1D1F',pants:'#4A4A4F',jacket:'#2C2C2E',hat:'cap',hatColor:OR,scarf:1});
}
function makeKaro(par){ // ماسكوت كارنتو: سيارة برتقالية بعيون. الأصل (0,0) = منتصف الأرض تحت السيارة، عرضها ~420
  const g=el('g',{},par), K={g};
  el('ellipse',{cx:0,cy:0,rx:210,ry:18,fill:'#000',opacity:.1},g);
  const B=K.body=el('g',{},g), o=el('g',{transform:'translate(-220,-330)'},B);
  el('path',{d:'M20 250 Q16 170 70 160 L120 90 Q140 62 180 62 L290 62 Q328 62 350 92 L398 160 Q442 168 440 250 Z',fill:OR},o);
  el('path',{d:'M140 100 Q152 84 178 84 L222 84 L222 160 L112 160 Z',fill:'#fff',opacity:.9},o);
  el('path',{d:'M240 84 L288 84 Q314 84 326 102 L362 160 L240 160 Z',fill:'#fff',opacity:.9},o);
  K.eyes=el('g',{},o);
  for(const x of [168,292]){el('ellipse',{cx:x,cy:128,rx:13,ry:17,fill:INK},K.eyes);el('circle',{cx:x+4,cy:121,r:4.5,fill:'#fff'},K.eyes);}
  K.mouth=el('path',{d:'M200 205 Q230 232 262 205',stroke:INK,'stroke-width':9,fill:'none','stroke-linecap':'round'},o);
  K.mouthO=el('ellipse',{cx:231,cy:212,rx:14,ry:12,fill:INK,opacity:0},o);
  K.wheels=[110,340].map(x=>{const w=el('g',{transform:`translate(${x},262)`},o);el('circle',{r:50,fill:INK},w);el('circle',{r:20,fill:'#C9C6C0'},w);el('rect',{x:-4,y:-20,width:8,height:40,fill:'#8E8E93'},w);return w;});
  el('rect',{x:410,y:200,width:30,height:18,rx:6,fill:'#FFE2CF'},o);el('rect',{x:20,y:200,width:24,height:16,rx:5,fill:'#fff'},o);
  return K;
}
// poseKaro(K,{x,y,s,face,t,roll(دوران العجلات بالدرجات),bounce(0..1),talk(0/1),blink})
function poseKaro(K,q){
  const s=q.s||1,f=q.face||1,t=q.t||0;
  K.g.setAttribute('transform',`translate(${q.x},${q.y}) scale(${s*f},${s})`);
  const by=-(q.bounce||0)*Math.abs(Math.sin(t*9))*14 + Math.sin(t*2.4)*2;
  K.body.setAttribute('transform',`translate(0,${by}) rotate(${(q.bounce||0)*Math.sin(t*9)*1.5})`);
  K.wheels.forEach((w,i)=>w.setAttribute('transform',`translate(${i?340:110},262) rotate(${q.roll||0})`));
  const blink=q.blink!==undefined?q.blink:((t%3.7)<0.12);
  K.eyes.setAttribute('transform',blink?'translate(0,128) scale(1,0.1) translate(0,-128)':'');
  const talk=q.talk&&Math.sin(t*22)>0;
  K.mouth.setAttribute('opacity',talk?0:1);K.mouthO.setAttribute('opacity',talk?1:0);
}
const makeAbuRawaq=makeAbuMuftah; // توافق مع الملفات القديمة
