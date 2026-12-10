/* Realistic hero scene for OLYMPUS desk interiors (three.js r147, no post-processing).
   Real textures only: NASA Earth at night (public domain), ESO Milky Way (CC BY 4.0), planet maps (see CREDITS.txt).
   RealScene.mount(canvas, {planet:'jupiter'|'mars', place:()=>({earth:{x,y,r}, planet:{x,y,r}, moon:{x,y,r}}), lite}) — positions in CSS px. */
(function(){
function mount(cv,o){
  const T=THREE,lite=!!o.lite;
  const R=new T.WebGLRenderer({canvas:cv,antialias:!lite,alpha:false,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio||1,lite?1.5:1.75));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;
  const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,1,5000);C.position.set(0,0,1000);
  const L=new T.TextureLoader(),tex=(f)=>{const t=L.load('oly/t/'+f,()=>{need=true});t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
  let need=true;
  // sky: ESO Milky Way, dimmed and desaturated to neutral (no blue), on a big inward sphere
  const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{map:{value:tex(lite?'sky_2k.webp':'sky_4k.webp')}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D map;varying vec2 vUv;void main(){vec3 c=texture2D(map,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));vec3 n=mix(vec3(l),c,.35);n*=vec3(1.05,.98,.86);n=max(n-0.035,0.)*0.5;gl_FragColor=vec4(n,1.);}'});
  const sky=new T.Mesh(new T.SphereGeometry(3000,48,24),skyMat);sky.rotation.set(.5,1.9,.35);S.add(sky);
  // sun light from upper right
  const sun=new T.DirectionalLight(0xfff3e4,2.4);sun.position.set(1,.35,.45);S.add(sun);S.add(new T.AmbientLight(0xffffff,.03));
  // Earth (night side facing us): night-lights texture as emission + thin neutral limb glow
  const earthMat=new T.ShaderMaterial({uniforms:{night:{value:tex(lite?'earth_night_2k.webp':'earth_night_4k.webp')},sunDir:{value:new T.Vector3(.35,.2,-.92).normalize()}},
    vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D night;uniform vec3 sunDir;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){float d=dot(vN,sunDir);vec3 n=texture2D(night,vUv).rgb;float lm=dot(pow(n,vec3(1.1)),vec3(.4,.45,.15));n=vec3(1.,.68,.34)*lm*2.6;float dark=smoothstep(.12,-.08,d);vec3 day=vec3(.16,.15,.135)*smoothstep(-.02,.35,d);float f=pow(1.-max(dot(vN,vV),0.),7.);vec3 rim=vec3(1.,.72,.40)*f*(.05+1.2*smoothstep(-.15,.3,d));gl_FragColor=vec4(n*dark+day+rim,1.);}'});
  const earth=new T.Mesh(new T.SphereGeometry(1,lite?64:96,lite?48:64),earthMat);earth.rotation.set(-.45,-2.4,0);S.add(earth);
  // desk planet, physically lit
  const PT={jupiter:'jupiter_1k.webp',mars:'mars_1k.webp',venus:'venus_1k.webp',mercury:'mercury_1k.webp',moon:'moon_1k.webp',saturn:'saturn_1k.webp',earth:'earth_day_2k.webp',sun:'sun_1k.webp'};
  const pmat=o.planet==='sun'?new T.MeshBasicMaterial({map:tex(PT.sun),color:new T.Color(1.15,.95,.7)}):new T.MeshStandardMaterial({map:tex(PT[o.planet]||PT.jupiter),roughness:.95,metalness:0});
  if(o.planet==='earth')pmat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 tc=texture2D(map,vUv);float gl=dot(tc.rgb,vec3(.3,.59,.11));diffuseColor.rgb*=vec3(1.,.8,.52)*pow(gl,.9)*1.25;')};  /* gold-graded Earth: never blue */
  const planet=new T.Mesh(new T.SphereGeometry(1,64,48),pmat);planet.rotation.set(.12,0,.05);S.add(planet);
  const moon=new T.Mesh(new T.SphereGeometry(1,40,30),new T.MeshStandardMaterial({map:tex('moon_1k.webp'),roughness:1}));S.add(moon);
  let W=0,H=0;
  function px2w(x,y,r){const h=2*1000*Math.tan(C.fov*Math.PI/360);const k=h/H;return[(x-W/2)*k,-(y-H/2)*k,r*k]}
  function layout(){W=cv.clientWidth;H=cv.clientHeight;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();
    const p=o.place();for(const [m,q] of [[earth,p.earth],[planet,p.planet],[moon,p.moon]]){if(!q){m.visible=false;continue}const [x,y,r]=px2w(q.x,q.y,q.r);m.position.set(x,y,0);m.scale.setScalar(r);m.visible=true}need=true}
  layout();addEventListener('resize',layout);o.relayout=layout;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=0,t0=performance.now();
  function f(ts){requestAnimationFrame(f);if(document.hidden)return;last=ts;need=false;
    const t=(ts-t0)/1000;if(!reduce){earth.rotation.y=-2.4+t*.006;planet.rotation.y=t*.02;sky.rotation.y=1.9+t*.0012;moon.rotation.y=t*.01;
      C.position.x=Math.sin(t*.05)*6;C.position.y=Math.cos(t*.04)*4;C.lookAt(0,0,0)}
    R.render(S,C)}
  requestAnimationFrame(f);
  return o;
}
window.RealScene={mount};
})();
