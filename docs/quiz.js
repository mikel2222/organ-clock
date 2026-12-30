// Quiz: find a named point on the body, or name a point that is shown. Rounds are saved so weak points can come round again.
{
const {$,LINES,EL,by,esc,INFO}=App, E=()=>App.E, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const CORE='LU7 LU9 LI4 LI11 LI15 LI20 ST25 ST36 ST40 ST44 SP3 SP6 SP9 SP10 HT7 SI3 SI11 SI19 BL2 BL10 BL13 BL23 BL40 BL57 BL60 BL67 KI1 KI3 KI6 PC6 PC8 TE5 TE17 GB20 GB21 GB30 GB34 LR3 LR14 CV4 CV6 CV12 CV17 CV22 GV4 GV14 GV20 GV26'.split(' ');
const SKIP=['CV1','GV1','GV28'];                       // cannot be shown or tapped sensibly on the outside of the figure
const CUN=16.7/75;                                      // a standing body is 75 cun tall
const N=10;
let scope='core',type='find',lines=true,rounds=[],R=null;
const all=()=>E().points.filter(p=>!SKIP.includes(p.code)), pt=c=>E().points.find(p=>p.code===c), nm=p=>INFO[p.code][1];
const fine=p=>p.p.x>4.3||p.p.y<-7.2||p.p.y>6.5;          // hands, feet and head are judged more finely
/* what the person already knows: the average of the last three tries at each point */
const mastery=()=>{const m={};for(const r of rounds){let a=[];try{a=JSON.parse(r.r)}catch{}for(const[c,s]of a)(m[c]=m[c]||[]).push(s)}for(const c in m){const l=m[c].slice(-3);m[c]=l.reduce((x,y)=>x+y,0)/l.length}return m};
const weak=()=>{const m=mastery();return all().filter(p=>m[p.code]!=null&&m[p.code]<7).sort((a,b)=>m[a.code]-m[b.code])};
const pool=()=>scope==='core'?CORE.map(pt):scope==='all'?all():scope==='weak'?weak():all().filter(p=>p.k===scope);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const front=()=>{E().lock=0;E().auto=null;E().free=true;E().whole();E().go({yaw:.2,pitch:.05})};
const clear=()=>{App.closePoint(true);E().setInk([]);E().setPins([]);E().setMarks([]);E().near=null;E().lock=0};
const chip=(id,v,t,on)=>`<button class="btn sm" data-${id}="${v}" aria-pressed="${on}">${t}</button>`;

/* before a round */
function setup(){R=null;clear();const m=mastery(),P=pool(),w=weak().length,met=Object.keys(m).length,known=Object.values(m).filter(x=>x>=7).length;
  App.paint(by[scope]?EL[by[scope].el]:{c:'#ffd98a',bg:'#1f2a36'});
  $('qBox').innerHTML=`<fieldset class="field"><legend>How to play</legend><div class="row" style="gap:6px">${chip('t','find','Find it',type==='find')}${chip('t','name','Name it',type==='name')}${chip('t','mix','Mix',type==='mix')}</div><p class="soft">${{find:'You get a name. Tap the body where you think the point is.',name:'You see a point. Choose its name from four.',mix:'A bit of both.'}[type]}</p></fieldset>
  <div class="field"><label for="qScope">Which points</label><select id="qScope"><option value="core">${CORE.length} well-known points</option><option value="all">All points</option>${w?`<option value="weak">Points to work on (${w})</option>`:''}${LINES.map(o=>`<option value="${o.k}">${o.name}</option>`).join('')}</select></div>
  ${type==='name'?'':`<button class="btn sm" id="qLines" aria-pressed="${lines}" style="justify-self:start">Show channel lines</button>`}
  <div class="field sep"><h2>Your progress</h2>${met?`<p>${known} known, ${met-known} to work on, ${all().length-met} not met yet.</p><div class="qbars" role="img" aria-label="Scores of your last rounds: ${rounds.slice(-12).map(r=>r.score).join(', ')}">${rounds.slice(-12).map(r=>`<i style="height:${Math.max(4,r.score)}%"></i>`).join('')}</div><p class="small soft">Last ${Math.min(12,rounds.length)===1?'round':Math.min(12,rounds.length)+' rounds'}, out of 100. On the body, green dots are points you know, orange ones need work and grey ones are new.</p>`:'<p class="soft">Play a round and the points you know will turn green on the body.</p>'}</div>`;
  $('qScope').value=scope;$('qScope').onchange=e=>{scope=e.target.value;setup()};
  $('qBox').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{type=b.dataset.t;setup()});
  if($('qLines'))$('qLines').onclick=e=>{lines=!lines;e.currentTarget.setAttribute('aria-pressed',lines)};
  E().setMarks(P,{small:1,color:p=>m[p.code]==null?'#aeb4b8':m[p.code]>=7?'#7fe0a0':'#ff9a5c'});dock()}
function start(P){P=P||(scope==='weak'?weak().slice(0,N):shuffle(pool()).slice(0,N));if(!P.length)return;
  R={q:shuffle(P).map((p,i)=>({p,t:type==='mix'?(i%2?'name':'find'):type})),i:0,out:[]};ask()}

/* asking */
const cur=()=>R.q[R.i], head=()=>`<p class="soft">Question ${R.i+1} of ${R.q.length}. Score ${R.out.reduce((a,o)=>a+o.s,0)}</p>`;
function ask(){clear();const q=cur(),p=q.p;R.guess=null;R.done=false;R.hint=false;$('panel').scrollTop=0;
  if(q.t==='find'){App.paint({c:'#ffd98a',bg:'#1f2a36'});front();
    $('qBox').innerHTML=head()+`<div aria-live="polite"><p>Find</p><h2 class="qname">${p.code} ${nm(p)}</h2><p>${esc(p.eng)}</p></div><p id="qHintT" class="soft">Tap the body to place your pin. Drag to turn, and zoom in for small areas.</p>`}
  else{App.paint({c:'#ffd98a',bg:'#1f2a36'});fly(p,1);
    const near=E().points.filter(x=>x!==p&&!SKIP.includes(x.code)).sort((a,b)=>a.p.distanceTo(p.p)-b.p.distanceTo(p.p)).slice(0,9);q.o=q.o||shuffle([p,...shuffle(near).slice(0,3)]);
    $('qBox').innerHTML=head()+`<h2>Which point is this?</h2><div class="qopts">${q.o.map((x,i)=>`<button data-o="${i}"><b>${x.code}</b><span>${nm(x)}<small>${esc(x.eng)}</small></span></button>`).join('')}</div>`;
    $('qBox').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>choose(+b.dataset.o))}
  dock()}
const fly=(p,side,d=0,mid)=>{const v=E().facing(p,side),z=p.p.x>4.3||p.p.y<-7.2?5.6:p.p.y>6.5?5:p.p.x>2?4:3;E().auto=null;E().free=true;E().go({yaw:v.yaw,pitch:v.pitch,tgt:mid||v.tgt,zoom:d>.4?clamp(6/d,.9,z):z})};
const tap=h=>{if(!R||R.done||cur().t!=='find')return;R.guess=h;E().setPins([{p:h.p.clone().addScaledVector(h.n,.04),c:'#ffffff'}]);dock()};

/* answering */
function check(){const q=cur(),p=q.p;if(!R.guess)return;const g=R.guess.p,side=Math.abs(p.p.x)<.03?1:g.distanceTo(p.p)<=g.distanceTo(p.p.clone().setX(-p.p.x))?1:-1,T=p.p.clone();T.x*=side;const n=p.n.clone();n.x*=side;
  const raw=g.distanceTo(T),flip=R.guess.n.dot(n)<-.3&&raw<1.3,d=raw/CUN,lim=fine(p)?[.6,1.2,2.4,5]:[.9,1.9,3.8,8];
  let s=[10,7,4,1][lim.findIndex(x=>d<=x)]||0;if(flip)s=Math.min(s,1);if(R.hint)s=Math.ceil(s/2);
  const w=flip?'Right area, wrong side.':s===0?'Not this time.':d<=lim[0]?'Spot on.':d<=lim[1]?'Very close.':d<=lim[2]?'Close.':'In the right region.';
  settle(s,d);R.side=side;fly(p,side,raw,raw>.4?g.clone().add(T).multiplyScalar(.5).toArray():null);
  E().setInk(raw>.12?[{c:'#ffffff',w:.5,top:1,p:Array.from({length:9},(_,i)=>g.clone().lerp(T,i/8).toArray()).flat()}]:[]);E().setMarks([p],{names:true});
  result(w,`Your pin was ${d<.15?'right on the point':(d<10?d.toFixed(1):Math.round(d))+' cun away'}.`,s)}
function choose(i){if(R.done)return;const q=cur(),x=q.o[i],ok=x===q.p;settle(ok?10:0,null);E().setMarks([q.p],{names:true});
  $('qBox').querySelectorAll('[data-o]').forEach((b,j)=>{b.disabled=true;if(q.o[j]===q.p)b.classList.add('right');else if(j===i)b.classList.add('wrong')});
  result(ok?'Correct.':`It was ${q.p.code} ${nm(q.p)}.`,'',ok?10:0,true)}
const settle=(s,d)=>{R.done=true;R.out.push({p:cur().p,s,d,t:cur().t})};
function result(title,line,s,keep){const p=cur().p,o=by[p.k],html=`<div class="field sep" aria-live="polite" id="qRes"><h2>${title}</h2>${line?`<p>${line} <b>${s} of 10.</b></p>`:''}<p>${INFO[p.code][3]}</p><button class="link" id="qCard" style="justify-self:start">Read the full card</button></div>`;
  App.paint(EL[o.el]);
  if(keep)$('qBox').insertAdjacentHTML('beforeend',html);else $('qBox').innerHTML=head()+`<div><h2 class="qname">${p.code} ${nm(p)}</h2><p>${esc(p.eng)}</p></div>`+html;
  $('qCard').onclick=()=>App.openPoint(p.code,false);dock();if(innerWidth<=640)$('qRes').scrollIntoView({block:'nearest'})}
function skip(){if(R.done)return;const p=cur().p;settle(0,null);R.side=1;fly(p,1);E().setPins([]);E().setMarks([p],{names:true});result('Here it is.','',0,cur().t==='name')}
function hint(){R.hint=true;$('qHintT').textContent=INFO[cur().p.code][3]+' (A hint halves the score.)';$('qHintT').classList.remove('soft');dock()}
function next(){if(R.i<R.q.length-1){R.i++;ask()}else finish()}
function finish(){clear();const tot=Math.round(R.out.reduce((a,o)=>a+o.s,0)/R.out.length*10),miss=R.out.filter(o=>o.s<7),out=R.out;
  App.store.put('quiz',App.store.id(),{at:new Date().toISOString(),scope,type,score:tot,r:JSON.stringify(out.map(o=>[o.p.code,o.s,o.d==null?null:+o.d.toFixed(2)]))}).catch(()=>App.toast('This round could not be saved.'));
  App.paint({c:'#ffd98a',bg:'#1f2a36'});front();E().setMarks(out.map(o=>o.p),{color:p=>out.find(o=>o.p===p).s>=7?'#7fe0a0':'#ff9a5c'});R.over=true;
  $('qBox').innerHTML=`<div aria-live="polite"><p class="soft">Round finished</p><p class="qscore">${tot}<small> out of 100</small></p></div><ol class="qlist">${out.map((o,i)=>`<li><button data-c="${o.p.code}"><i style="background:${o.s>=7?'#7fe0a0':o.s?'#ffcf5c':'#ff8a6b'}"></i><b>${o.p.code}</b><span>${nm(o.p)}</span><small>${o.d!=null?(o.d<10?o.d.toFixed(1):Math.round(o.d))+' cun':o.s?'Correct':'Missed'}</small></button></li>`).join('')}</ol>`;
  $('qBox').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>App.openPoint(b.dataset.c,true));R.miss=miss.map(o=>o.p);dock();$('panel').scrollTop=0}

function dock(){const f=R&&!R.over&&cur().t==='find',B=(id,t,go,off)=>`<button class="btn${go?' go':''}" id="${id}" ${off?'disabled':''}>${t}</button>`;
  $('qDock').innerHTML=!R?B('qGo','Start',1,!pool().length):R.over?B('qAgain','New round',1)+(R.miss.length?B('qMiss',`Practise ${R.miss.length} missed`):'')+B('qEnd','Change quiz'):
   R.done?B('qNext',R.i<R.q.length-1?'Next':'See results',1)+B('qEnd','End quiz'):(f?B('qCheck','Check',1,!R.guess)+B('qTurn','Turn around')+B('qHint','Hint',0,R.hint):'')+B('qSkip','Show me')+B('qEnd','End quiz');
  const on={qGo:()=>start(),qAgain:()=>start(),qMiss:()=>start(R.miss),qEnd:setup,qNext:next,qCheck:check,qHint:hint,qSkip:skip,qTurn:()=>{E().free=true;E().whole();E().go({yaw:Math.cos(E().goal.yaw)>0?Math.PI:0,pitch:.05})}};
  for(const k in on)if($(k))$(k).onclick=on[k];
  document.body.classList.toggle('playing',!!R&&!R.over);
  E().onTap=R&&!R.over&&f&&!R.done?tap:null;$('stage').classList.toggle('aim',!!E().onTap)}
addEventListener('keydown',e=>{if(App.mode!=='quiz'||!R||e.metaKey||e.ctrlKey||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return;
  if(e.key==='Enter'){const b=$('qNext')||$('qCheck')||$('qAgain');if(b&&!b.disabled)b.click()}else if(/^[1-4]$/.test(e.key)&&!R.over&&!R.done&&cur().t==='name')choose(e.key-1)});
App.store.on('quiz',L=>{rounds=L.sort((a,b)=>a.at<b.at?-1:1);if(App.mode==='quiz'&&!R)setup()});
document.querySelectorAll('.pTabs button').forEach(b=>b.onclick=()=>App.go(b.dataset.v));
App.modes.quiz={tab:'points',get R(){return R},setup,start,tag:()=>'Traditional model',note:'Distances use the figure’s own cun, 75 to its full height. Positions are approximate, so this is practice, not an exam.',
 enter(){E().heatOn=0;E().ghost=.6;front();setup()},
 leave(){E().ghost=1;E().showCh=1;E().onTap=null;E().setPins([]);$('stage').classList.remove('aim');document.body.classList.remove('playing');R=null},
 frame(){const W=E().want,asking=R&&!R.over&&!R.done;E().showCh=asking&&(cur().t==='name'||!lines)?0:1;W.all=asking?(cur().t==='find'&&lines?.55:0):R&&!R.over?.1:.35;
  if(R&&!R.over){const p=cur().p;if(R.done){W.ch[p.k]={on:.5};W.rings={p:p.p,col:EL[by[p.k].el].c,one:1}}else if(cur().t==='name')W.rings={p:p.p,col:'#ffffff',one:1}}}};
}
