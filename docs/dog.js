// The dog section: a Lapphund with the same organ clock, and spots you can rub on screen before trying them on a real dog.
{
const {$,ORG,EL,by,still,esc}=App, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// code: [characters, pinyin, name, where, how, traditional uses, care]. Locations follow the veterinary (IVAS) canine points, in plain words.
const LEG='With your thumb or a fingertip, make small slow circles. Rest your other hand on him so he feels steady.', BACK='Lay your fingers flat beside the spine, on the muscle, and make slow circles. Never press on the bones.', PAW='Hold the paw loosely in your hand first. If he is happy with that, circle gently with one thumb.', FACE='Use one fingertip and very light strokes.', EAR='Cup the spot and rub in slow circles. Most dogs lean into this one.', BELLY='Use a flat, warm palm and barely any pressure.';
const X={
LU1:['中府','Zhōngfǔ','Central Treasury','Front of the chest, in the soft muscle just inside the shoulder.','Use a flat palm and slow circles.','Cough, tight chest, sore shoulders'],
LU7:['列缺','Lièquē','Broken Sequence','Inside of the foreleg, a little above the wrist.',LEG,'Cough, stiff neck'],
LI4:['合谷','Hégǔ','Joining Valley','Inner side of the front paw, between the dewclaw and the long bone beside it.',PAW,'Sore mouth or face, general aches','preg'],
LI11:['曲池','Qūchí','Pool at the Bend','Outside of the elbow, in the hollow at the front of the joint.',LEG,'Stiff elbow, itchy skin'],
LI20:['迎香','Yíngxiāng','Welcome Fragrance','In the groove beside the nostril.',FACE,'Stuffy nose'],
ST25:['天樞','Tiānshū','Heaven’s Pivot','Belly, a little to the side of the navel.',BELLY,'Upset tummy'],
ST36:['足三里','Zúsānlǐ','Leg Three Miles','Outside of the hind leg, just below the knee, in the muscle beside the shin bone.',LEG,'Digestion, tiredness, weak hind legs'],
SP6:['三陰交','Sānyīnjiāo','Three Yin Intersection','Inside of the hind leg, above the hock, just behind the bone.',LEG,'Digestion, restlessness','preg'],
SP9:['陰陵泉','Yīnlíngquán','Yin Mound Spring','Inside of the hind leg, in the hollow just below the knee.',LEG,'Stiff knee, swelling'],
HT1:['極泉','Jíquán','Highest Spring','The soft hollow of the armpit.','Slide a flat hand in and hold it there, with the lightest of circles.','Tight shoulders, worry'],
HT7:['神門','Shénmén','Spirit Gate','Outer back edge of the front wrist, in the small hollow above the pad.',LEG,'Nerves, restlessness'],
SI11:['天宗','Tiānzōng','Heavenly Gathering','In the middle of the shoulder blade.','Use a flat palm and wide slow circles.','Shoulder stiffness'],
SI19:['聽宮','Tīnggōng','Palace of Hearing','Just in front of the ear opening.',EAR,'Ear and jaw discomfort'],
BL10:['天柱','Tiānzhù','Celestial Pillar','Back of the neck, on the muscle either side, just behind the skull.',BACK,'Stiff neck'],
BL13:['肺俞','Fèishù','Lung Shu','Between the shoulder blades, beside the spine.',BACK,'Cough, tight upper back'],
BL23:['腎俞','Shènshù','Kidney Shu','Small of the back, beside the spine, just behind the last rib.',BACK,'Stiff lower back, older dogs'],
BL40:['委中','Wěizhōng','Middle of the Crook','The middle of the crease behind the knee.',LEG,'Back and hip stiffness'],
BL60:['崑崙','Kūnlún','Kunlun Mountains','Outside of the hock, in the thin hollow in front of the big tendon.','Pinch very softly between finger and thumb, and hold.','Aches and stiffness','preg'],
KI1:['湧泉','Yǒngquán','Gushing Spring','Under the hind paw, just behind the main pad.',PAW,'Restlessness'],
KI3:['太溪','Tàixī','Great Ravine','Inside of the hock, in the thin hollow in front of the big tendon.','Pinch very softly between finger and thumb, and hold.','Stiff back, older dogs'],
KI27:['俞府','Shūfǔ','Shu Mansion','Front of the chest, just beside the top of the breastbone.','Use two fingers and small circles.','Tight chest, tiredness'],
PC6:['內關','Nèiguān','Inner Pass','Back of the foreleg, a little above the wrist, between the two tendons.',LEG,'Queasiness, travel nerves'],
PC8:['勞宮','Láogōng','Palace of Toil','Under the front paw, just behind the main pad.',PAW,'Restlessness'],
TE5:['外關','Wàiguān','Outer Pass','Front of the foreleg, a little above the wrist, between the two bones.',LEG,'Stiff forelegs'],
TE14:['肩髎','Jiānliáo','Shoulder Crevice','Back of the point of the shoulder.','Use a flat palm and slow circles.','Shoulder stiffness'],
TE17:['翳風','Yìfēng','Wind Screen','Just below the ear, behind the jaw.',EAR,'Ear and jaw discomfort'],
GB20:['風池','Fēngchí','Wind Pool','Base of the skull, in the hollow either side of the neck.',EAR,'Stiff neck, tension'],
GB21:['肩井','Jiānjǐng','Shoulder Well','In the dip in front of the shoulder blade.','Knead softly with your fingers, as you would tight shoulders.','Tight neck and shoulders','preg'],
GB34:['陽陵泉','Yánglíngquán','Yang Mound Spring','Outside of the hind leg, just below the bony bump beside the knee.',LEG,'Stiff knees and hips'],
LR3:['太衝','Tàichōng','Great Rushing','Top of the hind paw, between the two inner long bones.',PAW,'Irritability, tension'],
LR14:['期門','Qīmén','Cycle Gate','Side of the chest, low down on the ribs.','Use a flat palm and follow the ribs back slowly.','Tense tummy, restlessness'],
CV17:['膻中','Dànzhōng','Chest Centre','Middle of the breastbone, between the front legs.','Use a flat palm and slow circles.','Nerves, tight chest'],
GV14:['大椎','Dàzhuī','Great Vertebra','Top of the shoulders, where the neck meets the back.','Knead the muscle on either side. Stay off the bone itself.','Stiff neck'],
GV20:['百會','Bǎihuì','Hundred Meetings','Top of the head, in the middle, between the ears.','Rest one finger there and make tiny circles.','Nerves, settling down'],
YINTANG:['印堂','Yìntáng','Hall of Impression','Between the eyes, at the bottom of his white blaze.','Stroke slowly upwards with one finger, again and again.','Settling down'],
BAIHUI:['百會','Bǎihuì','Hundred Meetings (back)','Low on the back, in the dip in front of the hips.','Lay your palm flat over the dip and let it rest, warm and still.','Stiff hips and lower back']};
const HOUR={LU:['LU1','LU7'],LI:['LI11','LI4','LI20'],ST:['ST36','ST25'],SP:['SP6','SP9'],HT:['HT1','HT7'],SI:['SI11','SI19'],BL:['BL23','BL10','BL40','BL60'],KI:['KI27','KI3','KI1'],PC:['PC6','PC8'],TE:['TE17','TE14','TE5'],GB:['GB20','GB21','GB34'],LR:['LR14','LR3']},ANY=['YINTANG','GV20','GV14','CV17','BAIHUI'];
const LOOK={LU:.75,LI:1.15,ST:1.2,SP:1.9,HT:1.2,SI:1.5,BL:2.35,KI:1.0,PC:1.2,TE:1.25,GB:1.7,LR:1.75};
const label=c=>/\d/.test(c)?c:'';
$('gStrip').innerHTML=ORG.map((o,i)=>`<div style="--c:${EL[o.el].c}">${App.cell(o,`<small>${String((3+i*2)%24).padStart(2,'0')}</small>`)}</div>`).join('')+'<s></s>';
const segs=[...$('gStrip').querySelectorAll('div')],hand=$('gStrip').querySelector('s');
const nowMin=()=>{const d=new Date;return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};
let coat=0;try{const v=parseFloat(localStorage.getItem('qi:coat'));if([0,.45,1].includes(v))coat=v}catch{}
let E=null,human=null,loading=false,mode='now',min=nowMin(),cur=-1,frac=0,all=false,sel=null,home=null,prog=0,rub=0,rubbing=false,happy=0,done=new Set,blink=3,slow=[],lastP=null,side=1;
const set=m=>{mode=m;$('gNowB').setAttribute('aria-pressed',m==='now');$('gPlay').setAttribute('aria-pressed',m==='play');$('gPlay').textContent=m==='play'?'Pause':'Play day'};
const h12=h=>{h%=24;return((h%12)||12)+(h<12?' am':' pm')};
const list=(id,L)=>{const box=$(id),h0=box.offsetHeight,html=L.map(c=>`<button data-s="${c}" style="--c:${EL[by[key(c)].el].c}"><i></i><span>${X[c][3].split(/[.,]/)[0]}<small>${label(c)?c+' ':''}${X[c][1]}, ${X[c][2]}</small></span><em>${done.has(c)?'Rubbed':''}</em></button>`).join('');if(box.was===html)return;const same=box.key===L.join();box.was=html;box.key=L.join();box.innerHTML=html;box.querySelectorAll('button').forEach(b=>b.onclick=()=>open(b.dataset.s));
  // a new hour's spots slide and fade in, so the list below never jumps
  if(h0&&!same&&!still&&box.animate){const h1=box.offsetHeight;box.animate([{height:h0+'px',overflow:'hidden'},{height:h1+'px',overflow:'hidden'}],{duration:550,easing:'cubic-bezier(.4,0,.2,1)'});box.querySelectorAll('button').forEach((b,i)=>b.animate([{opacity:0},{opacity:1}],{duration:450,delay:80+i*60,fill:'backwards'}))}};
const key=c=>c==='YINTANG'||c==='BAIHUI'?'GV':c.replace(/\d+/,'');
const lists=()=>{list('gHour',HOUR[ORG[cur].k]);list('gAny',ANY)};
function marks(){if(!E||App.mode!=='dog')return;const L=[...new Set([...HOUR[ORG[cur].k],...ANY,...(sel?[sel]:[])])];E.setMarks(E.points.filter(p=>L.includes(p.code)),{keep:1})}
function tick(){const p=((min-180+1440)%1440)/120,i=Math.floor(p)%12;frac=p-Math.floor(p);const mm=Math.floor(min)%1440,t=String(mm/60|0).padStart(2,'0')+':'+String(mm%60).padStart(2,'0');
  if($('gTime').value!==t){$('gTime').value=t;const s=$('gStrip');s.setAttribute('aria-valuenow',mm);s.setAttribute('aria-valuetext',`${t}, ${ORG[i].name}`)}hand.style.left=p/12*100+'%';
  if(i!==cur){const from=cur;cur=i;const o=ORG[i];$('gNow').textContent=`${o.name}, ${h12(3+i*2)} to ${h12(5+i*2)}`;$('gDoes').textContent=`By the traditional clock, qi is strongest in Mochi’s ${o.name} channel now.`;segs.forEach((s,j)=>s.classList.toggle('on',j===i));lists();
    if(App.mode==='dog'&&E){if(from>=0)E.handover(ORG[from].k,o.k);if(!sel)look();marks()}}}
const look=()=>{const o=ORG[cur];App.paint(EL[o.el]);E.auto=LOOK[o.k];E.free=false};
/* the spot card, with its rub-along practice */
function open(c){if(!E)return;const p=E.points.find(q=>q.code===c),d=X[c];if(!p)return;if(!sel)home=E.shot();sel=c;prog=0;side=1;E.lock=0;E.sel=p;const o=by[p.k];App.paint(EL[o.el]);
  $('card').style.setProperty('--c',EL[o.el].c);
  $('card').innerHTML=`<div class="chead"><div><p class="code">${label(c)||'Extra point'}</p><h2>${d[1]}</h2><p class="soft">${d[2]}</p></div><span class="chan" lang="zh-Hant">${d[0]}</span><button class="x" id="cX" aria-label="Close">×</button></div>
   <div class="field"><h3>Where it is</h3><p>${d[3]}</p></div><div class="field sep"><h3>How to rub it</h3><p>${d[4]} About 30 seconds, then the other side if there is one.</p></div>
   <div class="field sep"><h3>Try it on him</h3><p id="gTry" aria-live="polite">Press on the glowing spot and move in small circles until the ring fills.</p></div>
   <div class="field sep"><h3>Traditional uses</h3><p>${d[5]}.</p><p class="small soft">These come from the tradition. They are not proven effects.</p></div>${d[6]?'<div class="field sep warn"><h3>Take care</h3><p>Traditionally avoided when a dog is pregnant.</p></div>':''}`;
  $('card').hidden=false;$('card').scrollTop=0;document.body.classList.add('carded');$('cX').onclick=close;
  const v=E.facing(p,1),z=p.p.y<-2.6?3:p.p.z>3?2.5:p.p.y<-1.2?2.6:2.1;E.auto=null;E.free=true;E.go({yaw:v.yaw,pitch:v.pitch,tgt:v.tgt,zoom:z});marks();E.tool=tool}
function close(still){if(!sel)return;sel=null;E.sel=null;E.lock=0;E.tool=null;rubbing=false;$('fx').replaceChildren();$('card').hidden=true;document.body.classList.remove('carded');if(still!==true){E.go(home);look();marks();lists()}}
const near=h=>{const p=E.sel.p,a=h.p.distanceTo(p),q=p.clone();q.x*=-1;const b=h.p.distanceTo(q);side=a<=b?1:-1;return Math.min(a,b)<1.15};
const tool={soft:true,down(h){if(!sel||!near(h))return false;rubbing=true;rub=.4;lastP=h.p.clone();E.fur.u.rub.value.copy(h.p)},move(h){if(near(h)){rub=Math.min(.45,rub+h.p.distanceTo(lastP)*1.2);lastP.copy(h.p);E.fur.u.rub.value.copy(h.p)}},up(){rubbing=false},cancel(){rubbing=false}};
const HEART='<path d="M12 21S3 14.500 3 8.500A4.700 4.700 0 0 1 12 6.500 4.700 4.700 0 0 1 21 8.500C21 14.500 12 21 12 21z"/>';
function hearts(x,y,n){if(still)return;for(let i=0;i<n;i++)setTimeout(()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','heart');s.innerHTML=HEART;s.style.cssText=`left:${x-13+(Math.random()-.5)*70}px;top:${y-20}px;--dx:${(Math.random()-.5)*90}px`;$('fx').append(s);setTimeout(()=>s.remove(),2000)},i*130)}
const PRAISE=['Mochi loved that.','Tail says yes.','Mochi would like more, please.','That was the spot.'];
function rubbed(){const[x,y]=E.screen(E.sel.p,side);hearts(x,y,9);happy=3.2;done.add(sel);const mid=Math.abs(E.sel.p.x)<.05;$('gTry').textContent=PRAISE[done.size%4]+(mid?'':' Now turn him around and do the other side.');prog=0;rubbing=false;lists()}
function ring(){let r=$('fx').querySelector('.ring');if(!sel||(!rubbing&&prog<.01)){if(r)r.remove();return}if(!r){$('fx').insertAdjacentHTML('beforeend','<svg class="ring" viewBox="0 0 76 76"><circle class="bg" cx="38" cy="38" r="33"/><circle class="fg" cx="38" cy="38" r="33" stroke-dasharray="207.3"/></svg>');r=$('fx').querySelector('.ring')}
  const[x,y]=E.screen(E.sel.p,side);r.style.transform=`translate(${x}px,${y}px)`;r.querySelector('.fg').style.strokeDashoffset=207.3*(1-prog)}
/* loading: he is only fetched the first time someone visits */
const script=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)});
async function wake(){if(E||loading)return;loading=true;$('stage2').innerHTML='<p id="load">Calling Mochi…</p>';
  try{if(!window.DOG_DATA)await script('doganatomy.js');await new Promise(r=>setTimeout(r,30));
    E=App.startEngine({data:window.DOG_DATA,info:X,stage:'stage2',half:[6.3,7.6],home:[0,.1,-.1],close:{zoom:2,tgt:[0,.2,.4]},coat:true,onPoint:open,label:'Mochi, a furry brown, tan and white Lapphund'});E.hold=true;E.coat=coat;E.fur.u.coat.value=coat;E.run()}
  catch(e){console.error(e);E=null;$('stage2').innerHTML='<p id="load">Mochi didn’t come this time. Close this section and try again.</p>'}
  loading=false;if(App.mode==='dog'&&E)show()}
function show(){human=human||App.E;human.hold=true;App.E=E;E.hold=false;E.size();E.whole();look();marks();setCoat(coat)}
const setCoat=v=>{$('gCoat').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));coat=v;if(E)E.coat=v;try{localStorage.setItem('qi:coat',v)}catch{}};
setCoat(coat);
App.modes.dog={get E(){return E},open,close,setTime(m,md){min=m;set(md||'held');tick()},tag:()=>'Traditional model',note:'Channels on dogs are adapted from the human ones, and schools differ on them. Spots are approximate.',
 enter(){$('stage').hidden=true;$('stage2').hidden=false;App.paint(EL[ORG[cur].el]);if(E)show();else{App.E.hold=true;human=App.E;wake()}},
 leave(){close(true);$('fx').replaceChildren();$('stage').hidden=false;$('stage2').hidden=true;if(E)E.hold=true;App.E=human||App.E;App.E.hold=false;App.E.size()},
 frame(dt,t){const W=E.want,o=ORG[cur];if(mode==='now')min=nowMin();else if(mode==='play'&&!sel)min=(min+dt*18)%1440;tick();
  W.org[o.k]={on:sel?.35:.95};W.ch[o.k]={on:sel?.35:1,head:frac};W.feed=o.k;W.all=all?1:0;E.showCh=E.coat>.9?0:1;E.near=null;if(sel){const k=E.sel.k;W.ch[k]=W.ch[k]||{on:.4}}
  const u=E.fur.u;rub=Math.max(0,rub-dt*.9);const active=rubbing&&rub>0;if(active){prog+=dt/6;if(prog>=1)rubbed()}else if(!rubbing)prog=Math.max(0,prog-dt*.08);
  u.rk.value+=((rubbing?1:0)-u.rk.value)*Math.min(1,dt*9);happy=Math.max(0,happy-dt);const glad=happy>0?1:active?.65:0;u.jaw.value+=((happy>0?1:active?.75:0)-u.jaw.value)*Math.min(1,dt*5);wagA+=((.07+.5*glad)-wagA)*Math.min(1,dt*3);wagP+=dt*(2.2+10*glad);if(!still)u.wag.value=Math.sin(wagP)*wagA;
  blink-=dt;if(blink<-.16)blink=2.5+Math.random()*4;const b=Math.max(blink<0?1-Math.abs(blink+.08)/.08:0,active?.5:happy>0?.35:0);for(const e of E.fur.eyes)e.material.uniforms.blink.value+=(b-e.material.uniforms.blink.value)*Math.min(1,dt*22);
  ring();
  // ease off on slower devices: fewer hairs, then fewer pixels
  slow.push(performance.now());if(slow.length>50){const g=slow.slice(9).map((v,i)=>v-slow[i+8]).sort((a,b)=>a-b),ms=g[g.length>>1],n=u.n.value;slow=[];if(ms>27){if(n>14)E.fur.shells(Math.max(14,Math.round(n*.62)));else if(!E.maxPR){E.maxPR=1;E.size()}}}}};
let wagA=.07,wagP=0;
const st=$('gStrip');let scrub=false;const seek=e=>{close();const r=st.getBoundingClientRect();min=(180+clamp((e.clientX-r.left)/r.width,0,.99999)*1440)%1440;set('held');tick()};
st.onpointerdown=e=>{scrub=true;st.setPointerCapture(e.pointerId);seek(e)};st.onpointermove=e=>scrub&&seek(e);st.onpointerup=st.onpointercancel=()=>scrub=false;
st.onkeydown=e=>{const d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:120,PageDown:-120}[e.key];if(d){e.preventDefault();min=(min+d+1440)%1440;set('held');tick()}};
$('gNowB').onclick=()=>{close();min=nowMin();set('now');tick();if(E)E.free=false};$('gPlay').onclick=()=>{close();set(mode==='play'?'held':'play');if(E)E.free=false};
$('gAll').onclick=e=>{all=!all;e.currentTarget.setAttribute('aria-pressed',all)};$('gCoat').onclick=e=>{if(e.target.dataset.v!=null)setCoat(+e.target.dataset.v)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&App.mode==='dog')close()});
tick();
}
