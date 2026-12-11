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
 '#jvtp .mact{display:none;gap:8px;margin-top:8px;flex-wrap:wrap}#jvtp .mact a,#jvtp .mact button{display:inline-block;padding:7px 12px;border-radius:14px;border:1px solid rgba(255,221,160,.35);background:rgba(255,221,160,.12);color:#ffdda0;font:700 12px Manrope,sans-serif;text-decoration:none;cursor:pointer}'+
 '[data-talk].on{box-shadow:0 0 0 1px rgba(255,221,160,.7),0 0 18px rgba(255,200,120,.35)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.body.insertAdjacentHTML('beforeend','<button id="jvtalk" type="button" aria-label="Ask JARVIS"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><div id="jvtp" role="dialog" aria-live="polite" aria-label="Ask JARVIS"><div class="tq"><span>Ask JARVIS</span><span style="display:flex;align-items:center"><button type="button" class="tl" id="jvtt">Type instead</button><button type="button" id="jvtx" aria-label="Close">&times;</button></span></div><div class="qq" id="jvtqq"></div><div class="aa" id="jvtaa"></div><div class="hint" id="jvth"></div><div class="mact" id="jvtma"></div><form id="jvtf" autocomplete="off"><input id="jvti" maxlength="300" placeholder="Type a question, sir..." enterkeyhint="send"><button type="submit">Ask</button></form></div>');
var $=function(i){return document.getElementById(i)},btn=$('jvtalk'),pan=$('jvtp'),qq=$('jvtqq'),aa=$('jvtaa'),hint=$('jvth'),inp=$('jvti'),JV=window.JV||{};
var UA=navigator.userAgent||'',IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var INAPP=/FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|Twitter|LinkedInApp|Pinterest|GSA\/|DuckDuckGo|; wv\)|\bwv\b|Messenger|KAKAOTALK|NAVER|Whale/i.test(UA)||(IOS&&!/Safari\//.test(UA));
var isChrome=/Chrome\/|CriOS/.test(UA)&&!/Edg|OPR|SamsungBrowser|Firefox|FxiOS/.test(UA),isSafari=/Safari\//.test(UA)&&!/Chrome|CriOS|FxiOS|Android|Edg|OPR/.test(UA);
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,CAN_REC=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
var wsFail=+(localStorage.getItem('jv_ws_fail')||0);
var WS_OK=!!SR&&(isChrome||isSafari)&&!INAPP&&!IOS&&wsFail<2;   /* iOS: record + server transcription instead (SpeechRecognition is unreliable / blocked in webviews) */
/* listening / wake cue (original synthesized sounds, oly/cues/<name>.mp3, fetched once on first use).
   Setting: window.JV_CUE = 'swell' (default) | 'chirp' | 'whoosh' | 'yes' | 'none'; the picker in the JARVIS controls saves it as localStorage jv_cue. */
var CUES=['swell','chirp','whoosh','yes'],cueBufs={},cueLoading={};
function cueName(){var c=window.JV_CUE;if(!c){try{c=localStorage.getItem('jv_cue')}catch(e){}}return (c==='none'||CUES.indexOf(c)>=0)?c:'swell'}
function loadCue(n){if(cueBufs[n])return Promise.resolve(cueBufs[n]);if(cueLoading[n])return cueLoading[n];
 cueLoading[n]=fetch('oly/cues/'+n+'.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(ab){return new Promise(function(res,rej){var pr=JV.ctx.decodeAudioData(ab,res,rej);if(pr&&pr.then)pr.then(res,rej)})}).then(function(b){cueBufs[n]=b;return b}).catch(function(){cueLoading[n]=null;return null});return cueLoading[n]}
function cue(n){try{n=n||cueName();if(n==='none'||!JV.ctx||JV.mute)return;up();loadCue(n).then(function(b){if(!b)return;var s=JV.ctx.createBufferSource();s.buffer=b;s.connect(JV.ctx.destination);s.start()})}catch(e){}}
var mode=null,rec=null,mr=null,stream=null,acx=null,lvT=0,cur=null,hideT=0,lastAsk=0,src=null,playTok=0,downAt=0,busy=false,chain=Promise.resolve();
['pointerdown','touchstart','mousedown','click','wheel'].forEach(function(ev){[btn,pan].forEach(function(el){el.addEventListener(ev,function(e){e.stopPropagation()},{passive:true})})});
function listening(){return mode!==null}
function show(q,a,th){pan.classList.add('on');if(a!=null)clearActs();if(q!=null)qq.textContent=q?('\u201c'+q+'\u201d'):'';if(a!=null){aa.textContent=a;aa.className='aa'+(th?' th':'')}clearTimeout(hideT)}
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
function started(x,tok){if(!x.ok){fail(x.j&&x.j.error?('Not just now, sir: '+x.j.error+'.'):'Something went wrong, sir.');return}cur={id:x.j.id,ver:0,np:0,t0:Date.now(),tok:tok,q:'',txt:'',got:false,noted:false};slowWatch(cur);poll()}
/* never silently ignored: if nothing (answer, partial sentence or heard text) arrived 6 s after the question was sent, say so honestly and keep waiting / retrying */
function slowWatch(c){clearTimeout(c.sw);c.sw=setTimeout(function(){if(cur!==c||c.tok!==playTok||c.got)return;
  var off=c.box&&c.box.up===false;
  show(null,'Give me a second, sir, reconnecting…',true);
  setHint(off?'JARVIS\u2019s desk link is offline right now. Your question is queued and gets answered as soon as it reconnects (up to 2 minutes).':'Still waiting for the answer. Retrying\u2026');
  c.noted=true;poll();slowWatch(c)},c.noted?5000:6000)}
function sawBox(c,j){if(!j||!j.box)return;c.box=j.box;if(c.noted&&!c.got){setHint(j.box.up===false?'JARVIS\u2019s desk link is offline right now. Your question is queued and gets answered as soon as it reconnects (up to 2 minutes).':'Reconnected. Working on it, sir.')}}
function poll(){var c=cur;if(!c||c.tok!==playTok||c.busy)return;   /* one poll in flight per question: a second one would replay the same spoken parts */
 c.busy=true;var fin=function(){c.busy=false};if(Date.now()-c.t0>(c.box&&c.box.up===false?130000:75000)){clearTimeout(c.sw);fail(c.box&&c.box.up===false?'I can\u2019t reach my desk link right now, sir.':'That took too long, sir.','Do try again in a moment.',false);fin();return}
 fetch('ask/'+c.id+'?v='+c.ver+'&p='+c.np+'&wait=15',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!c||c.tok!==playTok){fin();return}
  if(!j){(fin(),setTimeout(poll,1200));return}
  sawBox(c,j);
  if(!j.same){c.ver=j.ver;if(j.q&&j.q!==c.q){c.q=j.q;show(j.q,null)}
   if(j.q&&j.stage==='heard'){c.got=true;clearTimeout(c.sw);if(c.noted)setHint('')}
   if(j.parts&&j.parts.length){c.got=true;clearTimeout(c.sw);if(c.noted){c.noted=false;setHint('')}j.parts.forEach(function(pt){c.np++;c.txt+=(c.txt?' ':'')+pt.text;enqueue(pt.mp3)});show(null,c.txt)}
   if(j.stage==='done'){c.got=true;clearTimeout(c.sw);if(c.noted)setHint('');busy=false;if(!c.np&&j.mp3){c.np=1;enqueue(j.mp3)}show(c.q||j.q||null,j.text||c.txt||'');var tk=c.tok;chain=chain.then(function(){if(tk===playTok){duck(false);hideLater(7000)}try{JV.onAnswerDone&&JV.onAnswerDone()}catch(e){}});if(JV.mute||!JV.ctx){duck(false);hideLater(9000)}fin();return}
   if(j.stage==='error'){clearTimeout(c.sw);fail(j.err||'I seem to have lost my train of thought, sir.');try{JV.onAnswerDone&&JV.onAnswerDone()}catch(e){}fin();return}}
  (fin(),setTimeout(poll,j&&j.same?50:0))}).catch(function(){fin();setTimeout(poll,1200)})}
/* ---- path 1: Web Speech API (Chrome, Safari) ---- */
function startWS(){var got='',final=false,errd=false;
 try{rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1}catch(e){return startRec()}
 mode='ws';setOn(true);show('','Listening\u2026');setHint(CAN_REC?'':'');
 rec.onresult=function(e){var t='';for(var i=e.resultIndex;i<e.results.length;i++){t+=e.results[i][0].transcript;if(e.results[i].isFinal)final=true}got=t;show(t,null);if(final){mode=null;setOn(false);try{rec.stop()}catch(x){}sendJSON(t)}};
 rec.onerror=function(e){errd=true;mode=null;setOn(false);var er=e&&e.error;
  if(er==='no-speech'||er==='aborted'){if(er==='no-speech')fail('I didn\u2019t hear anything, sir.');return}
  wsFail++;try{localStorage.setItem('jv_ws_fail',String(wsFail))}catch(x){}
  if(CAN_REC){show('','Switching to recording\u2026');startRec()}else if(er==='not-allowed'||er==='service-not-allowed')micProblem('denied');else fail('I couldn\u2019t catch that, sir.','',true)};
 rec.onend=function(){if(mode==='ws'){mode=null;setOn(false)}if(!final&&!errd){if(got.trim())sendJSON(got);else{wsFail++;try{localStorage.setItem('jv_ws_fail',String(wsFail))}catch(x){}if(CAN_REC)startRec();else fail('I didn\u2019t hear anything, sir.')}}};
 try{rec.start()}catch(e){mode=null;setOn(false);if(CAN_REC)startRec();else fail('Type your question instead, sir.','',true)}}
/* ---- microphone: record with MediaRecorder (or a WAV fallback), upload, transcribe on the box ----
   iOS only lets a page open the microphone from inside a user gesture, so getUserMedia({audio:true}) is called
   synchronously in the tap handler, before anything is awaited. On iPhone/iPad the recorder is always used:
   webkitSpeechRecognition is unreliable there and unavailable in most in-app browsers. */
var GUM=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
var ACW=window.AudioContext||window.webkitAudioContext;
var CAN_REC=GUM&&(!!window.MediaRecorder||!!ACW);
var CRHOME=/CriOS/.test(UA);
function pickMime(){if(!window.MediaRecorder)return'';var c=IOS?['audio/mp4','audio/webm;codecs=opus','audio/webm']:['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];for(var i=0;i<c.length;i++){try{if(MediaRecorder.isTypeSupported(c[i]))return c[i]}catch(e){}}return''}
var mact=$('jvtma');
function clearActs(){mact.style.display='none';mact.innerHTML=''}
function showActs(list){mact.innerHTML='';list.forEach(function(a){var el;if(a.href){el=document.createElement('a');el.href=a.href;el.textContent=a.label}else{el=document.createElement('button');el.type='button';el.textContent=a.label;el.addEventListener('click',function(e){e.stopPropagation();a.fn(el)})}el.setAttribute('data-micact','');mact.appendChild(el)});mact.style.display=list.length?'flex':'none'}
function copyLink(el){var u=location.href.split('#')[0];function ok(){el.textContent='Link copied'}
 try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,function(){fb()});return}}catch(e){}fb();
 function fb(){try{var t=document.createElement('textarea');t.value=u;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);ok()}catch(x){el.textContent=u}}}
function safariActs(){var h=location.href.split('#')[0];if(!/^https:\/\//.test(h))return[{label:'Copy link',fn:copyLink}];
 return [{label:'Open in Safari',href:'x-safari-'+h},{label:'Copy link',fn:copyLink}]}
/* one accurate message per cause; "blocked" only when the browser actually refused permission */
function micProblem(kind,e){mode=null;setOn(false);restoreSession();var t='I can\u2019t reach the microphone, sir.',h='',acts=[],nm=(e&&e.name)||'';
 if(kind==='insecure'){h='This page isn\u2019t on a secure (https) connection, so the browser won\u2019t open the microphone. Open the https link in Safari.'}
 else if(kind==='nogum'){if(INAPP){t='This app\u2019s browser can\u2019t use the microphone, sir.';h='Open this page in Safari, then tap the mic.';acts=safariActs()}else{h='This browser doesn\u2019t let pages use the microphone. Open this page in Safari or Chrome.'}}
 else if(kind==='norec'){h='This browser can\u2019t record audio. Open this page in Safari or Chrome.';if(INAPP)acts=safariActs()}
 else if(kind==='denied'){
  if(INAPP){t='The microphone is blocked in this app\u2019s browser, sir.';h='Open this page in Safari and allow the microphone when asked.';acts=safariActs()}
  else if(IOS&&CRHOME){h='Microphone access was denied. In the Chrome app tap \u22ef \u2192 Settings \u2192 Content Settings or Privacy \u2192 Microphone, or in iPhone Settings \u2192 Apps \u2192 Chrome turn on Microphone. Then reload and tap Allow.'}
  else if(IOS){h='Microphone access was denied. In Safari tap aA in the address bar \u2192 Website Settings \u2192 Microphone \u2192 Allow, or check Settings \u2192 Apps \u2192 Safari \u2192 Microphone. Then tap the mic again and choose Allow.'}
  else h='Microphone access was denied. Allow the microphone in the browser\u2019s site settings (the icon left of the address), then tap the mic again.'}
 else if(kind==='notfound'){h='No microphone was found on this device. You can type your question instead.'}
 else if(kind==='busy'){h='The microphone is busy or couldn\u2019t start. Close other apps or tabs using it, then tap the mic again.'}
 else if(kind==='security'){h=INAPP?'This app\u2019s browser doesn\u2019t allow the microphone here. Open this page in Safari.':'The browser blocked the microphone for security reasons on this page. Reload the page in Safari or Chrome.';if(INAPP)acts=safariActs()}
 else {h='The microphone didn\u2019t start'+(nm?' ('+nm+')':'')+'. Tap the mic again.'+(INAPP?' If it keeps failing, open this page in Safari.':'');if(INAPP)acts=safariActs()}
 h+=' You can also type your question.';
 fail(t,h,true);showActs(acts)}
function micKind(e){var n=(e&&e.name)||'';
 if(n==='NotAllowedError'||n==='PermissionDeniedError')return'denied';
 if(n==='NotFoundError'||n==='DevicesNotFoundError'||n==='OverconstrainedError')return'notfound';
 if(n==='NotReadableError'||n==='TrackStartError'||n==='AbortError')return'busy';
 if(n==='SecurityError')return window.isSecureContext===false?'insecure':'security';
 return'other'}
function setSession(t){try{if(navigator.audioSession&&IOS)navigator.audioSession.type=t}catch(e){}}
function restoreSession(){setSession(JV.hfOn?'play-and-record':'playback')}   /* playback: JARVIS's voice plays even with the silent switch on */
function stopRec(send){clearInterval(lvT);lvT=0;var m=mr;mode=null;setOn(false);if(!m)return;if(m.state!=='inactive'){m._send=send!==false;try{m.stop()}catch(e){}}}
/* wrap a WAV-writing recorder so browsers without MediaRecorder (some webviews) can still record */
function wavRecorder(s){var ac=new ACW(),src=ac.createMediaStreamSource(s),chunks=[],proc=ac.createScriptProcessor(4096,1,1),mute=ac.createGain();mute.gain.value=0;
 var R={state:'inactive',mimeType:'audio/wav',ondataavailable:null,onstop:null,_send:true};
 proc.onaudioprocess=function(e){if(R.state==='recording')chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)))};
 src.connect(proc);proc.connect(mute);mute.connect(ac.destination);if(ac.state==='suspended')ac.resume();
 R.start=function(){R.state='recording'};
 R.stop=function(){if(R.state==='inactive')return;R.state='inactive';try{proc.disconnect();src.disconnect()}catch(e){}
  var n=0;chunks.forEach(function(c){n+=c.length});var all=new Float32Array(n),off=0;chunks.forEach(function(c){all.set(c,off);off+=c.length});
  var ratio=Math.max(1,Math.round(ac.sampleRate/16000)),rate=Math.round(ac.sampleRate/ratio),m=Math.floor(n/ratio);   /* 16 kHz mono is plenty for speech and keeps 15 s well under the 1 MB upload limit */
  var pcm=new Float32Array(m);for(var j=0;j<m;j++){var sm=0;for(var k=0;k<ratio;k++)sm+=all[j*ratio+k];pcm[j]=sm/ratio}
  n=m;var b=new ArrayBuffer(44+n*2),v=new DataView(b);
  function w(o,t){for(var i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))}
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  var o=44;for(var i=0;i<n;i++,o+=2){var x=Math.max(-1,Math.min(1,pcm[i]));v.setInt16(o,x<0?x*0x8000:x*0x7fff,true)}
  try{ac.close()}catch(e){}var blob=new Blob([b],{type:'audio/wav'});
  if(R.ondataavailable)R.ondataavailable({data:blob});if(R.onstop)R.onstop()};
 return R}
var gumP=null,gumErr=null;
/* MUST be called synchronously from the tap: starts the getUserMedia request while the user gesture is still active */
function requestMic(){gumP=null;gumErr=null;clearActs();
 if(window.isSecureContext===false){gumErr='insecure';return}
 if(!GUM){gumErr='nogum';return}
 if(!CAN_REC){gumErr='norec';return}
 setSession('play-and-record');   /* iOS: the playback session (set to beat the silent switch) is not meant for recording */
 try{gumP=navigator.mediaDevices.getUserMedia({audio:true})}catch(e){gumErr=micKind(e);gumP=null;gumErrObj=e}
 gumSeq++;if(gumP){var sq=gumSeq;gumP.then(function(){},function(e){if(sq===gumSeq)gumRej={e:e,t:Date.now()}})}
}
var gumSeq=0,gumRej=null,clickRetry=false;
var gumErrObj=null;
function startRec(){
 if(gumErr){var k=gumErr,eo=gumErrObj;gumErr=null;gumErrObj=null;return micProblem(k,eo)}
 var gp=gumP;gumP=null;
 if(!gp){requestMic();if(gumErr){var k2=gumErr;gumErr=null;return micProblem(k2)}gp=gumP;gumP=null}
 mode='rec';setOn(true);cue();show('','Listening\u2026');setHint('Tap the microphone again when you\u2019re done.');
 gp.then(function(s){
  if(mode!=='rec'){s.getTracks().forEach(function(t){t.stop()});restoreSession();return}
  stream=s;var mime=pickMime(),chunks=[];
  try{mr=window.MediaRecorder?new MediaRecorder(s,mime?{mimeType:mime}:undefined):wavRecorder(s)}catch(e){try{mr=wavRecorder(s)}catch(e2){s.getTracks().forEach(function(t){t.stop()});restoreSession();mode=null;setOn(false);return fail('This browser can\u2019t record audio, sir.','You can type your question instead.',true)}}
  mr._send=true;mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  var spoke=false,t0=Date.now(),lastLoud=0,floor=0.01,an=null,peak=0;
  try{acx=new ACW();var so=acx.createMediaStreamSource(s);an=acx.createAnalyser();an.fftSize=1024;so.connect(an);if(acx.state==='suspended')acx.resume()}catch(e){an=null}
  var buf=an?new Uint8Array(an.fftSize):null;
  lvT=setInterval(function(){var now=Date.now(),el=now-t0;
   if(an){an.getByteTimeDomainData(buf);var sum=0;for(var i=0;i<buf.length;i++){var v=(buf[i]-128)/128;sum+=v*v}var rms=Math.sqrt(sum/buf.length);
    if(rms>peak)peak=rms;if(el<500){floor=Math.min(0.04,Math.max(floor,rms))}else{var thr=Math.max(0.03,floor*2.5);if(rms>thr){spoke=true;lastLoud=now}}
    if(spoke&&now-lastLoud>1000)return stopRec(true);if(!spoke&&el>7000)return stopRec(false)}
   if(el>15000)stopRec(true)},80);
  mr.onstop=function(){clearInterval(lvT);s.getTracks().forEach(function(t){t.stop()});try{acx&&acx.close()}catch(e){}acx=null;stream=null;restoreSession();var send=mr._send,blob=new Blob(chunks,{type:(mr.mimeType||mime||'audio/webm').split(';')[0]});
   if(!send||blob.size<1500||(an&&!spoke&&peak>0&&peak<0.015)){fail('I didn\u2019t hear anything, sir.');return}
   setHint('');sendAudio(blob)};
  try{mr.start()}catch(e){s.getTracks().forEach(function(t){t.stop()});restoreSession();mode=null;setOn(false);fail('This browser can\u2019t record audio, sir.','',true)}
 }).catch(function(e){
  /* touch taps: a refusal that lands before the click is retried from the click handler, so don't show an error yet */
  if(lastTouchTap&&Date.now()-lastTouchTap<900&&micKind(e)==='denied'&&!clickRetry){mode=null;setOn(false);setTimeout(function(){if(!listening()&&!clickRetry&&gumRej&&mode===null)micProblem(micKind(e),e)},1000);return}
  micProblem(micKind(e),e)})}
/* ---- button: tap to start, tap again (or release after a hold, or 1.5 s of silence) to send ---- */
function press(){if(JV.audioInit)JV.audioInit();
 var wantMic=!listening()&&(IOS||INAPP||!WS_OK);
 if(wantMic)requestMic();   /* synchronous, inside the tap: iOS grants the microphone only during a user gesture */
 if(listening()){if(mode==='rec')stopRec(true);else if(rec){try{rec.stop()}catch(e){}}return}
 if(busy){stopAns();busy=false;cur=null}
 stopAns();if(JV.stopVoice)JV.stopVoice();setHint('');pan.classList.remove('typed');clearActs();
 if(wantMic)startRec();else if(WS_OK)startWS();else startRec()}

/* iOS: audio only plays after a user gesture, and Web Audio is muted by the silent switch unless the page is on the "playback" audio session.
   The first tap anywhere unlocks both: audio session, AudioContext (resumed + a silent buffer), and a silent <audio> element. */
var unlocked=false,SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
function unlock(){try{if(navigator.audioSession)navigator.audioSession.type=JV.hfOn?'play-and-record':'playback'}catch(e){}
 if(JV.audioInit)JV.audioInit();up();
 try{if(JV.ctx&&!unlocked){var b=JV.ctx.createBuffer(1,1,22050),s=JV.ctx.createBufferSource();s.buffer=b;s.connect(JV.ctx.destination);s.start(0)}}catch(e){}
 if(!unlocked){unlocked=true;try{var a=new Audio(SIL);a.setAttribute('playsinline','');a.volume=0;var p=a.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
['pointerdown','touchend','click','keydown'].forEach(function(ev){document.addEventListener(ev,function h(){unlock();if(unlocked&&JV.ctx&&JV.ctx.state==='running')document.removeEventListener(ev,h,true)},true)});
function audioOk(){up();return !!(JV.ctx&&JV.ctx.state==='running')}
var pressed=false,lastPT='',touchAt=0,lastTouchTap=0;
/* controls are found at event time (the home builds its mic / Ask buttons after this script loads, so binding by querySelectorAll at load missed them) */
function ctl(e){var t=e.target;return t&&t.closest?t.closest('[data-talk],#jvtalk'):null}
function up(){try{if(JV.ctx&&JV.ctx.state!=='running')JV.ctx.resume()}catch(e){}}
document.addEventListener('pointerdown',function(e){var b=ctl(e);if(!b||e.button>0)return;e.stopPropagation();unlock();lastPT=e.pointerType||'';b.classList.add('jv-press');
 if(lastPT==='touch')return;   /* iOS Safari grants mic / speech permission only inside click (touchend), not touchstart: touch taps start on click below */
 e.preventDefault();pressed=true;downAt=Date.now();press()},true);
document.addEventListener('pointerup',function(e){var b=ctl(e);[].forEach.call(document.querySelectorAll('.jv-press'),function(x){x.classList.remove('jv-press')});if(!b)return;e.stopPropagation();up();if(e.pointerType==='touch'&&lastPT==='touch'){lastPT='';touchAt=Date.now();lastTouchTap=touchAt;unlock();press();return}if(!pressed)return;pressed=false;if(Date.now()-downAt>700&&listening()){if(mode==='rec')stopRec(true);else if(rec){try{rec.stop()}catch(x){}}}},true);
document.addEventListener('pointercancel',function(){pressed=false},true);
document.addEventListener('click',function(e){var b=ctl(e);if(!b){var ty=e.target&&e.target.closest&&e.target.closest('[data-type]');if(ty){e.stopPropagation();unlock();show('','',false);typed(true)}return}
 e.stopPropagation();up();
 if(Date.now()-touchAt<900){   /* touch tap already started on pointerup; if that mic request was refused, ask again here, inside the click (a user gesture on every iOS version) */
  if(gumRej&&Date.now()-gumRej.t<1500&&!listening()&&mode===null){gumRej=null;clickRetry=true;lastPT='';unlock();press();clickRetry=false}
  return}
 if(e.detail===0||lastPT==='touch'){lastPT='';unlock();press()}},true);
function deco(){[].forEach.call(document.querySelectorAll('[data-talk],[data-type]'),function(el){if(el._jd)return;el._jd=1;if(el.tagName!=='BUTTON'){el.setAttribute('role','button');if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0')}if(!el.getAttribute('aria-label')&&!(el.textContent||'').trim())el.setAttribute('aria-label',el.hasAttribute('data-type')?'Type to JARVIS':'Talk to JARVIS')})}
deco();setInterval(deco,1500);
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('[data-talk],[data-type]')&&e.target.tagName!=='BUTTON'){e.preventDefault();e.target.click()}});
$('jvtf').addEventListener('submit',function(e){e.preventDefault();if(JV.audioInit)JV.audioInit();if(listening()){if(mode==='rec')stopRec(false);else try{rec.abort()}catch(x){}}sendJSON(inp.value)});
$('jvtt').addEventListener('click',function(){typed(!pan.classList.contains('typed'))});
$('jvtx').addEventListener('click',function(){stopAns();if(listening()){if(mode==='rec')stopRec(false);else try{rec.abort()}catch(e){}mode=null;setOn(false)}busy=false;cur=null;pan.classList.remove('on','typed')});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pan.classList.contains('on'))$('jvtx').click()});
window.JV_TALK={ws:WS_OK,rec:CAN_REC,gum:GUM,inapp:INAPP,ios:IOS};
/* hooks for hands-free + callouts (oly/jvhf.js) */
window.JV_TALK.cue=cue;window.JV_TALK.cues=CUES;window.JV_TALK.cueName=cueName;window.JV_TALK.loadCue=loadCue;
window.JV_TALK.speaking=function(){return busy||!!src||mode!==null||!!JV.calloutOn};
window.JV_TALK.follow=function(id){begin();var tok=playTok;show('','Thinking',true);started({ok:true,j:{id:id}},tok)};
window.JV_TALK.status=function(a,h){show('',a,false);setHint(h||'');hideLater(6000)};
window.JV_TALK.callout=function(b64,text){if(busy||mode!==null)return false;var tok=playTok;JV.calloutOn=true;show('',text,false);setHint('');
 var done=function(){JV.calloutOn=false;hideLater(5000)};if(!b64||!JV.ctx||JV.mute){setTimeout(done,4000);return true}
 decode(b64).then(function(b){return playBuf(b,tok)}).then(done,done);return true};
window.JV_TALK.audioOk=audioOk;
window.JV_TALK.press=press;window.JV_TALK.ask=function(q){unlock();show(q,'Thinking',true);return sendJSON(q)};window.JV_TALK.type=function(){unlock();show('','',false);typed(true)};window.JV_TALK.unlock=unlock;
})();
