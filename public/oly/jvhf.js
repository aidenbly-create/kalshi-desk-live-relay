/* OLYMPUS · JARVIS hands-free + proactive callouts (2026-12-10). Needs talk.js (window.JV_TALK).
   Hands-free: one tap turns it on; the page keeps the microphone open and runs a small energy VAD on device. Only speech segments are
   uploaded (16 kHz WAV, never silence); the box transcribes them and answers only when it hears the wake word "JARVIS", or anything said
   inside the 20 s follow-up window after JARVIS wakes or answers. Half-duplex: the mic is ignored while JARVIS is talking, so he never
   hears himself. iOS: Safari stops the microphone when the screen locks or the tab is hidden; hands-free resumes when the page is back
   (or asks for one tap if iOS needs it).
   Callouts: the page long-polls callouts while it is open and visible and plays them unless Quiet is on. */
(function(){
var JV=window.JV=window.JV||{},T=function(){return window.JV_TALK||{}};
var LS=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
var FU_MS=20000,quiet=LS('jv_quiet')==='1';
var css='#jvhf{position:fixed;z-index:2147483601;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:6px;align-items:center;font:700 10px Manrope,Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}'+
 '#jvhf button{display:flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:15px;border:1px solid rgba(255,230,190,.2);background:rgba(6,6,10,.78);color:#cdbb98;cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font:inherit;letter-spacing:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'+
 '#jvhf button.on{color:#ffdda0;border-color:rgba(255,221,160,.55);background:rgba(40,30,12,.8)}#jvhf .dot{width:7px;height:7px;border-radius:50%;background:#5b5446}'+
 '#jvhf button.on .dot{background:#ffcf7a;box-shadow:0 0 8px rgba(255,200,110,.8);animation:jvhfp 2.4s ease-in-out infinite}#jvhf button.hear .dot{background:#9fe0ff;box-shadow:0 0 10px rgba(140,210,255,.9);animation:none}'+
 '#jvhf button.awake .dot{background:#fff1c9;box-shadow:0 0 12px rgba(255,230,170,1)}@keyframes jvhfp{0%,100%{opacity:.45}50%{opacity:1}}'+
 '#jvhfm{position:fixed;z-index:2147483602;left:max(12px,env(safe-area-inset-left));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 38px);display:none;flex-direction:column;gap:4px;padding:8px;border-radius:12px;border:1px solid rgba(255,230,190,.18);background:rgba(6,6,10,.92);font:600 12px Manrope,Inter,sans-serif;color:#e9dfcc;min-width:170px}'+
 '#jvhfm.on{display:flex}#jvhfm .h{font:700 9px Manrope,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#a8977a;padding:2px 4px 4px}#jvhfm button{text-align:left;padding:7px 9px;border-radius:8px;border:0;background:none;color:inherit;font:inherit;cursor:pointer}#jvhfm button.sel{background:rgba(255,221,160,.14);color:#ffdda0}'+
 '#jvhf svg{width:14px;height:14px;flex:none}#jvhf .ic{display:none}'+
 '@media (max-width:760px){#jvhf{left:auto;right:max(12px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 118px);flex-direction:column;gap:8px;z-index:2147483599}'+
 '#jvhf button{width:38px;height:38px;padding:0;justify-content:center;border-radius:50%;position:relative}#jvhf .lb{display:none}#jvhf .ic{display:block}#jvhf #jvhfb .dot{position:absolute;top:5px;right:5px;width:6px;height:6px}'+
 '#jvhfm{left:auto;right:calc(max(12px,env(safe-area-inset-right)) + 48px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 118px)}#jvhfn{left:auto;right:calc(max(12px,env(safe-area-inset-right)) + 50px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 118px);text-align:right;background:rgba(6,6,10,.8);padding:6px 9px;border-radius:9px}}'+
 '#jvhfn{position:fixed;z-index:2147483601;left:max(12px,env(safe-area-inset-left));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 38px);max-width:min(330px,80vw);font:500 11px/1.4 Manrope,Inter,sans-serif;color:#a8977a;display:none}#jvhfn.on{display:block}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.body.insertAdjacentHTML('beforeend','<div id="jvhf"><button type="button" id="jvhfb" aria-pressed="false" aria-label="Hands-free listening" title="Hands-free: say \u201cJARVIS\u201d"><span class="dot"></span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg><span class="lb" id="jvhfl">Hands-free</span></button><button type="button" id="jvhfq" aria-pressed="false" aria-label="Spoken callouts" title="Proactive callouts"><svg class="ic" id="jvhfqi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/><path id="jvhfqs" d="M3 3l18 18" style="display:none"/></svg><span class="lb" id="jvhfql">Callouts on</span></button><button type="button" id="jvhfc" aria-label="Listening sound" title="Listening sound">\u266A</button></div><div id="jvhfm" role="menu"></div><div id="jvhfn"></div>');
var $=function(i){return document.getElementById(i)},hb=$('jvhfb'),hl=$('jvhfl'),qb=$('jvhfq'),ql=$('jvhfql'),cb=$('jvhfc'),menu=$('jvhfm'),note=$('jvhfn');
['pointerdown','touchstart','mousedown','click','pointerup','touchend'].forEach(function(ev){[$('jvhf'),menu].forEach(function(el){el.addEventListener(ev,function(e){e.stopPropagation()},{passive:true})})});
function setNote(t,ms){note.textContent=t||'';note.classList.toggle('on',!!t);clearTimeout(setNote.t);if(t&&ms)setNote.t=setTimeout(function(){note.classList.remove('on')},ms)}
var IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function session(t){try{if(navigator.audioSession&&IOS)navigator.audioSession.type=t}catch(e){}}

/* ---------------- cue picker ---------------- */
var CUEL={swell:'Low swell',chirp:'Digital chirp',whoosh:'Power-up whoosh',yes:'\u201cYes, sir?\u201d',none:'No sound'};
function drawMenu(){var cur=(T().cueName&&T().cueName())||'swell';menu.innerHTML='<div class="h">Listening sound</div>';
 ['swell','chirp','whoosh','yes','none'].forEach(function(n){var b=document.createElement('button');b.type='button';b.textContent=CUEL[n];if(n===cur)b.className='sel';
  b.addEventListener('click',function(e){e.stopPropagation();if(JV.audioInit)JV.audioInit();LS('jv_cue',n);window.JV_CUE=null;try{delete window.JV_CUE}catch(x){}if(n!=='none'&&T().cue)T().cue(n);drawMenu()});menu.appendChild(b)})}
cb.addEventListener('click',function(e){e.stopPropagation();if(JV.audioInit)JV.audioInit();drawMenu();menu.classList.toggle('on')});
document.addEventListener('click',function(e){if(!menu.contains(e.target)&&e.target!==cb)menu.classList.remove('on')});

/* ---------------- hands-free ---------------- */
var H={on:false,stream:null,src:null,proc:null,sink:null,rate:48000,nf:0.004,inSeg:false,seg:[],pre:[],sp:0,sil:0,segN:0,quietUntil:0,fuUntil:0,inflight:0,lastUp:0};
JV.hfOn=false;
function ui(){hb.classList.toggle('on',H.on);hb.setAttribute('aria-pressed',H.on?'true':'false');hb.classList.toggle('hear',H.on&&H.inSeg);hb.classList.toggle('awake',H.on&&Date.now()<H.fuUntil&&!H.inSeg);
 hl.textContent=!H.on?'Hands-free':!(BOX.up&&BOX.relay)?'Offline \u2013 waiting':(H.inSeg?'Hearing\u2026':(Date.now()<H.fuUntil?'Go ahead, sir':'Say \u201cJARVIS\u201d'))}
setInterval(function(){if(H.on)ui()},500);
function hfStart(){if(H.on)return;if(JV.audioInit)JV.audioInit();if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){setNote('This browser can\u2019t keep the microphone open. Open the page in Safari or Chrome.',8000);return}
 JV.hfOn=true;session('play-and-record');capCtx(true);
 var p;try{p=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}catch(e){p=Promise.reject(e)}   /* synchronous inside the tap (iOS) */
 H.on=true;ui();hl.textContent='Starting\u2026';
 p.then(function(s){if(!H.on){s.getTracks().forEach(function(t){t.stop()});return}attach(s);LS('jv_hf','1');
   setNote(IOS?'Hands-free is on while this page is open. iOS turns the microphone off when the screen locks or you switch apps; it comes back when you return.':'Hands-free is on. Say \u201cJARVIS\u201d, then your question.',IOS?9000:5000)})
  .catch(function(e){H.on=false;JV.hfOn=false;session('playback');ui();var n=(e&&e.name)||'';
   setNote(n==='NotAllowedError'?'Microphone access was denied, so hands-free can\u2019t listen. Allow the microphone for this site, then tap Hands-free again.':'The microphone didn\u2019t start'+(n?' ('+n+')':'')+'. Tap Hands-free to try again.',10000)})}
/* iOS (2026-12-10 review): capture runs in its own AudioContext, created and resumed inside the tap, so the playback context (JARVIS's voice,
   cues, callouts) never has the microphone graph hanging off it and a sample-rate change when iOS switches to play-and-record can't silence
   either one. If iOS interrupts or suspends it (call, Siri, another app's audio), it is resumed as soon as possible. */
function capCtx(fresh,rate){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return JV.ctx;
 if(fresh||!H.cctx||H.cctx.state==='closed'){try{if(H.cctx&&H.cctx.state!=='closed')H.cctx.close()}catch(e){}try{H.cctx=rate?new AC({sampleRate:rate}):new AC()}catch(e){try{H.cctx=new AC()}catch(e2){H.cctx=null}}
  if(H.cctx)H.cctx.onstatechange=function(){if(H.on&&H.cctx&&H.cctx.state!=='running'&&H.cctx.state!=='closed'){try{H.cctx.resume()}catch(e){}}}}
 try{if(H.cctx&&H.cctx.state!=='running')H.cctx.resume()}catch(e){}return H.cctx||JV.ctx}
function attach(s){detach(true);H.stream=s;var ctx=capCtx(false);if(!ctx)return;try{if(ctx.state!=='running')ctx.resume()}catch(e){}
 H.frames=0;H.zero=0;H.attachAt=Date.now();clearTimeout(H.chk);H.chk=setTimeout(selfCheck,2500);
 H.rate=ctx.sampleRate;H.ctxUsed=ctx;H.src=ctx.createMediaStreamSource(s);H.proc=ctx.createScriptProcessor(2048,1,1);H.sink=ctx.createGain();H.sink.gain.value=0;
 H.src.connect(H.proc);H.proc.connect(H.sink);H.sink.connect(ctx.destination);H.proc.onaudioprocess=frame;
 s.getTracks().forEach(function(t){t.onmute=function(){if(H.on&&H.stream===s){hl.textContent='Mic paused'}};t.onunmute=function(){if(H.on&&H.stream===s)ui()};t.onended=function(){if(H.on&&H.stream===s){hl.textContent='Mic paused';setNote('The microphone was stopped by the system (screen lock or another app). Tap Hands-free to resume.',0);H.paused=true}}})}
function selfCheck(){if(!H.on||!H.stream)return;var c=H.ctxUsed;
 if(!H.frames){try{c&&c.resume()}catch(e){}hl.textContent='Tap to start';H.paused=true;setNote('iOS hasn\u2019t started the microphone audio yet. Tap Hands-free once more to start listening.',0);return}
 if(H.zero>=H.frames-1&&!H.rebuilt){H.rebuilt=true;var tr=H.stream.getAudioTracks()[0],sr=0;try{sr=(tr.getSettings()||{}).sampleRate||0}catch(e){}
  var st=H.stream;H.stream=null;detach(true);capCtx(true,sr||undefined);attach(st);return}
 if(H.zero>=H.frames-1){setNote('The microphone is on but the audio is silent. Turn Hands-free off and on again; if it stays silent, close the tab and reopen the link in Safari.',0)}}
function detach(keep){try{H.proc&&(H.proc.onaudioprocess=null,H.proc.disconnect());H.src&&H.src.disconnect();H.sink&&H.sink.disconnect()}catch(e){}H.proc=H.src=H.sink=null;
 if(H.stream){H.stream.getTracks().forEach(function(t){t.onended=null;try{t.stop()}catch(e){}});H.stream=null}H.inSeg=false;H.seg=[];H.pre=[];if(!keep){}}
function hfStop(){H.on=false;JV.hfOn=false;detach();clearTimeout(H.chk);try{H.cctx&&H.cctx.suspend()}catch(e){}session('playback');LS('jv_hf','0');ui();setNote('Hands-free is off.',2500)}
hb.addEventListener('click',function(e){e.stopPropagation();if(H.on&&!H.paused)hfStop();else{if(H.paused){H.paused=false;H.on=false}hfStart()}});
/* energy VAD: adaptive noise floor; a segment starts after ~0.13 s above threshold, ends after 0.8 s below it, is capped at 10 s */
function frame(ev){if(!H.on)return;var x=ev.inputBuffer.getChannelData(0),n=x.length,sum=0;for(var i=0;i<n;i++)sum+=x[i]*x[i];var rms=Math.sqrt(sum/n),dt=n/H.rate;H.frames++;if(rms<1e-7)H.zero++;
 var talking=T().speaking&&T().speaking();
 if(talking){H.quietUntil=Date.now()+700;if(H.inSeg){H.inSeg=false;H.seg=[];ui()}H.pre=[];H.sp=0;return}    /* half-duplex: never record JARVIS's own voice */
 if(Date.now()<H.quietUntil){return}
 var thr=Math.max(0.012,H.nf*3.2),loud=rms>thr,buf=new Float32Array(x);
 if(!H.inSeg){H.nf=H.nf*0.97+Math.min(rms,0.05)*0.03;H.pre.push(buf);if(H.pre.length*dt>0.35)H.pre.shift();
  if(loud){H.sp+=dt;if(H.sp>=0.13){H.inSeg=true;H.seg=H.pre.slice();H.pre=[];H.sil=0;H.voiced=H.sp;ui()}}else H.sp=0;return}
 H.seg.push(buf);if(loud){H.sil=0;H.voiced+=dt}else H.sil+=dt;
 var segDur=H.seg.length*dt;
 if(H.sil>=0.8||segDur>=10){var seg=H.seg;H.inSeg=false;H.seg=[];H.sp=0;ui();if(H.voiced>=0.3)upload(seg)}}
function wav(chunks){var n=0;chunks.forEach(function(c){n+=c.length});var all=new Float32Array(n),o=0;chunks.forEach(function(c){all.set(c,o);o+=c.length});
 var ratio=Math.max(1,Math.round(H.rate/16000)),rate=Math.round(H.rate/ratio),m=Math.floor(n/ratio),b=new ArrayBuffer(44+m*2),v=new DataView(b);
 function w(off,t){for(var i=0;i<t.length;i++)v.setUint8(off+i,t.charCodeAt(i))}
 w(0,'RIFF');v.setUint32(4,36+m*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,m*2,true);
 for(var j=0,p=44;j<m;j++,p+=2){var s=0;for(var k=0;k<ratio;k++)s+=all[j*ratio+k];s/=ratio;s=Math.max(-1,Math.min(1,s));v.setInt16(p,s<0?s*0x8000:s*0x7fff,true)}
 return new Blob([b],{type:'audio/wav'})}
/* box link state: from the callouts poll and every answer poll (relay says box.up). When the box is unreachable the page says so,
   keeps the microphone open but sends nothing, and starts answering again by itself once the box is back. */
var BOX={up:true,at:0,relay:true};
function boxState(up,relay){var was=BOX.up&&BOX.relay;BOX.up=up!==false;if(relay!=null)BOX.relay=relay;BOX.at=Date.now();var now=BOX.up&&BOX.relay;
 if(was&&!now&&(H.on||H.inflight)){setNote(!BOX.relay?'Can\u2019t reach JARVIS\u2019s server right now. Reconnecting\u2026 Hands-free stays on and picks up again by itself.':'JARVIS\u2019s desk computer is offline right now, so I can\u2019t answer yet. Hands-free stays on and I\u2019ll pick up again as soon as it\u2019s back.',0);if(T().status)T().status('Reconnecting, sir\u2026',!BOX.relay?'Can\u2019t reach the server.':'The desk computer is offline. I\u2019ll be right back.')}
 if(!was&&now&&(H.on||H.inflight)){setNote('JARVIS is back online.'+(H.on?' Say \u201cJARVIS\u201d.':''),4000)}ui()}
JV.box=function(){return{up:BOX.up,relay:BOX.relay,at:BOX.at}};
function upload(seg){if(!(BOX.up&&BOX.relay)&&Date.now()-BOX.at<30000){setNote('Still offline, sir; not sending that. I\u2019ll pick up again as soon as JARVIS is back.',5000);return}
 var fu=Date.now()<H.fuUntil?1:0,blob=wav(seg);H.segN++;H.inflight++;if(fu)H.fuUntil=Date.now()+FU_MS;   /* still talking inside the window: keep it open */
 fetch('ask-audio?hf=1&fu='+fu,{method:'POST',headers:{'Content-Type':'audio/wav'},body:blob}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
  .then(function(x){boxState(BOX.up,true);if(!x.ok||!x.j.id){H.inflight--;if(x.j&&x.j.error)setNote(String(x.j.error).slice(0,160),5000);return}watch(x.j.id,0,Date.now())}).catch(function(){H.inflight--;boxState(BOX.up,false)})}
/* follow a segment only until the box decides: ignored (no wake word) / wake (just "JARVIS") / heard (a question) */
function watch(id,v,t0){if(Date.now()-t0>30000){H.inflight--;setNote('That one didn\u2019t get an answer in time (JARVIS\u2019s link was down). Say it again, sir.',6000);return}
 fetch('ask/'+id+'?v='+v+'&p=0&wait=15',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
  if(!j){setTimeout(function(){watch(id,v,t0)},1000);return}
  if(j.box)boxState(j.box.up,true);
  if(j.same||j.stage==='queued'){watch(id,j.ver||v,t0);return}
  H.inflight--;
  if(j.stage==='ignored')return;
  if(j.stage==='error'){return}
  if(j.stage==='wake'){if(T().cue)T().cue();H.quietUntil=Date.now()+900;H.fuUntil=Date.now()+FU_MS;if(T().status)T().status('Yes, sir?','I\u2019m listening. Go ahead.');ui();return}
  if(j.wake&&T().cue){T().cue();H.quietUntil=Date.now()+900}H.fuUntil=Date.now()+FU_MS;ui();if(T().follow)T().follow(id)}).catch(function(){boxState(BOX.up,false);setTimeout(function(){watch(id,v,t0)},1500)})}
JV.onAnswerDone=function(){if(H.on){H.fuUntil=Date.now()+FU_MS;H.quietUntil=Date.now()+600;ui()}};
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='visible'||!H.on)return;
 try{if(JV.ctx&&JV.ctx.state!=='running')JV.ctx.resume()}catch(e){}try{if(H.cctx&&H.cctx.state!=='running')H.cctx.resume()}catch(e){}
 var live=H.stream&&H.stream.getTracks().some(function(t){return t.readyState==='live'});
 if(!live){hl.textContent='Resuming\u2026';var p;try{p=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){p=Promise.reject(e)}
  session('play-and-record');p.then(function(s){H.paused=false;attach(s);ui();setNote('Hands-free resumed.',2500)}).catch(function(){H.paused=true;hl.textContent='Tap to resume';setNote('iOS stopped the microphone while the page was hidden. Tap Hands-free to resume.',0)})}});
window.JV_HF={start:hfStart,stop:hfStop,state:function(){return{on:H.on,inSeg:H.inSeg,segments:H.segN,fu:Math.max(0,H.fuUntil-Date.now()),nf:H.nf,paused:!!H.paused}}};
if(LS('jv_hf')==='1')setNote('Hands-free was on last time. Tap Hands-free to start listening again.',6000);   /* browsers only open the mic from a tap */

/* ---------------- proactive callouts ---------------- */
var pid=(LS('jv_pid')||'');if(!/^[a-z0-9]{12}$/.test(pid)){pid=Math.random().toString(36).slice(2,14).padEnd(12,'0');LS('jv_pid',pid)}
var seq=-1,queue=[];
function qui(){var sl=document.getElementById('jvhfqs');if(sl)sl.style.display=quiet?'':'none';qb.classList.toggle('on',!quiet);qb.setAttribute('aria-pressed',quiet?'true':'false');ql.textContent=quiet?'Quiet':'Callouts on'}qui();
qb.addEventListener('click',function(e){e.stopPropagation();if(JV.audioInit)JV.audioInit();quiet=!quiet;LS('jv_quiet',quiet?'1':'0');qui();if(quiet)queue=[];setNote(quiet?'Quiet mode: no spoken callouts.':'Callouts on: I\u2019ll speak up for fills, stops, the daily goal, big give-backs and big market moves.',4000)});
function cpoll(){if(document.visibilityState!=='visible'){setTimeout(cpoll,3000);return}
 fetch('callouts?pid='+pid+'&quiet='+(quiet?1:0)+(seq>=0?'&since='+seq+'&wait=20':''),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
  if(j){if(j.box)boxState(j.box.up,true);if(seq>=0&&j.items)j.items.forEach(function(c){if(!quiet)queue.push(c)});seq=j.seq}setTimeout(cpoll,!j?5000:(j.box&&!j.box.up)?4000:100)}).catch(function(){boxState(BOX.up,false);setTimeout(cpoll,4000)})}
setInterval(function(){if(!queue.length)return;var c=queue[0];if(Date.now()-c.ts>90000||quiet){queue.shift();return}
 if(T().speaking&&T().speaking())return;if(H.inSeg)return;
 if(T().callout&&T().callout(c.mp3,c.text))queue.shift()},700);
cpoll();
})();
