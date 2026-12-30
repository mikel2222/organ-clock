// Points: click any acupuncture point, in any mode, to read about it. This file also holds the Points tab for browsing and searching.
{
const {$,ORG,LINES,EL,by,esc,INFO,KIND,CAUTION,EVIDENCE}=App, E=()=>App.E;
const kinds=c=>INFO[c][4].split(' ').filter(Boolean).map(k=>{const[t,x]=k.split(':');return{t,x:x&&x.replace(/_/g,' ')}});
const FIVE=['well','spring','stream','river','sea'],PH={Yin:['Wood','Fire','Earth','Metal','Water'],Yang:['Metal','Water','Wood','Fire','Earth']};
const get=c=>E().points.find(p=>p.code===c);
let sel=null,home=null,zoomed=false,chan='',kind='',q='',back=false;
/* the card */
const zoom=on=>{const p=get(sel);if(on){if(!zoomed)home=E().shot();const v=E().facing(p);E().auto=null;E().free=true;E().go({yaw:v.yaw,pitch:v.pitch,tgt:v.tgt,zoom:p.p.x>4.3||p.p.y<-7.2?6.2:p.p.y>6.5?5.4:p.p.x>2?4.2:3.2})}else if(zoomed&&home){E().lock=0;E().go(home);if(App.mode==='clock'||App.mode==='simulate')E().free=false}
  zoomed=on;const b=$('cZoom');if(b)b.textContent=on?'Zoom out':'Zoom in'};
App.openPoint=(code,fly=App.mode==='clock'||App.mode==='points')=>{const p=get(code);if(!p)return;const d=INFO[code],o=by[p.k],fresh=!sel;if(code!==sel)E().lock=0;sel=code;E().sel=p;
  const L=E().pointsOf(p.k),i=L.indexOf(p),K=kinds(code);
  $('card').style.setProperty('--c',EL[o.el].c);
  $('card').innerHTML=`<div class="chead"><div><p class="code">${code}</p><h2>${d[1]}</h2><p class="soft">${p.eng}</p></div><span class="chan" lang="zh-Hant">${d[0]}</span><button class="x" id="cX" aria-label="Close">×</button></div>
   <div class="field"><h3>Where it is</h3><p>${d[3]}</p></div>
   <p class="soft">${o.extra?o.about:`${o.name} channel, ${o.ch}. It peaks from ${String((3+o.i*2)%24).padStart(2,'0')}:00 to ${String((5+o.i*2)%24).padStart(2,'0')}:00.`}</p>
   ${K.length?`<div class="field sep"><h3>Kind of point</h3>${K.map(k=>{const f=FIVE.indexOf(k.t),org=k.t==='hui'||k.t==='conf'?k.x:k.x;return`<p><b>${KIND[k.t][0]}${f>=0?`, ${PH[o.pol][f]}`:''}.</b> ${k.t==='luo'&&o.extra?'Where this vessel spreads out across the '+(o.k==='CV'?'abdomen.':'head and back.'):KIND[k.t][1].replace('@',org||'')}</p>`}).join('')}</div>`:''}
   <div class="field sep"><h3>Traditional uses</h3><p>${d[5]}.</p>${EVIDENCE[code]?`<h3 style="margin-top:8px">What trials show</h3><p>${EVIDENCE[code]}</p>`:'<p class="small soft">These come from the tradition. They are not proven effects.</p>'}</div>
   ${d[6]?`<div class="field sep warn"><h3>Take care</h3>${d[6].split(' ').map(c=>`<p>${CAUTION[c]}</p>`).join('')}</div>`:''}
   <div class="row cfoot"><button class="btn sm" id="cPrev" ${i?'':'disabled'} aria-label="Previous point on this channel">←</button><button class="btn sm" id="cNext" ${i<L.length-1?'':'disabled'} aria-label="Next point on this channel">→</button><button class="btn sm" id="cZoom">Zoom in</button></div>
   <p class="small soft">One cun is about the width of your own thumb at the knuckle. For learning, not for needling or self-treatment.</p>`;
  $('card').hidden=false;$('card').scrollTop=0;document.body.classList.add('carded');
  $('cX').onclick=()=>App.closePoint();$('cPrev').onclick=()=>App.openPoint(L[i-1].code,zoomed);$('cNext').onclick=()=>App.openPoint(L[i+1].code,zoomed);$('cZoom').onclick=()=>zoom(!zoomed);
  if(fly||zoomed)zoom(true);else if(fresh)$('cZoom').textContent='Zoom in';
  if(App.mode==='points'){tint();mark();rows()}};
App.closePoint=still=>{if(!sel)return;if(!still)zoom(false);zoomed=false;home=null;sel=null;E().sel=null;E().lock=0;$('card').hidden=true;document.body.classList.remove('carded');if(App.mode==='points'&&!still){tint();mark();rows()}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&sel&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))App.closePoint()});
/* the Points tab */
const alias=s=>s.replace(/^(tw|sj|th|tb)[\s-]*(?=\d)/,'te').replace(/^ub[\s-]*(?=\d)/,'bl').replace(/^(lv|liv)[\s-]*(?=\d)/,'lr').replace(/^(kd|kid)[\s-]*(?=\d)/,'ki').replace(/^(p|pe|hp)[\s-]*(?=\d)/,'pc').replace(/^(h|he)[\s-]*(?=\d)/,'ht').replace(/^(ren|rn|cv)[\s-]*(?=\d)/,'cv').replace(/^(du|dm|gv)[\s-]*(?=\d)/,'gv').replace(/^([a-z]{2})[\s-]+(?=\d)/,'$1');
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const found=()=>{const s=alias(plain(q.trim()));return E().points.filter(p=>(!chan||p.k===chan)&&(!kind||kinds(p.code).some(k=>k.t===kind))&&(!s||(/^[a-z]{2}\d+$/.test(s)?p.code.toLowerCase().startsWith(s):plain([p.code,p.pin,p.eng,INFO[p.code].slice(0,6).join(' '),kinds(p.code).map(k=>KIND[k.t][0]).join(' ')].join(' ')).includes(s))))};
function rows(){const F=found();let k='';$('pCount').textContent=F.length===E().points.length?`${F.length} points`:`${F.length} of ${E().points.length} points`;
  $('pList').innerHTML=F.map(p=>{const h=p.k!==k?`<h3 style="color:${EL[by[k=p.k].el].c}">${by[k].name}</h3>`:'';return h+`<button data-p="${p.code}" ${p.code===sel?'aria-current="true"':''}><b>${p.code}</b><span>${p.pin}<small>${esc(p.eng)}</small></span></button>`}).join('')||'<p>No point matches. Try a code such as PC6, a name, or a word such as headache.</p>'}
const mark=()=>{const F=found();E().setMarks(F,{small:F.length>30})};
const tint=()=>{const k=sel?get(sel).k:chan;App.paint(k?EL[by[k].el]:{c:'#f0dcb4',bg:'#2a2521'});[...$('pStrip').children].forEach(b=>b.classList.toggle('on',b.dataset.k===chan))};
const all=()=>{tint();mark();rows()};
$('pKind').innerHTML='<option value="">Every kind</option>'+Object.entries(KIND).map(([k,v])=>`<option value="${k}">${v[2]||v[0]+'s'}</option>`).join('');
$('pStrip').innerHTML=LINES.map(o=>`<button style="--c:${EL[o.el].c}" data-k="${o.k}" aria-label="${o.name}">${App.cell(o,`<small>${o.pol}</small>`)}</button>`).join('');
$('pStrip').onclick=e=>{const b=e.target.closest('button');if(!b)return;App.closePoint(true);chan=chan===b.dataset.k?'':b.dataset.k;all();E().whole();if(chan){E().free=false;E().auto=by[chan].turn}else{E().auto=null;E().go({yaw:0})}$('panel').scrollTop=0};
$('pAll').onclick=()=>{App.closePoint(true);chan=kind=q='';$('pKind').value=$('pFind').value='';all();E().auto=null;E().whole();E().go({yaw:back?Math.PI:0,pitch:.05})};
$('pFlip').onclick=()=>{E().auto=null;E().lock=0;back=Math.cos(E().goal.yaw)>0;E().go({yaw:back?Math.PI:0,pitch:.05});};
$('pFind').oninput=e=>{q=e.target.value;mark();rows()};$('pKind').onchange=e=>{kind=e.target.value;mark();rows()};
$('pList').onclick=e=>{const b=e.target.closest('button');if(b)App.openPoint(b.dataset.p)};
App.modes.points={tag:()=>'Traditional model',note:'Click a point on the body or in the list. Positions follow the WHO standard descriptions but are approximate.',found,kinds,
 enter(){E().heatOn=0;E().ghost=.6;all();E().whole();if(chan)E().auto=by[chan].turn;else E().go({yaw:.25,pitch:.05})},
 leave(){E().ghost=1},
 frame(){const W=E().want,k=sel?get(sel).k:chan;W.all=.5;if(k){W.ch[k]={on:zoomed?.4:.75};if(!by[k].extra)W.org[k]={on:.45};W.all=.12}}};
}
