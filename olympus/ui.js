/* OLYMPUS shared UI: instant press feedback + a glass "sheet" for every nav item that has real content behind it. Used by the home (bundled) and the desk pages (oly/ui.js).
   Everything shown comes from window.LIVE (live feeds) or is a plain statement of what is connected; no fake numbers. */
(function(){
if(window.OLUI)return;
var U=window.OLUI={},D=document,PK='ol_prefs';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function m$(v,d){if(v==null||isNaN(v))return'—';return(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})}
function s$(v,d){if(v==null||isNaN(v))return'—';if(Math.abs(v)<.005)return m$(0,d);return(v>0?'+':'−')+m$(Math.abs(v),d)}
function cl(v){return v>=.005?'up':v<=-.005?'dn':'fl'}
var prefs={voice:true,motion:true};try{prefs=Object.assign(prefs,JSON.parse(localStorage.getItem(PK)||'{}'))}catch(e){}
U.prefs=prefs;
function save(){try{localStorage.setItem(PK,JSON.stringify(prefs))}catch(e){}}
function applyPrefs(){window.JV=window.JV||{};JV.mute=!prefs.voice;D.documentElement.classList.toggle('ol-lite',!prefs.motion);
 try{if(window.CINE&&CINE.setMotion)CINE.setMotion(prefs.motion)}catch(e){}}
U.applyPrefs=applyPrefs;
var css='.sat,.jpill{pointer-events:auto!important}html{-webkit-tap-highlight-color:rgba(255,221,160,.12);touch-action:manipulation}'+
'#tabs a,#tabm a,#side a,#tools .ask,#tools .ic,#alist .ao,#alistm .ao,#tcard,#goal,#topd,#hcard,#eq,#gcard,#brand,#today .srow,#jbar,#mic,#desks .r,#tabs.dtabs a,.tabs a,.sat,.nv,.jpill,.sys,.pill.hm,.prof,.jv,.ous-r,.ous-b,.ous-x{cursor:pointer;-webkit-user-select:none;user-select:none}'+
'#tabs a:active,#tabm a:active,#side a:active,#tools .ic:active,#tools .ask:active,.tabs a:active,.nv:active,.sat:active,.ous-b:active,.ous-x:active{transform:scale(.96);filter:brightness(1.35);transition:none}'+
'#alist .ao:active,#alistm .ao:active,#tcard:active,#goal:active,#topd:active,#hcard:active,#eq:active,#gcard:active,#desks .r:active,#today .srow:active,.ous-r:active,.cd:active,.jv:active,.sys:active,.cd[data-sheet]:active,.kv[data-go]:active{background-color:rgba(255,221,160,.1);transition:none}'+
'#jbar:active,#mic:active,.jpill:active{filter:brightness(1.4);transform:scale(.98);transition:none}'+
'.ous{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;pointer-events:none;visibility:hidden}'+
'.ous.on{pointer-events:auto;visibility:visible}'+
'.ous-bg{position:absolute;inset:0;background:rgba(0,0,0,.55);opacity:0;transition:opacity .16s}.ous.on .ous-bg{opacity:1}'+
'.ous-p{position:relative;width:min(560px,94vw);max-height:min(78vh,720px);display:flex;flex-direction:column;border-radius:20px;border:1px solid rgba(255,230,190,.2);background:linear-gradient(180deg,rgba(24,19,13,.94),rgba(9,7,5,.96));box-shadow:0 30px 80px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,240,210,.08);color:#f3efe8;font:500 13px/1.45 Manrope,Inter,system-ui,sans-serif;transform:translateY(10px) scale(.985);opacity:0;transition:transform .18s cubic-bezier(.2,.8,.2,1),opacity .14s}'+
'.ous.on .ous-p{transform:none;opacity:1}'+
'.ous-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:18px 20px 10px}.ous-h b{display:block;font:600 17px Manrope,sans-serif;letter-spacing:.01em}.ous-h small{display:block;margin-top:2px;color:#a8977a;font-size:11.5px}'+
'.ous-x{flex:none;width:36px;height:36px;margin:-6px -8px 0 0;border-radius:50%;border:1px solid rgba(255,230,190,.16);background:rgba(255,240,215,.04);color:#d9c7a3;font-size:19px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0}'+
'.ous-c{overflow:auto;-webkit-overflow-scrolling:touch;padding:2px 12px 16px;overscroll-behavior:contain}'+
'.ous-r{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 10px;border-radius:12px}.ous-r+.ous-r{border-top:1px solid rgba(255,236,210,.06)}'+
'.ous-r>div:first-child{min-width:0}.ous-r b{display:block;font-weight:600;color:#f6f1e8}.ous-r small{display:block;color:#a8977a;font-size:11.5px;margin-top:1px}.ous-r .v{flex:none;text-align:right;font-variant-numeric:tabular-nums;font-weight:600}'+
'.ous .up{color:#9fe0b0}.ous .dn{color:#f08a7a}.ous .fl{color:#cbbfa8}'+
'.ous-n{padding:6px 10px 10px;color:#b9ac96;font-size:12.5px}.ous-n b{color:#f3efe8}'+
'.ous-b{display:inline-flex;align-items:center;justify-content:center;height:38px;padding:0 16px;margin:4px 6px 0 10px;border-radius:19px;border:1px solid rgba(255,221,160,.32);background:rgba(255,221,160,.1);color:#ffdda0;font:700 12px Manrope,sans-serif;letter-spacing:.04em}'+
'.ous-t{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 10px;border-radius:12px}.ous-t+.ous-t{border-top:1px solid rgba(255,236,210,.06)}.ous-t small{display:block;color:#a8977a;font-size:11.5px}'+
'.ous-sw{flex:none;width:46px;height:28px;border-radius:14px;border:1px solid rgba(255,230,190,.25);background:rgba(255,240,215,.06);position:relative;cursor:pointer;padding:0}.ous-sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#8d8068;transition:transform .12s,background .12s}.ous-sw[aria-checked=true]{background:rgba(255,221,160,.22);border-color:rgba(255,221,160,.6)}.ous-sw[aria-checked=true]:after{transform:translateX(18px);background:#ffdda0}'+
'.ous-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.07);overflow:hidden;margin-top:7px}.ous-bar i{display:block;height:100%;background:linear-gradient(90deg,#c99b62,#ffdda0)}'+
'.ous-big{padding:4px 12px 2px;font:700 30px Manrope,sans-serif;letter-spacing:-.01em}.ous-big small{font:500 12px Manrope;color:#a8977a;margin-left:8px}'+
'.ous-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;background:#8d8068;vertical-align:1px}.ous-dot.ok{background:#9fe0b0}.ous-dot.wait{background:#e0b86a}.ous-dot.off{background:#6d675e}'+
'@media(max-width:700px){.ous{align-items:flex-end}.ous-p{width:100vw;max-height:84vh;border-radius:22px 22px 0 0;padding-bottom:env(safe-area-inset-bottom);transform:translateY(24px)}.ous-bg{background:rgba(0,0,0,.6)}}'+
'.jv-press{filter:brightness(1.4);transform:scale(.97);transition:none}'+
'.ous-hl{box-shadow:0 0 0 1px rgba(255,221,160,.8),0 0 26px rgba(255,200,120,.35)!important;transition:box-shadow .2s}';
var st=D.createElement('style');st.textContent=css;(D.head||D.documentElement).appendChild(st);
D.addEventListener('touchstart',function(){},{passive:true});   // iOS Safari only applies :active when a touch listener exists
/* ---------- the sheet ---------- */
var root=null,cur=null,lastFocus=null,onClose=null;
function ensure(){if(root)return;root=D.createElement('div');root.className='ous';root.innerHTML='<div class="ous-bg"></div><div class="ous-p" role="dialog" aria-modal="true" aria-label="Details"><div class="ous-h"><div><b></b><small></small></div><button class="ous-x" type="button" aria-label="Close">×</button></div><div class="ous-c"></div></div>';D.body.appendChild(root);
 root.querySelector('.ous-bg').addEventListener('click',U.close);root.querySelector('.ous-x').addEventListener('click',U.close);
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('on'))U.close()});
 root.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-go],[data-ask],[data-sheet],[data-pref]');if(!t)return;
  if(t.hasAttribute('data-pref')){var k=t.getAttribute('data-pref');prefs[k]=!prefs[k];save();applyPrefs();t.setAttribute('aria-checked',String(!!prefs[k]));return}
  if(t.hasAttribute('data-go')){location.href=t.getAttribute('data-go');return}
  if(t.hasAttribute('data-sheet')){U.sheet(t.getAttribute('data-sheet'));return}
  if(t.hasAttribute('data-ask')){var q=t.getAttribute('data-ask');U.close();if(window.JV_TALK&&JV_TALK.ask)JV_TALK.ask(q);else if(window.JV_TALK&&JV_TALK.type)JV_TALK.type()}})}
U.open=function(title,sub,html,o){ensure();o=o||{};lastFocus=D.activeElement;cur=o.name||null;onClose=o.onClose||null;var p=root.querySelector('.ous-p');p.querySelector('b').textContent=title;p.querySelector('small').textContent=sub||'';p.querySelector('.ous-c').innerHTML=html;root.classList.add('on');root.querySelector('.ous-c').scrollTop=0;
 try{p.querySelector('.ous-x').focus({preventScroll:true})}catch(e){}if(o.focus){var f=p.querySelector(o.focus);if(f&&f.scrollIntoView)f.scrollIntoView({block:'center'}),f.classList.add('ous-hl')}};
U.close=function(){if(!root||!root.classList.contains('on'))return;root.classList.remove('on');cur=null;var f=onClose;onClose=null;if(f)try{f()}catch(e){}try{lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})}catch(e){}};
U.isOpen=function(){return !!(root&&root.classList.contains('on'))};U.current=function(){return cur};
/* ---------- data helpers ---------- */
function H(){try{return window.LIVE.home()}catch(e){return{rows:[],teq:0,tpl:0,n:0,ok:0,mtd:0,mtdParts:[],tour:null}}}
function row(go,name,sub,v,cls,extra){return '<div class="ous-r"'+(go?' role="button" tabindex="0" data-go="'+esc(go)+'"':'')+(extra||'')+'><div><b>'+name+'</b><small>'+(sub||'')+'</small></div>'+(v!=null?'<div class="v '+(cls||'')+'">'+v+'</div>':'')+'</div>'}
function ask(q,label){return '<button class="ous-b" type="button" data-ask="'+esc(q)+'">'+esc(label||'Ask JARVIS')+'</button>'}
var AG=[['MARCUS','Schedule & Discipline'],['ARES','Training & Performance'],['MIDAS','Business & Opportunities'],['ORACLE','Research & Intelligence'],['FORGE','Build & Automation'],['OLYMPUS QC','Audit & Safeguards']];
var SHEETS={
 desks:function(){var h=H();var r=h.rows.map(function(x){return row('desk?desk='+x.k,esc(x.name),esc(x.sub)+' · equity '+m$(x.eq),s$(x.pl),cl(x.pl))}).join('');
  var t=(h.tour||{});r+=row('desk?desk=t','Tournament','Day '+(t.day||1)+' of '+(t.days||30)+' · '+(t.n||1000).toLocaleString('en-US')+' strategies',t.best!=null?'best '+m$(t.best):'',''); r+=row('desk?desk=f','Finances','Read-only · private','','');
  return {t:'Desks',s:h.rows.length+' paper desks · '+h.ok+' reporting',h:'<div class="ous-big">'+m$(h.teq,0)+'<small>'+s$(h.tpl)+' today</small></div>'+r}},
 agents:function(a){var h=H();var st={'MARCUS':['Calendar not connected','sheet=calendar'],'ARES':['No training log linked','sheet=performance'],'MIDAS':['No business feed yet','sheet=business'],'ORACLE':['Tournament '+(h.tour?'day '+h.tour.day+' of '+h.tour.days:'feed pending'),'go=desk?desk=t'],'FORGE':['Relay online · '+h.ok+'/'+h.n+' desk feeds live','sheet=datahub'],'OLYMPUS QC':['Paper-only guard on · '+h.ok+'/'+h.n+' desks reporting','sheet=security']};
  var r=AG.map(function(x){var s=st[x[0]],i=s[1].indexOf('='),t=[s[1].slice(0,i),s[1].slice(i+1)];return '<div class="ous-r" role="button" tabindex="0" id="ag-'+x[0].replace(/\W/g,'')+'" data-'+t[0]+'="'+esc(t[1])+'"><div><b>'+x[0]+'</b><small>'+x[1]+' · '+esc(s[0])+'</small></div><div class="v fl">›</div></div>'}).join('');
  return {t:'Agents',s:'Your six-agent roster',h:r+'<div class="ous-n">JARVIS answers questions from the live desk numbers. The other agents show what they are connected to today.</div>'+ask('Give me a quick status across all desks','Ask JARVIS for a status'),f:a?'#ag-'+String(a).replace(/\W/g,''):null}},
 goals:function(){var h=H(),G=50000,p=Math.max(0,Math.min(1,h.mtd/G));var r=(h.mtdParts||[]).map(function(x){return row('',esc(x[0]),'since start',s$(x[1]),cl(x[1]))}).join('');
  return {t:'Primary goal',s:'$50,000 / month · paper P&L',h:'<div class="ous-big">'+s$(h.mtd)+'<small>of $50,000 · '+(p*100).toFixed(1)+'%</small></div><div style="padding:0 12px 10px"><div class="ous-bar"><i style="width:'+Math.max(p*100,.6)+'%"></i></div></div>'+r+'<div class="ous-n">Today across desks: <b>'+s$(h.tpl)+'</b>. Month-to-date sums each desk since its start balance.</div>'+ask('How far are we toward the fifty thousand dollar goal','Ask JARVIS')}},
 performance:function(){var h=H(),rows=h.rows.slice().sort(function(a,b){return b.pl-a.pl}),mx=Math.max.apply(null,rows.map(function(r){return Math.abs(r.pl)}).concat([1]));
  return {t:'Performance',s:'Today, ranked · paper',h:rows.map(function(x){return '<div class="ous-r" role="button" tabindex="0" data-go="desk?desk='+x.k+'"><div style="flex:1"><b>'+esc(x.name)+'</b><div class="ous-bar"><i style="width:'+Math.max(2,Math.abs(x.pl)/mx*100)+'%;'+(x.pl<0?'background:linear-gradient(90deg,#8a4a3e,#f08a7a)':'')+'"></i></div></div><div class="v '+cl(x.pl)+'">'+s$(x.pl)+'</div></div>'}).join('')+'<div class="ous-n">ARES training log is not linked yet, so this is trading performance only.</div>'}},
 datahub:function(){var L=window.LIVE,h=H();var r=h.rows.map(function(x){var m=(L.M||{})[x.k]||{},s=(m.status||[])[0]||'wait',tx=(m.status||[])[1]||'';return row('desk?desk='+x.k,'<span class="ous-dot '+(x.ok?'ok':'wait')+'"></span>'+esc(x.name),esc(tx||(x.ok?'Reporting':'Waiting for feed')),x.ok?'live':'waiting',x.ok?'up':'fl')}).join('');
  return {t:'Data Hub',s:h.ok+' of '+h.n+' desk feeds reporting',h:r+row('','<span class="ous-dot off"></span>Finances','Private, read-only. Read by JARVIS on the box only.','','')+row('','<span class="ous-dot off"></span>Calendar · Health · Business','Not connected','','')}},
 security:function(){return {t:'Security',s:'What is protecting this dashboard',h:row('','<span class="ous-dot ok"></span>Paper trading only','No real-money orders can be placed from this dashboard.')+row('','<span class="ous-dot ok"></span>Private link','This page only loads from your private token link.')+row('','<span class="ous-dot ok"></span>Finances stay private','Read-only. Balances are never shown here or spoken.')+row('','<span class="ous-dot ok"></span>No personal details','No contact info, IDs or full account numbers appear on this page.')}},
 calendar:function(){return {t:'Calendar',s:'MARCUS · schedule & discipline',h:'<div class="ous-n">No calendar is connected yet, so there is nothing to show. Once one is linked, today\u2019s schedule appears here and MARCUS can keep you on plan.</div>'}},
 business:function(){return {t:'Business',s:'MIDAS · business & opportunities',h:'<div class="ous-n">No business feed is connected yet. MIDAS will show leads and revenue here once a source is linked.</div>'}},
 health:function(){return {t:'Health',s:'Recovery & sleep',h:'<div class="ous-n">No biometrics are linked, so I won\u2019t show numbers I don\u2019t have. Connect a source and sleep and recovery appear here.</div>'}},
 alerts:function(){var h=H(),r='',w=h.rows.filter(function(x){return !x.ok}),best=h.rows.slice().sort(function(a,b){return b.pl-a.pl})[0],worst=h.rows.slice().sort(function(a,b){return a.pl-b.pl})[0];
  w.forEach(function(x){r+=row('desk?desk='+x.k,'<span class="ous-dot wait"></span>'+esc(x.name)+' not reporting','Its feed has no fresh data yet','open','fl')});
  if(best&&best.pl>=.005)r+=row('desk?desk='+best.k,'<span class="ous-dot ok"></span>'+esc(best.name)+' is up','Best desk today',s$(best.pl),'up');
  if(worst&&worst.pl<=-.005)r+=row('desk?desk='+worst.k,'<span class="ous-dot wait"></span>'+esc(worst.name)+' is down','Biggest drag today',s$(worst.pl),'dn');
  if(!r)r='<div class="ous-n">All desks are reporting and nothing needs attention.</div>';
  return {t:'Alerts',s:'From the live desk feeds',h:r+'<div class="ous-r" role="button" tabindex="0" data-sheet="settings"><div><b>Settings</b><small>Voice replies, background motion</small></div><div class="v fl">›</div></div>'}},
 archive:function(){return {t:'Archive',s:'History and earlier views',h:row('v2','Classic dashboard','The earlier layout with full history charts','open','fl')+row('desk?desk=t','Tournament','1,000-strategy race, 30 days','open','fl')+row('desk?desk=f','Finances','Read-only','open','fl')+row('./?intro=1','Replay intro','Watch the opening again','play','fl')}},
 settings:function(){return {t:'Settings',s:'Saved on this device',h:'<div class="ous-t"><div><b>JARVIS voice replies</b><small>Spoken answers. Off keeps the text only.</small></div><button class="ous-sw" type="button" role="switch" aria-checked="'+!!prefs.voice+'" aria-label="Voice replies" data-pref="voice"></button></div>'+
  '<div class="ous-t"><div><b>Background motion</b><small>Off pauses the background video to save battery.</small></div><button class="ous-sw" type="button" role="switch" aria-checked="'+!!prefs.motion+'" aria-label="Background motion" data-pref="motion"></button></div>'+row('./?intro=1','Replay intro','Reload with the opening sequence','','')+row('v2','Classic dashboard','Switch to the earlier layout','','')}}
};
U.sheet=function(name,arg){var f=SHEETS[name];if(!f)return false;var s=f(arg);U.open(s.t,s.s,s.h,{name:name,focus:s.f});return true};
U.names=Object.keys(SHEETS);
/* keyboard: Enter / Space on a role=button row */
D.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&e.target.classList.contains('ous-r')){e.preventDefault();e.target.click()}});
function ready(f){if(D.readyState!=='loading')f();else D.addEventListener('DOMContentLoaded',f)}
ready(applyPrefs);
})();
