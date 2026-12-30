// The Simulate mode's engine: a small teaching model of the traditional theory. It is not physiology and predicts nothing about a person.
// Each organ has a level d (0 is balanced, below is deficient, above is excess) and a lean h (above 0 is heat, below is cold).
{
const make=({ORG,by,PAIR,SEQ,step})=>{
const n=12, idx=k=>by[k].i, same=(el,pol)=>ORG.find(o=>o.el===el&&o.pol===pol&&o.k!=='PC'&&o.k!=='TE').i;
const R=ORG.map((o,i)=>({mother:same(step(o.el,-1),o.pol),child:same(step(o.el,1),o.pol),ctl:same(step(o.el,-2),o.pol),ctd:same(step(o.el,2),o.pol),pair:idx(PAIR[o.k]),prev:(i+11)%12,next:(i+1)%12}));
const G={gen:.42,drain:.2,ctl:.4,pair:.3,circuit:.55,own:.7};
const S={R,d:new Float64Array(n),h:new Float64Array(n),flow:new Float64Array(n).fill(1),faults:[],helped:false,log:[],seen:{},t:0};
const L=i=>'the '+ORG[i].name, cap=s=>s[0].toUpperCase()+s.slice(1);
S.reset=()=>{S.d.fill(0);S.h.fill(0);S.flow.fill(1);S.log=[];S.seen={};S.t=0;S.helped=false};
function inputs(){const u=new Float64Array(n),uh=new Float64Array(n),f=new Float64Array(n).fill(1);
  for(const x of S.faults){const i=x.i,s=x.sev,k=S.helped?.3:1;
    if(x.type==='stagnation')f[i]=Math.min(f[i],1-.75*s*k);
    if(x.type==='interrupted')f[i]=Math.min(f[i],1-s*k);
    if(x.type==='deficiency'){u[i]-=.85*s*(S.helped?.45:1);if(S.helped)u[R[i].mother]+=.3*s}
    if(x.type==='excess'){u[i]+=.85*s*(S.helped?.45:1);if(S.helped)u[R[i].child]-=.3*s}
    if(x.type==='yin'){u[i]-=.4*s*k;uh[i]+=.8*s*k}
    if(x.type==='yang'){u[i]-=.4*s*k;uh[i]-=.8*s*k}}
  return{u,uh,f}}
S.causes=i=>{const r=R[i],d=S.d,c=[],{u}=inputs();
  c.push(['fault',u[i]]);
  if(S.flow[i]<1)c.push(['held',(1-S.flow[i])*G.own]);
  c.push(['mother',G.gen*d[r.mother],r.mother]);
  if(d[r.child]<0)c.push(['child',G.drain*d[r.child],r.child]);
  c.push(['ctl',-G.ctl*d[r.ctl],r.ctl]);
  c.push(['pair',G.pair*d[r.pair],r.pair]);
  if(S.flow[r.prev]<1)c.push(['circuit',-(1-S.flow[r.prev])*G.circuit,r.prev]);
  return c};
S.heat=i=>{const r=R[i],{uh}=inputs(),c=[['fault',uh[i]]];
  if(S.flow[i]<1)c.push(['held',.5*(1-S.flow[i])]);
  if(S.d[i]>.3)c.push(['excess',.7*(S.d[i]-.3)]);
  c.push(['mother',.42*S.h[r.mother],r.mother]);c.push(['pair',.3*S.h[r.pair],r.pair]);
  if(ORG[i].k==='HT')c.push(['axis',.45*S.h[idx('KI')],idx('KI')]);
  return c};
const say={
 mother:(i,j,up)=>up?`${L(j)} is over-full and passes its excess to ${L(i)}, its child in the generating cycle.`:`${L(j)} is too weak to feed ${L(i)}, its child in the generating cycle.`,
 child:(i,j)=>`${L(j)} is depleted and draws on ${L(i)}, its mother in the generating cycle.`,
 ctl:(i,j,up)=>up?`${L(j)} is too weak to keep ${L(i)} in check, so ${L(i)} rises.`:`${L(j)} overacts on ${L(i)}: normal control turns into suppression.`,
 pair:(i,j,up)=>`${L(j)} and ${L(i)} are a yin–yang pair, so the ${up?'excess':'weakness'} is shared.`,
 circuit:(i,j)=>`${L(i)} follows ${L(j)} in the daily circuit, and less qi is getting through.`,
 held:i=>`Qi cannot move on from ${L(i)}, so it gathers there.`};
const hot={held:i=>`Qi held in ${L(i)} for long enough is said to turn to heat.`,excess:i=>`The excess in ${L(i)} shows as heat.`,
 mother:(i,j,up)=>up?`${ORG[j].k==='KI'&&ORG[i].k==='LR'?'Kidney yin no longer anchors the Liver, so Liver yang rises.':`Heat in ${L(j)} passes to its child, ${L(i)}.`}`:`Cold in ${L(j)} reaches its child, ${L(i)}.`,
 pair:(i,j,up)=>`${up?'Heat':'Cold'} moves between the paired organs ${L(j)} and ${L(i)}.`,
 axis:(i,j,up)=>up?'Kidney water no longer rises to cool the Heart, so the Heart heats up.':'Kidney fire no longer warms the Heart.'};
const top=(c,up)=>c.filter(x=>x[0]!=='fault'&&(up?x[1]>0:x[1]<0)).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];
S.step=dt=>{const {f}=inputs(),nd=[],nh=[];
  for(let i=0;i<n;i++){S.flow[i]+=(f[i]-S.flow[i])*Math.min(1,dt/.8);
    nd[i]=S.d[i]+(Math.tanh(S.causes(i).reduce((a,c)=>a+c[1],0))-S.d[i])*dt/3;
    nh[i]=S.h[i]+(Math.tanh(S.heat(i).reduce((a,c)=>a+c[1],0))-S.h[i])*dt/5}
  S.d.set(nd);S.h.set(nh);S.t+=dt;
  for(let i=0;i<n;i++){const own=S.faults.some(x=>x.i===i);
    for(const[key,v,lim,src,txt]of[['d',S.d[i],.13,S.causes,say],['h',S.h[i],.16,S.heat,hot]]){const up=v>0,id=key+i+(up?'+':'-');
      if(Math.abs(v)>lim&&!S.seen[id]){const c=top(src(i),up);S.seen[id]=1;delete S.seen[key+i+(up?'-':'+')];
        if(c&&(!own||c[0]==='held'||key==='h'&&c[0]==='excess'))S.log.push({t:S.t,i,j:c[2],key,up,rule:c[0],text:cap(txt[c[0]](i,c[2],up))})}}}};
return S};
if(typeof module!=='undefined')module.exports=make;else App.makeModel=make;
}
