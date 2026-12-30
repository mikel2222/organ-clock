// The 3D stage. Modes never touch three.js objects: each frame they fill in E.want (what should glow, flow and link) and the engine eases towards it.
App.startEngine=(cfg={})=>{
const {ORG,LINES,by,EL,still,$}=App, INFO=cfg.info||App.INFO, D=cfg.data||window.QI_DATA, stage=$(cfg.stage||'stage'), HALF=cfg.half||[8.8,5.7], HOME=cfg.home||[0,.15,.3], CLOSE=cfg.close||{zoom:2.6,tgt:[0,3.1,.3]}, tapPoint=c=>(cfg.onPoint||App.openPoint)(c), TAU=Math.PI*2, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
THREE.ColorManagement.enabled=false;
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.outputColorSpace=THREE.LinearSRGBColorSpace;
const cv=R.domElement;cv.setAttribute('role','img');cv.setAttribute('aria-label',cfg.label||'Transparent human figure');stage.replaceChildren(cv);
const S=new THREE.Scene,bg=new THREE.Color('#23292c');S.background=bg;
const cam=new THREE.PerspectiveCamera(26,1,1,120), V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
const E={T:0,bg:'#23292c',accent:'#eef1ee',lens:0,heatOn:1,showCh:1,ghost:1,ph:{},W:0,H:0,force:null,cv,R};
const T={value:0},accent=C(E.accent),ink=C('#f3ead8'),tmp=C(),lensU={value:0},baseU={value:1},ghostU={value:1};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const geo=o=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(o.v)),v=>v/D.q),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(o.i)),1));g.computeVertexNormals();return g};
const VS=`varying vec3 n,v,w;void main(){w=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`;
const HEAD=`varying vec3 n,v,w;uniform vec3 c,q,nat;uniform float on,t,lens,ghost;void main(){vec3 N=normalize(n),E=normalize(v);float f=1.-abs(dot(N,E));float l=clamp(dot(N,normalize(vec3(-.45,.7,.55))),0.,1.);`;
const glass=(u,fs,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:u,vertexShader:VS,fragmentShader:HEAD+fs+'}',transparent:true,depthWrite:false},o));
const add=(g,m,r)=>{const x=new THREE.Mesh(g,m);x.renderOrder=r;x.frustumCulled=false;S.add(x);return x};
const fur=cfg.coat?App.makeCoat({S,D,T,phone:innerWidth<=640||matchMedia('(pointer:coarse)').matches}):null;if(fur){fur.mesh.renderOrder=-.5;E.fur=fur;E.coat=1}
const depth=()=>new THREE.MeshBasicMaterial({colorWrite:false,transparent:true});

/* organs */
const orgs={};
for(const o of ORG){const g=geo(D.organs[o.k]),ghost=o.k==='TE'||o.k==='PC',u={c:{value:C(EL[o.el].c).lerp(ink,.55)},nat:{value:C(o.nat)},q:{value:C(EL[o.el].c)},on:{value:0},t:T,lens:lensU,ghost:ghostU};
  if(!ghost){add(g,depth(),0);add(g,glass(u,`vec3 a=c*(.42+.6*l+.35*pow(f,2.));vec3 b=nat*(.38+.75*l)+.22*pow(f,3.);gl_FragColor=vec4(mix(a,b,lens),mix((.17+.34*pow(f,1.6))*ghost,.93,lens));`,{depthFunc:THREE.LessEqualDepth}),1)}
  const glow=add(g,glass({...u,c:{value:ink}},`float s=.5+.5*sin(w.y*5.-t*2.2+sin(w.x*4.+t)*1.3+w.z*3.);float a=${o.k==='TE'?'.05+.42*pow(f,2.2)+.1*s':'.2+.75*pow(f,1.7)+.24*s*s+.14*l'};gl_FragColor=vec4(mix(q,vec3(1.),.35*pow(f,3.))*a*on*(1.-lens*.8),1.);`,{blending:THREE.AdditiveBlending,depthTest:false}),2);
  orgs[o.k]={g,u,glow,c:V(...D.organs[o.k].c)}}
E.organPos=k=>orgs[k].c;

const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const pool=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:accent,transparent:true,depthTest:false,depthWrite:false,opacity:.1}));pool.renderOrder=-1;pool.scale.set(26,30,1);S.add(pool);

/* body: a clean glass shell that can also carry a painted sensation map */
const body=geo(D.body),nv=body.attributes.position.count,heat=new Float32Array(nv*4);body.setAttribute('heat',new THREE.BufferAttribute(heat,4));
const wagU=fur?fur.u.wag:{value:0},jawU=fur?fur.u.jaw:{value:0},coatU=fur?fur.u.coat:{value:0},WAG=fur?fur.WAG:'vec3 rig(vec3 p,float w){return p;}';if(fur)body.setAttribute('tw',new THREE.BufferAttribute(new Uint8Array(bytes(D.body.w)),1,true));
const pre=add(body,new THREE.ShaderMaterial({uniforms:{wag:wagU,jaw:jawU},colorWrite:false,transparent:true,vertexShader:`attribute float tw;${WAG}void main(){gl_Position=projectionMatrix*(modelViewMatrix*vec4(rig(position,tw),1.));}`,fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}),5);pre.onBeforeRender=()=>R.clearDepth();
const heatU={value:1};
const skin=add(body,new THREE.ShaderMaterial({uniforms:{c:{value:ink},q:{value:accent},hk:heatU,wag:wagU,jaw:jawU,coat:coatU},transparent:true,depthWrite:false,depthFunc:THREE.LessEqualDepth,
  vertexShader:`attribute vec4 heat;attribute float tw;varying vec4 hh;varying vec3 n,v;${WAG}void main(){hh=heat;vec4 p=modelViewMatrix*vec4(rig(position,tw),1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec4 hh;varying vec3 n,v;uniform vec3 c,q;uniform float hk,coat;void main(){vec3 N=normalize(n),E=normalize(v);float f=1.-abs(dot(N,E));float l=clamp(dot(N,normalize(vec3(-.45,.7,.55))),0.,1.);float r=pow(f,2.4);vec4 g=vec4(mix(c,q,.3)*(.62+.5*l+.3*r),.055+.1*l*l+.62*r);float h=clamp(hh.a*hk,0.,1.);vec3 hc=hh.rgb/max(hh.a,.001);gl_FragColor=vec4(mix(g.rgb,hc*(.72+.5*l+.25*r),h),max(g.a,h*.86)*(1.-coat));}`}),6);
// marks: [{p:[x,y,z], r, c:[r,g,b], w}]
E.near3=p=>{const P=body.attributes.position.array;let b=1e9,k=0;for(let i=0;i<nv;i++){const d=(P[i*3]-p[0])**2+(P[i*3+1]-p[1])**2+(P[i*3+2]-p[2])**2;if(d<b){b=d;k=i}}return[P[k*3],P[k*3+1],P[k*3+2]].map(v=>+v.toFixed(2))};
E.setHeat=(marks,even)=>{heat.fill(0);const P=body.attributes.position.array;
  for(const m of marks){const mr=m.r*(even?1.5:1),r2=mr*mr*2.2,k=1/(mr*mr*.45);for(let i=0;i<nv;i++){const x=P[i*3]-m.p[0],y=P[i*3+1]-m.p[1],z=P[i*3+2]-m.p[2],d=x*x+y*y+z*z;if(d<r2){const w=m.w*Math.exp(-d*k),j=i*4;heat[j]+=m.c[0]*w;heat[j+1]+=m.c[1]*w;heat[j+2]+=m.c[2]*w;heat[j+3]+=w}}}
  let top=0;if(even)for(let j=3;j<nv*4;j+=4)top=Math.max(top,heat[j]);const gain=even&&top?2.2/top:1;
  for(let j=0;j<nv*4;j+=4){const a=heat[j+3];if(a>0){const b=1-Math.exp(-a*1.5*gain),s=b/a;heat[j]*=s;heat[j+1]*=s;heat[j+2]*=s;heat[j+3]=b}}
  body.attributes.heat.needsUpdate=true};

/* channels. blk = where along the channel (0 to 1) flow is obstructed, hold = how much */
const furU=coatU,CV=`attribute vec3 off;uniform float fur;varying float u;varying vec3 n,v;void main(){u=uv.x;vec4 p=modelViewMatrix*vec4(position+off*fur,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`;
const CF=`varying float u;varying vec3 n,v;uniform vec3 c;uniform float on,all,head,len,ph,k,br,blk,hold,base;void main(){float full=max(br,step(1.5,head));float d=(u-head)*len;float past=full>.5?1.:smoothstep(.12,-.12,d);float w=fract(u*len*.55-ph*.55);w=pow(w,5.)*smoothstep(1.,.94,w);float g=full>.5?0.:exp(-d*d*5.)+.55*exp(-abs(min(d,0.))*1.5)*past;float bd=(u-blk)*len;float cut=br>.5?1.:1.-hold*smoothstep(-.05,.12,bd);float pile=br>.5?0.:hold*exp(-abs(min(bd,0.))*.9)*step(bd,.05);float a=.05*base+.28*all+on*((.2+past*.36+w*(.35+.65*past)+g*1.3)*cut+pile*.8);float e=.55+.45*abs(dot(normalize(n),normalize(v)));vec3 q=mix(c,vec3(1.),clamp(on*(g*.8+w*.35*past)*cut,0.,.85));gl_FragColor=vec4(q*a*e*k,1.);}`;
const V3=a=>{const r=[];for(let i=0;i<a.length;i+=3)r.push(V(a[i],a[i+1],a[i+2]));return r};
const at=(P,u,out)=>{const x=clamp(u,0,1)*(P.length-1),i=Math.min(x|0,P.length-2);return out.lerpVectors(P[i],P[i+1],x-i)};
const cmat=(u,near)=>new THREE.ShaderMaterial({uniforms:{fur:furU,...u,k:{value:near?1:.2}},vertexShader:CV,fragmentShader:CF,transparent:true,depthWrite:false,depthTest:!!near,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const CH={};E.points=[];const chG=new THREE.Group;S.add(chG);
for(const o of LINES){const m=D.mer[o.k],path=V3(m.path),u={c:{value:C(EL[o.el].c)},on:{value:0},all:{value:0},head:{value:2},ph:{value:0},blk:{value:.5},hold:{value:0},base:baseU};
  const off=m.off?V3(m.off):null;CH[o.k]={path,u,len:m.len,at:m.at,off};
  const bare=s=>s.normalize('NFD').replace(/[\u0300-\u036f']/g,'');m.pts.filter(p=>INFO[p[0]]).forEach(p=>E.points.push({code:p[0],pin:bare(INFO[p[0]][1]),eng:INFO[p[0]][2],u:p[1],k:o.k,p:V(p[2],p[3],p[4]),...(m.off?{base:V(p[2],p[3],p[4]),off:V(p[5],p[6],p[7])}:{})}));   // u is -1 for points on a side branch
  [path,...m.br.map(V3)].forEach((p,j)=>{const L=j?p.length*.075:m.len,g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),p.length*2,j?.016:.024,6);
    if(off&&!j){const n=g.attributes.position.count,a=new Float32Array(n*3),t=V();for(let i=0;i<n;i++){at(off,g.attributes.uv.getX(i),t);a[i*3]=t.x;a[i*3+1]=t.y;a[i*3+2]=t.z}g.setAttribute('off',new THREE.BufferAttribute(a,3))}
    for(const s of o.extra?[1]:[1,-1])for(const near of[0,1]){const x=add(g,cmat({...u,len:{value:L},br:{value:j?1:0}},near),near?7:4);x.scale.x=s;chG.add(x)}})}
{const P=body.attributes.position,Nn=body.attributes.normal;for(const q of E.points){let bd=1e9,k=0;for(let i=0;i<nv;i++){const d=(P.getX(i)-q.p.x)**2+(P.getY(i)-q.p.y)**2+(P.getZ(i)-q.p.z)**2;if(d<bd){bd=d;k=i}}q.n=V(Nn.getX(k),Nn.getY(k),Nn.getZ(k))}}
E.facing=(q,side)=>{if(!q.view){let best=-9;const o=q.p.clone().addScaledVector(q.n,.06),d=V();for(const p of[0,.35,-.35,.8,-.8])for(let i=0;i<24;i++){const y=i/24*TAU;d.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));const s=d.dot(q.n)-Math.abs(p)*.22;if(s<=best||s<.05)continue;ray.set(o,d);ray.far=30;if(!ray.intersectObject(skin).length){best=s;q.view={yaw:y,pitch:p}}}q.view=q.view||{yaw:Math.atan2(q.n.x,q.n.z),pitch:0}}
  if(side)mside=side;E.lock=mside;return{yaw:mside*q.view.yaw,pitch:q.view.pitch,tgt:[q.p.x*mside,q.p.y,q.p.z]}};
E.channel=k=>CH[k];E.pointsOf=k=>E.points.filter(p=>p.k===k);

/* arcs between organs, for relationships and handovers */
const arcs={};
const arc=(a,b)=>{const id=a+b;if(arcs[id])return arcs[id];const A=orgs[a].c,B=orgs[b].c,d=A.distanceTo(B),m=A.clone().add(B).multiplyScalar(.5);m.z=Math.max(A.z,B.z)+.75+d*.28;m.x+=(B.y-A.y)*.32;
  const q=new THREE.QuadraticBezierCurve3(A,m,B),u={c:{value:C('#fff')},on:{value:0},all:{value:0},head:{value:2},ph:{value:0},blk:{value:2},hold:{value:0},len:{value:q.getLength()},br:{value:0}};
  const mesh=add(new THREE.TubeGeometry(q,40,.028,6),new THREE.ShaderMaterial({uniforms:{...u,k:{value:1.1}},vertexShader:CV,fragmentShader:CF,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),3.5);
  return arcs[id]={q,u,mesh,want:0,len:q.getLength()}};

/* qi particles */
const n=1500,pos=new Float32Array(n*3),siz=new Float32Array(n),col=new Float32Array(n*3),rnd=Float32Array.from({length:n*4},Math.random);
const pg=new THREE.BufferGeometry;pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('s',new THREE.BufferAttribute(siz,1));pg.setAttribute('col',new THREE.BufferAttribute(col,3));
const px={value:1};
for(const near of[0,1]){const p=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:{m:{value:dot},px,k:{value:near?1:.28}},vertexShader:`attribute float s;attribute vec3 col;uniform float px;varying float a;varying vec3 q;void main(){q=col;vec4 p=modelViewMatrix*vec4(position,1.);a=clamp(s*4.,0.,1.);gl_Position=projectionMatrix*p;gl_PointSize=max(s,0.)*px/-p.z;}`,fragmentShader:`uniform sampler2D m;uniform float k;varying float a;varying vec3 q;void main(){float x=texture2D(m,gl_PointCoord).a;gl_FragColor=vec4(mix(q,vec3(1.),x*x*.7)*x*a*k,1.);}`,transparent:true,depthWrite:false,depthTest:!!near,blending:THREE.AdditiveBlending}));p.frustumCulled=false;p.renderOrder=near?8:3;S.add(p)}
const seatsOf={};
const seats=k=>seatsOf[k]||(seatsOf[k]=(()=>{const g=orgs[k].g.attributes.position,c=orgs[k].c;return Array.from({length:150},()=>{const i=Math.random()*g.count|0,v=V().fromBufferAttribute(g,i),cc=k==='KI'||k==='LU'?V(Math.sign(v.x||1)*(k==='KI'?.52:.7),c.y-(k==='LU'?.5:0),c.z):k==='LI'||k==='SI'||k==='TE'?v.clone():c;return v.lerp(cc,Math.random()*.55)})})());
const a=V(),b=V(),c3=V(),d0=V(),tint=C();let xf=null;
E.handover=(f,t)=>{if(!still&&f!==t)xf={a:orgs[f].c,b:orgs[t].c,t:T.value}};
function particles(t){let i=0;const W=E.want;
  const put=(v,s,q)=>{if(i>=n)return;pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;siz[i]=s;col[i*3]=q.r;col[i*3+1]=q.g;col[i*3+2]=q.b;i++};
  const act=LINES.filter(o=>CH[o.k].u.on.value>.06&&CH[o.k].w&&CH[o.k].w.on>0),nC=act.length?Math.min(170,Math.floor(850/act.length/2)):0;
  for(const o of act){const H=CH[o.k],P=H.path,on=Math.min(1.25,H.u.on.value),L=H.len,w=H.w,seat=LINES.indexOf(o)*340,q=H.u.c.value,ph=H.u.ph.value,hd=w.head,hold=H.u.hold.value,blk=H.u.blk.value;
    for(const sd of o.extra?[1]:[1,-1])for(let j=0;j<nC;j++){if(i>=n)break;const r=(seat+(sd<0?170:0)+j)%n*4,flow=rnd[r]*L+ph*(.45+.5*rnd[r+1]);let u,s;
      if(hd==null){u=(flow%L)/L;s=.11+.12*rnd[r+2];
        if(hold>.02){if(u>blk)s*=1-hold;else{const z=u/blk;u=blk*(1-Math.pow(1-z,1+hold*2.4))}}
        s*=clamp(u*L*3,0,1)*clamp((1-u)*L*3,0,1)}
      else if(j%5){const reach=Math.max(hd*L,.5);u=reach/L*((rnd[r]+ph*(.45+.5*rnd[r+1])/(L*.7))%1);s=(.11+.12*rnd[r+2])*clamp(u*L*3,0,1)*clamp((reach/L-u)*L*4,0,1)}
      else{const z=(flow*.6)%1.6;u=hd-(1.6-z)/L*.9+.05/L;s=u<0?0:.07+.13*z/1.6}
      at(P,u,a);if(H.off){at(H.off,u,d0);a.addScaledVector(d0,coatU.value)}const e=.05+.09*rnd[r+3],h=rnd[r]*TAU+t*1.6;a.x+=Math.cos(h)*e;a.y+=Math.sin(h*1.3)*e;a.z+=Math.sin(h)*e;a.x*=sd;put(a,s*on,q)}}
  const oa=ORG.filter(o=>orgs[o.k].u.on.value>.15&&!E.lens),nO=oa.length?Math.min(150,Math.floor(330/oa.length)):0;
  for(const o of oa){const O=orgs[o.k],oo=Math.min(1.2,O.u.on.value),st=seats(o.k),q=O.u.q.value;
    for(let j=0;j<nO;j++){const r=(o.i*150+j)%n*4,h=rnd[r]*TAU+t*(.6+rnd[r+1]);a.copy(st[j]);a.x+=Math.cos(h)*.07;a.y+=Math.sin(h*.8)*.09;a.z+=Math.sin(h)*.07;put(a,(.12+.16*rnd[r+2])*(.6+.4*Math.sin(t*2+rnd[r+3]*TAU))*oo,q)}}
  if(W.feed){const k=W.feed,O=orgs[k],P=CH[k];at(P.path,P.at,b);const side=k==='KI'||k==='LU';
    for(const sd of[1,-1])for(let j=0;j<36;j++){const r=(700+j+(sd<0?36:0))*4,z=(rnd[r]+t*.22)%1;a.copy(O.c);if(side)a.x=sd*.6;if(k==='LU')a.y-=.4;c3.set(sd*b.x,b.y,b.z);a.lerp(c3,z);a.y+=Math.sin(z*Math.PI)*.25;a.x+=(rnd[r+1]-.5)*.12;a.z+=(rnd[r+2]-.5)*.12;put(a,.15*Math.sin(z*Math.PI)*O.u.on.value,O.u.q.value)}}
  for(const id in arcs){const A=arcs[id],on=A.u.on.value;if(on<.05)continue;for(let j=0;j<26;j++){if(i>=n)break;const r=i*4,z=(rnd[r]+A.u.ph.value*(.25+.12*rnd[r+1]))%1;A.q.getPoint(z,a);a.x+=(rnd[r+2]-.5)*.14;a.y+=(rnd[r+3]-.5)*.14;put(a,.24*Math.sin(z*Math.PI)*on,A.u.c.value)}}
  if(xf&&!E.lens){const cu=coatU.value;tint.copy(accent).multiplyScalar(1+1.6*cu);for(let j=0;j<70;j++){if(i>=n)break;const r=(900+j)*4,z=clamp((t-xf.t)/1.5-rnd[r]*.6,0,1);a.lerpVectors(xf.a,xf.b,z*z*(3-2*z));const w=Math.sin(z*Math.PI);a.x+=(rnd[r+1]-.5)*.7*w;a.y+=(rnd[r+2]-.5)*.5*w;a.z+=.5*w+(rnd[r+3]-.5)*.4*w;put(a,(.34+.16*cu)*w,tint)}if(t-xf.t>2.6)xf=null}
  for(;i<n;i++)siz[i]=0;
  for(const k of['position','s','col'])pg.attributes[k].needsUpdate=true}

/* teacher's ink: strokes and moving pathways drawn on the skin */
const inkG=new THREE.Group;S.add(inkG);const inkPh={value:0};
E.setInk=list=>{for(const m of[...inkG.children]){inkG.remove(m);m.geometry.dispose();m.material.dispose()}
  for(const s of list){const P=V3(s.p);if(P.length<2)continue;const curve=new THREE.CatmullRomCurve3(P,false,'centripetal'),L=curve.getLength(),g=new THREE.TubeGeometry(curve,Math.min(900,Math.max(8,Math.ceil(L/.05))),(s.w||1)*.03,6);
    for(const near of[0,1]){const m=s.flow?cmat({c:{value:C(s.c)},on:{value:1.1},all:{value:.4},head:{value:2},ph:inkPh,blk:{value:2},hold:{value:0},len:{value:L},br:{value:0}},near):new THREE.MeshBasicMaterial({color:C(s.c),transparent:true,opacity:near?.95:.16,depthTest:!!near&&!s.top,depthWrite:false});
      const x=new THREE.Mesh(g,m);x.renderOrder=near?7.5:4.5;x.frustumCulled=false;inkG.add(x)}}};
// pins: [{p, c}] small markers placed on the skin
let pins=[];E.setPins=l=>{for(const x of pins){S.remove(x);x.material.dispose()}pins=l.map(q=>{const x=new THREE.Mesh(pinGeo,new THREE.MeshBasicMaterial({color:C(q.c),transparent:true,depthTest:false}));x.position.copy(q.p);x.renderOrder=10;S.add(x);return x})};const pinGeo=new THREE.SphereGeometry(.1,20,14);E.onTap=null;
const ringG=new THREE.Mesh(new THREE.TorusGeometry(.17,.03,8,36),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthTest:false,opacity:.95}));ringG.renderOrder=9;ringG.visible=false;const ringH=ringG.clone();S.add(ringG,ringH);

/* camera. zoom 1 frames the whole figure; tgt is the point it turns around */
E.cam={yaw:.2,pitch:.06,zoom:1,tgt:V(...HOME)};E.goal={yaw:.2,pitch:.06,zoom:1,tgt:V(...HOME)};E.auto=null;E.free=false;
E.go=(o,now)=>{const g=E.goal;if(o.yaw!=null)g.yaw=E.cam.yaw+(((o.yaw-E.cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI);if(o.pitch!=null)g.pitch=o.pitch;if(o.zoom!=null)g.zoom=o.zoom;if(o.tgt)g.tgt.set(...o.tgt);if(now||still){Object.assign(E.cam,{yaw:g.yaw,pitch:g.pitch,zoom:g.zoom});E.cam.tgt.copy(g.tgt)}};
E.whole=()=>E.go({zoom:1,tgt:HOME});E.torso=()=>E.go(CLOSE);
E.screen=(p,s)=>{const q=V(p.x*(s||1),p.y,p.z).project(cam);return[(q.x+1)/2*E.W,(1-q.y)/2*E.H]};
E.shot=()=>{const c=E.goal,r=x=>+x.toFixed(3);return{yaw:r(((c.yaw%TAU)+TAU)%TAU),pitch:r(c.pitch),zoom:r(c.zoom),tgt:c.tgt.toArray().map(r)}};
const ray=new THREE.Raycaster,m2=new THREE.Vector2;
E.pick=(x,y)=>{const r=cv.getBoundingClientRect();m2.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);cam.updateMatrixWorld();ray.setFromCamera(m2,cam);ray.far=200;const h=ray.intersectObject(skin)[0];return h?{p:h.point.clone(),n:h.face.normal.clone()}:null};
E.tool=null;           // a mode may take over one-finger drags: {down(hit),move(hit),up()}
const ptr=new Map;let pinch=null,using=false;
const pan=(dx,dy)=>{const k=dist*2*Math.tan(cam.fov*Math.PI/360)/E.H;b.setFromMatrixColumn(cam.matrix,0);E.goal.tgt.addScaledVector(b,-dx*k);b.setFromMatrixColumn(cam.matrix,1);E.goal.tgt.addScaledVector(b,dy*k);E.goal.tgt.clamp(V(-5.5,-8,cfg.data?-6.5:-1.5),V(5.5,8.4,cfg.data?6.5:3.5));E.cam.tgt.copy(E.goal.tgt)};
const turn=(dx,dy)=>{E.goal.yaw-=dx*.008;E.goal.pitch=clamp(E.goal.pitch+dy*.005,-1.2,1.2);E.cam.yaw=E.goal.yaw;E.cam.pitch=E.goal.pitch;E.free=true};
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button||(e.shiftKey?2:0),x0:e.clientX,y0:e.clientY,t:performance.now()});E.onDown&&E.onDown();
  if(ptr.size===1&&E.tool&&!ptr.get(e.pointerId).b){const h=E.pick(e.clientX,e.clientY);if(h&&E.tool.down(h)!==false)using=true}else if(using){using=false;E.tool&&E.tool.cancel&&E.tool.cancel()}pinch=null};
cv.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&(!E.tool||E.tool.soft))heatUp(E.hit(e.clientX,e.clientY,18));return}
  if(!using&&ptr.size===1&&!p.go){if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<5)return;p.go=1;p.x=e.clientX;p.y=e.clientY;heatUp(null);return}const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(using){const h=E.pick(e.clientX,e.clientY);if(h)E.tool.move(h);return}
  if(ptr.size===1){p.b?pan(dx,dy):turn(dx,dy)}
  else if(ptr.size===2){const[q,r]=[...ptr.values()],d=Math.hypot(q.x-r.x,q.y-r.y),x=(q.x+r.x)/2,y=(q.y+r.y)/2;if(pinch){E.goal.zoom=E.cam.zoom=clamp(E.cam.zoom*d/pinch.d,.7,14);E.tool?turn(x-pinch.x,y-pinch.y):pan(x-pinch.x,y-pinch.y)}pinch={d,x,y}}};
cv.onpointerup=cv.onpointercancel=e=>{const p0=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(e.type==='pointerup'&&p0&&!p0.go&&!p0.b&&!using&&(!E.tool||E.tool.soft)&&!ptr.size&&performance.now()-p0.t<700){if(E.onTap){const h=E.pick(e.clientX,e.clientY);if(h)E.onTap(h)}else{const m=E.hit(e.clientX,e.clientY,e.pointerType==='mouse'?18:28);if(m)tapPoint(m.q.code)}}pinch=null;if(using){using=false;E.tool&&E.tool.up()}};
cv.ondblclick=e=>{if(E.onTap)return;const h=E.pick(e.clientX,e.clientY);if(h&&!E.tool)E.go({tgt:h.p.toArray(),zoom:Math.max(E.goal.zoom,4)})};
cv.addEventListener('wheel',e=>{e.preventDefault();E.goal.zoom=clamp(E.goal.zoom*Math.exp(-e.deltaY*.0012),.7,14)},{passive:false});

/* point markers, drawn as buttons over the stage */
let marks=[],mside=1,probe=0;
// keep: markers that stay are left alone, new ones fade in and old ones fade out
E.setMarks=(list,o={})=>{E.markOpt=o;hot=null;const box=$('pts'),was=new Map;if(o.keep)for(const m of marks)if(m.el.isConnected&&!m.bye)was.set(m.q,m);
  const make=p=>{const e=document.createElement('button');e.setAttribute('aria-label',`${p.code} ${p.pin}, ${p.eng}`);e.style.setProperty('--c',o.color?o.color(p):EL[by[p.k].el].c);e.innerHTML=`<i></i><span><b>${/\d/.test(p.code)?p.code+' ':''}${p.pin}</b>${p.eng}</span>`;e.onclick=()=>tapPoint(p.code);return e};
  const next=list.map(q=>{const m=was.get(q);was.delete(q);return m||{el:make(q),q,vis:1,clear:1,x:0,y:0}}),bye=o.keep?marks.filter(m=>m.el.isConnected&&(m.bye||was.has(m.q))):[];
  for(const m of bye)if(!m.bye){m.bye=performance.now();m.el.classList.add('bye');m.el.tabIndex=-1}
  marks=[...next,...bye];if(o.keep)box.append(...next.filter(m=>!m.el.isConnected).map(m=>m.el));else box.replaceChildren(...next.map(m=>m.el));box.classList.toggle('many',!!o.small);if(o.names)next.forEach(m=>m.el.classList.add('open'))};
E.onDown=()=>{if(!(E.markOpt&&E.markOpt.names))marks.forEach(m=>m.el.classList.remove('open'))};
E.near=null;E.sel=null;E.lock=0;
// the marker nearest to a spot on the screen, so crowded points on hands and feet stay easy to pick
E.hit=(x,y,R)=>{const r=cv.getBoundingClientRect();let b=null,bd=R*R;for(const m of marks){if(m.out||m.bye||!m.vis&&m.q!==E.sel)continue;const d=(m.x-(x-r.left))**2+(m.y-(y-r.top))**2;if(d<bd){bd=d;b=m}}return b};
let hot=null;const heatUp=m=>{if(m===hot)return;if(hot)hot.el.classList.remove('hot');hot=m;if(m)m.el.classList.add('hot');cv.style.cursor=m?'pointer':''};
cv.addEventListener('pointerleave',()=>heatUp(null));

/* frame */
let dist=44,last=performance.now(),first=true,vy=0,lastAuto=null,coatWas=-1;
const clear=()=>({org:{},ch:{},links:[],feed:null,all:0,rings:null});E.want=clear();
E.size=()=>{const f=E.force;E.W=f?f.w:stage.clientWidth;E.H=f?f.h:stage.clientHeight;R.setPixelRatio(f?1:Math.min(devicePixelRatio,E.maxPR||2));R.setSize(Math.max(2,E.W),Math.max(2,E.H),false);cam.aspect=E.W/E.H};
const ro=new ResizeObserver(()=>E.size());ro.observe(stage);E.size();
function draw(dt){
  const ez=k=>first?1:1-Math.exp(-dt*k);if(!still)T.value+=dt;else T.value=3;const t=T.value;E.T=t;inkPh.value+=still?0:dt*1.1;
  if(fur&&coatU.value!==coatWas){const seen=coatU.value>.004;for(const x of fur.parts)x.visible=seen;coatWas=coatU.value;for(const q of E.points)q.p.copy(q.base).addScaledVector(q.off,coatWas)}
  E.want=clear();E.dt=dt;App.frame&&App.frame(dt,t);const W=E.want;
  bg.lerp(tmp.set(E.bg),ez(2.5));accent.lerp(tmp.set(E.accent),ez(3));pool.material.color.copy(accent);lensU.value+=(E.lens-lensU.value)*ez(4);if(fur)coatU.value+=(E.coat-coatU.value)*ez(3);heatU.value+=(E.heatOn-heatU.value)*ez(5);baseU.value+=((E.lens?0:E.showCh)-baseU.value)*ez(5);ghostU.value+=(E.ghost-ghostU.value)*ez(5);
  for(const o of LINES){const w=W.org[o.k],O=orgs[o.k],h=W.ch[o.k],c=CH[o.k].u,on=w?w.on:0;
    if(O){O.u.on.value+=(on-O.u.on.value)*ez(on>O.u.on.value?3:2.2);O.glow.visible=O.u.on.value>.01;O.u.q.value.lerp(tmp.set(w&&w.col||EL[o.el].c),ez(3))}
    const hon=h?h.on:0;c.on.value+=(hon-c.on.value)*ez(3);c.all.value+=(((h&&h.all!=null)?h.all:W.all)-c.all.value)*ez(4);c.c.value.lerp(tmp.set(h&&h.col||EL[o.el].c),ez(3));
    if(h||first)CH[o.k].w=h;if(h)c.head.value=h.head==null?2:h.head;c.hold.value+=((h&&h.hold||0)-c.hold.value)*ez(3);if(h&&h.blk!=null)c.blk.value=h.blk;
    if(!still)c.ph.value+=dt*(h&&h.flow!=null?h.flow:1)}
  for(const id in arcs)arcs[id].want=0;for(const l of W.links){const A=arc(l.a,l.b);A.want=Math.max(A.want,l.on);A.u.c.value.set(l.col);A.flow=l.flow||1}
  for(const id in arcs){const A=arcs[id];A.u.on.value+=(A.want-A.u.on.value)*ez(4);A.mesh.visible=A.u.on.value>.02;if(!still)A.u.ph.value+=dt*(A.flow||1)}
  const k=E.cam,g=E.goal;const gliding=E.auto!=null&&!E.free;if(gliding){const y=E.auto+(still?0:Math.sin(t*.25)*.16),from=E.auto===lastAuto?g.yaw:k.yaw;lastAuto=E.auto;g.yaw=from+(((y-from+Math.PI)%TAU+TAU)%TAU-Math.PI);g.pitch+=(.06-g.pitch)*ez(1.6)}else lastAuto=null;
  if(gliding&&!first&&!still){const x=k.yaw-g.yaw,q=(vy+2.4*x)*dt,e=Math.exp(-2.4*dt);k.yaw=g.yaw+(x+q)*e;vy=(vy-2.4*q)*e}else{vy=0;k.yaw+=(g.yaw-k.yaw)*ez(gliding?1.6:4.5)}k.pitch+=(g.pitch-k.pitch)*ez(4.5);k.zoom*=Math.pow(g.zoom/k.zoom,ez(4.5));k.tgt.lerp(g.tgt,ez(4.5));
  const f=E.force?E.force.ins:App.free(),fh=Math.max(100,E.H-f.t-f.b),fw=Math.max(100,E.W-f.l-f.r),tan=Math.tan(cam.fov*Math.PI/360),dd=Math.max(HALF[0]/tan*E.H/fh,HALF[1]/tan*E.H/fw)/k.zoom;
  dist=dd;cam.position.set(k.tgt.x+Math.sin(k.yaw)*Math.cos(k.pitch)*dist,k.tgt.y+Math.sin(k.pitch)*dist,k.tgt.z+Math.cos(k.yaw)*Math.cos(k.pitch)*dist);cam.lookAt(k.tgt);
  cam.far=dist+30;cam.near=Math.max(.25,dist-14);cam.setViewOffset(E.W,E.H,-(f.l-f.r)/2,-(f.t-f.b)/2,E.W,E.H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  pool.position.copy(k.tgt).addScaledVector(a.copy(cam.position).sub(k.tgt).normalize(),-6);
  px.value=R.getPixelRatio()*E.H/(2*tan)/Math.pow(Math.max(1,k.zoom),.55);
  if(E.sel)W.rings={p:E.sel.p,col:EL[by[E.sel.k].el].c,one:1};ringG.visible=ringH.visible=!!W.rings;if(W.rings){const s=1+(still?0:.18*Math.sin(t*4));ringG.position.copy(W.rings.p);ringH.position.set(-W.rings.p.x,W.rings.p.y,W.rings.p.z);for(const r of[ringG,ringH]){r.quaternion.copy(cam.quaternion);r.scale.setScalar(s*(W.rings.one?1/Math.sqrt(Math.max(1,k.zoom)):1));r.material.color.set(W.rings.col||'#fff')}}
  for(const x of pins)x.scale.setScalar(1/Math.pow(Math.max(1,k.zoom),.7));
  particles(t);R.render(S,cam);
  if(marks.some(m=>m.bye&&performance.now()-m.bye>450))marks=marks.filter(m=>!(m.bye&&performance.now()-m.bye>450&&(m.el.remove(),1)));
  const sx=Math.sin(k.yaw);if(E.lock)mside=E.lock;else if(sx>.12)mside=1;else if(sx<-.12)mside=-1;
  for(let z=0;z<(marks.length>30?3:1)&&marks.length;z++){let g2=0;do probe=(probe+1)%marks.length;while(marks.length>30&&(marks[probe].out||marks[probe].vis===0&&marks[probe].clear!==0)&&++g2<marks.length);const m=marks[probe];a.copy(m.q.p);a.x*=mside;b.copy(a).sub(cam.position);const L=b.length();ray.set(cam.position,b.normalize());ray.far=L-.09;m.clear=ray.intersectObject(skin).length?0:1}
  for(const m of marks){a.copy(m.q.p);a.x*=mside;a.project(cam);m.x=(a.x+1)/2*E.W;m.y=(1-a.y)/2*E.H;b.copy(m.q.n);b.x*=mside;m.vis=(m.clear!==0&&b.dot(c3.copy(cam.position).sub(d0.copy(m.q.p).setX(m.q.p.x*mside)).normalize())>-.05)?1:0;const near=m.q===E.near,seln=m.q===E.sel,out=m.y>E.H-f.b+4||m.y<f.t-20||m.x<f.l-10||m.x>E.W;m.out=out;
    const key=`${m.x.toFixed(1)},${m.y.toFixed(1)},${m.vis}${out}${near}${seln}`;if(!E.force&&key!==m.key){m.key=key;m.el.style.transform=`translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px)`;m.el.classList.toggle('left',m.x>E.W-190);m.el.classList.toggle('near',near);m.el.classList.toggle('sel',seln);m.el.style.opacity=out?0:m.vis||near||seln?1:marks.length>30?.1:.22;m.el.style.visibility=out?'hidden':'visible'}}
  first=false;E.after&&E.after()}
E.labels=()=>marks.filter(m=>!m.out&&!m.bye&&m.vis&&(m.el.classList.contains('open')||m.q===E.near));
E.draw=draw;E.snap=()=>{first=true};
const loop=ts=>{const dt=Math.min(.05,(ts-last)/1000);last=ts;if(!E.hold)draw(dt);requestAnimationFrame(loop)};
E.run=()=>requestAnimationFrame(loop);
if(!cfg.data)App.E=E;return E};
