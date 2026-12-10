/* OLYMPUS photoreal stage: three.js r147. Gold-graded NASA night-lights globe over a PBR metal pedestal on a reflective floor,
   station window with real Saturn / Earth / Milky Way textures (Solar System Scope CC BY 4.0, NASA, ESO/S. Brunier CC BY 4.0).
   Linear HDR -> restrained bloom -> film grade (ACES, warm split, vignette, grain). window.SC3.frame(T, stageRect, W, H, mobile) */
(function(){
var TAU=Math.PI*2,Q=new URLSearchParams(location.search),MOB0=innerWidth<=760,HI=!MOB0,REC=Q.has('rec');
var cv=document.getElementById('gl3');
var R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:REC});
var PR0=Math.min(devicePixelRatio||1,MOB0?2.5:2),PR=PR0,PRMIN=Math.min(PR0,MOB0?1.75:1.25);   /* never render a phone below 1.75x CSS: smoothness comes from lighter effects, not fewer pixels */R.setPixelRatio(PR);R.toneMapping=THREE.NoToneMapping;R.outputEncoding=THREE.LinearEncoding;R.setClearColor(0,1);
R.physicallyCorrectLights=true;
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(MOB0?40:30,1,.01,800);
var LM=new THREE.LoadingManager(function(){SC3.ready=true;(SC3.onReady||[]).forEach(function(f){try{f()}catch(e){}})}),TL=new THREE.TextureLoader(LM);
function tex(n,srgb){var t=TL.load((window.OLY_TEX||'t/')+n);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(16,R.capabilities.getMaxAnisotropy());return t}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---------- environment for PBR reflections: dark room, warm soft panels, bright window band ---------- */
(function(){var es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({color:0x050403,side:THREE.BackSide})));
 function panel(w,h,x,y,z,c,i){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
 panel(30,3,0,14,-20,0xffe2b0,1.1);panel(6,18,-22,6,6,0xffd9a0,.55);panel(6,18,22,6,6,0xffd9a0,.4);panel(60,4,0,2,-30,0x6a5c48,.25);panel(40,40,0,40,0,0x120e0a,1);
 for(var i=0;i<5;i++){var r=new THREE.Mesh(new THREE.TorusGeometry(4+i*3,.08,6,64),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffc870).multiplyScalar(3)}));r.rotation.x=Math.PI/2;r.position.y=-1;es.add(r)}
 var pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.02).texture;})();
/* ---------- sky + background bodies seen through the window ---------- */
var sky=new THREE.Mesh(new THREE.SphereGeometry(500,64,32),new THREE.MeshBasicMaterial({map:tex('sky_4k.webp',true),side:THREE.BackSide,color:new THREE.Color(.16,.15,.135),depthWrite:false}));sky.rotation.set(.4,2.6,.2);scene.add(sky);
(function(){var r=rng(7),n=HI?2400:1200,p=new Float32Array(n*3),c=new Float32Array(n*3);for(var i=0;i<n;i++){var u=r()*.9+.05,ph=r()*TAU,q=Math.sqrt(1-u*u);p[i*3]=Math.cos(ph)*q*480;p[i*3+1]=u*480;p[i*3+2]=Math.sin(ph)*q*480;var b=(.15+.85*Math.pow(r(),7))*1.6,w=r()<.7?[1,.96,.9]:[1,.85,.66];c[i*3]=w[0]*b;c[i*3+1]=w[1]*b;c[i*3+2]=w[2]*b}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({size:1.1*Math.min(devicePixelRatio||1,2),sizeAttenuation:false,vertexColors:true,depthWrite:false})))})();
var dome=new THREE.Mesh(new THREE.SphereGeometry(300,48,16,0,Math.PI*2,Math.PI/2+.004,Math.PI/2),new THREE.MeshBasicMaterial({color:0x000000,side:THREE.BackSide}));scene.add(dome);
var sunDir=new THREE.Vector3(-.55,.35,-.75).normalize();
var key=new THREE.DirectionalLight(0xffe6c0,1.4);key.position.copy(sunDir).multiplyScalar(-1).add(new THREE.Vector3(0,1.4,0)).normalize().multiplyScalar(10);scene.add(key);
var fill=new THREE.HemisphereLight(0x3a3026,0x050403,.25);scene.add(fill);
/* Saturn (real texture + ring), lit from the far sun */
var sat=new THREE.Group();(function(){var s=new THREE.Mesh(new THREE.SphereGeometry(7,96,48),new THREE.MeshStandardMaterial({map:tex('saturn_1k.webp',true),roughness:1,metalness:0,envMapIntensity:0}));s.rotation.z=.47;sat.add(s);
 var rg=new THREE.RingGeometry(8.7,16,160,1),pos=rg.attributes.position,uv=rg.attributes.uv,v=new THREE.Vector3();for(var k=0;k<pos.count;k++){v.fromBufferAttribute(pos,k);uv.setXY(k,(v.length()-8.7)/7.3,.5)}
 var ring=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:tex('saturn_ring.png',true),side:THREE.DoubleSide,transparent:true,depthWrite:false,color:new THREE.Color(.55,.5,.43)}));ring.rotation.x=Math.PI/2-.32;ring.rotation.y=.12;sat.add(ring);sat.userData.ring=ring})();
sat.position.set(MOB0?-5:11,MOB0?4.4:5.6,-100);sat.scale.setScalar(MOB0?.42:.8);scene.add(sat);
var satLight=new THREE.DirectionalLight(0xfff0dc,2.4);satLight.position.set(80,30,-40);satLight.target=sat;scene.add(satLight);
/* gold-graded Earth (NASA night lights) — used for the hero globe and the far Earth limb */
function earthMat(o){return new THREE.ShaderMaterial({uniforms:{night:{value:tex('earth_night_4k.webp')},brc:{value:tex('earth_brc_2k.webp')},day:{value:tex('earth_day_4k.webp')},
  L:{value:new THREE.Vector3(-.6,.5,.6).normalize()},k:{value:o.k||1},rim:{value:o.rim||0},land:{value:o.land||0},glow:{value:o.glow||0},op:{value:1}},transparent:!!o.tr,
 vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'uniform sampler2D night,brc,day;uniform vec3 L;uniform float k,rim,land,glow,op;varying vec2 vUv;varying vec3 vN;varying vec3 vP;\nvoid main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec3 nt=pow(texture2D(night,vUv).rgb,vec3(2.2));float lum=dot(nt,vec3(.4,.45,.15));vec4 b=texture2D(brc,vUv);float ocean=1.-b.g;\nvec3 d=pow(texture2D(day,vUv).rgb,vec3(2.2));float dl=dot(d,vec3(.3,.55,.15));float lam=max(dot(n,L),0.)*.8+.2;\nvec3 col=vec3(1.,.66,.30)*pow(max(lum-.004,0.),1.1)*9.*k;\ncol+=vec3(.55,.38,.2)*dl*(1.-ocean)*lam*land;col+=vec3(.20,.14,.08)*ocean*lam*land*.12;col+=vec3(1.,.62,.26)*(1.-ocean)*glow*.16*(.55+.45*lam)*(.4+.6*smoothstep(.0,.25,dl));col*=1.;\nfloat sp=pow(max(dot(reflect(-L,n),v),0.),40.)*ocean*land*.6;col+=vec3(1.,.85,.6)*sp;\nfloat fr=pow(1.-max(dot(n,v),0.),2.6);col+=vec3(1.,.72,.38)*fr*rim;\ngl_FragColor=vec4(col,op);}'})}
var farE=new THREE.Mesh(new THREE.SphereGeometry(70,128,64),earthMat({k:.55,rim:.0,land:.0}));farE.position.set(-10,-75.6,-120);farE.material.transparent=true;farE.renderOrder=5;farE.rotation.set(1.2,0.6,0);scene.add(farE);
var farAtm=new THREE.Mesh(new THREE.SphereGeometry(70.9,128,64),new THREE.ShaderMaterial({uniforms:{},vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float r=1.-abs(dot(n,v));gl_FragColor=vec4(vec3(1.,.62,.3)*pow(r,14.)*1.4,1.);}',side:THREE.BackSide,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));farAtm.position.copy(farE.position);farAtm.renderOrder=6;scene.add(farAtm);
/* ---------- station: curved window frame, ceiling beam, floor ---------- */
var metalDark=new THREE.MeshStandardMaterial({color:0x0c0b0a,metalness:.7,roughness:.5,envMapIntensity:.3});
var metalGold=new THREE.MeshStandardMaterial({color:0xb79a6c,metalness:1,roughness:.26,envMapIntensity:1.25});
var RW=12.5,frame=new THREE.Group();
for(var i=-9;i<=9;i++){var a=i*.16,m=new THREE.Mesh(new THREE.BoxGeometry(.22,10,.35),metalDark);m.position.set(Math.sin(a)*RW,4.6,-Math.cos(a)*RW);m.rotation.y=-a;frame.add(m);
 var e=new THREE.Mesh(new THREE.BoxGeometry(.03,10,.03),metalDark);e.position.set(Math.sin(a)*(RW-.19),4.6,-Math.cos(a)*(RW-.19));frame.add(e)}
function arc(r,y,th,h,mat,a0,a1){var g=new THREE.CylinderGeometry(r,r,h,96,1,true,a0,a1-a0),m=new THREE.Mesh(g,mat);m.position.y=y;m.material.side=THREE.DoubleSide;return m}
frame.add(arc(RW-.05,9.2,0,1.4,metalDark,Math.PI-1.55,Math.PI+1.55));frame.add(arc(RW-.2,8.5,0,.04,new THREE.MeshBasicMaterial({color:new THREE.Color(1,.72,.38).multiplyScalar(2.2)}),Math.PI-1.5,Math.PI+1.5));
frame.add(arc(RW-.05,.25,0,.5,metalDark,Math.PI-1.55,Math.PI+1.55));
frame.rotation.y=0;scene.add(frame);
/* reflective floor: mirrored scene under a dark polished metal disc */
var world=new THREE.Group(),mirror=new THREE.Group();scene.add(world);scene.add(mirror);mirror.scale.y=-1;
var floor=new THREE.Mesh(new THREE.CircleGeometry(RW,128),new THREE.MeshStandardMaterial({color:0x070605,metalness:.6,roughness:.3,envMapIntensity:.28,transparent:true,opacity:.84}));floor.rotation.x=-Math.PI/2;floor.renderOrder=2;scene.add(floor);
var ringsF=[];[1.25,1.95,2.9,4.3,6.2].forEach(function(r,i){var w=i<2?.025:.018,m=new THREE.Mesh(new THREE.RingGeometry(r-w,r+w,256,1),new THREE.MeshBasicMaterial({color:new THREE.Color(1,.7,.36).multiplyScalar(i<2?1.5:.8),transparent:true,opacity:.9,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.004;m.renderOrder=3;scene.add(m);ringsF.push(m)});
/* pedestal (lathe, PBR gold-steel) with emissive grooves */
var ped=new THREE.Group();
(function(){var pts=[[0,0],[1.5,0],[1.5,.07],[1.42,.1],[1.42,.2],[1.2,.24],[1.2,.36],[.98,.4],[.98,.5],[.8,.52],[0,.52]].map(function(p){return new THREE.Vector2(p[0],p[1])});
 ped.add(new THREE.Mesh(new THREE.LatheGeometry(pts,160),metalGold));
 [[1.31,.205,.012],[1.09,.365,.012],[.88,.505,.01],[.6,.523,.008],[.35,.523,.006]].forEach(function(q,i){var m=new THREE.Mesh(new THREE.TorusGeometry(q[0],q[2],8,200),new THREE.MeshBasicMaterial({color:new THREE.Color(1,.72,.38).multiplyScalar(i<3?3.2:2.2)}));m.rotation.x=Math.PI/2;m.position.y=q[1];ped.add(m)});
 var top=new THREE.Mesh(new THREE.CircleGeometry(.8,96),new THREE.MeshStandardMaterial({color:0x14110d,metalness:.9,roughness:.2,envMapIntensity:1}));top.rotation.x=-Math.PI/2;top.position.y=.521;ped.add(top)})();
ped.scale.set(.6,.6,.6);world.add(ped);
/* light column from pedestal to globe (very faint) */
var beam=new THREE.Mesh(new THREE.CylinderGeometry(.42,.6,1.0,64,1,true),new THREE.ShaderMaterial({uniforms:{a:{value:.16}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
 vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'uniform float a;varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vec3 v=normalize(cameraPosition-vP);float e=pow(abs(dot(normalize(vN),v)),1.5);float f=pow(1.-vUv.y,1.6);gl_FragColor=vec4(vec3(1.,.72,.4)*a*f*e,1.);}'}));
beam.scale.set(.6,.42,.6);beam.position.y=.31+.21;world.add(beam);
/* hero globe */
var GY=1.38,GR=.66,globe=new THREE.Mesh(new THREE.SphereGeometry(GR,HI?192:96,HI?96:48),earthMat({k:4.5,rim:.9,land:.0,glow:1,hi:1}));globe.position.y=GY;globe.rotation.z=.41;world.add(globe);
var gatm=new THREE.Mesh(new THREE.SphereGeometry(GR*1.035,96,48),new THREE.ShaderMaterial({vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float r=1.-abs(dot(n,v));gl_FragColor=vec4(vec3(1.,.66,.32)*pow(r,4.)*1.6,1.);}',side:THREE.BackSide,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));gatm.position.y=GY;world.add(gatm);
/* orbit rings + small satellites */
var orbits=[];[[1.12,.42,.0,.21],[1.34,-.30,1.4,.14],[1.6,.16,2.4,.10]].forEach(function(o,i){var g=new THREE.Group();g.position.y=GY;g.rotation.set(o[1],o[2],0,'YXZ');
 var pts=[];for(var k=0;k<=256;k++){var a=k/256*TAU;pts.push(new THREE.Vector3(Math.cos(a)*o[0],0,Math.sin(a)*o[0]))}
 var l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:new THREE.Color(1,.82,.6),transparent:true,opacity:.22,depthWrite:false}));g.add(l);
 var s=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.07,.05,.05),metalGold),pm=new THREE.MeshStandardMaterial({color:0x17140f,metalness:.7,roughness:.3,envMapIntensity:1.2});
 var p1=new THREE.Mesh(new THREE.BoxGeometry(.16,.004,.05),pm),p2=p1.clone();p1.position.x=.12;p2.position.x=-.12;s.add(body);s.add(p1);s.add(p2);
 var bl=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(4,3,1.8)}));bl.position.y=.03;s.add(bl);
 s.scale.setScalar(.85);g.add(s);world.add(g);orbits.push({g:g,s:s,l:l,r:o[0],w:o[3],a0:i*2.1})});
/* mirror copies (reflection under the floor) */
var mPed=ped.clone(),mGlobe=globe.clone(),mBeam=beam.clone();mGlobe.material=globe.material;[mPed,mGlobe,mBeam].forEach(function(o){mirror.add(o)});mirror.position.y=0;
/* ---------- post: bloom + film grade ---------- */
var msRT=null;try{if(R.capabilities.isWebGL2&&Q.get('ms')!=='0'){msRT=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,encoding:THREE.LinearEncoding});msRT.samples=4}}catch(e){msRT=null}   /* MSAA for the scene pass: the composer's targets are not covered by the canvas antialias flag */
var comp=msRT?new THREE.EffectComposer(R,msRT):new THREE.EffectComposer(R);comp.addPass(new THREE.RenderPass(scene,cam));
var bloom=new THREE.UnrealBloomPass(new THREE.Vector2(512,512),.42,.55,.92);if(HI&&!msRT)comp.addPass(bloom)   /* the approved look has no visible bloom; with the MSAA scene target it would add a halo, so it is skipped (also saves a GPU pass) */;
var grade=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},ex:{value:1.0},vig:{value:.42},res:{value:new THREE.Vector2(1,1)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float t,ex,vig;uniform vec2 res;varying vec2 vUv;\nvec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}\nfloat h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nvoid main(){vec3 c=texture2D(tDiffuse,vUv).rgb*ex;c=aces(c);\nfloat l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.92);c*=mix(vec3(1.03,1.,.93),vec3(1.,.99,.97),l);c.b=min(c.b,c.g*1.02);\nvec2 q=vUv-.5;q.x*=res.x/res.y;c*=1.-vig*smoothstep(.35,1.05,length(q));\nc=pow(c,vec3(1./2.2));c+=(h(vUv*res+t*60.)-.5)*.022;gl_FragColor=vec4(c,1.);}'});
comp.addPass(grade);
/* ---------- frame ---------- */
var W=0,H=0;function size(w,h){if(w===W&&h===H)return;W=w;H=h;R.setSize(W,H,false);if(comp.setPixelRatio)comp.setPixelRatio(PR);comp.setSize(W,H);grade.uniforms.res.value.set(W,H);bloom.setSize(W/2,H/2)}
var tgt=new THREE.Vector3(),gp=new THREE.Vector3(0,GY,0);
function eio(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function sm(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
/* adaptive resolution: if the real frame time stays above ~19 ms after the intro, step the pixel ratio down (never below PRMIN) */
var DTS=[],lastNow=0,cool=0;function adapt(T){var now=performance.now(),dt=now-lastNow;lastNow=now;if(REC||T<1.5||dt>250)return;DTS.push(dt);if(DTS.length<90)return;
 var a=DTS.slice().sort(function(x,y){return x-y}),med=a[a.length>>1];DTS.length=0;if(now<cool)return;
 if(med>19&&PR>PRMIN){PR=Math.max(PRMIN,PR-.25);R.setPixelRatio(PR);W=0;cool=now+2500}else if(med<12&&PR<PR0){PR=Math.min(PR0,PR+.25);R.setPixelRatio(PR);W=0;cool=now+6000}}
window.SC3={ready:false,onReady:[],cam:cam,pr:function(){return PR},
 frame:function(T,st,w,h,mob){adapt(T);size(w,h);
  var p=eio((T-.0)/4.6);
  /* final framing: pedestal axis under the stage centre; R1-style pull-back from the globe's night side */
  var D1=mob?9.6:9.8,D0=1.15,dd=D0*Math.pow(D1/D0,p);
  var yaw=-.55*(1-p)+.03*Math.sin(T*.08),pitch=.18*(1-p)+(mob?.2:.19)*p;
  var lookY=GY+(1.05-GY)*sm(p*1.15);tgt.set(0,lookY,0);
  var cp=Math.cos(pitch);cam.position.set(Math.sin(yaw)*cp*dd,lookY+Math.sin(pitch)*dd,Math.cos(yaw)*cp*dd);cam.lookAt(tgt);
  cam.fov=mob?40:30;cam.aspect=w/h;
  var cx=st.x+st.w/2,cy=st.y+st.h*(mob?.5:.47);var ox=(w/2-cx)*sm(p*1.3),oy=(h/2-cy)*sm(p*1.3);cam.setViewOffset(w,h,ox,oy,w,h);cam.updateProjectionMatrix();
  globe.rotation.y=2.2+T*.035;mGlobe.rotation.copy(globe.rotation);
  orbits.forEach(function(o){var a=o.a0+o.w*T;o.s.position.set(Math.cos(a)*o.r,0,Math.sin(a)*o.r);o.s.rotation.y=-a;o.l.material.opacity=.2*sm((T-2.2)/1.4)});
  var env=sm((T-1.0)/2.5);ringsF.forEach(function(m,i){m.material.opacity=.9*sm((T-1.6-i*.15)/1.2)});
  beam.material.uniforms.a.value=.15*(.85+.15*Math.sin(T*1.3));
  sat.rotation.y=T*.01;
  grade.uniforms.t.value=T%10;grade.uniforms.ex.value=.15+.85*sm(T/1.2);
  comp.render();
 }};
})();
