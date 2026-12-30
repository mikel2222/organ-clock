// Reflect: a body journal. It records and counts what the person writes down; it never interprets it.
{
const {$,esc}=App, hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const SENS=[['Tension','#ff6b5e'],['Warmth','#ffb03b'],['Cold','#5cc4ff'],['Tingling','#d9a6ff'],['Heaviness','#a39b8b'],['Numbness','#6f86c9'],['Ache','#d4527a'],['Ease','#7fe0b0']];
const COL=Object.fromEntries(SENS.map(([n,c])=>[n,hex(c)]));
const MOOD=['Calm','Content','Joyful','Tender','Restless','Worried','Irritable','Sad','Fearful','Flat'];
const look={c:'#e8dcf2',bg:'#2b2430'};
let tab='new',sens='Tension',tool='paint',marks=[],undo=[],mood=new Set,rate={energy:0,sleep:0},back=false,dirty=true;
let entries=[],demo=false,at=0,playing=false,all=false,filter='',pt=0;
/* where on the body, in plain words. The figure's left is +x */
const region=([x,y,z])=>{const a=Math.abs(x),s=x>0?'left ':'right ',mid=a<.3;
  if(y>6.55)return z>.95?'face':z<.1?'back of the head':y>7.9?'top of the head':s+'side of the head';
  if(y>5.85&&a<.8)return z<.2?'back of the neck':'throat';
  if(y>.4&&a>1.65){if(a<2.15&&y>4.7)return s+'shoulder';if(a<3.15)return s+'upper arm';if(a<3.65)return s+'elbow';return a<4.5?s+'forearm':s+'hand'}
  if(y<.1){if(y>-2.9)return s+'thigh';if(y>-3.95)return s+'knee';if(y>-7.1)return s+(z<.2?'calf':'shin');return s+'foot'}
  if(y>5&&a>.8)return s+'shoulder';
  if(z<.2)return y>3.7?(mid?'upper back':s+'upper back'):y>2.3?'middle back':y>1.1?'lower back':s+'buttock';
  return y>3.5?(mid?'centre of the chest':s+'chest'):y>2.2?'upper abdomen':y>.8?'lower abdomen':s+'hip'};
const heatOf=(ms,k=1)=>ms.map(m=>({p:[m[1],m[2],m[3]],r:m[4],c:COL[m[0]]||[1,1,1],w:m[5]*k}));
const parse=e=>{if(!e._m)try{Object.defineProperty(e,'_m',{value:JSON.parse(e.marks||'[]')})}catch{Object.defineProperty(e,'_m',{value:[]})}return e._m};
/* sample month, shown only on request and never saved */
function sample(){const out=[],spots={Tension:[[1.35,5.5,-.2],[-1.35,5.5,-.2],[.35,6.2,-.35]],Warmth:[[0,1.4,1.05],[0,3.9,1.1]],Cold:[[1.9,-7.8,1.2],[-1.9,-7.8,1.2]],Tingling:[[5,1.4,2.7],[-5,1.4,2.7]],Ease:[[0,4.2,1.1],[0,1.6,1.05]],Ache:[[0,1.7,-.5]]};
  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;const n0=new Date;
  for(let i=0;i<18;i++){const d=new Date(n0.getFullYear(),n0.getMonth(),n0.getDate()-Math.round((17-i)*1.7),7+Math.floor(r()*14),Math.floor(r()*60)),sleep=1+Math.floor(r()*5),prac=r()<.45?(r()<.5?'Qigong':'Meditation'):'',energy=Math.max(1,Math.min(5,Math.round(sleep*.6+(prac?1.4:.5)+r()*1.2))),ms=[];
    const pick=sleep<3?['Tension','Ache',r()<.5?'Cold':'Tension']:prac?['Warmth','Tingling',r()<.5?'Ease':'Tension']:['Tension','Ease'];
    for(const s of pick)for(const p of spots[s])if(r()<.75)ms.push([s,...App.E.near3([p[0]+(r()-.5)*.3,p[1]+(r()-.5)*.3,p[2]]),.45,.9+r()*.9]);
    out.push({id:'x'+i,at:d.toISOString(),marks:JSON.stringify(ms),mood:[energy>3?'Content':sleep<3?'Restless':'Calm'],energy,sleep,practice:prac,mins:prac?20:null,note:['','Shoulders up by my ears again.','Hands buzzed after standing practice.','Slept through.','Warm low belly.'][Math.floor(r()*5)]})}
  return out}
const list=()=>demo?demo:entries;
const when=(s,o)=>new Date(s).toLocaleString('en-GB',o||{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});

/* painting */
const E=()=>App.E;
let lastP=null;
const dab=h=>{const r=+$('rSize').value/10,w=[0,.5,1,1.9][+$('rStr').value],p=h.p;
  if(tool==='erase'){const n=marks.length;marks=marks.filter(m=>Math.hypot(m[1]-p.x,m[2]-p.y,m[3]-p.z)>r*1.1);dirty=dirty||n!==marks.length;return}
  if(lastP&&lastP.distanceTo(p)<r*.55)return;if(marks.length>=320){App.toast('That is as much as one entry can hold.');return}
  lastP=p;const f=v=>+v.toFixed(2);marks.push([sens,f(p.x),f(p.y),f(p.z),r,w]);dirty=true};
const brush={down(h){undo.push(marks.slice());if(undo.length>40)undo.shift();lastP=null;dab(h)},move:dab,up(){},cancel(){marks=undo.pop()||marks;dirty=true}};
const setTool=v=>{tool=v;$('rTool').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));const on=tab==='new'&&v!=='turn';E().tool=on?brush:null;$('stage').classList.toggle('paint',on)};
$('rTool').onclick=e=>e.target.dataset.v&&setTool(e.target.dataset.v);
$('rSens').innerHTML=SENS.map(([n,c])=>`<button class="btn sm" style="--c:${c}" data-v="${n}" aria-pressed="${n===sens}"><i></i>${n}</button>`).join('');
$('rSens').onclick=e=>{const b=e.target.closest('button');if(!b)return;sens=b.dataset.v;$('rSens').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(tool!=='paint')setTool('paint')};
$('rMood').innerHTML=MOOD.map(m=>`<button class="btn sm" data-v="${m}" aria-pressed="false">${m}</button>`).join('');
$('rMood').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;mood.has(v)?mood.delete(v):mood.add(v);b.setAttribute('aria-pressed',mood.has(v))};
const rates=()=>{for(const[id,k]of[['rEnergy','energy'],['rSleep','sleep']])$(id).innerHTML=[1,2,3,4,5].map(i=>`<button data-v="${i}" aria-pressed="${rate[k]===i}">${i}</button>`).join('')};
for(const[id,k]of[['rEnergy','energy'],['rSleep','sleep']])$(id).onclick=e=>{const v=+e.target.dataset.v;if(v){rate[k]=rate[k]===v?0:v;rates()}};rates();
const flip=()=>{back=!back;E().auto=null;E().go({yaw:back?Math.PI:0});for(const i of['rFlip','rFlip2'])$(i).textContent=back?'See front':'See back'};
$('rFlip').onclick=$('rFlip2').onclick=flip;
$('rUndo').onclick=()=>{if(undo.length){marks=undo.pop();dirty=true}};$('rClear').onclick=()=>{undo.push(marks.slice());marks=[];dirty=true};
const wipe=()=>{marks=[];undo=[];mood.clear();rate={energy:0,sleep:0};rates();$('rMood').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));$('rNote').value='';$('rMins').value='';$('rPrac').value='';dirty=true};
$('rSave').onclick=async()=>{const note=$('rNote').value.trim();if(!marks.length&&!mood.size&&!rate.energy&&!rate.sleep&&!note&&!$('rPrac').value){App.toast('Paint a sensation or add something about today first.');return}
  const e={at:new Date().toISOString(),marks:JSON.stringify(marks),mood:[...mood],energy:rate.energy||null,sleep:rate.sleep||null,practice:$('rPrac').value,mins:+$('rMins').value||null,note};
  $('rSave').disabled=true;try{demo=false;await App.store.put('journal',App.store.id(),e);wipe();App.toast('Entry saved.')}catch(x){App.toast('That entry was not saved. Your painting is still here, so try again.')}$('rSave').disabled=false};

/* looking back */
const setTab=v=>{tab=v;$('rTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));$('rNew').hidden=$('rTools').hidden=v!=='new';$('rPast').hidden=v!=='past';$('rPlayer').hidden=v!=='past'||!list().length;playing=false;if(v==='past'){at=list().length-1;past()}setTool(tool);dirty=true};
$('rTabs').onclick=e=>e.target.dataset.v&&setTab(e.target.dataset.v);
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function patterns(L){const c={},out=[];for(const e of L){const s=new Set(parse(e).map(m=>m[0]+'|'+region([m[1],m[2],m[3]])));for(const k of s)c[k]=(c[k]||0)+1}
  for(const[k,n]of Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,4))if(n>1){const[s,r]=k.split('|');out.push(`<b>${esc(s)}</b> in the ${r}: ${n} of ${L.length} entries`)}
  const en=L.filter(e=>e.energy),sp=en.filter(e=>e.practice),no=en.filter(e=>!e.practice);
  if(sp.length>2&&no.length>2)out.push(`<b>Energy</b> averaged ${avg(sp.map(e=>e.energy)).toFixed(1)} on entries with a practice (${sp.length}) and ${avg(no.map(e=>e.energy)).toFixed(1)} without (${no.length})`);
  const g=en.filter(e=>e.sleep>3),b=en.filter(e=>e.sleep&&e.sleep<3);
  if(g.length>2&&b.length>2)out.push(`<b>Energy</b> averaged ${avg(g.map(e=>e.energy)).toFixed(1)} after good sleep (${g.length}) and ${avg(b.map(e=>e.energy)).toFixed(1)} after poor sleep (${b.length})`);
  return out}
function chart(L){const w=300,h=110,x=i=>L.length<2?w/2:8+i*(w-16)/(L.length-1),y=v=>84-(v-1)*17,line=(k,c)=>{const p=L.map((e,i)=>e[k]?[x(i),y(e[k])]:null).filter(Boolean);return`<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${p.map(q=>q.map(v=>v.toFixed(1)).join()).join(' ')}"/>`+p.map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.6" fill="${c}"/>`).join('')};
  return`<svg id="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Energy and sleep ratings over your entries"><line x1="0" x2="${w}" y1="84" y2="84" stroke="rgba(246,241,230,.24)"/><line id="cur" y1="8" y2="84" stroke="#f6f1e6" stroke-width="1"/>${line('sleep','#8fa8ff')}${line('energy','#ffcf5c')}</svg><p class="small"><span style="color:#ffcf5c">Energy</span> and <span style="color:#a9bcff">sleep</span>, rated 1 to 5</p>`}
function past(){const L=list(),box=$('rPast');$('rPlayer').hidden=tab!=='past'||!L.length;
  if(!L.length){box.innerHTML='<p>Your entries will gather here, and you can replay them as a moving heatmap of your own body.</p><button class="btn" id="rDemo" style="justify-self:start">See an example month</button>';$('rDemo').onclick=()=>{demo=sample();setTab('past')};return}
  at=Math.max(0,Math.min(at,L.length-1));$('rSeek').max=L.length-1;const P=patterns(L);
  box.innerHTML=(demo?'<p class="small soft">Example entries, invented and not saved. <button class="link" id="rUndemo">Close the example</button></p>':'')+
   `<div class="field" id="rCard"></div><div class="field sep">${chart(L)}</div><div class="field"><label for="rFil">Show on the body</label><select id="rFil"><option value="">Every sensation</option>${SENS.map(s=>`<option ${s[0]===filter?'selected':''}>${s[0]}</option>`).join('')}</select></div>
   <div class="field sep"><h2>What you recorded most</h2>${P.length?`<ul class="field">${P.map(p=>`<li>${p}</li>`).join('')}</ul>`:'<p>A few more entries and repeated places will show here.</p>'}<p class="small soft">These are counts of what you wrote down, not a diagnosis. With few entries, differences are often chance. If something worries you, speak to a health professional.</p></div>${demo?'':'<button class="link" id="rExp" style="justify-self:start">Download my journal</button>'}`;
  $('rFil').onchange=e=>{filter=e.target.value;dirty=true};if(demo)$('rUndemo').onclick=()=>{demo=false;setTab('past')};else $('rExp').onclick=()=>App.store.save('body-journal.json',JSON.stringify(entries.map(({id,...e})=>({...e,marks:JSON.parse(e.marks||'[]').map(m=>({sensation:m[0],where:region([m[1],m[2],m[3]]),strength:m[5]}))})),null,1));
  card()}
function card(){const L=list(),e=L[at],c=$('rCard');if(!e||!c)return;$('rSeek').value=at;$('rNow').textContent=all?`${L.length} entries together`:when(e.at);
  const bits=[e.energy&&`Energy ${e.energy}`,e.sleep&&`Sleep ${e.sleep}`,e.practice&&(e.mins?`${e.practice}, ${e.mins} min`:e.practice)].filter(Boolean),places=[...new Set(parse(e).map(m=>m[0]+' in the '+region([m[1],m[2],m[3]])))];
  c.innerHTML=`<h2>${esc(when(e.at))}</h2><p>${esc([(e.mood||[]).join(', '),...bits].filter(Boolean).join('. '))}</p>${places.length?`<p class="soft">${esc(places.slice(0,5).join('; '))}${places.length>5?', and more':''}</p>`:''}<p id="rN"></p>${demo?'':'<button class="link" id="rDel" style="justify-self:start">Delete this entry</button>'}`;
  $('rN').textContent=e.note||'';const l=$('cur');if(l){const x=L.length<2?150:8+at*284/(L.length-1);l.setAttribute('x1',x);l.setAttribute('x2',x)}
  if(!demo)$('rDel').onclick=ev=>{const b=ev.currentTarget;if(b.dataset.sure){App.store.del('journal',e.id).catch(()=>App.toast('That entry could not be deleted.'))}else{b.dataset.sure=1;b.textContent='Tap again to delete for good'}};dirty=true}
$('rSeek').oninput=e=>{at=+e.target.value;all=false;$('rAll').setAttribute('aria-pressed',false);card()};
$('rAll').onclick=()=>{all=!all;playing=false;sync();card()};
const sync=()=>{$('rAll').setAttribute('aria-pressed',all);$('rPlay').setAttribute('aria-pressed',playing);$('rPlay').textContent=playing?'Pause':'Replay'};
$('rPlay').onclick=()=>{playing=!playing;all=false;if(playing&&at>=list().length-1)at=0;pt=0;sync();card()};
App.store.on('journal',(L,where)=>{const had=entries.length;entries=L.sort((a,b)=>a.at<b.at?-1:1);if(entries.length>had)at=entries.length-1;
  $('rWhere').textContent='Entries are saved on this device only.';if(tab==='past'&&!demo)past()});
let ghost=[];
App.modes.reflect={tag:()=>'Your own record of how you feel',note:'A place to notice and record. It doesn’t diagnose anything.',
 enter(){App.paint(look);const e=E();e.heatOn=1;e.showCh=0;e.whole();back=false;e.go({yaw:0,pitch:.04});$('rFlip').textContent=$('rFlip2').textContent='See back';setTab(tab)},
 leave(){E().heatOn=0;E().showCh=1;playing=false;sync()},
 frame(dt){const L=list();if(tab==='past'&&playing&&L.length){pt+=dt/1.1;if(pt>=1){pt=0;if(at<L.length-1){at++;card()}else{playing=false;sync()}}dirty=true}
  if(!dirty)return;dirty=false;const f=m=>!filter||m[0]===filter;
  if(tab==='new')E().setHeat(heatOf(marks));
  else if(!L.length)E().setHeat([]);
  else if(all)E().setHeat(L.flatMap(e=>heatOf(parse(e).filter(f))),true);
  else E().setHeat([...heatOf(parse(L[at]).filter(f)),...(playing&&at?heatOf(parse(L[at-1]).filter(f),1-pt):[])])},
 draft:()=>({marks,mood:[...mood],rate,note:$('rNote').value,prac:$('rPrac').value,mins:$('rMins').value}),
 restore(d){marks=d.marks||[];rate=d.rate||rate;rates();mood=new Set(d.mood);$('rMood').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',mood.has(b.dataset.v)));$('rNote').value=d.note||'';$('rPrac').value=d.prac||'';$('rMins').value=d.mins||'';dirty=true},
 demo(){demo=sample();setTab('past')},region};
}
