/* JARVIS galaxy. Default is desks as planets. ?look=A Milky Way core, ?look=B deep field, ?look=C planets.
   Real sky: ESO/S. Brunier eso0932a. Real stars: XHIP / Hipparcos, V<=6, B-V colours.
   Tour, boot, desks and the relay feeds are unchanged. See public/astro/CREDITS.txt. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
(function(){
const JV=window.JV;if(!JV)return;
const $=id=>document.getElementById(id),root=$('jv'),cv=$('jvcv'),LAB=$('jvlab'),TIP=$('jvtip'),DESK=$('jvdesk'),FL=$('jvflash'),MOB=JV.mob;
const Q=new URLSearchParams(location.search);
let LOOK=(Q.get('look')||window.__LOOK||'C').toUpperCase();
if(LOOK!=='A'&&LOOK!=='B'&&LOOK!=='C')LOOK='C';
const LOCK=/^(1|lock|true)$/i.test(Q.get('qa')||'');
let renderer;
try{const t=document.createElement('canvas');if(!(t.getContext('webgl2')||t.getContext('webgl')))throw new Error('no webgl');
 renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){console.warn('launcher: 3D unavailable',e.message);return}
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=LOOK==='A'?1.12:LOOK==='B'?1.25:1.02;
renderer.setClearColor(0x000000,1);
const dev=window.devicePixelRatio||1,qDpr=parseFloat(Q.get('dpr'));
const AQ={dpr:qDpr>0?qDpr:Math.min(dev,MOB?1.5:1.5),dprCap:qDpr>0?qDpr:Math.min(dev,2),dprFloor:1,starDraw:0,starCap:0,bloomOn:true,bloomScale:MOB?0.32:0.42,samples:0,tier:MOB?'mobile':'desktop',log:[],frameMs:new Float64Array(180),fi:0,fn:0,cool:0,renderMs:new Float64Array(180)};
renderer.setPixelRatio(AQ.dpr);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(LOOK==='C'?(MOB?56:48):(MOB?58:50),1,0.15,24000);
const U={uT:{value:0}};
const CORES=[];
const COLOR_PILLAR={m:1,p:1};
const ORDER=['m','p','d','trades','t','b','f','me','x','s','w'];
const D=Object.assign({},(window.JVD&&window.JVD.DESKS)||{},{f:{name:'Finances',sub:'your money · checking · spending · subscriptions',acc:'#e9cf8f'},me:{name:'Personal',sub:'your own life · schedule · training · goals',acc:'#e3d3bd'}});
const NM={p:'Kalshi Perps',b:'Edge Book',f:'Finances',me:'Personal',s:'Strategy Book',x:'Bot Team',m:'Master Bot',t:'Tournament',d:'Desk300',w:'Powell 10am'};
const HOME_DIR=new THREE.Vector3(70,390,610).normalize();
const HOME=LOOK==='C'
 ?{pos:HOME_DIR.clone().multiplyScalar(720),tgt:new THREE.Vector3(0,0,0),intro:HOME_DIR.clone().multiplyScalar(120)}
 :LOOK==='B'
 ?{pos:new THREE.Vector3(0,30,50),tgt:new THREE.Vector3(0,-10,-540),intro:new THREE.Vector3(30,80,190)}
 :{pos:new THREE.Vector3(-160,46,250),tgt:new THREE.Vector3(520,-12,20),intro:new THREE.Vector3(-80,60,160)};
const _v=new THREE.Vector3(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_sep=new THREE.Vector3();
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eT=t=>t*t*t*(t*(t*6-15)+10);

function bvRGB(bv){
 const t=Math.max(-0.32,Math.min(1.9,bv));
 const kelvin=4600*(1/(0.92*t+1.7)+1/(0.92*t+0.62));
 let temp=kelvin/100,r,g,b;
 if(temp<=66){r=255;g=99.4708025861*Math.log(Math.max(temp,1))-161.1195681661}
 else{r=329.698727446*Math.pow(temp-60,-0.1332047592);g=288.1221695283*Math.pow(temp-60,-0.0755148492)}
 if(temp>=66)b=255;else if(temp<=19)b=0;else b=138.5177312231*Math.log(temp-10)-305.0447927307;
 const c=x=>Math.max(0,Math.min(255,x))/255;
 return[c(r),c(g),c(b)];
}
function starXYZ(raDeg,decDeg,R){
 const ra=raDeg*Math.PI/180,dec=decDeg*Math.PI/180;
 const lN=122.931918*Math.PI/180,aN=192.859481*Math.PI/180,dN=27.128251*Math.PI/180;
 const sinb=Math.sin(dec)*Math.sin(dN)+Math.cos(dec)*Math.cos(dN)*Math.cos(ra-aN);
 const b=Math.asin(Math.max(-1,Math.min(1,sinb)));
 const yy=Math.cos(dec)*Math.sin(ra-aN);
 const xx=Math.sin(dec)*Math.cos(dN)-Math.cos(dec)*Math.sin(dN)*Math.cos(ra-aN);
 let l=lN-Math.atan2(yy,xx);l=((l%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
 const cb=Math.cos(b);
 return[cb*Math.cos(l)*R,Math.sin(b)*R,cb*Math.sin(l)*R];
}
function parseStars(buf){
 const v=new DataView(buf);
 if(v.byteLength<8||v.getUint32(0,true)!==0x31525453)throw new Error('bad stars');
 const n=v.getUint32(4,true),pos=new Float32Array(n*3),mag=new Float32Array(n),col=new Float32Array(n*3);
 for(let i=0;i<n;i++){const o=8+i*8;
  const p=starXYZ(v.getUint16(o,true)/65535*360,v.getInt16(o+2,true)/32767*90,8200);
  pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];
  mag[i]=v.getInt16(o+4,true)/100;
  const c=bvRGB(v.getInt16(o+6,true)/100);
  col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2]}
 return{n,pos,mag,col};
}
function glowTex(){
 const s=128,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');
 const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
 r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.16,'rgba(255,255,255,.72)');r.addColorStop(.42,'rgba(255,255,255,.16)');r.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=r;g.fillRect(0,0,s,s);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const GLOW=glowTex();
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function separate(pts,min){
 for(let k=0;k<14;k++)for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
  _sep.copy(pts[i]).sub(pts[j]);const d=_sep.length();
  if(d<min&&d>1e-3){_sep.multiplyScalar((min-d)*0.52/d);pts[i].add(_sep);pts[j].sub(_sep)}
 }
}
function layoutPts(n){
 const pts=[];
 if(LOOK==='C'){
  const ORB=[88,132,182,238,302,372,450,536,630,734,848],GOLD=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<n-1;i++){const incl=(i-5)*0.04,a=i*GOLD,r=ORB[i];
   pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r*Math.sin(incl),Math.sin(a)*r*Math.cos(incl)))}
  pts.push(new THREE.Vector3(0,0,0));return pts}
 if(LOOK==='B'){
  for(let i=0;i<n;i++){const y=1-((i+.5)/n)*2,rad=Math.sqrt(Math.max(0,1-y*y)),th=i*2.399963,r=240+(i*137)%460;
   pts.push(new THREE.Vector3(Math.cos(th)*rad*r,y*r*0.62,-Math.abs(Math.sin(th)*rad*r)-180))}
  separate(pts,170);return pts}
 const rnd=mulberry32(19);
 for(let i=0;i<n;i++){const t=i/Math.max(1,n-1),depth=140+t*700,spread=80+depth*0.46;
  pts.push(new THREE.Vector3(-20+depth*0.82+(rnd()-.5)*60,(rnd()-.5)*spread*0.4,(rnd()-.5)*spread*1.2))}
 separate(pts,150);return pts;
}

const STAR_VS=`attribute float aMag;attribute vec3 aCol;uniform float uT;uniform float uPR;uniform float uScale;uniform float uMax;
varying vec3 vCol;varying float vMag;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;
 float flux=pow(10.0,-0.4*aMag);float sz=uScale*pow(flux,0.36);
 gl_PointSize=clamp(sz,1.0,uMax)*uPR;vCol=aCol;vMag=aMag;}`;
const STAR_FS=`uniform float uT;varying vec3 vCol;varying float vMag;
void main(){vec2 d=gl_PointCoord-0.5;float r=length(d);if(r>0.5)discard;
 float core=exp(-r*r*32.0);float halo=exp(-r*r*7.0)*0.28;float a=core+halo;
 float twAmp=mix(0.04,0.16,smoothstep(-1.0,5.2,vMag));
 float tw=1.0-twAmp+twAmp*sin(uT*(0.7+fract(vMag*3.1)*1.6)+vMag*12.0+gl_FragCoord.x*0.01);
 float boost=1.15+0.9*smoothstep(0.35,5.0,pow(10.0,-0.4*vMag));
 gl_FragColor=vec4(vCol*a*tw*boost,1.0);}`;
const SKY_VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const SKY_FS=`uniform sampler2D uMap;varying vec2 vUv;
void main(){vec2 uv=vec2(vUv.x,1.0-vUv.y);vec3 s=texture2D(uMap,uv).rgb;vec3 c=pow(max(s,0.0),vec3(2.2));
 float l=dot(c,vec3(0.2126,0.7152,0.0722));c*=smoothstep(0.0,0.03,l);
 float hot=smoothstep(0.28,0.92,l);c*=1.0+hot*1.35;
 gl_FragColor=vec4(c,1.0);}`;
const PL_VS=`varying vec3 vN;varying vec3 vW;varying vec2 vUv;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const PL_FS=`uniform sampler2D uMap;uniform vec3 uSun;uniform vec3 uAtm;uniform float uAtmI;uniform vec3 uCam;
varying vec3 vN;varying vec3 vW;varying vec2 vUv;
void main(){vec3 n=normalize(vN);float ndl=dot(n,normalize(uSun));float day=smoothstep(-0.06,0.42,ndl);
 vec3 alb=pow(texture2D(uMap,vUv).rgb,vec3(2.2));vec3 col=alb*(0.018+1.15*day);
 float fres=pow(1.0-max(dot(n,normalize(uCam-vW)),0.0),2.5);
 col+=uAtm*fres*uAtmI*(0.2+0.8*day);gl_FragColor=vec4(col,1.0);}`;
const SUN_FS=`uniform vec3 uCam;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN);float mu=pow(max(dot(n,normalize(uCam-vW)),0.0),0.42);
 vec3 col=mix(vec3(1.0,0.42,0.08),vec3(1.0,0.97,0.9),mu);col*=1.35+mu*1.1;gl_FragColor=vec4(col,1.0);}`;

let starGeo=null,skyMat=null,bloom,composer;
function hash2(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 const a=hash2(i,j),b=hash2(i+1,j),c=hash2(i,j+1),d=hash2(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y){let n=0,a=.5,f=1;for(let o=0;o<5;o++){n+=a*vnoise(x*f,y*f);a*=.5;f*=2}return n}
function planetTex(type){
 const W=512,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data;
 const mix=(a,b,t)=>a+(b-a)*t;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x/W,v=y/H,lon=u*6.2832,lat=(v-.5)*3.1416;
  const px=Math.cos(lat)*Math.cos(lon),py=Math.sin(lat),pz=Math.cos(lat)*Math.sin(lon);
  const n=fbm(px*2.4+3.2,py*2.4+pz*2.4+1.7),n2=fbm(px*6.5+8.0,pz*6.5+py*2.0);
  let R=140,G=130,B=120;
  if(type==='mars'){R=mix(92,168,n);G=mix(48,78,n);B=mix(36,52,n);if(n2>.62){R*=.72;G*=.7;B*=.68}}
  else if(type==='desert'){R=mix(168,214,n);G=mix(140,176,n);B=mix(96,120,n)}
  else if(type==='ice'){const band=.5+.5*Math.sin(v*26+n*3);R=mix(186,214,band);G=mix(190,216,band);B=mix(196,220,band);R*=.85+.2*n;G*=.85+.2*n;B*=.88+.16*n}
  else if(type==='earth'){const land=n>.48;if(land){R=mix(92,130,n2);G=mix(96,118,n2);B=mix(70,84,n2)}else{R=mix(28,42,n2);G=mix(48,62,n2);B=mix(46,58,n2)}
   if(n2>.72&&land){R=G=B=mix(R,210,.35)}}
  else if(type==='jupiter'||type==='gas'||type==='band'||type==='ring'||type==='pale'){
   const band=Math.sin(v*34+n*2.4);const k=.5+.5*band;
   if(type==='pale'){R=mix(214,236,k);G=mix(196,220,k);B=mix(170,196,k)}
   else if(type==='ring'){R=mix(210,236,k);G=mix(186,214,k);B=mix(140,170,k)}
   else{R=mix(150,214,k);G=mix(118,176,k);B=mix(78,120,k)}
   R*=.9+.15*n2;G*=.9+.15*n2;B*=.9+.12*n2}
  else if(type==='iron'){R=mix(70,110,n);G=mix(66,100,n);B=mix(62,92,n);if(n2>.7){R+=28;G+=10}}
  else{R=mix(108,156,n);G=mix(100,142,n);B=mix(90,126,n);if(n2>.66){const k=.35;R*=1-k;G*=1-k;B*=1-k}}
  const i=(y*W+x)*4;d[i]=R;d[i+1]=G;d[i+2]=B;d[i+3]=255}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function addStars(pack){
 starGeo=new THREE.BufferGeometry();
 starGeo.setAttribute('position',new THREE.BufferAttribute(pack.pos,3));
 starGeo.setAttribute('aMag',new THREE.BufferAttribute(pack.mag,1));
 starGeo.setAttribute('aCol',new THREE.BufferAttribute(pack.col,3));
 const scale=LOOK==='A'?7.4:LOOK==='B'?6.6:5.4,max=LOOK==='A'?15:18;
 AQ.starCap=pack.n;AQ.starDraw=pack.n;
 const mat=new THREE.ShaderMaterial({uniforms:{uT:U.uT,uPR:{value:AQ.dpr},uScale:{value:scale},uMax:{value:max}},vertexShader:STAR_VS,fragmentShader:STAR_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 const pts=new THREE.Points(starGeo,mat);pts.frustumCulled=false;pts.renderOrder=1;scene.add(pts);return mat;
}
function addSky(tex){
 tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.ClampToEdgeWrapping;tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;tex.colorSpace=THREE.NoColorSpace;tex.needsUpdate=true;
 skyMat=new THREE.ShaderMaterial({uniforms:{uMap:{value:tex}},vertexShader:SKY_VS,fragmentShader:SKY_FS,side:THREE.BackSide,depthWrite:false,depthTest:false});
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(9000,64,40),skyMat);mesh.frustumCulled=false;mesh.renderOrder=-2;scene.add(mesh);
}
function addDust(){
 const n=MOB?2600:8000,pos=new Float32Array(n*3),col=new Float32Array(n*3),sz=new Float32Array(n);
 const rnd=mulberry32(3);
 for(let i=0;i<n;i++){
  const l=(rnd()-.5)*1.15,b=(rnd()+rnd()+rnd()-1.5)*0.09,r=2600+rnd()*3800;
  const x=Math.cos(b)*Math.cos(l)*r,y=Math.sin(b)*r,z=Math.cos(b)*Math.sin(l)*r;
  pos.set([x,y,z],i*3);
  const hot=Math.exp(-l*l*1.4),w=.25+rnd()*.55;
  col.set([w*(.85+hot*.3),w*(.7+hot*.15),w*(.45+hot*.05)],i*3);sz[i]=.4+rnd()*1.1}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aCol',new THREE.BufferAttribute(col,3));g.setAttribute('aS',new THREE.BufferAttribute(sz,1));
 const mat=new THREE.ShaderMaterial({uniforms:{uPR:{value:AQ.dpr}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 aCol;attribute float aS;uniform float uPR;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aS*uPR*900.0/max(1.0,-mv.z),1.0,3.2*uPR);vC=aCol;}`,
  fragmentShader:`varying vec3 vC;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=smoothstep(.5,.05,r);gl_FragColor=vec4(vC*a*.55,1.0);}`});
 const p=new THREE.Points(g,mat);p.frustumCulled=false;p.renderOrder=0;scene.add(p);
}
async function texFromBlob(blob){const bmp=await createImageBitmap(blob);const t=new THREE.Texture(bmp);t.needsUpdate=true;t.flipY=false;t.colorSpace=THREE.NoColorSpace;return t}
async function loadBlob(key,url){
 if(window.__ASTRO&&window.__ASTRO[key])return window.__ASTRO[key];
 const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);return r.blob();
}

const NODES=[],ORBITS=[];
function makeLabel(n){
 const L=document.createElement('div');L.className='jvl';L.innerHTML='<b></b><i></i>';
 L.querySelector('b').textContent=n.name;L.style.opacity='0';LAB.appendChild(L);n.L=L;n.I=L.querySelector('i');
 const lead=document.createElement('div');lead.className='jvlead';lead.style.display='none';LAB.appendChild(lead);n.lead=lead;
 L.addEventListener('click',e=>{e.stopPropagation();choose(n)});
 L.addEventListener('pointerenter',()=>{if(!MOB)hover(n)});
 L.addEventListener('pointerleave',()=>{if(!MOB)hover(null)});
}
function markerBase(n,acc){
 const g=new THREE.Group();g.position.copy(n.pos);scene.add(g);n.group=g;
 n.base=0.42;n._k=1;n.spinRate=0.12;
 n.beam={material:{uniforms:{uI:{value:n.base},uM:{value:0}}},rotation:{y:0},position:n.pos};
 n.accC=acc;return g;
}
function addCore(n,g,scale,op,color){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op}));
 s.scale.set(scale,scale,1);s.renderOrder=3;g.add(s);
 if(!n.coreSpr){n.coreSpr=s;n.coreBase=scale;n.coreOp=op}return s;
}
function addSelRing(n,g,radius){
 const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,Math.max(0.04,radius*0.012),8,72),new THREE.MeshBasicMaterial({color:0xfff4dc,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
 ring.rotation.x=Math.PI/2;ring.visible=false;ring.renderOrder=3;g.add(ring);n.ring=ring;
}
function buildStation(n){
 const acc=new THREE.Color(n.acc).lerp(new THREE.Color('#fff3dd'),.8);
 const g=markerBase(n,acc);n.spin=new THREE.Group();g.add(n.spin);
 const body=new THREE.Mesh(new THREE.SphereGeometry(1.25,28,20),new THREE.MeshBasicMaterial({color:0x100e0c}));body.renderOrder=2;n.spin.add(body);
 const ringM=new THREE.MeshBasicMaterial({color:acc,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
 const t1=new THREE.Mesh(new THREE.TorusGeometry(6.6,0.045,8,80),ringM);t1.rotation.x=Math.PI/2.15;n.spin.add(t1);
 const t2=new THREE.Mesh(new THREE.TorusGeometry(4.1,0.03,8,64),ringM.clone());t2.material.opacity=.35;t2.rotation.x=1.05;t2.rotation.y=.4;n.spin.add(t2);
 addCore(n,g,5.2,.95,acc);const halo=addCore(n,g,14,.28,new THREE.Color('#ffd9a4'));n.halo=halo;n.haloOp=.28;
 addSelRing(n,g,8.2);
 n.tourDist=56;n.openDist=32;n.labelLift=8;n.head=0;n.pickPad=6;n.spinRate=.18;
}
function buildBeacon(n){
 const acc=new THREE.Color(n.acc).lerp(new THREE.Color('#f4f7ff'),.82);
 const g=markerBase(n,acc);
 addCore(n,g,4.4,.95,acc);
 const halo=addCore(n,g,13,.22,new THREE.Color('#d5e2ff'));n.halo=halo;n.haloOp=.22;
 addSelRing(n,g,7.5);
 n.tourDist=48;n.openDist=26;n.labelLift=6.5;n.head=0;n.pickPad=8;n.spinRate=.08;
}
function buildSun(n){
 const g=markerBase(n,new THREE.Color('#fff1d4'));
 const sun=new THREE.Mesh(new THREE.SphereGeometry(22,48,32),new THREE.ShaderMaterial({uniforms:{uCam:{value:camera.position}},vertexShader:PL_VS,fragmentShader:SUN_FS}));
 sun.renderOrder=2;g.add(sun);n.body=sun;
 [[70,.55],[130,.22],[210,.08]].forEach(([sc,op])=>{const s=addCore(n,g,sc,op,new THREE.Color('#ffb15a'));CORES.push(s);s._o=op;s.material.opacity=op});
 n.coreSpr=null;
 addSelRing(n,g,40);
 n.tourDist=168;n.openDist=118;n.labelLift=40;n.head=0;n.pickPad=18;n.spinRate=.02;n.core=1;
}
function buildPlanet(n,index){
 const types=['rock','jupiter','desert','ice','gas','pale','earth','band','iron','ring','mars'];
 const atms={'rock':'#d9cbb8','jupiter':'#f0ddb4','desert':'#f0d2a4','ice':'#d5e0e8','gas':'#f3e6c8','pale':'#f6efe2','earth':'#c9d4c8','band':'#ecd4b4','iron':'#c8beb4','ring':'#f6ead0','mars':'#f0b8a4'};
 const radii=[13,22,12,14,20,15,14,11,12,24,13];
 const type=types[index]||'rock',radius=radii[index]||12;
 const acc=new THREE.Color(atms[type]||'#fff');
 const g=markerBase(n,acc);
 const sunDir=n.pos.clone().negate().normalize();
 const mat=new THREE.ShaderMaterial({uniforms:{uMap:{value:planetTex(type)},uSun:{value:sunDir},uAtm:{value:new THREE.Color(atms[type])},uAtmI:{value:(type==='ice'||type==='earth')?0.22:0.16},uCam:{value:camera.position}},vertexShader:PL_VS,fragmentShader:PL_FS});
 const body=new THREE.Mesh(new THREE.SphereGeometry(radius,48,32),mat);body.rotation.z=(index-5)*0.08;body.renderOrder=2;g.add(body);n.body=body;n.radius=radius;
 if(type==='ring'){
  const rc=document.createElement('canvas');rc.width=256;rc.height=32;const gx=rc.getContext('2d');
  const grd=gx.createLinearGradient(0,0,256,0);grd.addColorStop(0,'rgba(0,0,0,0)');grd.addColorStop(.15,'rgba(236,214,170,.15)');grd.addColorStop(.45,'rgba(244,228,196,.85)');grd.addColorStop(.55,'rgba(20,16,12,.2)');grd.addColorStop(.7,'rgba(232,210,168,.7)');grd.addColorStop(1,'rgba(0,0,0,0)');
  gx.fillStyle=grd;gx.fillRect(0,0,256,32);
  const rt=new THREE.CanvasTexture(rc);rt.colorSpace=THREE.SRGBColorSpace;
  const ring=new THREE.Mesh(new THREE.RingGeometry(radius*1.45,radius*2.35,72),new THREE.MeshBasicMaterial({map:rt,transparent:true,side:THREE.DoubleSide,depthWrite:false,color:0xfff0d4,opacity:.9}));
  ring.rotation.x=Math.PI/2.4;g.add(ring)}
 addCore(n,g,radius*2.1,.16,acc);
 addSelRing(n,g,radius*1.7);
 n.tourDist=radius*5.6+16;n.openDist=radius*3.3+8;n.labelLift=radius+6;n.head=0;n.pickPad=10;n.spinRate=.05;
 n.extent=type==='ring'?radius*2.15:radius;
}
function buildMarkers(){
 const keys=ORDER.concat(['overview']);
 const pts=layoutPts(keys.length);
 if(LOOK!=='C'){let cx=0,cy=0,cz=0;pts.forEach(p=>{cx+=p.x;cy+=p.y;cz+=p.z});cx/=pts.length;cy/=pts.length;cz/=pts.length;
  let bi=0,bd=1e9;pts.forEach((p,i)=>{const d=(p.x-cx)**2+(p.y-cy)**2+(p.z-cz)**2;if(d<bd){bd=d;bi=i}});
  const last=pts.length-1;if(bi!==last){const s=pts[bi];pts[bi]=pts[last];pts[last]=s}}
 keys.forEach((k,i)=>{
  const name=k==='overview'?'All Desks':k==='trades'?'Live Trades':NM[k]||(D[k]||{}).name||k;
  const sub=k==='overview'?'every desk at a glance':k==='trades'?'every desk, plain English':((D[k]||{}).sub||'');
  const acc=(k==='trades'||k==='w')?'#f2efe9':k==='overview'?'#ffe7c2':((D[k]||{}).acc||'#ffffff');
  const n={k,name,sub,acc,pos:pts[i]};
  if(LOOK==='A')buildStation(n);
  else if(LOOK==='B')buildBeacon(n);
  else if(k==='overview')buildSun(n);else buildPlanet(n,i);
  makeLabel(n);NODES.push(n);
 });
 if(LOOK==='C'){const ORB=[88,132,182,238,302,372,450,536,630,734,848];
  ORDER.forEach((k,i)=>{const r=ORB[i],incl=(i-5)*0.04;
   const curve=new THREE.EllipseCurve(0,0,r,r,0,6.2832,false,0);
   const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(160).map(p=>new THREE.Vector3(p.x,0,p.y)));
   const line=new THREE.LineLoop(geo,new THREE.LineBasicMaterial({color:0x8d8476,transparent:true,opacity:.22,depthWrite:false}));
   line.rotation.x=incl;scene.add(line);ORBITS.push(line)})}
}

let starMat=null;
function applyBloomRes(){if(!bloom)return;const w=Math.max(280,Math.round(innerWidth*AQ.bloomScale)),h=Math.max(200,Math.round(innerHeight*AQ.bloomScale));bloom.setSize(w,h)}
let W=1,H=1;
let framedAspect=-1;
const PORTRAIT_DIR=new THREE.Vector3(0.02,0.94,0.34).normalize();
function narrowFrame(){return LOOK==='C'&&W/Math.max(1,H)<0.92}
function systemRadius(){
 let r=48;
 for(const n of NODES){
  const ext=n.k==='overview'?28:Math.max(14,(n.radius||10)*1.35);
  r=Math.max(r,n.pos.length()+ext);
 }
 return r;
}
function fitDistance(radius){
 const aspect=Math.max(.25,camera.aspect||1);
 const v=THREE.MathUtils.degToRad(camera.fov);
 const h=2*Math.atan(Math.tan(v/2)*aspect);
 const edge=Math.max(radius/Math.tan(v/2),radius/Math.tan(h/2));
 return edge*1.08;
}
function sizeDistance(px){
 let minR=12;
 for(const n of NODES) if(n.radius) minR=Math.min(minR,n.radius);
 const v=THREE.MathUtils.degToRad(camera.fov);
 return (minR*Math.max(1,H))/(px*Math.tan(v/2));
}
const fitCam=new THREE.PerspectiveCamera(50,1,.15,24000);
function diskFits(scale,dist,dir){
 fitCam.fov=camera.fov;fitCam.aspect=camera.aspect;fitCam.updateProjectionMatrix();
 fitCam.position.copy(dir).multiplyScalar(dist);fitCam.lookAt(0,0,0);fitCam.updateMatrixWorld();
 const tanV=Math.tan(THREE.MathUtils.degToRad(fitCam.fov)/2),m=12;
 for(let a=0;a<24;a++){const yaw=a/24*Math.PI*2,c=Math.cos(yaw),si=Math.sin(yaw);
  for(const n of NODES){if(!n.canon)continue;
   const x=n.canon.x*scale,y=n.canon.y,z=n.canon.z*scale;
   _v.set(x*c-z*si,y,x*si+z*c);_v.project(fitCam);
   if(_v.z>1)return false;
   const px=(_v.x+1)*.5*W,py=(1-_v.y)*.5*H;
   const d=Math.max(1,fitCam.position.distanceTo(_v));
   const ext=n.extent||n.radius||16;
   const rpx=(ext/d)/tanV*(H/2);
   if(px-rpx<m||px+rpx>W-m||py-rpx<m||py+rpx>H-m)return false}}
 return true}
function layoutMetrics(sx,sz,dist,dir){
 fitCam.fov=camera.fov;fitCam.aspect=camera.aspect;fitCam.updateProjectionMatrix();
 fitCam.position.copy(dir).multiplyScalar(dist);fitCam.lookAt(0,0,0);fitCam.updateMatrixWorld();
 const tanV=Math.tan(THREE.MathUtils.degToRad(fitCam.fov)/2);
 let minPx=1e9,left=1e9,right=1e9,top=1e9,bot=-1e9;
 for(const n of NODES){
  if(!n.canon||!n.radius)continue;
  _v.set(n.canon.x*sx,n.canon.y,n.canon.z*sz);
  const d=Math.max(1,fitCam.position.distanceTo(_v));
  const ext=n.extent||n.radius;
  _v.project(fitCam);
  if(_v.z>1){left=-1e6;continue}
  const px=(_v.x+1)*.5*W,py=(1-_v.y)*.5*H;
  const rpx=(ext/d)/tanV*(H/2);
  const dia=(2*n.radius/d)/tanV*(H/2);
  if(dia<minPx)minPx=dia;
  left=Math.min(left,px-rpx);right=Math.min(right,W-(px+rpx));
  if(n.canon.length()>40){if(py<top)top=py;if(py>bot)bot=py}}
 return {minPx,left,right,top,bot}}
function portraitFit(){
 const dir=PORTRAIT_DIR;
 let dist=sizeDistance(22),sx=.4,sz=1;
 for(let pass=0;pass<6;pass++){
  let best=null;
  for(let i=0;i<=18;i++){
   const z=.3+i*(2.4-.3)/18;
   let lo=.06,hi=1.35,bs=.06;
   for(let k=0;k<11;k++){
    const mid=(lo+hi)/2,m=layoutMetrics(mid,z,dist,dir);
    if(m.left>=12&&m.right>=12){bs=mid;lo=mid}else hi=mid}
   const m=layoutMetrics(bs,z,dist,dir);
   const vErr=Math.abs(m.top-.20*H)+Math.abs(m.bot-.80*H);
   const clip=(m.top<.15*H?(.15*H-m.top)*5:0)+(m.bot>.85*H?(m.bot-.85*H)*5:0);
   const size=m.minPx<18?(18-m.minPx)*36:0;
   const edge=(m.left<12||m.right<12)?800:0;
   const err=vErr+clip+size+edge;
   if(!best||err<best.err)best={err,sx:bs,sz:z,m}}
  sx=best.sx;sz=best.sz;
  if(best.m.minPx>=18&&best.m.minPx<=26)break;
  dist*=best.m.minPx/(best.m.minPx<18?20.5:23);
  dist=Math.max(420,Math.min(4600,dist))}
 return {sx,sz,dist}}
function largestScale(dist,dir){
 let lo=.12,hi=1.35,best=.12;
 for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(diskFits(mid,dist,dir)){best=mid;lo=mid}else hi=mid}
 return best*.98}
function applyDiskScale(sx,sz){
 if(LOOK!=='C')return;
 for(const n of NODES){
  if(!n.canon)n.canon=n.pos.clone();
  n.pos.set(n.canon.x*sx,n.canon.y,n.canon.z*(sz==null?sx:sz));
  if(n.group)n.group.position.copy(n.pos);
  const u=n.body&&n.body.material&&n.body.material.uniforms&&n.body.material.uniforms.uSun;
  if(u&&n.pos.lengthSq()>1)u.value.copy(n.pos).negate().normalize();
 }
 for(const line of ORBITS)line.scale.set(sx,1,sz==null?sx:sz);
}
function fitHome(){
 if(LOOK!=='C'||!NODES.length)return;
 for(const n of NODES) if(!n.canon)n.canon=n.pos.clone();
 const narrow=narrowFrame();
 let dist,dir;
 if(narrow){const fit=portraitFit();dist=fit.dist;dir=PORTRAIT_DIR;applyDiskScale(fit.sx,fit.sz)}
 else{dist=sizeDistance(20);dir=HOME_DIR;applyDiskScale(largestScale(dist,dir))}
 const aspect=camera.aspect;
 const changed=Math.abs(aspect-framedAspect)>.01;
 framedAspect=aspect;
 HOME.tgt.set(0,0,0);
 HOME.pos.copy(dir).multiplyScalar(dist);
 HOME.intro.copy(dir).multiplyScalar(dist*.14);
 ctl.maxDistance=Math.max(dist*2.4,2800);
 ctl.minDistance=26;
 const touring=root.classList.contains('tour')||!!fly||!!inDesk;
 if(!live||(changed&&!touring&&!busy)){
  camera.position.copy(HOME.pos);ctl.target.copy(HOME.tgt);camera.lookAt(HOME.tgt);ctl.update();
 }
}
function applySize(){
 W=innerWidth;H=innerHeight;renderer.setPixelRatio(AQ.dpr);renderer.setSize(W,H,false);
 if(composer){composer.setPixelRatio(AQ.dpr);composer.setSize(W,H);applyBloomRes()}
 camera.aspect=W/H;camera.updateProjectionMatrix();
 if(starMat)starMat.uniforms.uPR.value=AQ.dpr;
 fitHome();
}
addEventListener('resize',applySize);
function makeComposer(){
 const gl2=renderer.capabilities.isWebGL2;
 AQ.samples=gl2?(MOB?2:4):0;
 let rt;
 try{rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:AQ.samples})}catch(e){AQ.samples=0;rt=new THREE.WebGLRenderTarget(2,2)}
 composer=new EffectComposer(renderer,rt);composer.setPixelRatio(AQ.dpr);composer.addPass(new RenderPass(scene,camera));
 const b=LOOK==='A'?[.4,.34,.8]:LOOK==='B'?[.55,.42,.68]:[.48,.4,.66];
 bloom=new UnrealBloomPass(new THREE.Vector2(256,256),b[0],b[1],b[2]);composer.addPass(bloom);composer.addPass(new OutputPass());
}
function perfReport(){
 const a=[],r=[];
 for(let i=0;i<AQ.fn;i++){a.push(AQ.frameMs[i]);r.push(AQ.renderMs[i])}
 const pick=(arr,p)=>{if(!arr.length)return 0;const s=arr.slice().sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(p*(s.length-1)))].toFixed(2)};
 return{frames:a.length,frameP50:pick(a,.5),frameP95:pick(a,.95),renderP50:pick(r,.5),renderP95:pick(r,.95),dpr:AQ.dpr,dprCap:+AQ.dprCap.toFixed(2),devicePixelRatio:dev,stars:AQ.starDraw,starCap:AQ.starCap,bloom:AQ.bloomOn,bloomScale:+AQ.bloomScale.toFixed(2),msaa:AQ.samples,look:LOOK,tier:AQ.tier,locked:LOCK,mob:MOB,steps:AQ.log.slice()};
}
function adapt(renderMs){
 if(LOCK||fly||(typeof TOUR!=='undefined'&&TOUR.on))return;
 AQ.cool++;if(AQ.fn<90||AQ.cool<50)return;
 const s=[];for(let i=0;i<AQ.fn;i++)s.push(AQ.renderMs[i]);s.sort((x,y)=>x-y);
 const p50=s[Math.floor(s.length*.5)]||0,p95=s[Math.floor(s.length*.95)]||0;
 const drop=()=>{
  if(AQ.bloomScale>0.22){AQ.bloomScale=Math.max(0.2,+(AQ.bloomScale*0.75).toFixed(2));applyBloomRes();AQ.log.push('bloom x'+AQ.bloomScale);return true}
  if(starGeo&&AQ.starDraw>2200){AQ.starDraw=Math.max(2200,Math.floor(AQ.starDraw*.72));starGeo.setDrawRange(0,AQ.starDraw);AQ.log.push('stars '+AQ.starDraw);return true}
  if(AQ.dpr>AQ.dprFloor+0.05){AQ.dpr=Math.max(AQ.dprFloor,+(AQ.dpr-0.25).toFixed(2));applySize();AQ.log.push('dpr '+AQ.dpr);return true}
  if(AQ.bloomOn){bloom.enabled=false;AQ.bloomOn=false;AQ.log.push('bloom off');return true}
  return false};
 const raise=()=>{
  if(AQ.dpr<AQ.dprCap-0.05){AQ.dpr=Math.min(AQ.dprCap,+(AQ.dpr+0.25).toFixed(2));applySize();AQ.log.push('dpr up '+AQ.dpr);return true}
  if(starGeo&&AQ.starDraw<AQ.starCap){AQ.starDraw=AQ.starCap;starGeo.setDrawRange(0,AQ.starDraw);AQ.log.push('stars full');return true}
  if(!AQ.bloomOn){bloom.enabled=true;AQ.bloomOn=true;AQ.bloomScale=MOB?.32:.42;applyBloomRes();AQ.log.push('bloom on');return true}
  return false};
 if(p95>10||p50>6.5){if(drop()){AQ.cool=0;AQ.fn=0;AQ.fi=0}}
 else if(p95<3.2&&p50<2.2){if(raise()){AQ.cool=0;AQ.fn=0;AQ.fi=0}}
}

const ctl=new OrbitControls(camera,cv);
ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.enablePan=false;
ctl.minDistance=LOOK==='C'?20:5;ctl.maxDistance=LOOK==='C'?2800:2000;
ctl.maxPolarAngle=Math.PI-.05;ctl.minPolarAngle=.05;
ctl.rotateSpeed=MOB?.55:.42;ctl.zoomSpeed=.75;ctl.autoRotate=false;ctl.autoRotateSpeed=LOOK==='C'?.16:.1;
ctl.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_ROTATE};
camera.position.copy(HOME.pos);ctl.target.copy(HOME.tgt);camera.lookAt(HOME.tgt);

let fly=null,live=false,idleT=0,greetDone=false;
let HOV=null,SEL=null,mx=0,my=0,busy=false,inDesk=null;
function flyTo(pos,tgt,dur,done,onT,easeFn){
 const p0=camera.position.clone(),t0=ctl.target.clone(),p1=pos.clone(),t1=tgt.clone();
 const q0=camera.quaternion.clone();
 camera.position.copy(p1);camera.up.set(0,1,0);camera.lookAt(t1);const q1=camera.quaternion.clone();
 camera.position.copy(p0);camera.quaternion.copy(q0);if(q0.dot(q1)<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);
 const mid=p0.clone().lerp(p1,.5),chord=p1.clone().sub(p0),len=chord.length()||1;
 const side=new THREE.Vector3().crossVectors(chord,new THREE.Vector3(0,1,0));
 if(side.lengthSq()<1e-8)side.set(1,0,0);side.normalize();
 const lift=Math.min(42,len*0.065);mid.add(side.multiplyScalar(lift*.5));mid.y+=lift*.6;
 // Quadratic bezier is a 3-point spline. Catmull-Rom with only three points reads off the end of its point list.
 const curve=new THREE.QuadraticBezierCurve3(p0,mid,p1);
 fly={curve,q0,q1,t0,t1,p1,d:dur,s:performance.now(),done,onT,e:easeFn||ease};ctl.enabled=false;ctl.autoRotate=false;
}
function applyMarker(n,dt){
 const uI=n.beam.material.uniforms.uI.value,hot=uI>n.base+.25||n===HOV||n===SEL;
 const target=hot?Math.min(2.15,uI/n.base):1;
 n._k+=(target-n._k)*(1-Math.exp(-dt*7));
 if(n.coreSpr){const s=n.coreBase*(.9+.18*n._k);n.coreSpr.scale.set(s,s,1);n.coreSpr.material.opacity=Math.min(1,n.coreOp*(.72+.32*n._k))}
 if(n.halo)n.halo.material.opacity=n.haloOp*(.8+.35*n._k);
 if(n.ring)n.ring.visible=!!hot;
 if(n.spin)n.spin.rotation.y+=dt*(n.spinRate||.1);
 if(n.body&&LOOK==='C')n.body.rotation.y+=dt*(n.k==='overview'?.015:.07);
}
function lit(n2){for(const q of NODES){const on=q===n2;q.L.classList.toggle('hov',on&&q===HOV);q.L.classList.toggle('sel',on&&q===SEL);q.beam.material.uniforms.uI.value=on?1.7:q.base;q.beam.material.uniforms.uM.value=on?.85:(COLOR_PILLAR[q.k]?.5:0);if(q.ring)q.ring.visible=on}}

const usd=(v,s)=>{if(v==null||!isFinite(v))return'—';const a=Math.abs(v),t=a>=1e4?Math.round(a).toLocaleString('en-US'):a.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});return(v<0?'−':s&&v>0?'+':'')+'$'+t};
const cl=v=>v>.005?'g':v<-.005?'r':'';const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FIN={doc:null,age:1e9};
JV.fetchFinance=function(){return fetch('finance/state',{cache:'no-store'}).then(r=>{FIN.age=+(r.headers.get('X-Relay-Age')||1e9);return r.ok?r.json():null}).then(d=>{if(d&&d.balances)FIN.doc=d;return d}).catch(()=>null)};
JV.fetchFinance();setInterval(JV.fetchFinance,60000);
const PER={doc:null,age:1e9};
JV.fetchPersonal=function(){return fetch('personal/state',{cache:'no-store'}).then(r=>{PER.age=+(r.headers.get('X-Relay-Age')||1e9);return r.ok?r.json():null}).then(d=>{if(d&&(d.today||d.week))PER.doc=d;return d}).catch(()=>null)};
JV.fetchPersonal();setInterval(JV.fetchPersonal,60000);
function nyNow(){try{const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),o={};for(const p of f)o[p.type]=p.value;return{iso:o.year+'-'+o.month+'-'+o.day,min:(+o.hour)*60+(+o.minute)}}catch(e){const d=new Date();return{iso:d.toISOString().slice(0,10),min:d.getHours()*60+d.getMinutes()}}}
const fmtMin=m=>{const h=Math.floor(m/60),mm=m%60;return(h%12||12)+':'+String(mm).padStart(2,'0')+' '+(h<12?'AM':'PM')};
function perState(){const d=PER.doc,t=d&&d.today;if(!t)return null;const now=nyNow(),live=!t.date||t.date===now.iso;const bl=(t.schedule||[]).map(b=>({...b}));let cur=null,nxt=null;
 if(live){for(const b of bl){if(b.start==null){b.st='';continue}if(now.min>=(b.end!=null?b.end:b.start+60)){b.st='done'}else if(now.min>=b.start){b.st='now';if(!cur)cur=b}else{b.st='later';if(!nxt){nxt=b;b.st='next'}}}}
 return{d,t,now,live,bl,cur,nxt}}
function perAge(d){const t=d&&(d.built_at?d.built_at*1000:0),u=d&&d.today&&Date.parse(d.today.updated);const ts=u||t;if(!ts)return'';const m=(Date.now()-ts)/6e4;return m<2?'updated just now':m<90?'updated '+Math.round(m)+' min ago':m<2160?'updated '+Math.round(m/60)+'h ago':'updated '+Math.round(m/1440)+' days ago'}
function info(n){const S=window.JVS;if(!S)return null;const M=S.M||{};
 if(n.k==='f'){const d=FIN.doc;if(!d)return{big:null,rows:[],sub:'connecting',bl:'checking balance',plain:1,lbl:'Balance'};const t=d.month_to_date||{};return{big:d.balances.current,bl:'checking balance',plain:1,lbl:'Balance',rows:[['In this month',usd(t.money_in)],['Out this month',usd(t.money_out)]],sub:'Square · read-only'}}
 if(n.k==='me'){const P=perState();if(!P)return{btxt:'—',rows:[],sub:'connecting',lbl:'Today'};const b=P.cur||P.nxt;return{btxt:b?(P.cur?'Now · ':'Next · ')+fmtMin(b.start):(P.live?'Done for today':'—'),lbl:'Today',rows:[['Focus',(P.t.workout&&P.t.workout.name)||P.t.focus||'—'],['Blocks',String(P.bl.length)]],sub:'ARES plan'}}
 if(n.k==='overview')return{big:S.tpl,bl:'today, all desks',rows:[['Total equity',usd(S.teq)],['Desks live',S.ok+' of '+S.n],['Trades today',String(S.ttr)]],sub:`${S.ok} of ${S.n} live`};
 if(n.k==='trades')return{big:S.tpl,bl:'today, all desks',rows:[['Trades today',String(S.ttr)],['Open now',String(S.openN)]],sub:'live feed'};
 const m=M[n.k];if(!m)return{big:null,rows:[],sub:'connecting'};const st=(m.status&&m.status[1])||'';
 if(n.k==='t')return{big:m.eq,bl:'best of 1,000',plain:1,rows:[['Start',usd(m.start)],['Status',st]],sub:`${st||'paper'} · paper`};
 const r=[['Equity',usd(m.eq)]];if(n.k!=='m')r.push(['Open',String(m.open||0)]);if(m.trades)r.push(['Trades today',String(m.trades)]);if(st)r.push(['Status',st]);
 return{big:m.today,bl:'today',rows:r,sub:`${st||'paper'} · paper`}}
function tipHTML(n){const f=info(n);let h=`<div class="k">${esc(n.name)}</div>`;
 if(f){h+=`<div class="row"><span>${esc(f.lbl||(f.plain?'Best':'Today'))}</span><b>${f.btxt!=null?esc(f.btxt):f.big==null?'—':usd(f.big,!f.plain)}</b></div>`;for(const r of f.rows)h+=`<div class="row"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`}else h+='<div class="row"><span>Loading live data</span><b></b></div>';
 return h+`<div class="hint">Click to enter</div><button class="go">Enter</button>`}
/* ---- hover / select / open ---- */

function setTip(n){const h=tipHTML(n);if(TIP._h!==h){TIP._h=h;TIP.innerHTML=h}}
function hover(n){if(HOV===n)return;HOV=n;lit(n||SEL);cv.classList.toggle('hot',!!n);if(n){setTip(n);TIP.classList.add('on')}else if(!SEL)TIP.classList.remove('on')}
function select(n){SEL=n;root.classList.toggle('tip',!!n);lit(n);if(n){setTip(n);TIP.classList.add('on')}else TIP.classList.remove('on')}
function choose(n){JV.audioInit();if(MOB&&SEL!==n){select(n);return}open(n)}
function showDesk(n){inDesk=n;DESK.innerHTML=deskHTML(n);DESK.scrollTop=0;DESK.classList.add('on');bindDesk()}
function open(n){if(busy||!n)return;busy=true;select(null);hover(null);ctl.autoRotate=false;
 const head=n.pos.clone();head.y+=n.head||0;const dir=camera.position.clone().sub(head);
 if(dir.y<n.openDist*.15)dir.y=n.openDist*.15;if(dir.lengthSq()<1e-4)dir.set(0,.2,1);dir.normalize();
 const pos=head.clone().add(dir.multiplyScalar(n.openDist));
 if(!inDesk)JV.lastView={pos:camera.position.clone(),tgt:ctl.target.clone()};
 let fl=false;const dim=n.k==='overview';
 flyTo(pos,head,1700,()=>{showDesk(n);setTimeout(()=>{FL.classList.remove('on');busy=false;for(const c of CORES)c.material.opacity=c._o},320)},t=>{
  const cf=1-.75*Math.min(1,Math.max(0,(t-.15)/.5));if(dim)for(const c of CORES)c.material.opacity=c._o*cf;
  if(t>.66&&!fl){fl=true;FL.classList.add('on')}})}
function backToWorld(){if(!inDesk)return;for(const c of CORES)c.material.opacity=c._o;inDesk=null;DESK.classList.remove('on');
 const lv=JV.lastView||{pos:HOME.pos,tgt:HOME.tgt};flyTo(lv.pos.clone(),lv.tgt.clone(),1500,()=>{idleT=performance.now()})}
JV.resetDesk=()=>{for(const c of CORES)c.material.opacity=c._o;inDesk=null;DESK.classList.remove('on');FL.classList.remove('on');busy=false;fly=null;ctl.enabled=true;
 if(JV.lastView){camera.position.copy(JV.lastView.pos);ctl.target.copy(JV.lastView.tgt);camera.lookAt(ctl.target)}};
addEventListener('keydown',e=>{if(!JV.on)return;if(e.key==='Escape'&&inDesk){e.stopImmediatePropagation();backToWorld()}},true);
TIP.addEventListener('click',e=>{if(e.target.closest('.go')&&SEL){e.stopPropagation();open(SEL)}});

const etT=t=>{const d=new Date((t>1e12?t:t*1000));return d.toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})};
function evs(k){const TF=(window.JVD&&JVD.TF)||{},d=TF.doc||{};return(d.events||[]).filter(e=>e.desk!=='k'&&(!k||e.desk===k)).slice().sort((a,b)=>(b.t||0)-(a.t||0))}
function holds(k){const TF=(window.JVD&&JVD.TF)||{},d=TF.doc||{};return(d.holdings||[]).filter(h=>h.desk!=='k'&&(!k||h.desk===k))}
function evLine(e,showDeskName){const FN=(window.JVD&&JVD.FEEDN)||{};return`<div class="li"><span>${showDeskName?`<em style="margin:0 8px 0 0;color:${(D[e.desk]||{}).acc||'#aaa'}">${esc(FN[e.desk]||e.desk)}</em>`:''}${esc(e.act)} ${esc(e.sym)}${e.qty?` <em>${esc(e.qty)}${e.px?' @ '+esc(e.px):''}</em>`:''}</span><span>${e.pnl!=null?`<b class="${cl(+e.pnl)}">${usd(+e.pnl,1)}</b> · `:''}${e.t?etT(e.t):''}</span></div>`}
function spark(series){const pts=(series||[]).map(p=>Array.isArray(p)?[+p[0],+p[1]]:[+(p.t||p.ts),+(p.v!=null?p.v:p.equity)]).filter(p=>isFinite(p[0])&&isFinite(p[1]));if(pts.length<2)return'';
 const x0=pts[0][0],x1=pts[pts.length-1][0],ys=pts.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),sx=x=>(x-x0)/((x1-x0)||1)*1000,sy=y=>110-(y-y0)/((y1-y0)||1)*100;
 const d=pts.map((p,i)=>(i?'L':'M')+sx(p[0]).toFixed(1)+' '+sy(p[1]).toFixed(1)).join(' '),up=pts[pts.length-1][1]>=pts[0][1],c=up?'#4ee39a':'#ff5f7e';
 return`<svg class="eq" viewBox="0 0 1000 120" preserveAspectRatio="none"><defs><linearGradient id="jvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L1000 120 L0 120 Z" fill="url(#jvg)"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
function deskHTML(n){const S=window.JVS||{},M=S.M||{},k=n.k;
 let h=`<div class="wrap" style="--c:${n.acc}"><div class="top"><div class="crumb">Dashboard</div><button class="bk" data-a="back">Back to the world · Esc</button></div><h1>${esc(n.name)}</h1>`;
 if(k==='overview'){const ag=(window.JVD&&JVD.KEYS||[]).filter(x=>!(JVD.META||{})[x]);
  h+=`<p class="lead">Every paper desk in one place. Paper money only, live from the box.</p><div class="g3"><div class="card"><div class="ct">All desks</div><div class="chips"><span class="chip2">${S.ok!=null?S.ok+' of '+S.n+' live':'connecting'}</span><span class="chip2">Paper money</span></div><div class="hero ${cl(S.tpl)}">${usd(S.tpl,1)}</div><div class="sub2">today · total equity <b>${usd(S.teq)}</b></div><button class="gbtn" data-a="full" data-k="overview">Open full overview</button></div>
  <div class="card"><div class="ct">Record</div><div class="txt"><b style="color:#ece8e1">${S.ttr||0}</b> trades today across ${S.n||0} desks · <b style="color:#ece8e1">${S.openN||0}</b> open right now.</div></div>
  <div class="card rows"><div class="ct">Today by desk</div>${ag.map(x=>M[x]?`<div class="rw"><span>${esc(NM[x])}</span><span class="${cl(M[x].today)}">${usd(M[x].today,1)}</span></div>`:'').join('')}</div></div>
  <div class="mini">${NODES.filter(q=>q.k!=='overview').map(q=>{const f=info(q)||{};return`<div class="card" data-a="desk" data-k="${q.k}"><div class="ct" style="color:${q.acc}">${esc(q.name)}</div><div class="hero ${f.plain?'':cl(f.big)}" style="font-size:24px">${f.btxt!=null?esc(f.btxt):f.big==null?'—':usd(f.big,!f.plain)}</div><div class="sub2">${esc(f.bl||'')}</div></div>`}).join('')}</div>`}
 else if(k==='f'){h+=finHTML()}
 else if(k==='me'){h+=perHTML()}
 else if(k==='trades'){const E=evs(null).slice(0,30),HO=holds(null);
  h+=`<p class="lead">Every desk's trades today, newest first, in plain English.</p><div class="g3"><div class="card"><div class="ct">Live trades</div><div class="chips"><span class="chip2">Today</span><span class="chip2">Paper money</span></div><div class="hero ${cl(S.tpl)}">${usd(S.tpl,1)}</div><div class="sub2">today, all desks · <b>${S.ttr||0}</b> trades</div><button class="gbtn" data-a="full" data-k="trades">Open full feed</button></div>
  <div class="card"><div class="ct">Holding now <small>${HO.length}</small></div><div class="list">${HO.slice(0,6).map(x=>`<div class="li"><span>${esc(x.side||'')} ${esc(x.sym)} <em>${esc(x.qty||'')}</em></span><span>${x.unreal!=null?usd(+x.unreal,1):''}</span></div>`).join('')||'<div class="txt">Nothing open.</div>'}</div></div>
  <div class="card rows"><div class="ct">Feed</div><div class="rw"><span>Events today</span><span>${evs(null).length}</span></div><div class="rw"><span>Closed with P&amp;L</span><span>${evs(null).filter(e=>e.pnl!=null).length}</span></div><div class="rw"><span>Open now</span><span>${S.openN||0}</span></div></div></div>
  <div class="card full list"><div class="ct">Today's trades</div>${E.map(e=>evLine(e,1)).join('')||'<div class="txt">No trades yet today. They land here the moment a desk fills.</div>'}</div>`}
 else{const m=M[k]||{},st=(m.status&&m.status[1])||'connecting',E=evs(k),HO=holds(k),isT=k==='t',hero=isT?m.eq:m.today;
  h+=`<p class="lead">${esc(n.sub)}. Paper money only; fees and slippage are charged on every trade, so the record is honest.</p>
  <div class="g3"><div class="card"><div class="ct">${esc(n.name)}</div><div class="chips"><span class="chip2">${esc(st)}</span><span class="chip2">Paper money</span></div><div class="hero ${isT?'':cl(hero)}">${hero==null?'—':usd(hero,!isT)}</div><div class="sub2">${isT?'best balance of 1,000 strategies':`today · equity <b>${usd(m.eq)}</b>${m.start!=null?' · day started at '+usd(m.start):''}`}</div><button class="gbtn" data-a="full" data-k="${k}">Open full desk</button></div>
  <div class="card"><div class="ct">Record</div><div class="txt">${(m.w||0)+(m.l||0)?`<b style="color:#ece8e1;font-size:22px">${m.win!=null?Math.round(m.win*100)+'%':'—'}</b> win rate<br>${esc(m.wl||'')} closed`:'No closed trades yet. Fees and slippage are charged on every paper trade, so the record is honest.'}</div></div>
  <div class="card rows"><div class="ct">Live status</div><div class="rw"><span>Status</span><span>${esc(st)}</span></div><div class="rw"><span>Open positions</span><span>${m.open||0}</span></div><div class="rw"><span>Trades today</span><span>${m.trades||0}</span></div><div class="rw"><span>Capital at work</span><span>${usd(m.risk||0)}</span></div></div></div>
  <div class="card full"><div class="ct">Paper equity</div>${spark(m.series)||'<div class="txt">The equity curve draws itself as the desk trades.</div>'}</div>
  <div class="card full list"><div class="ct">Open positions <small>${HO.length||m.open||0}</small></div>${HO.map(x=>`<div class="li"><span>${esc(x.side||'')} ${esc(x.sym)} <em>${esc(x.name||'')} ${esc(x.qty||'')}${x.entry?' @ '+esc(x.entry):''}</em></span><span>${x.unreal!=null?`<b class="${cl(+x.unreal)}">${usd(+x.unreal,1)}</b>`:''}</span></div>`).join('')||'<div class="txt">Nothing open. It waits for a setup that passes every rule.</div>'}</div>
  <div class="g3"><div class="card list"><div class="ct">Recent trades</div>${E.slice(0,7).map(e=>evLine(e,0)).join('')||'<div class="txt">Closed trades land here.</div>'}</div>
  <div class="card"><div class="ct">What it's doing</div><div class="txt">${esc(n.sub)}.<br><br>${esc(st.charAt(0)+st.slice(1).toLowerCase())}. ${m.open?m.open+' position'+(m.open>1?'s':'')+' open.':'Flat right now.'}</div></div>
  <div class="card rows"><div class="ct">Numbers</div><div class="rw"><span>Equity</span><span>${usd(m.eq)}</span></div><div class="rw"><span>Day start</span><span>${usd(m.start)}</span></div><div class="rw"><span>Today</span><span class="${cl(m.today)}">${usd(m.today,1)}</span></div><div class="rw"><span>Win rate</span><span>${m.win!=null?Math.round(m.win*100)+'%':'—'}</span></div></div></div>`}
 return h+'</div>'}

function finHTML(){const d=FIN.doc;if(!d)return'<p class="lead">Connecting to your accounts, sir.</p>';
 const b=d.balances||{},mt=d.month_to_date||{},l30=d.last_30_days||{},bu=d.budget||{},sb=d.subscriptions||{items:[]},ac=d.account||{};
 const t0=Date.parse(d.as_of),hrs=t0?(Date.now()-t0)/36e5:null,ago=hrs==null?'':hrs<1?'updated just now':hrs<36?'updated '+Math.max(1,Math.round(hrs))+'h ago':'updated '+Math.round(hrs/24)+' days ago';
 const dd=s=>{const x=new Date(s+'T12:00:00');return isNaN(x)?s:x.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
 const cats=(d.spend_by_category_30d||[]),mx=Math.max(1,...cats.map(c=>c.amount));
 const rec=(d.recent_transactions||[]).slice(0,12),tm=(d.top_merchants_30d||[]).slice(0,6);
 const pct=bu.monthly_target?Math.min(100,bu.spent_mtd/bu.monthly_target*100):0,pace=bu.monthly_target?Math.min(100,bu.pace_to_date/bu.monthly_target*100):0;
 const bc=bu.status==='ahead of pace'?'#ffb36b':bu.status==='under pace'?'#4ee39a':'#e9cf8f';
 return`<p class="lead">Your own universe, sir: money in, money out, and exactly where it went. Read-only from your Square checking.</p>
 <div class="g3"><div class="card"><div class="ct">Balance</div><div class="chips"><span class="chip2">${esc(ac.institution||'Square')} ${esc(ac.mask||'')}</span><span class="chip2">Read-only</span></div><div class="hero">${usd(b.current)}</div><div class="sub2"><b>${usd(b.available)}</b> available · ${esc(ago)}</div></div>
 <div class="card rows"><div class="ct">This month <small>${mt.day_of_month||''} of ${mt.days_in_month||''} days</small></div><div class="rw"><span>Money in</span><span class="g">${usd(mt.money_in,1)}</span></div><div class="rw"><span>Money out</span><span>${usd(mt.money_out)}</span></div><div class="rw"><span>Net</span><span class="${cl(mt.net)}">${usd(mt.net,1)}</span></div><div class="rw"><span>Of which spending</span><span>${usd(mt.spending)}</span></div></div>
 <div class="card rows"><div class="ct">Last 30 days</div><div class="rw"><span>Money in</span><span class="g">${usd(l30.money_in,1)}</span></div><div class="rw"><span>Money out</span><span>${usd(l30.money_out)}</span></div><div class="rw"><span>Net</span><span class="${cl(l30.net)}">${usd(l30.net,1)}</span></div><div class="rw"><span>Of which spending</span><span>${usd(l30.spending)}</span></div></div></div>
 <div class="card full jnote"><div class="ct">JARVIS says</div><div class="txt">${esc(d.jarvis_note||'')}</div></div>
 <div class="card full"><div class="ct">Where it went <small>last 30 days</small></div>${cats.map(c=>`<div class="frow"><span>${esc(c.category)}</span><div class="fbar"><i style="width:${Math.max(2,c.amount/mx*100)}%"></i></div><span>${usd(c.amount)}</span></div>`).join('')||'<div class="txt">No spending yet.</div>'}</div>
 <div class="g2"><div class="card list"><div class="ct">Recent activity</div>${rec.map(r=>`<div class="li"><span>${esc(r.text)}</span><span class="${r.amount>0?'g':''}">${esc(dd(r.date))}</span></div>`).join('')}</div>
 <div class="card list"><div class="ct">Subscriptions <small>about ${usd(sb.per_month_total)} a month</small></div>${(sb.items||[]).map(x=>`<div class="li"><span>${esc(x.name)}<em>${esc(x.cadence)}</em></span><span>${usd(x.amount)}</span></div>`).join('')||'<div class="txt">None spotted yet.</div>'}</div></div>
 <div class="g2"><div class="card"><div class="ct">Budget <small>month to date</small></div><div class="hero" style="font-size:26px;color:${bc}">${usd(bu.spent_mtd)}</div><div class="fbar big"><i style="width:${pct}%;background:${bc}"></i><u style="left:${pace}%"></u></div><div class="sub2">${esc(bu.status||'')} · pace to date <b>${usd(bu.pace_to_date)}</b> of a <b>${usd(bu.monthly_target)}</b> month · ${usd(bu.left_this_month)} left<br><span style="color:#6c6c6c">${esc(bu.source||'')}</span></div></div>
 <div class="card list"><div class="ct">Top merchants <small>30 days</small></div>${tm.map(x=>`<div class="li"><span>${esc(x.merchant)}<em>${x.visits} visit${x.visits>1?'s':''}</em></span><span>${usd(x.amount)}</span></div>`).join('')}</div></div>`}
function perHTML(){const P=perState();if(!P)return'<p class="lead">Fetching today\'s plan from ARES, sir.</p>';
 const {d,t,now,live,bl,cur,nxt}=P,w=d.week||{},wk=t.workout||{},st=d.stale||{};
 const dayName=t.day||'Today',ago=perAge(d);
 const stale=(st.today||st.week)?'<span class="chip2">Showing last saved plan</span>':'';
 const hero=cur?esc(cur.what.length>34?cur.what.slice(0,32)+'…':cur.what):nxt?esc(nxt.what.length>34?nxt.what.slice(0,32)+'…':nxt.what):(live?'Done for today':'Plan on file');
 const heroLbl=cur?'On now':nxt?'Up next':'Today';const when=cur?`until ${cur.end!=null?fmtMin(cur.end):'later'}`:nxt?`at ${fmtMin(nxt.start)}`:'';
 const jn=cur?'You are in it, sir. Do try to look like you belong.':nxt?`Next, ${nxt.what.split(/[:,(]/)[0].toLowerCase()} at ${fmtMin(nxt.start)}. Punctuality is free, sir.`:live&&bl.length?'The day\'s blocks are done, sir. Eat, hydrate, sleep. In that order.':'Nothing scheduled, sir. Suspicious.';
 const days=(w.days||[]);
 return`<p class="lead">Your own area, sir: today's plan from ARES. Training and schedule only.</p>
 <div class="g3"><div class="card"><div class="ct">${esc(dayName)}${t.date?` <small>${esc(t.date.slice(5).replace('-','/'))}</small>`:''}</div><div class="chips"><span class="chip2">ARES</span>${stale}${live?'':'<span class="chip2">Plan is for '+esc(t.date)+'</span>'}</div><div class="hero" style="font-size:24px;line-height:1.15">${esc(wk.name||'Rest')}</div><div class="sub2">${esc(t.focus||'')}<br><span style="color:#6c6c6c">${esc(ago)}</span></div></div>
 <div class="card"><div class="ct">${heroLbl}</div><div class="hero" style="font-size:24px;line-height:1.15">${hero}</div><div class="sub2"><b>${esc(when)}</b>${cur&&cur.where?' · '+esc(cur.where):nxt&&nxt.where?' · '+esc(nxt.where):''}<br>${bl.length} block${bl.length===1?'':'s'} today</div></div>
 <div class="card jnote"><div class="ct">JARVIS says</div><div class="txt">${esc(jn)}</div></div></div>
 <div class="card full"><div class="ct">Today's schedule <small>${esc(now.iso)}</small></div><div class="tlx">${bl.map(b=>`<div class="tl1 ${b.st||''}"><span class="tt">${esc(b.time||(b.start!=null?fmtMin(b.start):''))}</span><i></i><div><b>${esc(b.what)}</b>${b.where?`<em>${esc(b.where)}</em>`:''}${b.st==='now'?'<u>Now</u>':b.st==='next'?'<u>Next</u>':''}</div></div>`).join('')||'<div class="txt">Nothing on the schedule.</div>'}</div></div>
 <div class="card full list"><div class="ct">Today's workout <small>${esc(wk.name||'')}</small></div>${(wk.exercises||[]).map(e=>`<div class="li"><span>${esc(e.name)}${e.notes?`<em>${esc(e.notes)}</em>`:''}</span><span>${esc(e.sets_reps||'')}</span></div>`).join('')||`<div class="txt">${esc(t.from_week||'No lifting on the plan today.')}</div>`}</div>
 <div class="g2"><div class="card list"><div class="ct">Reminders</div>${(t.reminders||[]).map(r=>`<div class="li"><span class="wr">${esc(r)}</span></div>`).join('')||'<div class="txt">None.</div>'}</div>
 <div class="card list"><div class="ct">Goals</div>${(w.goals||[]).map(r=>`<div class="li"><span class="wr">${esc(r)}</span></div>`).join('')||'<div class="txt">None set.</div>'}</div></div>
 <div class="card full"><div class="ct">This week <small>${esc(w.week_of?'of '+w.week_of.slice(5).replace('-','/'):'')}</small></div><div class="wkx">${days.map(x=>`<div class="wd ${x.is_today?'today':x.status==='done'?'done':''}"><b>${esc(x.day)}</b><span>${esc(x.date?x.date.slice(8):'')}</span><div>${esc(x.focus)}</div><em>${esc(x.practice&&!/^(none|off)$/i.test(x.practice)?x.practice:'No practice')}</em></div>`).join('')||'<div class="txt">Week plan not loaded yet.</div>'}</div>${w.break_plan?`<div class="sub2" style="margin-top:10px"><b>Break plan</b> · ${esc(w.break_plan)}</div>`:''}</div>
 <div class="g2"><div class="card list"><div class="ct">Recent lifts <small>self-reported</small></div>${(w.lifts||[]).map(l=>`<div class="li"><span>${esc(l.lift)}<em>${esc(l.date?l.date.slice(5).replace('-','/'):'')}</em></span><span><b>${esc(l.result)}</b></span></div>`).join('')||'<div class="txt">No lifts logged.</div>'}</div>
 <div class="card list"><div class="ct">Track times <small>self-reported</small></div>${(w.track||[]).map(x=>`<div class="li"><span>${esc(x.event)}</span><span><b>${esc(x.time)}</b></span></div>`).join('')||'<div class="txt">No times logged.</div>'}</div></div>`}
function bindDesk(){DESK.querySelectorAll('[data-a]').forEach(el=>el.onclick=e=>{e.stopPropagation();const a=el.dataset.a;if(a==='back')backToWorld();else if(a==='full')JV.close(el.dataset.k);else if(a==='desk'){const q=NODES.find(x=>x.k===el.dataset.k);if(q){JV.play('o_'+q.k);showDesk(q)}}})}
setInterval(()=>{if(JV.on&&inDesk&&!DESK.matches(':hover')){const y=DESK.scrollTop;DESK.innerHTML=deskHTML(inDesk);bindDesk();DESK.scrollTop=y}},5000);/* ---- labels ---- */

const labelItems=[];
const LABEL_OFF=[[0,-6],[.7,-10],[-.7,-10],[.95,26],[-.95,26],[0,48],[1.15,-18],[-1.15,-18],[0,-58],[.45,-54],[-.45,-54],[1.25,6],[-1.25,6],[0,78],[0,-108],[0,128],[1.7,-8],[-1.7,-8],[1.55,56],[-1.55,56],[.35,118],[-.35,118],[0,-150],[1.9,24],[-1.9,24]];
function ensureItems(){if(labelItems.length)return;for(const n of NODES)labelItems.push({n,x:0,y:0,ax:0,ay:0,vis:false,d:0})}
function boxArea(a,b){const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return w>0&&h>0?w*h:0}
function pointInRect(x,y,r){return x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]}
function crossT(x0,y0,x1,y1,rect){
 const L=rect[0],T=rect[1],R=rect[2],B=rect[3],dx=x1-x0,dy=y1-y0;let best=1;
 const edge=(t,x,y,horiz)=>{if(!(t>0.002&&t<best))return;if(horiz){if(x>=L-0.5&&x<=R+0.5)best=t}else if(y>=T-0.5&&y<=B+0.5)best=t};
 if(Math.abs(dy)>1e-4){edge((T-y0)/dy,x0+dx*(T-y0)/dy,T,1);edge((B-y0)/dy,x0+dx*(B-y0)/dy,B,1)}
 if(Math.abs(dx)>1e-4){edge((L-x0)/dx,L,y0+dy*(L-x0)/dx,0);edge((R-x0)/dx,R,y0+dy*(R-x0)/dx,0)}
 return best}
function tourCloseNode(){
 if(!TOUR.on||!TOUR.focus)return null;
 const n=TOUR.focus;
 return camera.position.distanceTo(n.pos)<(n.tourDist||90)*2.15?n:null}
function tick(){ensureItems();
 const fixed=[];
 const gr=$('jvgr');if(gr&&gr.classList.contains('on')&&!root.classList.contains('tour')){const b=gr.getBoundingClientRect();if(b.width)fixed.push([b.left-6,b.top-4,b.right+6,b.bottom+4,1])}
 const cap=$('jvcap');let capBox=null;
 if(cap&&cap.classList.contains('on')){const b=cap.getBoundingClientRect();if(b.height>8&&+getComputedStyle(cap).opacity>0.15){capBox=[b.left-14,b.top-12,b.right+14,b.bottom+10];fixed.push(capBox.concat([1]))}}
 const hudTop=MOB?76:46,hudBot=MOB?112:70;
 fixed.push([-10,-10,W+10,hudTop,1]);
 fixed.push([-10,H-hudBot,W+10,H+10,1]);
 const vF=camera.fov*Math.PI/180,tanV=Math.tan(vF/2);
 for(const it of labelItems){const n=it.n;
  _a.copy(n.pos).project(camera);it.ax=(_a.x+1)*.5*W;it.ay=(1-_a.y)*.5*H;
  _v.copy(n.pos);_v.y+=n.labelLift;_v.project(camera);
  it.x=(_v.x+1)*.5*W;it.y=(1-_v.y)*.5*H;it.vis=_a.z<1;it.d=camera.position.distanceTo(n.pos);
  it.rpx=n.radius?Math.max(12,(n.radius/Math.max(1,it.d))/tanV*(H/2)):22}
 labelItems.sort((a,b)=>a.d-b.d);
 const bodies=labelItems.filter(it=>it.vis).map(it=>[it.ax-it.rpx,it.ay-it.rpx,it.ax+it.rpx,it.ay+it.rpx,it.n]);
 function propose(it,index,obstacles){
  const n=it.n,w=n.lw||Math.max(72,n.name.length*6.6+24),h=n.lh||46;
  const ox=LABEL_OFF[index][0]*w,oy=LABEL_OFF[index][1];
  let lx=Math.max(w/2+4,Math.min(W-w/2-4,it.x+ox));
  let ly=Math.max(hudTop+h+2,Math.min(H-hudBot-4,it.y+oy));
  const bx=[lx-w/2,ly-h,lx+w/2,ly];
  const cx=lx,cy=ly-h*.5;
  let cost=index*6;
  for(const b of fixed)cost+=boxArea(bx,b)*(b[4]?8:1);
  for(const b of obstacles){
   cost+=boxArea(bx,b)*14;
   const hx=Math.min(bx[2],b[2])-Math.max(bx[0],b[0]);
   if(hx>-12){let gap;if(bx[3]<=b[1])gap=b[1]-bx[3];else if(b[3]<=bx[1])gap=bx[1]-b[3];else gap=-1;if(gap<10)cost+=(10-gap)*900}}
  for(const b of bodies){if(b[4]===n)continue;cost+=boxArea(bx,b)*18}
  if(pointInRect(it.ax,it.ay,bx))cost+=280;
  for(const b of obstacles) if(crossT(it.ax,it.ay,cx,cy,b)<0.98)cost+=360;
  return {cost,lx,ly,bx,cx,cy,off:index}}
 function placeLabel(it,obstacles){
  let best=null;
  for(let i=0;i<LABEL_OFF.length;i++){const s=propose(it,i,obstacles);if(!best||s.cost<best.cost)best=s}
  const n=it.n,w=n.lw||Math.max(72,n.name.length*6.6+24),h=n.lh||46;
  if(capBox&&boxArea(best.bx,capBox)>0){
   best.ly=Math.max(hudTop+h+2,Math.min(H-hudBot-4,capBox[1]-4));
   best.lx=Math.max(w/2+4,Math.min(W-w/2-4,best.lx));
   best.bx=[best.lx-w/2,best.ly-h,best.lx+w/2,best.ly];
   best.cx=best.lx;best.cy=best.ly-h*.5}
  it.lw=w;it.lh=h;it.lx=best.lx;it.ly=best.ly;it.box=best.bx;it.cx=best.cx;it.cy=best.cy;it.off=best.off}
 function shiftLabel(it,dy){
  const h=it.lh||46,w=it.lw||80;
  it.ly=Math.max(hudTop+h+2,Math.min(H-hudBot-4,it.ly+dy));
  it.box=[it.lx-w/2,it.ly-h,it.lx+w/2,it.ly];it.cx=it.lx;it.cy=it.ly-h*.5}
 function vGapOf(a,b){
  if(Math.min(a[2],b[2])-Math.max(a[0],b[0])<-8)return 99;
  if(a[3]<=b[1])return b[1]-a[3];if(b[3]<=a[1])return a[1]-b[3];return -1}
 const shown=[];
 for(const it of labelItems){const n=it.n,L=n.L;
  if(!it.vis||inDesk){it.box=null;if(L.style.opacity!=='0'){L.style.opacity='0';L.style.pointerEvents='none'}if(n.lead)n.lead.style.display='none';continue}
  placeLabel(it,shown.map(o=>o.box));shown.push(it)}
 for(let pass=0;pass<5;pass++){
  for(let i=0;i<shown.length;i++)for(let j=i+1;j<shown.length;j++){
   const a=shown[i],b=shown[j],gap=vGapOf(a.box,b.box);
   if(gap>=10)continue;
   const need=10-Math.max(0,gap);
   const lower=a.box[3]>=b.box[3]?a:b,upper=lower===a?b:a;
   const room=(H-hudBot-4)-lower.ly;
   if(room>=need)shiftLabel(lower,need);else shiftLabel(upper,-need)}}
 const close=tourCloseNode();
 if(close){for(const it of shown)if(it.n!==close){it.box=null;it.n.L.style.opacity='0';it.n.L.style.pointerEvents='none';if(it.n.lead)it.n.lead.style.display='none'}}
 for(const it of shown){const n=it.n,L=n.L;
  if(!it.box)continue;
  const fade=!!(capBox&&boxArea(it.box,capBox)>0);
  const op=fade?0:(n===HOV||n===SEL?1:.92);
  L.style.transform=`translate(${it.lx.toFixed(1)}px,${it.ly.toFixed(1)}px) translate(-50%,-100%)`;
  L.style.opacity=String(op);L.style.pointerEvents=fade?'none':'auto';
  if(!n.lead)continue;
  const hideLead=()=>{n.lead.style.display='none'};
  const x0=it.ax,y0=it.ay,x1=it.cx,y1=it.cy,dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
  const own=[it.box[0]-3,it.box[1]-3,it.box[2]+3,it.box[3]+3];
  if(fade||it.off===0||len<16||pointInRect(x0,y0,own)){hideLead();continue}
  const t1=crossT(x0,y0,x1,y1,own);
  if(!(t1<0.99)){hideLead();continue}
  let t0=0,blocked=false;
  const others=[];
  for(const o of shown) if(o!==it&&o.box) others.push([o.box[0]-3,o.box[1]-3,o.box[2]+3,o.box[3]+3]);
  if(capBox) others.push([capBox[0],capBox[1],capBox[2],capBox[3]]);
  for(const r of others){
   if(pointInRect(x0,y0,r)){const ex=crossT(x0,y0,x1,y1,r);if(!(ex<t1-0.02)){blocked=true;break}if(ex>t0)t0=ex}
   else {const en=crossT(x0,y0,x1,y1,r);if(en>t0+0.01&&en<t1-0.015){blocked=true;break}}}
  if(blocked||(t1-t0)*len<12){hideLead();continue}
  const sx=x0+dx*t0,sy=y0+dy*t0,ex=x0+dx*t1,ey=y0+dy*t1;
  n.lead.style.display='block';n.lead.style.width=Math.hypot(ex-sx,ey-sy).toFixed(1)+'px';
  n.lead.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(${Math.atan2(ey-sy,ex-sx)}rad)`}
 if(HOV&&!MOB){const tw=TIP.offsetWidth,th=TIP.offsetHeight;let x=mx+16,y=my+14;if(x+tw>W-10)x=mx-tw-16;if(y+th>H-10)y=my-th-14;TIP.style.transform=`translate(${x}px,${y}px)`}}
function refresh(){const S=window.JVS;if(!JV.greet&&JV.booted&&(S||JV.voiceDoc))JV.greetLine();
 for(const n of NODES){if(n.L.offsetWidth)n.lw=n.L.offsetWidth;if(n.L.offsetHeight)n.lh=n.L.offsetHeight;const f=info(n);n.I.textContent=f?f.sub:'connecting'}
 if(HOV)setTip(HOV);if(SEL)setTip(SEL);
 if(!greetDone&&JV.greet&&$('jvgal').classList.contains('on')&&JV.booted){greetDone=true;const g=$('jvgr');g.textContent=JV.greet;g.classList.add('on');setTimeout(()=>g.classList.remove('on'),7000)}}
setInterval(()=>{if(JV.on)refresh()},1000);
function pick(x,y){
 let lab=null,labD=1e9;
 for(const n of NODES){
  const L=n.L;if(!L||L.style.pointerEvents==='none'||+L.style.opacity<0.2)continue;
  const b=L.getBoundingClientRect();
  if(x<b.left-4||x>b.right+4||y<b.top-4||y>b.bottom+4)continue;
  const d=Math.hypot(x-(b.left+b.right)/2,y-(b.top+b.bottom)/2);
  if(d<labD){labD=d;lab=n}}
 if(lab)return lab;
 let body=null,bodyD=28;
 for(const n of NODES){
  _a.copy(n.pos).project(camera);if(_a.z>1)continue;
  const ax=(_a.x+1)*.5*W,ay=(1-_a.y)*.5*H,d=Math.hypot(x-ax,y-ay);
  if(d<bodyD){bodyD=d;body=n}}
 return body}
let down=null;
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!MOB&&e.pointerType==='mouse'&&!busy&&!fly)hover(pick(mx,my))});
cv.addEventListener('pointerup',e=>{if(!down)return;const m=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(m>7||busy)return;const n=pick(e.clientX,e.clientY);if(n)choose(n);else if(SEL)select(null)});
$('jvdash').onclick=e=>{e.stopPropagation();JV.audioInit();const o=NODES.find(n=>n.k==='overview')||NODES[NODES.length-1];open(o)};
function hintText(){const noun=LOOK==='C'?'planet':LOOK==='B'?'star':'station';
 return MOB?('Drag to look  ·  Pinch to zoom  ·  Tap a '+noun):('Drag to look  ·  Scroll to zoom  ·  Click a '+noun)}
ctl.addEventListener('start',()=>{ctl.autoRotate=false;cv.classList.add('drag');fly=null;ctl.enabled=true});
ctl.addEventListener('end',()=>{cv.classList.remove('drag');idleT=performance.now()});

let last=performance.now();
function frame(now){requestAnimationFrame(frame);
 const raw=now-last;const dt=Math.min(.05,raw/1000);
 if(!live||!JV.on||document.hidden){if(fly)fly.s+=raw;last=now;return}
 last=now;
 if(inDesk&&!fly&&DESK.classList.contains('on'))return;
 U.uT.value+=dt;
 for(const n of NODES)applyMarker(n,dt);
 if(fly){try{const u=Math.min(1,(now-fly.s)/fly.d),k=(fly.e||ease)(u);
  fly.curve.getPoint(k,camera.position);camera.quaternion.slerpQuaternions(fly.q0,fly.q1,k);ctl.target.lerpVectors(fly.t0,fly.t1,k);
  if(fly.onT)fly.onT(u);
  if(u>=1){camera.position.copy(fly.p1);ctl.target.copy(fly.t1);const f=fly;fly=null;ctl.enabled=true;ctl.update();f.done&&f.done()}}catch(err){if(!fly)return;camera.position.copy(fly.p1);ctl.target.copy(fly.t1);const f=fly;fly=null;ctl.enabled=true;ctl.update();f.done&&f.done()}}
 else{if(!ctl.autoRotate&&!busy&&!inDesk&&idleT&&now-idleT>9000)ctl.autoRotate=true;ctl.update()}
 const t0=performance.now();if(composer)composer.render();else renderer.render(scene,camera);const renderMs=performance.now()-t0;tick();
 if(AQ.fn<AQ.frameMs.length||true){AQ.frameMs[AQ.fi]=raw;AQ.renderMs[AQ.fi]=renderMs;AQ.fi=(AQ.fi+1)%AQ.frameMs.length;if(AQ.fn<AQ.frameMs.length)AQ.fn++}
 adapt(renderMs)}
requestAnimationFrame(frame);

JV.showGalaxy=function(intro,back){live=true;$('jvgal').classList.add('on');refresh();busy=false;
 const h=$('jvhint');if(h)h.textContent=hintText();
 if(intro){const far=HOME.pos.clone().add(HOME.intro);camera.position.copy(far);ctl.target.copy(HOME.tgt);camera.lookAt(HOME.tgt);
  flyTo(HOME.pos.clone(),HOME.tgt.clone(),3400,()=>{ctl.autoRotate=true;replayVisible(true);if(!tourDone())setTimeout(()=>JV.startTour(false),900)})}
 else if(back&&JV.lastView){const lv=JV.lastView;camera.position.copy(lv.pos).add(new THREE.Vector3(0,10,28));ctl.target.copy(lv.tgt);camera.lookAt(lv.tgt);
  flyTo(lv.pos.clone(),lv.tgt.clone(),1300,()=>{idleT=performance.now()})}
 else{camera.position.copy(HOME.pos);ctl.target.copy(HOME.tgt);camera.lookAt(HOME.tgt);ctl.autoRotate=true;replayVisible(true)}};

/* ---- guided tour: pacing is the audio clip. Camera arc is spline + quaternion slerp; the lead fraction is still wall-clock. ---- */
const TOUR={doc:null,age:1e9,on:false,i:-1,tok:0,src:null,raf:0,timer:0,timer2:0,fetched:0,focus:null};
const TOUR_MAX_AGE=1800;
JV.fetchTour=function(){TOUR.fetched=Date.now();return fetch('tour/state',{cache:'no-store'}).then(r=>{TOUR.age=+(r.headers.get('X-Relay-Age')||1e9);return r.ok?r.json():null}).then(d=>{if(d&&Array.isArray(d.stops)&&d.stops.length){TOUR.doc=d;if(JV.ctx)JV.preloadTour()}return d}).catch(()=>null)};
JV.fetchTour();
function tourFresh(){if(!TOUR.doc)return false;const ageS=(Date.now()/1000-(+TOUR.doc.ts||0));return ageS<TOUR_MAX_AGE}
function tourDone(){try{return sessionStorage.getItem('jv_tour')==='1'}catch(e){return false}}
function markTourDone(){try{sessionStorage.setItem('jv_tour','1')}catch(e){}}
const capEl=$('jvcap'),skipBtn=$('jvskipTour'),replayBtn=$('jvreplay'),listenBtn=$('jvlisten');
function replayVisible(v){replayBtn.classList.toggle('on',!!v&&!TOUR.on&&tourFresh())}
function stopTourAudio(){if(TOUR.src){try{TOUR.src.stop()}catch(e){}TOUR.src=null}cancelAnimationFrame(TOUR.raf);clearTimeout(TOUR.timer);clearTimeout(TOUR.timer2)}
function captionSentences(text,wb,dur){
 const sents=[];let curS={t0:0,words:[]};
 const src=(wb&&wb.length)?wb:text.split(/\s+/).map((w,i,a)=>[dur*i/a.length,w]);
 for(const [t,w] of src){if(!curS.words.length)curS.t0=t;curS.words.push({t,w});if(/[.!?]["']?$/.test(w)){sents.push(curS);curS={t0:0,words:[]}}}
 if(curS.words.length)sents.push(curS);return sents}
function showCaption(stop,dur){
 const sents=captionSentences(stop.text,stop.wb,dur);let idx=-1,spans=[],wi=-1;
 const render=i=>{const s=sents[i];capEl.innerHTML='<span class="tt">'+esc(stop.title||'')+'</span>'+s.words.map((w,j)=>'<span data-i="'+j+'">'+esc(w.w)+' </span>').join('');spans=Array.from(capEl.querySelectorAll('span[data-i]'));wi=-1};
 const tickCap=el=>{if(!TOUR.on)return;const t=el();let i=0;for(let j=0;j<sents.length;j++)if(t>=sents[j].t0-.05)i=j;
  if(i!==idx){idx=i;render(i)}
  const ws=sents[i].words;let c=-1;for(let j=0;j<ws.length;j++)if(t>=ws[j].t-.05)c=j;
  if(c!==wi){for(let j=0;j<spans.length;j++)spans[j].classList.toggle('on',j<=c);wi=c}
  TOUR.raf=requestAnimationFrame(()=>tickCap(el))};
 return tickCap}
function tourView(n){
 const head=n.pos.clone();head.y+=n.head||0;const dir=camera.position.clone().sub(head);
 const minY=(n.tourDist||40)*.16;if(dir.y<minY)dir.y=minY;if(dir.lengthSq()<1e-4)dir.set(0,minY,1);
 dir.normalize().multiplyScalar(n.tourDist||40);return{pos:head.clone().add(dir),tgt:head}}
function nodeOf(k){return NODES.find(n=>n.k===k)}
function endTour(skipped){if(!TOUR.on)return;TOUR.on=false;TOUR.focus=null;TOUR.tok++;stopTourAudio();markTourDone();root.classList.remove('tour');
 skipBtn.classList.remove('on');listenBtn.classList.remove('on');capEl.classList.remove('on');
 for(const q of NODES)q.beam.material.uniforms.uI.value=q.base;
 flyTo(HOME.pos.clone(),HOME.tgt.clone(),skipped?1200:1700,()=>{ctl.autoRotate=true;idleT=performance.now();replayVisible(true)})}
const FLY_FIRST=1700,FLY_MS=1050,LEAD=.62;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function tourKey(st){return 'tour_'+st.k+'_'+TOUR.doc.ts}
JV.preloadTour=function(){if(!TOUR.doc||!JV.ctx||JV.mute)return Promise.resolve();
 return Promise.all(TOUR.doc.stops.map(st=>st.mp3?Promise.resolve(JV.loadB64(tourKey(st),st.mp3)).catch(()=>null):null))};
function beginStop(stop,tok){
 const fallback=()=>{const words=stop.text.split(/\s+/).length,dur=Math.max(3,words/2.8),t0=performance.now();
  showCaption(stop,dur)(()=>(performance.now()-t0)/1000);capEl.classList.add('on');
  return{dur,ended:new Promise(r=>{TOUR.timer=setTimeout(r,dur*1000)})}};
 if(JV.mute||!JV.ctx||!stop.mp3)return Promise.resolve(fallback());
 if(JV.ctx.state==='suspended'){JV.ctx.resume&&JV.ctx.resume()}
 return Promise.resolve(JV.loadB64(tourKey(stop),stop.mp3)).then(b=>{if(tok!==TOUR.tok)return{dur:0,ended:Promise.resolve()};JV.stopVoice();
  const s=JV.ctx.createBufferSource();s.buffer=b;s.connect(JV.gain);const t0=JV.ctx.currentTime;s.start();TOUR.src=s;
  showCaption(stop,b.duration)(()=>JV.ctx.currentTime-t0);capEl.classList.add('on');
  if(JV.ctx.state!=='running')listenBtn.classList.add('on');
  return{dur:b.duration,ended:new Promise(r=>{let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(TOUR.timer);r()};s.onended=fin;TOUR.timer=setTimeout(fin,b.duration*1000+1200)})}}).catch(()=>fallback())}
async function runTour(){
 if(TOUR.on)return;TOUR.on=true;const tok=++TOUR.tok;root.classList.add('tour');ctl.autoRotate=false;select(null);hover(null);
 replayBtn.classList.remove('on');skipBtn.classList.add('on');
 const stops=TOUR.doc.stops.filter(s=>nodeOf(s.k));
 await Promise.race([JV.preloadTour(),sleep(5000)]);if(tok!==TOUR.tok)return;
 let prev=null;
 const goTo=(i,ms)=>{const n=nodeOf(stops[i].k);TOUR.focus=n;
  if(prev)prev.beam.material.uniforms.uM.value=COLOR_PILLAR[prev.k]?.5:0;prev=n;
  for(const q of NODES)q.beam.material.uniforms.uI.value=q===n?1.7:q.base;n.beam.material.uniforms.uM.value=.85;
  const v=tourView(n);if(i===0)capEl.classList.remove('on');TOUR.i=i;let fired=false,res;const p=new Promise(r=>res=r);
  flyTo(v.pos,v.tgt,ms,()=>{if(!fired){fired=true;res()}},t=>{if(!fired&&t>=LEAD){fired=true;res()}},eT);return p};
 let at=goTo(0,FLY_FIRST);
 for(let i=0;i<stops.length;i++){await at;if(tok!==TOUR.tok)return;
  const a=await beginStop(stops[i],tok);if(tok!==TOUR.tok)return;
  if(i+1<stops.length){const lead=Math.max(0,a.dur*1000-FLY_MS*LEAD-30);let go;at=new Promise(r=>go=r);
   TOUR.timer2=setTimeout(()=>{if(tok===TOUR.tok)goTo(i+1,FLY_MS).then(go)},lead)}
  await a.ended;if(tok!==TOUR.tok)return}
 if(prev)prev.beam.material.uniforms.uM.value=COLOR_PILLAR[prev.k]?.5:0;
 if(tok!==TOUR.tok)return;endTour(false)}
JV.startTour=function(manual){if(TOUR.on||inDesk)return;
 if(!tourFresh()){if(Date.now()-TOUR.fetched>20000)JV.fetchTour().then(()=>{if(tourFresh())JV.startTour(manual)});return}
 if(!manual&&tourDone())return;
 if(manual)JV.audioInit();markTourDone();runTour()};
skipBtn.onclick=e=>{e.stopPropagation();JV.audioInit();endTour(true)};
replayBtn.onclick=e=>{e.stopPropagation();JV.audioInit();JV.startTour(true)};
listenBtn.onclick=e=>{e.stopPropagation();JV.audioInit();if(JV.ctx&&JV.ctx.resume)JV.ctx.resume();listenBtn.classList.remove('on')};
ctl.addEventListener('start',()=>{if(TOUR.on)endTour(true)});

function creditHTML(){
 const star='Stars: XHIP / ESA Hipparcos, V ≤ 6, B−V colours. <a href="https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D" target="_blank" rel="noopener noreferrer">VizieR V/137D</a>';
 if(LOOK==='A')return 'Look A · Milky Way: <a href="https://www.eso.org/public/images/eso0932a/" target="_blank" rel="noopener noreferrer">ESO/S. Brunier</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> (resampled, softened). '+star;
 if(LOOK==='B')return 'Look B · '+star+' · Galaxies: <a href="https://esahubble.org/images/heic0611b/" target="_blank" rel="noopener noreferrer">Hubble Ultra Deep Field</a>, NASA/ESA, CC BY 4.0.';
 return 'Look C · '+star+' · Planets are rendered bodies around one sun.'}
const cr=$('jvcredit');if(cr)cr.innerHTML=creditHTML();

async function bootWorld(){
 const asBuffer=async b=>{if(!b)return null;if(b instanceof ArrayBuffer)return b;if(typeof b.arrayBuffer==='function')return b.arrayBuffer();return b};
 let starsBuf=null;
 try{starsBuf=await asBuffer(await loadBlob('stars','astro/stars.bin'))}catch(e){console.warn('stars',e)}
 let pack=null;try{if(starsBuf)pack=parseStars(starsBuf)}catch(e){console.warn(e)}
 if(pack)starMat=addStars(pack);
 if(LOOK==='A'){
  let blob=null;
  try{blob=await loadBlob('skyHi','astro/mw-4096.webp')}catch(e){try{blob=await loadBlob('skyLo','astro/mw-1024.webp')}catch(e2){console.warn(e2)}}
  if(blob){try{addSky(await texFromBlob(blob))}catch(e){console.warn(e)}}
  addDust()}
 if(LOOK==='B'){try{await addField(await loadBlob('field','bg.webp'))}catch(e){console.warn(e)}}
 buildMarkers();makeComposer();applySize();
 try{composer.render()}catch(e){console.warn('composer',e);composer=null;renderer.toneMapping=THREE.ACESFilmicToneMapping}
 JV.galaxyReady=true;
 JV.debug={NODES,camera,ctl,HOME,pick,hover,select,open,backToWorld,tourView,look:LOOK,
  project:n=>{const a=n.pos.clone();a.y+=(n.labelLift||0)*.5;a.project(camera);return[(a.x+1)/2*W,(1-a.y)/2*H]},
  perf:perfReport,
  bench(n){n=n||30;const t0=performance.now();for(let i=0;i<n;i++){if(composer)composer.render();else renderer.render(scene,camera)}return +((performance.now()-t0)/n).toFixed(2)},
  pose:(p,t)=>{camera.position.copy(p);ctl.target.copy(t);camera.lookAt(t);ctl.update()}};
}
async function addField(blob){
 const bmp=await createImageBitmap(blob);
 const crops=[[140,200,620,620],[980,240,540,540],[1680,860,500,500],[380,1480,480,480],[1780,1500,460,460]];
 const dirs=[[-.55,.22,-1],[.72,.28,-1],[-1.05,-.12,-.8],[.15,-.42,-1],[1.15,.05,-.35]];
 crops.forEach((c,i)=>{
  const cv2=document.createElement('canvas');cv2.width=cv2.height=256;const g=cv2.getContext('2d');
  g.drawImage(bmp,c[0],c[1],c[2],c[3],0,0,256,256);
  g.globalCompositeOperation='destination-in';
  const rg=g.createRadialGradient(128,128,30,128,128,128);rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(.62,'rgba(0,0,0,.9)');rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg;g.fillRect(0,0,256,256);
  const tex=new THREE.CanvasTexture(cv2);tex.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.92}));
  const d=dirs[i],len=Math.hypot(d[0],d[1],d[2]),dist=4200+i*640;
  s.position.set(d[0]/len*dist,d[1]/len*dist,d[2]/len*dist);
  const sc=i<2?260:150;s.scale.set(sc,sc,1);s.renderOrder=-1;scene.add(s)});
}
bootWorld();
})();
