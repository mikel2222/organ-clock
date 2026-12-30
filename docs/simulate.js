// Simulate: introduce a condition and follow its consequences through the traditional theory (the rules are in model.js).
{
const {$,ORG,EL,by,PATTERN,step,esc}=App, S=App.makeModel(App);
const COND=[['stagnation','Stagnation','Qi is held up in this organ and channel.'],['deficiency','Deficiency','There is too little qi to do the work.'],['excess','Excess','There is too much, pressing outward.'],['interrupted','Interrupted','The channel is obstructed at one point.'],['yin','Yin deficient','The cooling, moistening side runs low, so heat shows.'],['yang','Yang deficient','The warming, moving side runs low, so cold shows.']];
const CN=Object.fromEntries(COND.map(c=>[c[0],c]));
const PRE=[['LR','stagnation','Liver overacts on the Spleen'],['KI','yin','Kidney yin fails to anchor'],['SP','deficiency','Spleen fails to feed the Lung'],['HT','excess','Heart fire moves downward'],['LU','interrupted','Blocked Lung channel'],['KI','yang','Kidney yang fails to warm']];
const onLine=k=>App.E.pointsOf(k).filter(p=>p.u>=0);
const HEAT='#ff5a36',COLD='#58b4ff',LOW='#93a0b4';
let sel='LR',run=true,fast=false,close=false,shown=0;
$('sPre').innerHTML='<option value="">Choose a pattern</option>'+PRE.map((p,i)=>`<option value="${i}">${p[2]}</option>`).join('');
$('sStrip').innerHTML=ORG.map(o=>`<button style="--c:${EL[o.el].c}" data-k="${o.k}" aria-label="${o.name}">${App.cell(o,'<span class="lvl"><u></u></span>')}</button>`).join('');
const bars=[...$('sStrip').querySelectorAll('u')];
$('sStrip').onclick=e=>{const b=e.target.closest('button');if(b){sel=b.dataset.k;ui()}};
$('sCond').innerHTML=COND.map(c=>`<button class="btn sm" data-c="${c[0]}">${c[1]}</button>`).join('');
const press=(id,v)=>$(id).setAttribute('aria-pressed',v);
const fresh=()=>{S.log=[];S.seen={};shown=-1;S.helped=false;press('sHelp',false)};
$('sCond').onclick=e=>{const c=e.target.dataset.c;if(!c)return;const i=by[sel].i,had=S.faults.findIndex(f=>f.i===i&&f.type===c);if(had>=0)S.faults.splice(had,1);else{S.faults=S.faults.filter(f=>f.i!==i);const p=onLine(sel);S.faults.push({i,type:c,sev:.8,pt:p[Math.floor(p.length/2)].code})}$('sPre').value='';fresh();ui()};
const preset=i=>{const p=PRE[i];S.reset();sel=p[0];const q=onLine(sel);S.faults=[{i:by[sel].i,type:p[1],sev:.85,pt:sel==='LU'?'LU5':q[Math.floor(q.length/2)].code}];fresh();ui();App.E.free=false};
$('sPre').onchange=e=>{if(e.target.value!=='')preset(+e.target.value)};
function ui(){const o=by[sel];[...$('sStrip').children].forEach(b=>b.classList.toggle('on',b.dataset.k===sel));$('sOrg').textContent=`Introduce in the ${o.name}`;
  [...$('sCond').children].forEach(b=>b.setAttribute('aria-pressed',S.faults.some(f=>f.i===o.i&&f.type===b.dataset.c)));
  $('sFaults').innerHTML=S.faults.map((f,j)=>{const g=ORG[f.i],n=(PATTERN[f.type]||{})[g.k],kid=g.k==='KI'&&f.type==='excess';
    return`<div class="fault" style="align-items:start"><div class="field" style="flex:1;padding:6px 0"><div><b>${g.name}: ${CN[f.type][1].toLowerCase()}</b><span class="small soft">${kid?'Classical texts hold that the Kidney has no true excess, only deficiency. Treat this one as a thought experiment.':CN[f.type][2]+(n?` Known as ${n[0]}, ${n[1]}.`:'')}</span></div>${f.type==='interrupted'?`<label class="small" for="pt${j}">Obstructed at</label><select id="pt${j}" data-pt="${j}">${App.E?onLine(g.k).map(p=>`<option value="${p.code}" ${p.code===f.pt?'selected':''}>${p.code} ${p.pin}, ${esc(p.eng)}</option>`).join(''):''}</select>`:''}<label class="small" for="sv${j}">Severity</label><input type="range" id="sv${j}" data-sv="${j}" min=".2" max="1" step=".05" value="${f.sev}"></div><button class="x" data-rm="${j}" aria-label="Remove ${g.name} ${CN[f.type][1].toLowerCase()}">×</button></div>`}).join('')||'<p class="soft">No conditions. Everything settles back to balance.</p>';
  if(App.mode==='simulate')App.paint({c:EL[o.el].c,bg:'#20272b'});
  const m=S.faults[0]&&S.faults[0].type==='interrupted'?onLine(ORG[S.faults[0].i].k).filter(p=>p.code===S.faults[0].pt):[];if(App.mode==='simulate'){App.E.setMarks(m,{names:true})}}
$('sFaults').onclick=e=>{const r=e.target.dataset.rm;if(r!=null){S.faults.splice(+r,1);$('sPre').value='';fresh();ui()}};
$('sFaults').oninput=e=>{const d=e.target.dataset;if(d.sv!=null)S.faults[+d.sv].sev=+e.target.value;if(d.pt!=null){S.faults[+d.pt].pt=e.target.value;ui()}};
$('sPlay').onclick=e=>{run=!run;e.currentTarget.textContent=run?'Pause':'Play'};
$('sFast').onclick=()=>press('sFast',fast=!fast);
$('sReset').onclick=()=>{S.reset();shown=-1;press('sHelp',false)};
$('sClose').onclick=()=>{press('sClose',close=!close);App.E.free=false;close?App.E.torso():App.E.whole()};
$('sHelp').onclick=()=>{S.helped=!S.helped;press('sHelp',S.helped);shown=-1};
const advice=()=>S.faults.map(f=>{const o=ORG[f.i],nm=e=>S.R[f.i][e]!=null?ORG[S.R[f.i][e]].name:'';return{deficiency:`In deficiency, support the mother: the ${nm('mother')} is strengthened along with the ${o.name}.`,excess:`In excess, drain the child: the ${nm('child')} is eased so the ${o.name} can discharge into it.`,stagnation:`For stagnation, move the qi: flow through the ${o.name} is restored.`,interrupted:`For an obstructed channel, open it: flow returns past the block.`,yin:`Nourish yin, and the heat has nothing left to rise from.`,yang:`Warm yang, and the cold recedes.`}[f.type]});
function log(){if(shown===S.log.length)return;shown=S.log.length;const li=(c,t)=>`<li style="--c:${c}"><span>${esc(t)}</span></li>`;
  $('log').innerHTML=(S.helped?advice().map(t=>li('#9be38f',t)).join(''):'')+(S.log.slice(-(innerWidth>1000?9:5)).reverse().map(l=>li(l.key==='h'?(l.up?HEAT:COLD):l.up?'#ffcf5c':LOW,l.text)).join('')||(S.helped?'':`<li style="--c:${LOW}"><span class="soft">${S.faults.length?'Watch the organs respond…':'Nothing yet.'}</span></li>`))}
const wide=matchMedia('(min-width:1001px)'),place=()=>wide.matches?$('panel').after($('sLog')):$('sPreF').after($('sLog'));wide.onchange=place;place();
App.modes.simulate={S,preset,tag:()=>'Traditional theory, simulated. This is not physiology.',note:'Bars show each organ above or below balance. A teaching model of traditional ideas; it says nothing about a real person’s health.',
 enter(){App.E.heatOn=0;App.E.auto=.12;close?App.E.torso():App.E.whole();if(!S.faults.length&&!S.t){$('sPre').value='0';preset(0)}else ui()},
 frame(dt){const W=App.E.want,f0=S.faults[0];if(run)for(let r=dt*(fast?4:1.4);r>0;r-=.05)S.step(Math.min(.05,r));
  log();App.E.auto=close?.12:by[f0?ORG[f0.i].k:sel].turn*.7;
  ORG.forEach((o,i)=>{const d=S.d[i],h=S.h[i],a=Math.abs(d),u=bars[i],q=Math.max(.02,Math.min(.5,a*.62));u.style.height=q*100+'%';u.style.top=(d>0?50-q*100:50)+'%';
    const c=h>.13?HEAT:h<-.13?COLD:d<-.1?LOW:EL[o.el].c;u.style.background=h>.13?HEAT:h<-.13?COLD:d<-.1?'#b9c4d4':'#ffcf5c';
    const lvl=a>.1||Math.abs(h)>.13,fault=S.faults.find(x=>x.i===i),flick=d<-.15&&!App.still?.12*Math.sin(App.E.T*7+i):0;
    if(lvl||fault||o.k===sel)W.org[o.k]={on:Math.max(.12,Math.min(1.35,(o.k==='TE'?.4:.55)+d*.95+flick)),col:c};
    const s=.16+Math.max(0,.3+d*.8);if(lvl&&a>.16||fault){const pt=fault&&fault.type==='interrupted'?App.E.points.find(p=>p.code===fault.pt):null;W.ch[o.k]={on:Math.min(1.2,fault?Math.max(.55,s+.3):s*.8),col:c,flow:Math.max(.12,(1+d*.8)*S.flow[i]),hold:1-S.flow[i],blk:pt?pt.u:.55};if(pt&&S.flow[i]<.95)W.rings={p:pt.p,col:'#ffffff'}}});
  W.all=.12;
  for(const l of S.log.slice(-3))if(l.j!=null&&S.t-l.t<7&&l.rule!=='held')W.links.push({a:ORG[l.j].k,b:ORG[l.i].k,col:l.key==='h'?(l.up?HEAT:COLD):l.up?'#ffcf5c':'#b9c4d4',on:1-(S.t-l.t)/9,flow:1.3})}};
}
