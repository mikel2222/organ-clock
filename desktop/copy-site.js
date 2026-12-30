// The Windows app shows the same files as the website.
const fs=require('fs'),path=require('path'),from=path.join(__dirname,'../docs'),to=path.join(__dirname,'app/www');
fs.rmSync(to,{recursive:true,force:true});fs.cpSync(from,to,{recursive:true,filter:f=>!/(sw\.js|\.nojekyll|manifest\.webmanifest|shot-[a-z]+\.jpg)$/.test(f)});
const page=path.join(to,'index.html');fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace('<link rel="manifest" href="manifest.webmanifest">',''));
