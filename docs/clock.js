{
const {$,ORG,EL,PAIR,by}=App, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const h12=h=>{h%=24;return[(h%12)||12,h<12?'am':'pm']}, span=i=>{const a=h12(3+i*2),b=h12(5+i*2);return a[1]===b[1]?`${a[0]} to ${b[0]} ${b[1]}`:`${a[0]} ${a[1]} to ${b[0]} ${b[1]}`};
const short=n=>n.replace(' Vessel','').replace('Large Intestine','Lg intestine').replace('Small Intestine','Sm intestine');
App.cell=(o,sub)=>`<em data-a="${o.k}">${short(o.name)}</em>${sub}`;
$('strip').innerHTML=ORG.map((o,i)=>`<div style="--c:${EL[o.el].c}">${App.cell(o,`<small>${String((3+i*2)%24).padStart(2,'0')}</small>`)}</div>`).join('')+'<s></s>';
const segs=[...$('strip').querySelectorAll('div')],hand=$('strip').querySelector('s');
const nowMin=()=>{const d=new Date;return d.getHours()*60+d.getMinutes()+d.getSeconds()/60+d.getMilliseconds()/6e4};
let mode='now',min=nowMin(),cur=-1,frac=0,close=false,all=false,anat=false;
const set=m=>{mode=m;$('now').setAttribute('aria-pressed',m==='now');$('play').setAttribute('aria-pressed',m==='play');$('play').textContent=m==='play'?'Pause':'Play day'};
const M=App.modes.clock={tag:()=>anat?'Modern anatomy. The channels and qi are hidden: they have no established anatomical counterpart.':'Traditional model',
 note:'A traditional Chinese medicine model. Click a point to read about it. Positions are approximate, not a guide for needling.',
 get min(){return min},setTime(m,md){min=m;set(md||'held');tick()}};
function tick(){
  const p=((min-180+1440)%1440)/120,i=Math.floor(p)%12;frac=p-Math.floor(p);
  const mm=Math.floor(min)%1440,t=String(mm/60|0).padStart(2,'0')+':'+String(mm%60).padStart(2,'0');
  if($('time').value!==t){$('time').value=t;const s=$('strip');s.setAttribute('aria-valuenow',mm);s.setAttribute('aria-valuetext',`${t}, ${ORG[i].name}`)}
  hand.style.left=p/12*100+'%';
  if(i!==cur){const from=cur;cur=i;const o=ORG[i];
    $('han').textContent=o.han;$('han').className=o.han.length>1?'duo':'';$('name').textContent=o.name;$('when').textContent=`${span(i)}, hour of the ${o.hour}`;$('does').textContent=o.does;$('modern').textContent=o.modern;
    $('facts').innerHTML=[['Chinese',o.pin],['Channel',o.ch],['Element',`${o.el}, ${o.pol.toLowerCase()}`],['Paired with',by[PAIR[o.k]].name],['Emotion',EL[o.el].emotion]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
    segs.forEach((s,j)=>s.classList.toggle('on',j===i));
    if(App.mode==='clock'&&App.E){if(from>=0)App.E.handover(ORG[from].k,o.k);if(!App.E.sel){look();App.E.free=false}else App.paint(EL[o.el])}}
}
function look(){const o=ORG[cur],E=App.E;if(App.mode!=='clock')return;App.paint(EL[o.el]);E.auto=o.turn;E.setMarks(anat?[]:E.pointsOf(o.k),{small:1,keep:1})}
M.back=()=>look();
M.enter=()=>{const E=App.E;E.lens=anat?1:0;E.heatOn=0;look();close?E.torso():E.whole()};
M.leave=()=>{App.E.lens=0;App.E.near=null};
M.frame=dt=>{const E=App.E,W=E.want;if(mode==='now')min=nowMin();else if(mode==='play')min=(min+dt*18)%1440;tick();
  const o=ORG[cur],P=E.pointsOf(o.k);W.org[o.k]={on:o.k==='TE'&&anat?0:1};W.all=all&&!anat?1:0;
  if(!anat){W.ch[o.k]={on:1,head:frac};W.feed=o.k;let b=9;E.near=null;for(const q of P){if(q.u<0)continue;const d=Math.abs(q.u-frac);if(d<b){b=d;E.near=q}}}else E.near=null};
const strip=$('strip');let scrub=false;
const seek=e=>{App.closePoint();const r=strip.getBoundingClientRect();min=(180+clamp((e.clientX-r.left)/r.width,0,.99999)*1440)%1440;set('held');tick()};
strip.onpointerdown=e=>{scrub=true;strip.setPointerCapture(e.pointerId);seek(e)};strip.onpointermove=e=>scrub&&seek(e);strip.onpointerup=strip.onpointercancel=()=>scrub=false;
strip.onkeydown=e=>{const d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:120,PageDown:-120}[e.key];if(d){e.preventDefault();min=(min+d+1440)%1440;set('held');tick()}};
const press=(id,v)=>$(id).setAttribute('aria-pressed',v);
$('now').onclick=()=>{App.closePoint();min=nowMin();set('now');App.E.free=false;tick()};
$('play').onclick=()=>{App.closePoint();set(mode==='play'?'held':'play');App.E.free=false};
$('close').onclick=()=>{App.closePoint(true);look();press('close',close=!close);close?App.E.torso():App.E.whole()};
$('all').onclick=()=>press('all',all=!all);
$('anat').onclick=()=>{App.closePoint();press('anat',anat=!anat);App.E.lens=anat?1:0;if(anat&&!close)$('close').click();look();App.label()};
$('more').onclick=e=>{const o=$('clockMore').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);e.currentTarget.textContent=o?'Hide':'Details'};
tick();
}
