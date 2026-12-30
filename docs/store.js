// Entries, lessons and quiz results stay on this device.
{
const S=App.store={where:'browser',subs:{},cache:{journal:{},lessons:{},quiz:{}}};
const LK=n=>'qi:'+n, load=n=>{try{return JSON.parse(localStorage.getItem(LK(n)))||{}}catch{return{}}}, keep=(n,o)=>{try{localStorage.setItem(LK(n),JSON.stringify(o));return true}catch{return false}};
const tell=n=>(S.subs[n]||[]).forEach(f=>f(Object.entries(S.cache[n]).map(([id,d])=>({id,...d})),S.where));
S.on=(n,f)=>{(S.subs[n]=S.subs[n]||[]).push(f);tell(n)};
S.id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
S.put=async(n,id,d)=>{S.cache[n][id]=d;tell(n);const o=load(n);o[id]=d;if(!keep(n,o))throw new Error('This browser is not letting the page save')};
S.del=async(n,id)=>{delete S.cache[n][id];tell(n);const o=load(n);delete o[id];keep(n,o)};
for(const n of['journal','lessons','quiz'])S.cache[n]=load(n);
S.where='browser';for(const n of['journal','lessons','quiz'])tell(n);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch{}
let tt;App.toast=(m,ms=3200)=>{const e=App.$('toast');e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,ms)};
S.save=async(filename,data)=>{const blob=data instanceof Blob?data:new Blob([data],{type:filename.endsWith('.json')?'application/json':'text/plain'});
  // phones and tablets: the share sheet can save to Files or Photos
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare){const file=new File([blob],filename,{type:blob.type.split(';')[0]});if(navigator.canShare({files:[file]}))try{await navigator.share({files:[file]});return true}catch(e){if(e.name==='AbortError'){App.toast('Export cancelled.');return false}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true};
}
