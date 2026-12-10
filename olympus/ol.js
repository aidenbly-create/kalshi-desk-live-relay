window.OL_START=function(){
var Q=new URLSearchParams(location.search),V=document.getElementById('jv').dataset.v,REC=Q.has('rec');
var S=window.JVS,fmt=window.fmt,META=window.DESKS_META,A=window.A;
var mobile=function(){return innerWidth<=760};
function $(s,r){return (r||document).querySelector(s)}
function clamp(x,a,b){return x<a?a:x>b?b:x}
function ease(t){t=clamp(t,0,1);return 1-Math.pow(1-t,3)}
function easeIO(t){t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function back(t){t=clamp(t,0,1);var c=1.35;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}
function lerp(a,b,t){return a+(b-a)*t}
/* ---------- data ---------- */
var M=S.M,ORDER=['p','w','d','b','s','x','m'],byK={};META.forEach(function(m){byK[m.k]=m});
var rows=ORDER.filter(function(k){return M[k]}).map(function(k){return {k:k,name:byK[k].name,sub:byK[k].sub,eq:M[k].eq,pl:M[k].today,st:M[k].status[1]}});
var teq=S.teq,tpl=S.tpl,ndesk=rows.length,T0=M.t||{eq:null,trades:0,n:1000};
var mtd=(S.mtd!=null)?S.mtd:tpl,GOAL=50000,gpct=clamp(mtd/GOAL,0,1);
var lead=rows.slice().sort(function(a,b){return b.pl-a.pl})[0],lag=rows.slice().sort(function(a,b){return a.pl-b.pl})[0];
var hr=(new Date()).getHours(),GREET=hr<5?'Good evening':hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
var now=new Date(),CLK=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}),DAT=now.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
var AGENTS=[['MARCUS','Schedule & Discipline','#f1d28a'],['ARES','Training & Performance','#ff8f7a'],['MIDAS','Business & Opportunities','#ffc24d'],['ORACLE','Research & Intelligence','#c9a4ff'],['FORGE','Build & Automation','#8fe0ac'],['OLYMPUS QC','Audit & Safeguards','#efe8da']];
function pl(v,d){return '<span class="num '+fmt.cls(v)+'">'+fmt.usdS(v,d)+'</span>'}
var I={
home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',trade:'<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>',brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 5 2V4a3 3 0 0 0-2 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-5 2V4"/>',agents:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',perf:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',biz:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'};
function ic(n){return '<svg class="i" viewBox="0 0 24 24">'+I[n]+'</svg>'}
var LOGO='<svg viewBox="0 0 48 48" fill="none" stroke="#f4ead6" stroke-width="1.6" stroke-linejoin="round"><path d="M24 4L5 40h9l10-20 10 20h9z"/><path d="M24 4v16M14 40l10-8 10 8" stroke-width="1.1" opacity=".7"/><path d="M5 40L24 4l19 36" stroke="#ffdda0" stroke-width=".6" opacity=".8"/></svg>';
var ORBS=[ // key,label,img,placeholder?,line1,line2,angle,scale
 {k:"trading",t:"Trading",img:"trading",a:-90,s:1.0,l1:ndesk+' desks live',l2:pl(tpl)+' paper today'},
 {k:'agents',t:'Agents',img:'agents',a:-150,s:.86,l1:'6 in roster',l2:'MARCUS · ARES · MIDAS …'},
 {k:'business',t:'Business',img:'business',a:150,s:.94,conn:1,l1:'MIDAS',l2:'No business feed yet'},
 {k:'intel',t:'Intelligence',img:'intel',a:-40,s:.98,l1:'Tournament · Day 1 of 30',l2:T0.trades.toLocaleString('en-US')+' strategies simulated'},
 {k:'perf',t:'Performance',img:'perf',a:0,s:1.0,conn:1,l1:'ARES plan',l2:'No training log linked'},
 {k:'health',t:'Health',img:'health',a:40,s:.92,conn:1,l1:'Recovery & sleep',l2:'No biometrics linked'}];
/* ---------- shared panel builders ---------- */
var P={};
P.brand=function(){return '<div id="brand" class="in" data-d="0">'+LOGO+'<div><b>OLYMPUS OS</b><small>Personal Operating System</small></div></div>'};
P.tabs=function(t){return '<div id="tabs" class="gl in" data-d=".1">'+t.map(function(x,i){return '<a class="'+(i?'':'on')+'">'+x+'</a>'}).join('')+'</div>'};
P.tools=function(){return '<div id="tools" class="in" data-d=".1"><div class="ask gl">'+ic('search')+'<span>Ask JARVIS…</span></div><div class="ic gl">'+ic('bell')+'<i class="dot"></i></div><div class="ic gl gear">'+ic('gear')+'</div><div id="clock"><b class="num">'+CLK+'</b><small>'+DAT+'</small></div></div>'};
P.side=function(){var it=[['home','Home',1],['trade','Trading'],['brain','Intelligence'],['agents','Agents'],['perf','Performance'],['biz','Business'],['heart','Health'],['db','Data Hub'],['shield','Security']];return '<nav id="side" class="gl in" data-d=".2">'+it.map(function(x){return '<a class="'+(x[2]?'on':'')+'">'+ic(x[0])+x[1]+'</a>'}).join('')+'</nav>'};
P.greet=function(extra){return '<div id="greet" class="in" data-d=".25"><h1>'+GREET+', Aiden.</h1><p>All '+ndesk+' desks reporting. <b>'+fmt.usdS(tpl)+'</b> paper P&amp;L today across '+ndesk+' desks'+(extra||'')+'.</p></div>'};
P.jarvis=function(o){o=o||{};var txt=(lead.pl>0?lead.name+' leads at <b>'+fmt.usdS(lead.pl)+'</b>. ':'')+(lag.pl<0?lag.name+' is the main drag at <b>'+fmt.usdS(lag.pl)+'</b>. ':'')+'Tournament is on day 1 of 30.';
 return '<div id="jarvis" class="gl p in" data-d=".3"><div class="pt">JARVIS<em>Core AI</em></div>'+(o.head?'<img class="jhead" src="'+A.head+'">':'')+'<canvas class="wave" id="wave"></canvas><p class="jt">Systems nominal. '+txt+'</p><button class="talk" id="talk">'+ic('mic')+'Talk to JARVIS</button></div>'};
P.live=function(){return '<div id="live" class="gl p in" data-d=".4"><div class="pt">Live systems</div><div><div class="srow"><span class="l">Trading desks</span><span class="v">'+ndesk+' / '+ndesk+' live</span></div><div class="srow"><span class="l">Paper feeds</span><span class="v">Synced</span></div><div class="srow"><span class="l">Tournament</span><span class="v">Day 1 / 30</span></div><div class="srow"><span class="l w">Finances</span><span class="v">Read-only</span></div><div class="srow"><span class="l o">Health &amp; business feeds</span><span class="v" style="color:#8a8378">Connect</span></div></div></div>'};
P.eq=function(){var cols=['#f3d79a','#e9b977','#ffdda0','#d8c09a','#f6e7c4','#c99b62','#b8a78a'];var seg=rows.map(function(r,i){return '<i style="flex:'+r.eq+';background:'+cols[i]+'"></i>'}).join('');
 return '<div id="eq" class="gl p in" data-d=".5"><div class="pt">Total paper equity<em>'+ndesk+' desks</em></div><div class="big num" data-count="'+teq+'">'+fmt.usd(teq,0)+'</div><div class="sm">'+pl(tpl)+' today · '+(tpl/(teq-tpl)*100).toFixed(2)+'%</div><div class="seg">'+seg+'</div></div>'};
P.goal=function(){var C=2*Math.PI*34;return '<div id="goal" class="gl p in" data-d=".6"><div class="pt">Primary goal</div><div style="display:flex;align-items:center;gap:14px"><div class="ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/><circle cx="40" cy="40" r="34" fill="none" stroke="#ffdda0" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+(C*Math.max(gpct,.012))+' '+C+'" style="filter:drop-shadow(0 0 5px rgba(255,214,140,.6))"/></svg><b class="num">'+Math.round(gpct*100)+'%</b></div><div><div style="font-size:21px;font-weight:300;letter-spacing:-.01em" class="num">$50,000<span style="font-size:13px;color:var(--mut)"> / month</span></div><div class="sm" style="margin-top:6px">Paper P&amp;L '+pl(mtd)+'</div></div></div><div class="bar"><i style="width:'+Math.max(gpct*100,1.2)+'%"></i></div></div>'};
P.strip=function(){var mx=Math.max.apply(null,rows.map(function(r){return Math.abs(r.pl)}))||1;return '<div id="strip" class="gl p in" data-d=".55"><div class="pt">Desk performance · paper · today<em>Day 1</em></div><div class="strip">'+rows.map(function(r){return '<div class="nd"><i class="dot '+(r.pl>.004?'u':r.pl<-.004?'d':'')+'"></i><div><b>'+r.name+'</b><div class="v num '+fmt.cls(r.pl)+'">'+fmt.usdS(r.pl)+'</div><small class="num">'+fmt.usd(r.eq,0)+' equity</small></div></div>'}).join('')+'</div></div>'};
P.desks=function(n){return '<div id="desks" class="gl p in" data-d=".45"><div class="pt">Active desks · paper<em>'+ndesk+'</em></div><div class="dl">'+rows.slice(0,n||7).map(function(r){return '<div class="r"><div>'+r.name+'<small>'+r.sub+'</small></div><div class="v num '+fmt.cls(r.pl)+'">'+fmt.usdS(r.pl)+'</div></div>'}).join('')+'</div></div>'};
P.agents=function(){return '<div id="agents" class="gl p in" data-d=".5"><div class="pt">Agent network<em>6</em></div><div class="ag">'+AGENTS.map(function(a){return '<div class="a"><i style="color:'+a[2]+'"></i><b>'+a[0]+'</b><span>'+a[1]+'</span></div>'}).join('')+'</div></div>'};
P.tourn=function(){return '<div id="tourn" class="gl p in" data-d=".55"><div class="pt">Tournament<em>Day 1 / 30</em></div><div class="big num">'+T0.trades.toLocaleString('en-US')+'</div><div class="sm">strategies simulated · best '+fmt.usd(T0.eq)+'</div><div class="bar"><i style="width:3.3%"></i></div></div>'};
P.tabm=function(){return '<nav id="tabm" class="gl in" data-d=".7"><a class="on">'+ic('home')+'Home</a><a>'+ic('trade')+'Desks</a><a>'+ic('agents')+'Agents</a><a>'+ic('target')+'Goals</a></nav>'};
/* ---------- build per variant ---------- */
var HTML=window.buildVariant(P,ic,I,rows,ORBS,AGENTS,{tpl:tpl,teq:teq,GREET:GREET,fmt:fmt,pl:pl,T0:T0,ndesk:ndesk,ok:S.ok});
var ui=$('#ui');ui.innerHTML=HTML.ui;
$('#stage').insertAdjacentHTML('beforeend',HTML.stage);
document.getElementById('bg').style.setProperty('--bgimg','url('+A.backdrop+')');
/* ---------- engine ---------- */
var fx=$('#fx'),g=fx.getContext('2d'),wave=$('#wave'),wg=wave&&wave.getContext('2d'),skip=$('#skip'),mic=$('#mic'),talk=$('#talk'),boot=$('#boot');
var listening=false,t0=performance.now(),seekT=null,DUR=5.4,MG=140,DPR=Math.min(devicePixelRatio||1,2);
if(Q.get('intro')==='0')t0-=(DUR+1)*1000;
function setL(){listening=!listening;mic.classList.toggle('on',listening);if(talk)talk.classList.toggle('on',listening);if(talk)talk.lastChild.nodeValue=listening?'Listening…':'Talk to JARVIS';try{window.JV&&JV.toggleMic&&JV.toggleMic()}catch(e){}}
[mic,talk,document.getElementById('jbar')].forEach(function(b){if(b)b.setAttribute('data-talk','')});var ak=document.querySelector('#tools .ask');if(ak)ak.setAttribute('data-type','');
window.onJVState=function(st){listening=st==='listen';mic.classList.toggle('on',listening);if(talk){talk.classList.toggle('on',listening);talk.lastChild.nodeValue=listening?'Listening…':'Talk to JARVIS'}};
skip.addEventListener('click',function(e){e.stopPropagation();t0=performance.now()-(DUR+.05)*1000;if(seekT!=null)seekT=DUR+.05});
var ins=[].slice.call(document.querySelectorAll('.in')),st=$('#stage'),cache={};
var coreEl=$('.core'),orbEls=[].slice.call(document.querySelectorAll('.orb')),tagEls=[].slice.call(document.querySelectorAll('.tag'));
var CFG=window.VCFG,Wd=0,Hd=0;
window.STAGE_RECT=null;function size(){var r=st.getBoundingClientRect();window.STAGE_RECT={left:r.left,top:r.top,width:r.width,height:r.height};Wd=r.width;Hd=r.height;if(CFG.noFx){fx.width=fx.height=1;fx.style.width=fx.style.height='1px';if(wave){var w0=wave.getBoundingClientRect();wave.width=w0.width*DPR;wave.height=w0.height*DPR}window.dispatchEvent(new Event('olsize'));return}fx.width=(Wd+2*MG)*DPR;fx.height=(Hd+2*MG)*DPR;fx.style.width=(Wd+2*MG)+'px';fx.style.height=(Hd+2*MG)+'px';if(wave){var w=wave.getBoundingClientRect();wave.width=w.width*DPR;wave.height=w.height*DPR}}
var MOBI=mobile();addEventListener('resize',function(){MOBI=mobile();size()});addEventListener('scroll',function(){var r=st.getBoundingClientRect();window.STAGE_RECT={left:r.left,top:r.top,width:r.width,height:r.height}},{passive:true});
var allIn=false;function panelIn(T){if(allIn)return;var done=true;ins.forEach(function(el,i){var d=parseFloat(el.dataset.d||0),p=ease((T-(CFG.pin+d*2.2))/.8);if(p<1)done=false;var key=p.toFixed(3);if(cache[i]===key)return;cache[i]=key;el.style.opacity=p;el.style.transform=p>=1?'':'translate3d(0,'+((1-p)*14).toFixed(2)+'px,0)'});if(done&&seekT==null)allIn=true}
function drawWave(T){if(!wg)return;var w=wave.width,h=wave.height;wg.setTransform(1,0,0,1,0,0);wg.clearRect(0,0,w,h);var amp=listening?.9:.18+.1*Math.sin(T*1.7);for(var L=0;L<4;L++){wg.beginPath();for(var x=0;x<=w;x+=3){var u=x/w,env=Math.pow(Math.sin(Math.PI*u),1.6);var y=h/2+Math.sin(u*(9+L*3)+T*(2.2+L*.7)+L)*env*h*.4*amp*(1-L*.18)+Math.sin(u*23-T*3+L)*env*h*.06*amp;x?wg.lineTo(x,y):wg.moveTo(x,y)}wg.strokeStyle='rgba(255,'+(222-L*10)+','+(170-L*14)+','+(L?.28:.9)+')';wg.lineWidth=(L?1:1.8)*DPR;wg.stroke()}}
var bgEl=document.getElementById('bg');
function frame(T){
 
 if(CFG.noFx){CFG.draw(g,T,null,Wd,Hd,{ease:ease,lerp:lerp,clamp:clamp,mobile:MOBI});panelIn(T);drawWave(T);var sk0=T>DUR?0:1;if(skip._s!==sk0){skip._s=sk0;skip.style.opacity=sk0;skip.style.pointerEvents=sk0?'auto':'none'}return}
 g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,Wd+2*MG,Hd+2*MG);g.translate(MG,MG);
 var L=CFG.layout(T,Wd,Hd,{ease:ease,back:back,lerp:lerp,clamp:clamp,mobile:mobile()},ORBS);
 CFG.draw(g,T,L,Wd,Hd,{ease:ease,lerp:lerp,clamp:clamp,mobile:mobile()});
 var c=L.core;coreEl.style.cssText='width:'+c.d+'px;height:'+c.d+'px;--cs:'+c.d+'px;transform:translate('+(c.x-c.d/2)+'px,'+(c.y-c.d/2)+'px) scale('+c.s+');opacity:'+c.o+(c.f?';filter:'+c.f:'');
 L.orbs.forEach(function(o,i){var e=orbEls[i];e.style.cssText='width:'+o.d+'px;height:'+o.d+'px;z-index:'+(o.z||1)+';opacity:'+o.o+';transform:translate('+(o.x-o.d/2)+'px,'+(o.y-o.d/2)+'px) scale('+o.s+')';var t=tagEls[i];if(t){t.style.opacity=o.to;t.style.transform='translate('+o.tx+'px,'+o.ty+'px)'}});
 panelIn(T);drawWave(T);
 var bo=T<CFG.bootEnd?clamp(Math.min(T/.5,(CFG.bootEnd-T)/.5),0,1):0;boot.style.opacity=0;boot.textContent=T<CFG.bootEnd-1?'Systems booting…':'All systems online';
 var sk=T>DUR?0:1;skip.style.opacity=sk;skip.style.pointerEvents=sk?'auto':'none';
}
var lastTs=performance.now();function Tn(){return seekT!=null?seekT:(lastTs-t0)/1000}
function draw(){frame(Tn())}
t0=performance.now();if(Q.get('intro')==='0')t0-=(DUR+1)*1000;
size();(function loop(ts){requestAnimationFrame(loop);if(ts)lastTs=ts;if(seekT==null)draw()})();
window.__seek=function(ms){seekT=ms/1000;size();draw();return true};
document.fonts&&document.fonts.ready.then(function(){size()});
window.__ready=true;
function swap(sel,html){var el=document.querySelector(sel);if(!el)return;var t=document.createElement('div');t.innerHTML=html;var n=t.firstElementChild;if(n&&el.innerHTML!==n.innerHTML)el.innerHTML=n.innerHTML}
window.OL_REFRESH=function(){var J=window.JVS;if(!J)return;S=J;M=S.M;rows=ORDER.filter(function(k){return M[k]}).map(function(k){return {k:k,name:byK[k].name,sub:byK[k].sub,eq:M[k].eq,pl:M[k].today,st:M[k].status[1]}});
 teq=S.teq;tpl=S.tpl;ndesk=rows.length;T0=M.t||T0;mtd=(S.mtd!=null)?S.mtd:tpl;gpct=clamp(mtd/GOAL,0,1);
 swap('#eq',P.eq());swap('#desks',P.desks(7));swap('#goal',P.goal());window.OL_REFRESH_V&&window.OL_REFRESH_V(P,rows,{tpl:tpl,teq:teq,fmt:fmt,pl:pl,T0:T0,ndesk:ndesk,GREET:GREET});bindNav()};
function bindNav(){[].forEach.call(document.querySelectorAll('#desks .r'),function(el,i){var r=rows[i];if(!r||el._nav)return;el._nav=1;el.style.cursor='pointer';el.addEventListener('click',function(){location.href='desk?desk='+r.k})});}
bindNav();
var sideL=document.querySelectorAll('#side a');if(sideL[1]){sideL[1].style.cursor='pointer';sideL[1].addEventListener('click',function(){location.href='desk?desk=p'})}
var tabL=document.querySelectorAll('#tabs a');if(tabL[1]){tabL[1].style.cursor='pointer';tabL[1].addEventListener('click',function(){location.href='desk?desk=p'})}
var tm=document.querySelectorAll('#tabm a');if(tm[1])tm[1].addEventListener('click',function(){location.href='desk?desk=p'});
setInterval(function(){var c=document.querySelector('#clock b'),d=new Date();if(c)c.textContent=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})},15000);
};
