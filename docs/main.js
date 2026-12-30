{
const {$,modes}=App, names=['clock','dog','points','quiz','reflect','explore','simulate','demonstrate'];
App.mode=null;
App.paint=e=>{const E=App.E;E.bg=e.bg;E.accent=e.c;document.documentElement.style.setProperty('--qi',e.c);document.documentElement.style.setProperty('--bg',e.bg)};
App.label=()=>{const m=modes[App.mode];$('tag').textContent=m.tag();$('note').textContent=m.note||''};
// the part of the screen the figure may use
const small=matchMedia('(max-width:640px) and (max-aspect-ratio:13/10)'),side=matchMedia('(min-aspect-ratio:13/10) and (max-height:500px)');
App.free=()=>{if(side.matches){const s=$('panel').getBoundingClientRect().width;document.documentElement.style.setProperty('--dock','0px');return{l:s,r:0,t:10,b:10}}
  const phone=small.matches,dock=$('dock').offsetHeight,pan=$('panel').getBoundingClientRect();document.documentElement.style.setProperty('--dockh',dock+'px');document.documentElement.style.setProperty('--dock',(phone&&App.mode!=='clock'?dock+pan.height:dock)+'px');
  const c=$('card'),open=!c.hidden;
  if(!phone)return{l:pan.width,r:innerWidth>1000?(open?352:App.mode==='simulate'?290:0):0,t:58,b:dock+4};
  if(open)return{l:0,r:0,t:50,b:dock+c.offsetHeight+6};
  return App.mode==='clock'?{l:0,r:0,t:46+$('clockTop').offsetHeight+8,b:dock+6}:{l:0,r:0,t:50,b:dock+pan.height+6}};
App.go=name=>{if(!modes[name])name='clock';if(App.mode===name)return;if(App.mode)App.closePoint(true);const old=modes[App.mode];if(old&&old.leave)old.leave();
  const E=App.E;App.mode=name;document.body.dataset.mode=name;E.tool=null;E.onTap=null;E.near=null;E.auto=null;E.free=false;E.setInk([]);E.setMarks([]);$('stage').classList.remove('paint');$('caption').hidden=true;$('dogBtn').setAttribute('aria-label',name==='dog'?'Back to the human figure':'Visit Mochi the dog');
  document.querySelectorAll('section[data-mode],#dock>[data-mode]').forEach(x=>x.hidden=x.dataset.mode!==name);
  document.querySelectorAll('nav button').forEach(b=>b.dataset.go===(modes[name].tab||name)?(b.setAttribute('aria-current','page'),b.scrollIntoView({block:'nearest',inline:'center'})):b.removeAttribute('aria-current'));
  $('panel').scrollTop=0;modes[name].enter();App.label();
  if(location.hash.slice(1)!==name&&!(name==='clock'&&!location.hash))try{history.replaceState(null,'','#'+name)}catch{location.hash=name}};
App.frame=(dt,t)=>modes[App.mode].frame&&modes[App.mode].frame(dt,t);
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>App.go(b.dataset.go));
document.querySelectorAll('.fold').forEach(b=>b.onclick=()=>{const s=$('panel').classList.toggle('shut');document.querySelectorAll('.fold').forEach(x=>x.textContent=s?'Show':'Hide')});
let before='clock';$('dogBtn').onclick=()=>{if(App.mode==='dog')App.go(before);else{before=App.mode;App.go('dog')}};
addEventListener('hashchange',()=>App.go(location.hash.slice(1)));
try{App.startEngine();App.go(names.includes(location.hash.slice(1))?location.hash.slice(1):'clock');App.E.run()}
catch(e){console.error(e);$('stage').innerHTML='<p id="load">This figure needs WebGL, which this browser has switched off.</p>'}
}
