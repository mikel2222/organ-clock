// "Get the app": one click where the browser can install it, plain steps where it can't. Out of the way once installed.
{
const $=id=>document.getElementById(id),btn=$('getBtn'),box=$('get'),ua=navigator.userAgent;
const inApp=location.protocol==='app:'||matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),iphone=/iPhone|iPod/.test(ua),android=/Android/.test(ua),windows=/Windows/.test(ua),mac=/Macintosh/.test(ua)&&!ipad,chrome=/Chrome\//.test(ua),safari=/Safari/.test(ua)&&!/Chrome|Edg|CriOS|FxiOS/.test(ua);
const FILE='Meridian-Organ-Clock-Setup.exe';
// The Windows installer: on GitHub Pages its address follows from the page's own. Anywhere else, put the address in the button's data-windows.
const gh=location.hostname.match(/^(.+)\.github\.io$/),repo=gh&&`${gh[1]}/${location.pathname.split('/')[1]||gh[1]+'.github.io'}`;
let ask=window.installAsk||null,setup=btn.dataset.windows||(repo?`https://github.com/${repo}/releases/latest/download/${FILE}`:'');
const steps=l=>`<ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol>`,SHARE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const installer=(main)=>setup?`<a class="btn${main?' go':''}" id="getSetup" href="${setup}" download>Download for Windows</a><p class="soft small" id="getAfter" hidden>When it has downloaded, open it. The app installs and starts by itself. If Windows shows a blue warning, choose More info, then Run anyway: it appears because this free app isn’t signed by a paid publisher.</p>`:'';
function draw(){let h;
  if(ask)h=`<button class="btn go" id="getGo">Install</button>`+(windows&&setup?`<div class="sep"><p class="soft">Prefer an ordinary Windows program?</p>${installer()}</div>`:'');
  else if(ipad||iphone)h=steps([`Tap Share ${SHARE} in your browser.`,'Tap Add to Home Screen.','Tap Add.']);
  else if(android)h=chrome?steps(['Open the browser’s menu.','Tap Add to Home screen, then Install.']):'<p>Open this page in Chrome, then tap this button again.</p>';
  else if(windows&&setup)h=installer(true);
  else if(mac&&safari)h=steps(['Open the File menu.','Choose Add to Dock.']);
  else h='<p>Open this page in Chrome or Edge, then click this button again.</p>';
  $('getWhat').innerHTML=`<p>It’s free, and it works without a connection.</p>${h}`;
  if($('getGo'))$('getGo').onclick=install;if($('getSetup'))$('getSetup').onclick=()=>$('getAfter').hidden=false}
const show=()=>{draw();if(!box.open)box.showModal()};
// the browser's own small "Install app?" box; if that is turned down, offer the other ways
async function install(){const a=ask;ask=null;try{await a.prompt();const r=await a.userChoice;if(r.outcome==='accepted')done();else if(!box.open&&windows&&setup)show();else if(box.open)box.close()}catch{show()}}
const done=()=>{if(btn.hidden)return;btn.hidden=true;if(box.open)box.close();App.toast(android?'Installing. Look for the glowing heart on your home screen.':'Installed. Look for the glowing heart icon.',6000)};
if(!inApp){btn.hidden=false;btn.onclick=()=>ask?install():show();$('getX').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};
  window.onInstallAsk=e=>{ask=e;if(box.open)draw()};addEventListener('appinstalled',done)}
}
