// Desktop window around the app. Everything it shows is in www/: it never needs a connection.
const {app,BrowserWindow,protocol,net,shell,Menu,session}=require('electron'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const ROOT=path.join(__dirname,'www'),HOME='app://organ-clock/index.html';
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.commandLine.appendSwitch('force_high_performance_gpu');
let win=null;
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
const seat=()=>path.join(app.getPath('userData'),'window.json');
const open=()=>{let w={width:1360,height:860};try{w={...w,...JSON.parse(fs.readFileSync(seat(),'utf8'))}}catch{}
  win=new BrowserWindow({width:w.width,height:w.height,minWidth:420,minHeight:560,backgroundColor:'#23292c',title:'Meridian Organ Clock',icon:path.join(ROOT,'icon-512.png'),show:false,autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false,spellcheck:false}});
  if(w.max)win.maximize();if(w.full)win.setFullScreen(true);win.once('ready-to-show',()=>win.show());
  win.on('close',()=>{const b=win.getNormalBounds();try{fs.writeFileSync(seat(),JSON.stringify({width:b.width,height:b.height,max:win.isMaximized(),full:win.isFullScreen()}))}catch{}});
  win.webContents.on('before-input-event',(e,i)=>{if(i.type!=='keyDown')return;if(i.key==='F11'||(i.alt&&i.key==='Enter')){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
  // links to the studies open in the normal browser; nothing else may leave the app
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return{action:'deny'}});
  win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('app://organ-clock/'))e.preventDefault()});
  win.loadURL(HOME)};
app.whenReady().then(()=>{Menu.setApplicationMenu(null);
  protocol.handle('app',r=>{const f=path.normalize(path.join(ROOT,decodeURIComponent(new URL(r.url).pathname)));return f.startsWith(ROOT+path.sep)?net.fetch(pathToFileURL(f).toString()):new Response('Not found',{status:404})});
  session.defaultSession.setPermissionRequestHandler((w,p,ok)=>ok(p==='persistent-storage'||p==='fullscreen'));
  open()});
app.on('window-all-closed',()=>app.quit());
