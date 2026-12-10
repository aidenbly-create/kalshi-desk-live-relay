/* OLYMPUS · Talk to JARVIS (relay). Same pipeline as the V2 dashboard (PR #6/#7): instant Wyman ack clips from GET acks,
   question via POST ask (typed / Web Speech) or POST ask-audio (recorded, transcribed on the box), streamed spoken sentences via the ask/<id> long-poll.
   Any element with [data-talk] is a microphone trigger; [data-type] opens the typed box. window.JV_CTX (desk name) prefixes typed questions on desk pages. */
(function(){
var JV=window.JV=window.JV||{};
function ctxQ(q){var c=window.JV_CTX;return((c&&q.toLowerCase().indexOf(c.toLowerCase())<0?'['+c+' desk] ':'')+q).slice(0,300)}
JV.audioInit=JV.audioInit||function(){if(JV.ctx)return;try{var AC=window.AudioContext||window.webkitAudioContext;JV.ctx=new AC();JV.gain=JV.ctx.createGain();JV.gain.connect(JV.ctx.destination);if(JV.ctx.state==='suspended')JV.ctx.resume()}catch(e){}};
var css='#jvtalk{position:fixed;z-index:2147483600;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,230,190,.22);background:rgba(10,8,6,.72);color:#ffdda0;display:none;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}#jvtalk svg{width:19px;height:19px}'+
 '#jvtp{position:fixed;z-index:2147483600;left:50%;bottom:max(110px,calc(env(safe-area-inset-bottom) + 110px));transform:translate(-50%,12px);width:min(540px,92vw);padding:14px 16px 12px;border-radius:16px;border:1px solid rgba(255,230,190,.16);background:rgba(10,8,6,.86);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:#f3efe8;font:500 14px/1.5 Manrope,Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;user-select:text;-webkit-user-select:text}'+
 '#jvtp.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#jvtp .tq{font:700 8.5px Manrope,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#bda67c;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center}'+
 '#jvtp .tq button{background:none;border:0;color:#a8977a;font-size:16px;line-height:1;cursor:pointer;padding:0 2px}#jvtp .tq .tl{font:700 8.5px Manrope,sans-serif;letter-spacing:.2em;text-transform:uppercase;margin-right:12px}'+
 '#jvtp .qq{color:#b5aa98;font-style:italic;min-height:1.5em;word-break:break-word}#jvtp .aa{margin-top:8px;color:#f6f1e8;min-height:1.5em;word-break:break-word}#jvtp .aa.th{color:#a8977a}'+
 '#jvtp .aa.th:after{content:"";display:inline-block;width:1.2em;text-align:left;animation:jvdots 1.2s steps(4,end) infinite}@keyframes jvdots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}'+
 '#jvtp form{display:none;gap:8px;margin-top:10px}#jvtp.typed form{display:flex}#jvtp .hint{margin-top:6px;color:#a8977a;font-size:12px;line-height:1.45}'+
 '#jvtp input{flex:1;min-width:0;height:34px;border-radius:17px;border:1px solid rgba(255,230,190,.18);background:rgba(255,240,215,.04);color:#f3efe8;padding:0 14px;font:500 16px Manrope,Inter,sans-serif;outline:none}#jvtp input:focus{border-color:rgba(255,221,160,.5)}'+
 '#jvtp form button{height:34px;padding:0 14px;border-radius:17px;border:1px solid rgba(255,221,160,.3);background:rgba(255,221,160,.12);color:#ffdda0;font:700 11px Manrope,sans-serif;cursor:pointer}'+
 '[data-talk].on{box-shadow:0 0 0 1px rgba(255,221,160,.7),0 0 18px rgba(255,200,120,.35)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.body.insertAdjacentHTML('beforeend','<button id="jvtalk" type="button" aria-label="Ask JARVIS"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><div id="jvtp" role="dialog" aria-live="polite" aria-label="Ask JARVIS"><div class="tq"><span>Ask JARVIS</span><span style="display:flex;align-items:center"><button type="button" class="tl" id="jvtt">Type instead</button><button type="button" id="jvtx" aria-label="Close">&times;</button></span></div><div class="qq" id="jvtqq"></div><div class="aa" id="jvtaa"></div><div class="hint" id="jvth"></div><form id="jvtf" autocomplete="off"><input id="jvti" maxlength="300" placeholder="Type a question, sir..." enterkeyhint="send"><button type="submit">Ask</button></form></div>');
var $=function(i){return document.getElementById(i)},btn=$('jvtalk'),pan=$('jvtp'),qq=$('jvtqq'),aa=$('jvtaa'),hint=$('jvth'),inp=$('jvti'),JV=window.JV||{};
var UA=navigator.userAgent||'',IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var INAPP=/FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|Twitter|LinkedInApp|Pinterest|GSA\/|DuckDuckGo|; wv\)|\bwv\b|Messenger|KAKAOTALK|NAVER|Whale/i.test(UA)||(IOS&&!/Safari\//.test(UA));
var isChrome=/Chrome\/|CriOS/.test(UA)&&!/Edg|OPR|SamsungBrowser|Firefox|FxiOS/.test(UA),isSafari=/Safari\//.test(UA)&&!/Chrome|CriOS|FxiOS|Android|Edg|OPR/.test(UA);
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,CAN_REC=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
var wsFail=+(localStorage.getItem('jv_ws_fail')||0);
var WS_OK=!!SR&&(isChrome||isSafari)&&!INAPP&&wsFail<2;
var mode=null,rec=null,mr=null,stream=null,acx=null,lvT=0,cur=null,hideT=0,lastAsk=0,src=null,playTok=0,downAt=0,busy=false,chain=Promise.resolve();
['pointerdown','touchstart','mousedown','click','wheel'].forEach(function(ev){[btn,pan].forEach(function(el){el.addEventListener(ev,function(e){e.stopPropagation()},{passive:true})})});
function listening(){return mode!==null}
function show(q,a,th){pan.classList.add('on');if(q!=null)qq.textContent=q?('\u201c'+q+'\u201d'):'';if(a!=null){aa.textContent=a;aa.className='aa'+(th?' th':'')}clearTimeout(hideT)}
function setHint(t){hint.textContent=t||''}
function hideLater(ms){clearTimeout(hideT);hideT=setTimeout(function(){pan.classList.remove('on','typed')},ms)}
function typed(on){pan.classList.toggle('typed',on!==false);if(on!==false)setTimeout(function(){try{inp.focus()}catch(e){}},50)}
function duck(on){try{if(JV.gain)JV.gain.gain.value=on?0.12:(JV.mute?0:1)}catch(e){}JV.talking=!!on}
function stopAns(){playTok++;if(src){try{src.stop()}catch(e){}src=null}duck(false)}
function decode(b64){return new Promise(function(res,rej){var s=atob(b64),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);try{var p=JV.ctx.decodeAudioData(u.buffer,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}})}
function playBuf(b,tok){if(!b||tok!==playTok||!JV.ctx||JV.mute)return Promise.resolve(0);if(!audioOk()){setHint('Sound is blocked on this device. Tap anywhere, then ask again. The answer is shown as text.')}
 return new Promise(function(done){var s=JV.ctx.createBufferSource();s.buffer=b;s.connect(JV.ctx.destination);src=s;s.onended=function(){if(src===s)src=null;done(b.duration)};try{s.start()}catch(e){done(0)}})}
function playClip(b64){var tok=playTok;if(!b64||!JV.ctx||JV.mute)return Promise.resolve(0);return decode(b64).then(function(b){return playBuf(b,tok)}).catch(function(){return 0})}
/* answers arrive as spoken sentences: decode each the moment it lands and queue it behind the one that is playing */
function enqueue(b64){var tok=playTok,pr=(b64&&JV.ctx&&!JV.mute)?decode(b64).catch(function(){return null}):Promise.resolve(null);chain=chain.then(function(){return pr}).then(function(b){return playBuf(b,tok)})}
/* instant acknowledgement: a handful of short Wyman clips are fetched once and decoded, one is played the moment a question is sent */
var ACKB=[],ackLoaded=false,lastAck=-1;
function loadAcks(){if(ackLoaded||!JV.ctx)return;ackLoaded=true;fetch('acks',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.lines||!j.lines.length){ackLoaded=false;return}j.lines.forEach(function(l){decode(l.mp3).then(function(b){ACKB.push(b)}).catch(function(){})})}).catch(function(){ackLoaded=false})}
function ack(){if(!ACKB.length||!JV.ctx||JV.mute)return;var i=Math.floor(Math.random()*ACKB.length);if(ACKB.length>1&&i===lastAck)i=(i+1)%ACKB.length;lastAck=i;var tok=playTok,b=ACKB[i];chain=chain.then(function(){return playBuf(b,tok)})}
function setOn(v){btn.classList.toggle('on',v);[].forEach.call(document.querySelectorAll('[data-talk]'),function(b){b.classList.toggle('on',v)});try{window.onJVState&&window.onJVState(v?'listen':busy?'busy':'idle')}catch(e){}}
function fail(msg,hintText,showType){busy=false;duck(false);show(null,msg);setHint(hintText||'');if(showType)typed(true);hideLater(hintText||showType?14000:6000)}
/* ---- the answer pipeline (shared by typed, Web Speech and recorded questions) ---- */
/* no canned 'one moment' clip any more: the box now speaks the live answer itself within ~1.5 s, so the first thing sir hears is the real number */
function begin(){stopAns();chain=Promise.resolve();if(JV.stopVoice)JV.stopVoice();duck(true);busy=true;setHint('')}
function sendJSON(q){q=(q||'').replace(/\s+/g,' ').trim();if(!q)return;if(q===JV._lastQ&&Date.now()-lastAsk<1500)return;JV._lastQ=q;  /* never refused: a question asked while JARVIS is busy is queued on the box and answered next */
 lastAsk=Date.now();begin();var tok=playTok;show(q,'Thinking',true);inp.value='';
 fetch('ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:ctxQ(q)})}).then(parseResp).then(function(x){started(x,tok)}).catch(function(){fail('I can\u2019t reach the desks right now, sir.')})}
function sendAudio(blob){
 if(blob.size>1000000){fail('That recording was too long, sir. Do keep it short.');return}
 lastAsk=Date.now();begin();var tok=playTok;show('','Thinking',true);var mt=(blob.type||'audio/webm').split(';')[0];
 fetch('ask-audio',{method:'POST',headers:{'Content-Type':mt},body:blob}).then(parseResp).then(function(x){started(x,tok)}).catch(function(){fail('I can\u2019t reach the desks right now, sir.')})}
function parseResp(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}
function started(x,tok){if(!x.ok){fail(x.j&&x.j.error?('Not just now, sir: '+x.j.error+'.'):'Something went wrong, sir.');return}cur={id:x.j.id,ver:0,np:0,t0:Date.now(),tok:tok,q:'',txt:''};poll()}
function poll(){var c=cur;if(!c||c.tok!==playTok)return;if(Date.now()-c.t0>75000){fail('That took too long, sir. Do try again.');return}
 fetch('ask/'+c.id+'?v='+c.ver+'&p='+c.np+'&wait=15',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!c||c.tok!==playTok)return;
  if(!j){setTimeout(poll,1200);return}
  if(!j.same){c.ver=j.ver;if(j.q&&j.q!==c.q){c.q=j.q;show(j.q,null)}
   if(j.parts&&j.parts.length){j.parts.forEach(function(pt){c.np++;c.txt+=(c.txt?' ':'')+pt.text;enqueue(pt.mp3)});show(null,c.txt)}
   if(j.stage==='done'){busy=false;if(!c.np&&j.mp3){c.np=1;enqueue(j.mp3)}show(c.q||j.q||null,j.text||c.txt||'');var tk=c.tok;chain=chain.then(function(){if(tk===playTok){duck(false);hideLater(7000)}});if(JV.mute||!JV.ctx){duck(false);hideLater(9000)}return}
   if(j.stage==='error'){fail(j.err||'I seem to have lost my train of thought, sir.');return}}
  setTimeout(poll,j&&j.same?50:0)}).catch(function(){setTimeout(poll,1200)})}
/* ---- path 1: Web Speech API (Chrome, Safari) ---- */
function startWS(){var got='',final=false,errd=false;
 try{rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1}catch(e){return startRec()}
 mode='ws';setOn(true);show('','Listening\u2026');setHint(CAN_REC?'':'');
 rec.onresult=function(e){var t='';for(var i=e.resultIndex;i<e.results.length;i++){t+=e.results[i][0].transcript;if(e.results[i].isFinal)final=true}got=t;show(t,null);if(final){mode=null;setOn(false);try{rec.stop()}catch(x){}sendJSON(t)}};
 rec.onerror=function(e){errd=true;mode=null;setOn(false);var er=e&&e.error;
  if(er==='no-speech'||er==='aborted'){if(er==='no-speech')fail('I didn\u2019t hear anything, sir.');return}
  wsFail++;try{localStorage.setItem('jv_ws_fail',String(wsFail))}catch(x){}
  if(CAN_REC&&!INAPP){show('','Switching to recording\u2026');startRec()}else if(er==='not-allowed'||er==='service-not-allowed')micBlocked();else fail('I couldn\u2019t catch that, sir.','',true)};
 rec.onend=function(){if(mode==='ws'){mode=null;setOn(false)}if(!final&&!errd){if(got.trim())sendJSON(got);else{wsFail++;try{localStorage.setItem('jv_ws_fail',String(wsFail))}catch(x){}if(CAN_REC&&!INAPP)startRec();else fail('I didn\u2019t hear anything, sir.')}}};
 try{rec.start()}catch(e){mode=null;setOn(false);if(CAN_REC)startRec();else fail('Type your question instead, sir.','',true)}}
/* ---- path 2: record with MediaRecorder, upload, transcribe on the box (works in every browser with a microphone API) ---- */
function pickMime(){var c=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];for(var i=0;i<c.length;i++){try{if(MediaRecorder.isTypeSupported(c[i]))return c[i]}catch(e){}}return''}
function micBlocked(){fail('I can\u2019t reach the microphone, sir.',INAPP?'This in-app browser blocks the microphone. Open this page in Safari or Chrome. You can also type your question.':'Microphone access is blocked for this page. Allow it in your browser\u2019s site settings, or open this page in Safari or Chrome. You can also type your question.',true)}
function stopRec(send){clearInterval(lvT);lvT=0;var m=mr;mode=null;setOn(false);if(m&&m.state!=='inactive'){m._send=send!==false;try{m.stop()}catch(e){}}}
function startRec(){if(!CAN_REC){fail('This browser can\u2019t record audio, sir.',INAPP?'This in-app browser blocks the microphone. Open this page in Safari or Chrome.':'Open this page in Safari or Chrome to talk to me, or type your question.',true);return}
 mode='rec';setOn(true);show('','Listening\u2026');setHint('Tap the microphone again when you\u2019re done.');
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){
  if(mode!=='rec'){s.getTracks().forEach(function(t){t.stop()});return}
  stream=s;var mime=pickMime(),chunks=[];try{mr=new MediaRecorder(s,mime?{mimeType:mime}:undefined)}catch(e){s.getTracks().forEach(function(t){t.stop()});mode=null;setOn(false);return fail('This browser can\u2019t record audio, sir.','',true)}
  mr._send=true;mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  var spoke=false,t0=Date.now(),lastLoud=0,floor=0.01,n=0,an=null,peak=0;
  try{var AC=window.AudioContext||window.webkitAudioContext;acx=new AC();var so=acx.createMediaStreamSource(s);an=acx.createAnalyser();an.fftSize=1024;so.connect(an);if(acx.state==='suspended')acx.resume()}catch(e){an=null}
  var buf=an?new Uint8Array(an.fftSize):null;
  lvT=setInterval(function(){var now=Date.now(),el=now-t0;
   if(an){an.getByteTimeDomainData(buf);var sum=0;for(var i=0;i<buf.length;i++){var v=(buf[i]-128)/128;sum+=v*v}var rms=Math.sqrt(sum/buf.length);
    if(rms>peak)peak=rms;if(el<500){floor=Math.min(0.04,Math.max(floor,rms))}else{var thr=Math.max(0.03,floor*2.5);if(rms>thr){spoke=true;lastLoud=now}}
    if(spoke&&now-lastLoud>1000)return stopRec(true);if(!spoke&&el>7000)return stopRec(false)}
   if(el>15000)stopRec(true)},80);
  mr.onstop=function(){clearInterval(lvT);s.getTracks().forEach(function(t){t.stop()});try{acx&&acx.close()}catch(e){}acx=null;stream=null;var send=mr._send,blob=new Blob(chunks,{type:(mr.mimeType||mime||'audio/webm')});
   if(!send||blob.size<1500||(an&&!spoke&&peak>0&&peak<0.015)){fail('I didn\u2019t hear anything, sir.');return}
   setHint('');sendAudio(blob)};
  try{mr.start()}catch(e){mode=null;setOn(false);fail('This browser can\u2019t record audio, sir.','',true)}
 }).catch(function(e){mode=null;setOn(false);micBlocked()})}
/* ---- button: tap to start, tap again (or release after a hold, or 1.5 s of silence) to send ---- */
function press(){if(JV.audioInit)JV.audioInit();
 if(listening()){if(mode==='rec')stopRec(true);else if(rec){try{rec.stop()}catch(e){}}return}
 if(busy){stopAns();busy=false;cur=null}
 if(INAPP&&!CAN_REC){fail('I can\u2019t reach the microphone, sir.','This in-app browser blocks the microphone. Open this page in Safari or Chrome. You can also type your question.',true);return}
 stopAns();if(JV.stopVoice)JV.stopVoice();setHint('');pan.classList.remove('typed');
 if(WS_OK)startWS();else startRec()}

/* iOS: audio only plays after a user gesture, and Web Audio is muted by the silent switch unless the page is on the "playback" audio session.
   The first tap anywhere unlocks both: audio session, AudioContext (resumed + a silent buffer), and a silent <audio> element. */
var unlocked=false,SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(JV.audioInit)JV.audioInit();up();
 try{if(JV.ctx&&!unlocked){var b=JV.ctx.createBuffer(1,1,22050),s=JV.ctx.createBufferSource();s.buffer=b;s.connect(JV.ctx.destination);s.start(0)}}catch(e){}
 if(!unlocked){unlocked=true;try{var a=new Audio(SIL);a.setAttribute('playsinline','');a.volume=0;var p=a.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
['pointerdown','touchend','click','keydown'].forEach(function(ev){document.addEventListener(ev,function h(){unlock();if(unlocked&&JV.ctx&&JV.ctx.state==='running')document.removeEventListener(ev,h,true)},true)});
function audioOk(){up();return !!(JV.ctx&&JV.ctx.state==='running')}
var pressed=false,lastPT='',touchAt=0;
/* controls are found at event time (the home builds its mic / Ask buttons after this script loads, so binding by querySelectorAll at load missed them) */
function ctl(e){var t=e.target;return t&&t.closest?t.closest('[data-talk],#jvtalk'):null}
function up(){try{if(JV.ctx&&JV.ctx.state!=='running')JV.ctx.resume()}catch(e){}}
document.addEventListener('pointerdown',function(e){var b=ctl(e);if(!b||e.button>0)return;e.stopPropagation();unlock();lastPT=e.pointerType||'';b.classList.add('jv-press');
 if(lastPT==='touch')return;   /* iOS Safari grants mic / speech permission only inside click (touchend), not touchstart: touch taps start on click below */
 e.preventDefault();pressed=true;downAt=Date.now();press()},true);
document.addEventListener('pointerup',function(e){var b=ctl(e);[].forEach.call(document.querySelectorAll('.jv-press'),function(x){x.classList.remove('jv-press')});if(!b)return;e.stopPropagation();up();if(e.pointerType==='touch'&&lastPT==='touch'){lastPT='';touchAt=Date.now();unlock();press();return}if(!pressed)return;pressed=false;if(Date.now()-downAt>700&&listening()){if(mode==='rec')stopRec(true);else if(rec){try{rec.stop()}catch(x){}}}},true);
document.addEventListener('pointercancel',function(){pressed=false},true);
document.addEventListener('click',function(e){var b=ctl(e);if(!b){var ty=e.target&&e.target.closest&&e.target.closest('[data-type]');if(ty){e.stopPropagation();unlock();show('','',false);typed(true)}return}
 e.stopPropagation();up();if(Date.now()-touchAt<900)return;if(e.detail===0||lastPT==='touch'){lastPT='';unlock();press()}},true);
function deco(){[].forEach.call(document.querySelectorAll('[data-talk],[data-type]'),function(el){if(el._jd)return;el._jd=1;if(el.tagName!=='BUTTON'){el.setAttribute('role','button');if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0')}if(!el.getAttribute('aria-label')&&!(el.textContent||'').trim())el.setAttribute('aria-label',el.hasAttribute('data-type')?'Type to JARVIS':'Talk to JARVIS')})}
deco();setInterval(deco,1500);
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('[data-talk],[data-type]')&&e.target.tagName!=='BUTTON'){e.preventDefault();e.target.click()}});
$('jvtf').addEventListener('submit',function(e){e.preventDefault();if(JV.audioInit)JV.audioInit();if(listening()){if(mode==='rec')stopRec(false);else try{rec.abort()}catch(x){}}sendJSON(inp.value)});
$('jvtt').addEventListener('click',function(){typed(!pan.classList.contains('typed'))});
$('jvtx').addEventListener('click',function(){stopAns();if(listening()){if(mode==='rec')stopRec(false);else try{rec.abort()}catch(e){}mode=null;setOn(false)}busy=false;cur=null;pan.classList.remove('on','typed')});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pan.classList.contains('on'))$('jvtx').click()});
window.JV_TALK={ws:WS_OK,rec:CAN_REC,inapp:INAPP,ios:IOS};
window.JV_TALK.press=press;window.JV_TALK.ask=function(q){unlock();show(q,'Thinking',true);return sendJSON(q)};window.JV_TALK.type=function(){unlock();show('','',false);typed(true)};window.JV_TALK.unlock=unlock;
})();
