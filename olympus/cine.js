/* OLYMPUS home cinematic background (variant B, pre-rendered in Blender): poster at once, intro (ends exactly on loop frame 0) -> seamless loop.
   Phone framing on narrow/portrait screens. HEVC first (Safari), then VP9 WebM, then H.264. three.js stage stays as the fallback and is not drawn while a video plays. ?intro=0 goes straight to the loop. */
(function(){
var Q=new URLSearchParams(location.search),jv=document.getElementById('jv'),C=window.CINE={on:false,ok:false,failed:false};
if(Q.get('cine')==='0'||!jv){C.failed=C.ok=true;document.documentElement.classList.add('cine-off');return}
var phone=matchMedia('(max-aspect-ratio: 3/4), (max-width: 700px)').matches,F=phone?'phone':'desk',B='oly/v/b_'+F+'_';
var pr=document.createElement('video'),ext=pr.canPlayType('video/mp4; codecs="hvc1"')?'.hevc.mp4':(pr.canPlayType('video/webm; codecs="vp9"')?'.webm':'.mp4');
var box=document.getElementById('cine'),P=document.getElementById('cineP');
function mk(k,loop){var v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;['muted','playsinline','webkit-playsinline','disablepictureinpicture','disableremoteplayback'].forEach(function(a){v.setAttribute(a,'')});
 v.preload='auto';v.loop=loop;v.className='cv';v.poster=B+'poster.jpg';v.src=B+k+ext;box.appendChild(v);return v}
var L=mk('loop',true),noIntro=Q.get('intro')==='0',I=noIntro?null:mk('intro',false),started=false,fbT=null;
if(I)I.style.zIndex=2;
function on(){if(C.on||C.failed)return;C.on=true;document.documentElement.classList.add('cine-on');clearTimeout(fbT)}
function fallback(){if(C.on&&!C.failed&&(L&&!L.paused))return;C.failed=true;C.on=false;C.ok=true;document.documentElement.classList.remove('cine-on');document.documentElement.classList.add('cine-off');
 [I,L].forEach(function(v){if(v){try{v.pause()}catch(e){}v.remove()}})}
function play(v){var p=v.play();if(p&&p.catch)p.catch(function(){fallback()})}
L.addEventListener('playing',on);if(I)I.addEventListener('playing',on);
[L,I].forEach(function(v){if(v)v.addEventListener('error',fallback)});
// ready gate for boot.js: poster decoded or first loop frame available (no need to wait for 4k textures)
function ok(){C.ok=true}P&&(P.complete?ok():P.addEventListener('load',ok));L.addEventListener('loadeddata',ok);setTimeout(ok,2500);
function toLoop(){if(!I||I._done)return;I._done=true;L.currentTime=0;play(L);
 var hide=function(){I.style.opacity=0;setTimeout(function(){I.remove()},400)};
 if(L.requestVideoFrameCallback)L.requestVideoFrameCallback(function(){hide()});else L.addEventListener('playing',function(){requestAnimationFrame(function(){requestAnimationFrame(hide)})},{once:true})}
C.start=function(){if(started||C.failed)return;started=true;
 if(I){I.addEventListener('ended',toLoop);play(I)}else play(L);
 fbT=setTimeout(function(){if(!C.on)fallback()},6000);
 var sk=document.getElementById('skip');sk&&sk.addEventListener('click',function(){if(I&&!I._done){try{I.pause()}catch(e){}toLoop()}});};
// stall watchdog: an intro stuck buffering for 3 s skips to the loop; a loop stuck for 8 s hands over to the three.js fallback
var lastT=-1,stuck=0;setInterval(function(){if(!started||!C.on||C.failed||document.hidden)return;var v=(I&&!I._done)?I:L;if(v.paused&&!v.ended){stuck=0;return}
 if(Math.abs(v.currentTime-lastT)<0.01){stuck+=0.5;if(v===I&&stuck>=3){stuck=0;toLoop()}else if(v===L&&stuck>=8){C.on=false;fallback()}}else stuck=0;lastT=v.currentTime},500);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&C.on){var v=(I&&!I._done)?I:L;if(v.paused)play(v)}});
C.setMotion=function(on){[I,L].forEach(function(v){if(!v||!v.parentNode)return;try{if(on){if(started&&C.on)(v===L&&I&&!I._done?0:v.play())}else v.pause()}catch(e){}})};
var S=window.OL_START;if(S)window.OL_START=function(){S.apply(this,arguments);C.start()};
})();
