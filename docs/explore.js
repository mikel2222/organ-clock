// Explore: choose an element, organ or channel and watch its traditional relationships travel through the body.
{
const {$,ORG,EL,SEQ,step,SHENG,KE,by,PAIR,SIX,inEl}=App;
const REL={sheng:'Generating cycle 生',ke:'Controlling cycle 克',cheng:'Overacting: control in excess 乘',wu:'Insulting: control reversed 侮',yy:'Yin and yang pair 陰陽',six:'Hand and foot partner',clock:'Opposite hour on the clock'};
let el='Wood',org='LR',rel='sheng',run=true,snd=false,close=true,t=0,lit=-1,ac=null;
$('xRel').innerHTML=Object.entries(REL).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
const P=e=>{const a=(SEQ.indexOf(e)-1)*72*Math.PI/180;return[Math.sin(a)*112,-Math.cos(a)*112]};      // Fire at the top
const yin=e=>e==='Fire'?'HT':inEl(e).find(o=>o.pol==='Yin').k, yang=e=>e==='Fire'?'SI':inEl(e).find(o=>o.pol==='Yang').k;
const the=k=>'the '+by[k].name, low=s=>s[0].toLowerCase()+s.slice(1);
const lerp=(a,b,z)=>[a[0]+(b[0]-a[0])*z,a[1]+(b[1]-a[1])*z];
/* each relation is a list of beats; a beat lights organs and draws links from the beat before */
function beats(){const pol=by[org].pol==='Yin'?yin:yang,n=k=>({el:by[k].el,org:[k],from:null});
  if(rel==='sheng'||rel==='ke'){const s=rel==='sheng'?1:2;return[0,1,2,3,4,5].map(i=>{const e=step(el,i*s),p=step(el,(i-1)*s);return{el:e,org:[i?pol(e):org],from:i?{el:p,org:i===1?org:pol(p)}:null}})}
  if(rel==='cheng'){const e=step(el,2);return[n(org),{el:e,org:[pol(e)],from:{el,org},hard:1}]}
  if(rel==='wu'){const e=step(el,-2);return[n(org),{el:e,org:[pol(e)],from:{el,org},hard:1}]}
  const q=rel==='yy'?PAIR[org]:rel==='six'?SIX[org]:ORG[(by[org].i+6)%12].k;return[n(org),{el:by[q].el,org:[q],from:{el,org}},{el,org:[org],from:{el:by[q].el,org:q}}]}
let B=beats();
function words(){const c=step(el,1),m=step(el,-1),k=step(el,2),k2=step(el,-2),o=by[org],pol=o.pol==='Yin'?yin:yang,x=(a,b)=>`<p>${a}</p><p class="soft">${b}</p>`;
  if(rel==='sheng')return x(`${SHENG[el]}. The ${o.name} is called the mother of ${the(pol(c))}, and the child of ${the(pol(m))}.`,'If the mother is deficient, the child goes unfed. If the child is depleted, it draws on the mother.');
  if(rel==='ke')return x(`${KE[el]}. The ${o.name} keeps ${the(pol(k))} in check, and is itself checked by ${the(pol(k2))}.`,'In health this restraint is what stops any one element from running away.');
  if(rel==='cheng')return x(`When ${el} is in excess, or ${k} is deficient, ${el} presses too hard on ${k}: ${the(org)} overacts on ${the(pol(k))}.`,'The controlling cycle still runs in its usual direction, but it suppresses where it should only restrain.');
  if(rel==='wu')return x(`${k2} should control ${el}. When ${el} is in excess, or ${k2} is deficient, ${el} turns on its controller: ${the(org)} insults ${the(pol(k2))}.`,'This is the controlling cycle running backwards.');
  if(rel==='yy')return x(`The ${o.name} (${o.pol.toLowerCase()}) and the ${by[PAIR[org]].name} (${by[PAIR[org]].pol.toLowerCase()}) are the two faces of ${o.el}. Their channels join at the hands or feet.`,'Yin organs store; yang organs receive, move and empty. Imbalance in one is expected to show in the other.');
  if(rel==='six')return x(`${o.ch} and ${by[SIX[org]].ch} share a name, one channel on the arm and one on the leg, so ${the(org)} and ${the(SIX[org])} are treated as partners.`,'A point on the hand may be chosen to affect the foot channel of the same name, and the reverse.');
  const q=ORG[(o.i+6)%12];return x(`The ${o.name} and the ${q.name} peak twelve hours apart, so when one is at its fullest the other is at its lowest.`,'This is the midday–midnight relationship.')}
function wheel(){const seg=(a,b,s,lw,id,c)=>{const p=P(a),q=P(b),d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=36/d;if(s==='arc'){const mx=(p[0]+q[0])*.68,my=(p[1]+q[1])*.68,A=lerp(p,[mx,my],.42),Z=lerp(q,[mx,my],.46);return`<path data-l="${id}" d="M${A} Q${mx} ${my} ${Z}" fill="none" stroke="${c}" stroke-width="${lw}" marker-end="url(#ah)"/>`}const A=lerp(p,q,u),Z=lerp(q,p,u+.04);return`<path data-l="${id}" d="M${A} L${Z}" fill="none" stroke="${c}" stroke-width="${lw}" marker-end="url(#ah)"/>`};
  const dim='rgba(246,241,230,.3)';
  $('wheel').innerHTML=`<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d3ccbd"/></marker></defs>`+
   SEQ.map(e=>seg(e,step(e,1),'arc',2.5,'s'+e,dim)).join('')+SEQ.map(e=>seg(e,step(e,2),'line',1.6,'k'+e,dim)).join('')+
   SEQ.map(e=>{const[x,y]=P(e);return`<g role="button" tabindex="0" data-e="${e}" aria-label="${e}" transform="translate(${x} ${y})"><circle r="38" fill="transparent"/><circle class="disc" r="28" fill="${EL[e].c}"/><text class="gl" y="11" lang="zh-Hant">${EL[e].han}</text><text y="${y<-90?-36:47}" font-size="16" font-weight="500">${e}</text></g>`}).join('');
  $('wheel').querySelectorAll('g[data-e]').forEach(g=>{g.onclick=()=>pick(g.dataset.e);g.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick(g.dataset.e)}}})}
const tone=e=>{if(!snd||!ac)return;const T=ac.currentTime,f=EL[e].hz;for(const[m,g,d]of[[1,.16,2.4],[2.01,.05,1.4],[3.02,.02,.8],[.5,.07,2.8]]){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f*m;o.type='sine';a.gain.setValueAtTime(0,T);a.gain.linearRampToValueAtTime(g,T+.012);a.gain.exponentialRampToValueAtTime(.0001,T+d);o.connect(a).connect(ac.destination);o.start(T);o.stop(T+d+.05)}};
const strip=()=>[...$('xStrip').children].forEach(b=>b.classList.toggle('on',b.dataset.k===org));
$('xStrip').innerHTML=ORG.map(o=>`<button style="--c:${EL[o.el].c}" data-k="${o.k}" aria-label="${o.name}">${App.cell(o,`<small>${o.pol}</small>`)}</button>`).join('');
$('xStrip').onclick=e=>{const b=e.target.closest('button');if(b)pick(by[b.dataset.k].el,b.dataset.k)};
function pick(e,k){el=e;org=k||yin(e);show();App.E&&(App.E.free=false)}
function show(){B=beats();t=0;lit=-1;const v=EL[el];if(App.mode==='explore'){App.paint(v);App.E.auto=close?.12:by[org].turn}strip();$('xText').innerHTML=words();$('xName').textContent=`${el} ${v.han}`;
  $('xFacts').innerHTML=[['Season',v.season],['Climate',v.climate],['Colour',v.colour],['Note',v.note],['Voice',v.voice],['Emotion',v.emotion],['Taste',v.taste],['Sense',v.sense],['Tissue',v.tissue],['Direction',v.dir],['Growth',v.phase],['Organs',inEl(el).map(o=>o.name).join(', ')]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
$('xRel').onchange=e=>{rel=e.target.value;show()};
$('xPlay').onclick=e=>{run=!run;e.currentTarget.textContent=run?'Pause':'Play'};
$('xSound').onclick=e=>{snd=!snd;e.currentTarget.setAttribute('aria-pressed',snd);if(snd){ac=ac||new(window.AudioContext||webkitAudioContext);ac.resume();tone(el)}};
$('xClose').onclick=e=>{close=!close;e.currentTarget.setAttribute('aria-pressed',close);App.E.free=false;App.E.auto=close?.12:by[org].turn;close?App.E.torso():App.E.whole()};
wheel();show();
App.modes.explore={tag:()=>'Traditional model',note:'Correspondences follow common five-element teaching. Schools differ on some of them.',
 pick,rel(r){rel=$('xRel').value=r;show()},
 enter(){App.E.heatOn=0;show();close?App.E.torso():App.E.whole()},
 frame(dt){const W=App.E.want,D=1.7,len=B.length*D+1.4;if(run)t=(t+dt)%len;const now=App.still?B.length-1:Math.min(B.length-1,Math.floor(t/D));
  if(now!==lit){lit=now;const b=B[now];if(!App.still)tone(b.el);
    const on=new Set;for(let i=1;i<=now;i++){const f=B[i].from.el,e=B[i].el;if(rel==='sheng')on.add('s'+f);if(rel==='ke'||rel==='cheng')on.add('k'+f);if(rel==='wu')on.add('k'+e)}
    $('wheel').querySelectorAll('[data-l]').forEach(p=>{const h=on.has(p.dataset.l);p.setAttribute('stroke',h?(rel==='wu'?'#ff9c8a':EL[p.dataset.l.slice(1)].c):'rgba(246,241,230,.3)');p.setAttribute('stroke-width',h?4.5:p.dataset.l[0]==='s'?2.5:1.6)});
    const seen=new Set(B.slice(0,now+1).map(x=>x.el));$('wheel').querySelectorAll('g[data-e]').forEach(g=>{g.querySelector('.disc').setAttribute('opacity',seen.has(g.dataset.e)||g.dataset.e===el?1:.5);g.querySelector('.disc').setAttribute('r',g.dataset.e===b.el?33:28)})}
  B.forEach((b,i)=>{if(i>now)return;const age=App.still?0:t-i*D,peak=i===now?1:Math.max(.38,1-age*.22),weak=rel==='cheng'||rel==='wu';
    for(const k of b.org){const victim=weak&&i===1,w=victim?.4+.15*Math.sin(t*9):peak;if(!W.org[k]||W.org[k].on<w)W.org[k]={on:w,col:victim?'#9aa7b8':EL[b.el].c};if(!W.ch[k]||W.ch[k].on<w*.7)W.ch[k]={on:close&&k!==org?0:w*(victim?.25:.7),flow:victim?.35:1}}
    if(b.from)W.links.push({a:b.from.org,b:b.org[0],col:EL[b.from.el].c,on:(i===now?1:.45)*(b.hard?1.3:1),flow:b.hard?2.1:1})})}};
}
