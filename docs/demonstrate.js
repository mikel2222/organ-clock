// Demonstrate: build a lesson out of saved views, isolated points and channels, drawings and moving pathways, then play or export it.
{
const {$,ORG,LINES,EL,by,esc}=App, INK=['#ffffff','#ff6b5e','#ffcf5c','#7fe0b0','#6db6ff'], copy=o=>JSON.parse(JSON.stringify(o));
let saved=[],L=null,at=0,tool='turn',ink=INK[2],play=null,busy=null,timer=0,dirtyInk=true;
const E=()=>App.E, cur=()=>L.steps[at];
const step=(o={})=>({head:'',note:'',sec:6,cam:{yaw:0,pitch:.05,zoom:1,tgt:[0,.15,.3]},ch:[],org:[],pts:[],ink:[],...o});
/* the built-in lesson: the Four Gates, LI4 and LR3 on both sides */
function example(){const p=c=>E().points.find(x=>x.code===c).p.toArray().map(v=>+v.toFixed(2));
  return{id:'example',title:'The Four Gates',steps:[
   step({head:'Two channels',note:'The Large Intestine channel climbs the arm to the face. The Liver channel climbs the leg to the ribs.',cam:{yaw:.35,pitch:.05,zoom:1,tgt:[0,.15,.3]},ch:['LI','LR'],org:['LR','LI']}),
   step({head:'Joining Valley, LI4',note:'On the back of the hand, beside the middle of the second metacarpal bone.',cam:{yaw:.95,pitch:.2,zoom:5.2,tgt:p('LI4')},ch:['LI'],pts:['LI4']}),
   step({head:'Great Rushing, LR3',note:'On the top of the foot, in the hollow between the first two metatarsal bones.',cam:{yaw:.35,pitch:.55,zoom:5.2,tgt:p('LR3')},ch:['LR'],pts:['LR3']}),
   step({head:'Four gates together',note:'Used on both hands and both feet, the two points are traditionally said to open the flow of qi through the whole body.',cam:{yaw:.25,pitch:.05,zoom:1,tgt:[0,.15,.3]},ch:['LI','LR'],pts:['LI4','LR3']})]}}
const unpack=d=>{let s=[];try{s=JSON.parse(d.steps)}catch{}return{id:d.id,title:d.title||'Untitled lesson',steps:s.length?s.map(x=>step(x)):[step()]}};
function touch(){if(L.id==='example'){L.id=App.store.id();L.title=L.title==='The Four Gates'?'My Four Gates':L.title;$('dTitle').value=L.title}
  L.dirty=true;const l=L;clearTimeout(timer);timer=setTimeout(()=>flush(l),1100)}
function flush(l){if(!l||!l.dirty)return;l.dirty=false;App.store.put('lessons',l.id,{title:l.title,steps:JSON.stringify(l.steps),at:new Date().toISOString()}).catch(()=>{l.dirty=true;App.toast('This lesson has not saved yet. It will try again after your next change.')})}
function menu(){const o=[['example','The Four Gates (example)'],...saved.map(s=>[s.id,s.title||'Untitled lesson'])];if(L&&!o.some(x=>x[0]===L.id))o.push([L.id,L.title]);
  $('dPick').innerHTML=o.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')+'<option value="new">New lesson…</option>';if(L)$('dPick').value=L.id;$('dDel').hidden=!L||L.id==='example'}
function open(l){flush(L);L=l;at=0;$('dTitle').value=l.title;menu();goTo(0)}
$('dPick').onchange=e=>{const v=e.target.value;if(v==='new'){open({id:App.store.id(),title:'Untitled lesson',steps:[step({head:'First step'})]});touch();$('dTitle').focus();$('dTitle').select()}else if(v==='example')open(example());else open(unpack(saved.find(s=>s.id===v)))};
function goTo(i,now){at=i;const s=cur();E().auto=null;E().go(s.cam,now);dirtyInk=true;fields();scene()}
function scene(){E().setMarks(E().points.filter(p=>cur().pts.includes(p.code)),{names:true})}
function fields(){const s=cur();$('dHead').value=s.head;$('dNote').value=s.note;$('dSec').value=s.sec;$('dSecV').value=s.sec;list();eyes();hits()}
function list(){$('steps').innerHTML=L.steps.map((s,i)=>`<li class="${i===at?'on':''}"><button class="t" data-i="${i}" ${i===at?'aria-current="step"':''}>${i+1}. ${esc(s.head||'Untitled step')}</button><button class="x" data-up="${i}" aria-label="Move step ${i+1} up" ${i?'':'disabled style="opacity:.25"'}>↑</button><button class="x" data-rm="${i}" aria-label="Delete step ${i+1}" ${L.steps.length>1?'':'disabled style="opacity:.25"'}>×</button></li>`).join('')}
$('steps').onclick=e=>{const d=e.target.closest('button');if(!d)return;const{i,up,rm}=d.dataset;if(i!=null)goTo(+i);
  if(up!=null&&+up){const a=L.steps,k=+up;[a[k-1],a[k]]=[a[k],a[k-1]];if(at===k)at--;else if(at===k-1)at++;touch();list()}
  if(rm!=null&&L.steps.length>1){L.steps.splice(+rm,1);touch();goTo(Math.min(at>+rm?at-1:at,L.steps.length-1))}};
$('dAdd').onclick=()=>{const s=copy(cur());s.cam=E().shot();s.head='';s.note='';L.steps.splice(at+1,0,s);touch();goTo(at+1);$('dHead').focus()};
$('dView').onclick=()=>{cur().cam=E().shot();touch();App.toast(`View saved to step ${at+1}.`)};
$('dTitle').oninput=e=>{L.title=e.target.value;touch();const o=$('dPick').selectedOptions[0];if(o&&o.value===L.id)o.textContent=L.title};
$('dHead').oninput=e=>{cur().head=e.target.value;touch();list()};$('dNote').oninput=e=>{cur().note=e.target.value;touch()};$('dSec').oninput=e=>{cur().sec=+e.target.value;$('dSecV').value=e.target.value;touch()};
$('dDel').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete for good';return}delete b.dataset.sure;b.textContent='Delete this lesson';clearTimeout(timer);const id=L.id;L.dirty=false;L=null;App.store.del('lessons',id).catch(()=>App.toast('That lesson could not be deleted.'));open(example())};
/* eyes: switch any channel or organ on or off */
const EYE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function eyes(){const s=cur();$('dEyes').innerHTML='<div class="eyes"><span></span><small>Channel</small><small>Organ</small></div>'+LINES.map(o=>`<div class="eyes"><span style="color:${EL[o.el].c}">${o.name}</span><button class="eye" data-ch="${o.k}" aria-pressed="${s.ch.includes(o.k)}" aria-label="${o.name} channel">${EYE}</button>${o.extra?'':`<button class="eye" data-org="${o.k}" aria-pressed="${s.org.includes(o.k)}" aria-label="${o.name} organ">${EYE}</button>`}</div>`).join('')}
$('dEyes').onclick=e=>{const b=e.target.closest('.eye');if(!b)return;const k=b.dataset.ch?'ch':'org',v=b.dataset[k],a=cur()[k],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);b.setAttribute('aria-pressed',i<0);touch()};
$('dAllOn').onclick=()=>{cur().ch=LINES.map(o=>o.k);cur().org=ORG.map(o=>o.k);touch();eyes()};$('dAllOff').onclick=()=>{cur().ch=[];cur().org=[];touch();eyes()};
/* points */
function hits(){const q=$('dFind').value.trim().toLowerCase(),s=cur(),f=E().points.filter(p=>q?(p.code+' '+p.pin+' '+p.eng).toLowerCase().includes(q):s.pts.includes(p.code)).slice(0,10);
  $('hits').innerHTML=f.map(p=>`<button class="btn sm" data-p="${p.code}" aria-pressed="${s.pts.includes(p.code)}">${p.code} ${p.pin}</button>`).join('')||`<span class="small soft">${q?'No point by that name yet.':'No points shown on this step.'}</span>`}
$('dFind').oninput=hits;$('hits').onclick=e=>{const c=e.target.dataset.p;if(!c)return;const a=cur().pts,i=a.indexOf(c);i<0?a.push(c):a.splice(i,1);touch();scene();hits()};
/* drawing */
$('dCol').innerHTML=INK.map(c=>`<button class="sw" style="--c:${c}" data-c="${c}" aria-pressed="${c===ink}" aria-label="Ink ${({'#ffffff':'white','#ff6b5e':'red','#ffcf5c':'yellow','#7fe0b0':'green','#6db6ff':'blue'})[c]}"></button>`).join('');
$('dCol').onclick=e=>{const c=e.target.dataset.c;if(c){ink=c;$('dCol').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))}};
let line=null,lp=null;const f=v=>+v.toFixed(2),lift=h=>h.p.clone().addScaledVector(h.n,.05);
const push=h=>{const q=lift(h);if(lp&&lp.distanceTo(q)<.07/Math.max(.6,E().goal.zoom*.5))return;if(line.p.length>1800)return;lp=q;line.p.push(f(q.x),f(q.y),f(q.z));dirtyInk=true};
const pen={down(h){line={c:ink,w:Math.max(.35,1.1/Math.sqrt(E().goal.zoom)),flow:tool==='path'?1:0,p:[]};lp=null;cur().ink.push(line);push(h)},move:h=>line&&push(h),up(){if(line&&line.p.length<6)cur().ink.pop();line=null;dirtyInk=true;touch()},cancel(){if(line)cur().ink.pop();line=null;dirtyInk=true}};
const setTool=v=>{tool=v;$('dTool').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));E().tool=v==='turn'?null:pen;$('stage').classList.toggle('paint',v!=='turn');
  $('dHint').textContent=v==='draw'?'Drag on the body to draw. Drag off the body, or use two fingers, to turn it.':v==='path'?'Drag along the body in the direction the qi should travel. Your pathway will flow that way.':'Choose Draw or Pathway below the figure. Right-drag or two fingers moves the view; double-click zooms in.';scene()};
$('dTool').onclick=e=>e.target.dataset.v&&setTool(e.target.dataset.v);
$('dUndo').onclick=()=>{if(cur().ink.pop()){dirtyInk=true;touch()}};$('dClear').onclick=()=>{cur().ink=[];dirtyInk=true;touch()};
/* playing */
const caption=()=>{const s=cur(),c=$('caption');c.hidden=!play||!!busy||!(s.head||s.note);c.querySelector('b').textContent=s.head;c.querySelector('p').textContent=s.note};
const stop=()=>{play=null;$('dPlay').textContent='Play lesson';caption();scene()};
const start=()=>{setTool('turn');play={t:0};$('dPlay').textContent='Stop';goTo(0);caption()};
$('dPlay').onclick=()=>play?stop():start();
/* exporting: the figure is drawn at a fixed size onto a second canvas with its caption and labels */
const wrap=(x,t,w)=>{const o=[];let l='';for(const k of t.split(/\s+/)){if(l&&x.measureText(l+' '+k).width>w){o.push(l);l=k}else l=l?l+' '+k:k}if(l)o.push(l);return o};
function compose(c){const x=c.getContext('2d'),W=c.width,H=c.height,u=H/720,s=cur();x.fillStyle=E().bg;x.fillRect(0,0,W,H);x.drawImage(E().cv,0,0,W,H);
  for(const m of E().labels()){x.font=`700 ${17*u}px "Alegreya Sans",sans-serif`;const a=`${m.q.code} ${m.q.pin}`,w1=x.measureText(a).width;x.font=`400 ${16*u}px "Alegreya Sans",sans-serif`;const w=Math.max(w1,x.measureText(m.q.eng).width)+22*u,X=m.x+18*u+w>W?m.x-18*u-w:m.x+18*u,Y=m.y-25*u;
    x.fillStyle=E().bg;x.strokeStyle='rgba(246,241,230,.4)';x.lineWidth=u;x.beginPath();x.roundRect(X,Y,w,50*u,7*u);x.fill();x.stroke();x.fillStyle='#f6f1e6';x.textAlign='left';x.font=`700 ${17*u}px "Alegreya Sans",sans-serif`;x.fillText(a,X+11*u,Y+21*u);x.font=`400 ${16*u}px "Alegreya Sans",sans-serif`;x.fillText(m.q.eng,X+11*u,Y+40*u);
    x.beginPath();x.arc(m.x,m.y,6*u,0,7);x.fillStyle=EL[by[m.q.k].el].c;x.fill()}
  x.textAlign='center';x.fillStyle='#f6f1e6';x.font=`400 ${20*u}px "Alegreya Sans",sans-serif`;const ln=wrap(x,s.note||'',W*.62).slice(0,3);let y=H-(26+ln.length*25)*u;if(s.head){x.font=`700 ${31*u}px Alegreya,Georgia,serif`;x.fillText(s.head,W/2,y)}y+=29*u;x.font=`400 ${20*u}px "Alegreya Sans",sans-serif`;for(const l of ln){x.fillText(l,W/2,y);y+=25*u}
  x.textAlign='right';x.font=`400 ${14*u}px "Alegreya Sans",sans-serif`;x.fillStyle='#d3ccbd';x.fillText('Traditional model. Not a guide for needling.',W-18*u,26*u)}
const force=(w,h)=>{E().force=w?{w,h,ins:{l:0,r:0,t:h*.04,b:h*.19}}:null;E().size()};
const name=()=>(L.title||'lesson').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'lesson';
$('dPic').onclick=async()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;force(1920,1080);try{E().draw(0);compose(c)}finally{force()}
  const b=await new Promise(r=>c.toBlob(r,'image/png'));App.modes.demonstrate.last=c;await App.store.save(`${name()}-step-${at+1}.png`,b)};
$('dVid').onclick=()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;const types=['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp9','video/webm'];const type=window.MediaRecorder&&c.captureStream&&types.find(t=>MediaRecorder.isTypeSupported(t));
  if(!type){App.toast('This browser can’t record video. Try Chrome, Edge or Safari on a computer.');return}
  const rec=new MediaRecorder(c.captureStream(30),{mimeType:type,videoBitsPerSecond:8e6}),parts=[],ext=type.includes('mp4')?'mp4':'webm';rec.ondataavailable=e=>e.data.size&&parts.push(e.data);
  const total=L.steps.reduce((a,s)=>a+s.sec,0);busy={c,cancel:false,rec};rec.onstop=()=>{const b=busy;busy=null;force();caption();if(b.cancel){$('rec').hidden=true;return}const blob=new Blob(parts,{type});App.modes.demonstrate.blob=blob;
    $('recT').textContent='Your video is ready';$('recP').textContent=`${L.steps.length} steps, ${total} seconds, ${(blob.size/1e6).toFixed(1)} MB ${ext.toUpperCase()}`;$('recSave').hidden=false;$('recStop').textContent='Close';$('recSave').onclick=async()=>{if(await App.store.save(`${name()}.${ext}`,blob))$('rec').hidden=true}};
  $('rec').hidden=false;$('recT').textContent='Recording your lesson';$('recSave').hidden=true;$('recStop').textContent='Cancel';force(1280,720);start();goTo(0,true);rec.start(1000)};
$('recStop').onclick=()=>{if(busy){busy.cancel=true;stop();busy.rec.stop()}else $('rec').hidden=true};
App.store.on('lessons',l=>{saved=l.sort((a,b)=>a.at<b.at?1:-1);if(L)menu()});
App.modes.demonstrate={last:null,blob:null,get L(){return L},goTo,setTool,tag:()=>'Traditional model',note:'Lessons save by themselves. Point positions are illustrative, not a guide for needling.',
 enter(){E().heatOn=0;E().showCh=0;E().ghost=.4;App.paint({c:'#ffcf5c',bg:'#1c2b27'});E().after=()=>{if(busy)compose(busy.c)};if(!L)open(example());else{menu();goTo(at)}setTool('turn')},
 leave(){flush(L);if(busy)$('recStop').click();if(play)stop();E().after=null;E().showCh=1;E().ghost=1},
 frame(dt){const W=E().want,s=cur();for(const k of s.org)W.org[k]={on:.8};const soft=.8/(1+Math.max(0,E().cam.zoom-1)*.14);for(const k of s.ch)W.ch[k]={on:soft};W.all=0;if(dirtyInk){dirtyInk=false;E().setInk(s.ink)}
  if(play){play.t+=dt;if(play.t>=s.sec){play.t=0;if(at<L.steps.length-1){goTo(at+1);caption()}else{const b=busy;stop();if(b)b.rec.stop()}}
   if(busy)$('recP').textContent=`Step ${at+1} of ${L.steps.length}. Keep this window in front until it finishes.`}}};
}
