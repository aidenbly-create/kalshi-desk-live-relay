/* live text builders shared by the first render and OL_REFRESH_V (numbers come from window.JVS, built from the relay feeds) */
var VB={
 day:function(D){var t=D.T0||{};return (t.day||1)+' / '+(t.days||30)},
 gl:function(D){var t=D.T0||{};return (D.ok!=null&&D.ok<D.ndesk?D.ok+' of '+D.ndesk:'All '+D.ndesk)+' desks reporting. <b>'+D.fmt.usdS(D.tpl)+'</b> paper P&amp;L today. Tournament is on day '+(t.day||1)+' of '+(t.days||30)+'.'},
 today:function(D){return '<div id="today" class="gl p in" data-d=".35"><div class="pt">Today<em>MARCUS</em></div><div class="srow"><span class="l o">Calendar</span><span class="v" style="color:#8a8378">Connect</span></div><div class="srow"><span class="l">Desks reporting</span><span class="v">'+(D.ok!=null?D.ok:D.ndesk)+' / '+D.ndesk+'</span></div><div class="srow"><span class="l">Tournament</span><span class="v">Day '+VB.day(D)+'</span></div><div class="srow"><span class="l w">Finances</span><span class="v">Read-only</span></div></div>'},
 tc:function(D){var t=D.T0||{};return '<div id="tcard" class="gl p in" data-d=".5"><div class="pt">Tournament<em>Day '+VB.day(D)+'</em></div><div class="big num" style="font-size:24px">'+(t.n||1000).toLocaleString('en-US')+'</div><div class="sm">strategies racing'+(t.eq!=null?' · best '+D.fmt.usd(t.eq):'')+'</div></div>'},
 td:function(rows,D){var r=rows.slice().sort(function(a,b){return b.pl-a.pl})[0]||{name:'—',pl:0};return '<div id="topd" class="gl p in" data-d=".6"><div class="pt">Top desk</div><div class="big" style="font-size:20px">'+(r.pl>=.005?r.name:'None up yet')+'</div><div class="sm">'+(r.pl>=.005?D.pl(r.pl)+' today':'every desk flat or down today')+'</div></div>'}};
window.OL_REFRESH_V=function(P,rows,D){D.ok=(window.JVS||{}).ok;function sw(sel,h){var el=document.querySelector(sel);if(!el)return;var t=document.createElement('div');t.innerHTML=h;var n=t.firstElementChild;if(n&&el.innerHTML!==n.innerHTML)el.innerHTML=n.innerHTML}
 sw('#tcard',VB.tc(D));sw('#topd',VB.td(rows,D));sw('#today',VB.today(D));var g=document.getElementById('gline');if(g){var h=VB.gl(D);if(g.innerHTML!==h)g.innerHTML=h}};
/* V3 — Holo Globe (ref image 1): hologram earth on a pedestal, agent orbs list, frosted panels around */
window.buildVariant=function(P,ic,I,rows,ORBS,AGENTS,D){
 var top=P.brand()+P.tabs(['Home','Desks','Agents','Goals','Archive'])+P.tools();
 var greet='<div id="gcard" class="gl in" data-d=".2"><canvas class="jhead" id="jbust"></canvas><div class="gt"><h1>'+D.GREET+', Aiden.</h1><p id="gline">'+VB.gl(D)+'</p><div class="who"><span class="cap">JARVIS</span><span class="sm">Core AI</span></div></div></div>';
 var today=VB.today(D);var _x='<div id="today" class="gl p in" data-d=".35"><div class="pt">Today<em>MARCUS</em></div><div class="srow"><span class="l o">Calendar</span><span class="v" style="color:#8a8378">Connect</span></div><div class="srow"><span class="l">Desks reporting</span><span class="v">'+D.ndesk+' / '+D.ndesk+'</span></div><div class="srow"><span class="l">Tournament</span><span class="v">Day 1 / 30</span></div><div class="srow"><span class="l w">Finances</span><span class="v">Read-only</span></div></div>';
 var left='<div id="lcol">'+greet+today+'</div>';
 var right='<div id="rcol">'+P.eq()+P.desks(7)+'</div>';
 var bar='<div id="jbar" class="gl in" data-d=".5"><div class="mi">'+ic('mic')+'</div><b>Speak to JARVIS…</b><canvas class="wave" id="wave"></canvas></div>';
 var brow='<div id="brow">'+VB.tc(D)+P.goal()+bar+VB.td(rows,D)+'<div id="hcard" class="gl p in" data-d=".65"><div class="pt">Health</div><div class="big" style="font-size:20px;color:var(--gold2)">Connect</div><div class="sm">No biometrics linked</div></div></div>';
 var alm='<div id="alistm" class="in" data-d="1.4">'+AGENTS.map(function(a){return '<div class="ao"><i style="--c:'+a[2]+'"></i><div><b>'+a[0]+'</b><small>'+a[1]+'</small></div></div>'}).join('')+'</div>';
 var ui='<div id="top">'+top+'</div>'+P.side()+left+'<div id="stage"><canvas id="fx"></canvas></div>'+alm+right+brow+P.tabm();
 var agents='<div id="alist" class="in" data-d="1.4">'+AGENTS.map(function(a){return '<div class="ao"><i style="--c:'+a[2]+'"></i><div><b>'+a[0]+'</b><small>'+a[1]+'</small></div></div>'}).join('')+'</div>';
 var core='<div class="core" style="display:none"></div>';
 return {ui:ui,stage:core+agents+'<div class="orb" style="display:none"></div>'};
};
/* particle bust for the JARVIS card: points sampled on a union of ellipsoids (cranium, face, jaw, nose, neck, shoulders), slow turn */
var BUST=(function(){var s=atob(window.BUSTPTS||''),n=s.length/6|0,P=new Float32Array(n*4),dv=new DataView(new ArrayBuffer(s.length));for(var i=0;i<s.length;i++)dv.setUint8(i,s.charCodeAt(i));
 for(var i=0;i<n;i++){P[i*4]=dv.getInt16(i*6,true)/8000;P[i*4+1]=dv.getInt16(i*6+2,true)/8000;P[i*4+2]=dv.getInt16(i*6+4,true)/8000;P[i*4+3]=Math.random()}
 /* batched: points are binned into 12 brightness x 2 tint buckets, one fillStyle per bucket (no per-point string building) */
 var NB=12,BX=[],cw=0,ch=0,cvs=null;for(var b=0;b<NB*2;b++)BX.push([]);
 var COL=[];for(var b=0;b<NB;b++){var a=((b+.5)/NB).toFixed(3);COL.push('rgba(255,214,150,'+a+')','rgba(255,236,196,'+a+')')}
 function measure(){if(!cvs)return;cw=cvs.clientWidth;ch=cvs.clientHeight}
 addEventListener('resize',measure);addEventListener('olsize',measure);
 var lastD=-1e9,lastAl=-1;
 return function(cv,T,al){if(!cv||!n)return;if(cvs!==cv){cvs=cv;measure()}
  /* the particle head is ~tens of thousands of fillRects: redraw it ~12 fps (phones: ~10 fps, every 2nd point), and not at all while hidden, behind a sheet, or in low-motion mode */
  var now=performance.now(),mob=innerWidth<=760,gap=al<1?40:(mob?100:70);if(document.hidden)return;if(al>=1&&lastAl>=1&&(now-lastD<gap||document.documentElement.classList.contains('ol-lite')&&lastD>0||(window.OLUI&&OLUI.isOpen&&OLUI.isOpen())))return;lastD=now;lastAl=al;var stp=mob?2:1;var w=cw,h=ch,d=Math.min(devicePixelRatio||1,2);if(!w)return;if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}var g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(al<=0)return;g.globalCompositeOperation='lighter';
  var a=1.05+.16*Math.sin(T*.22),ca=Math.cos(a),sa=Math.sin(a),sc=h*.62,cx=w*.48,cy=h*.36,st13=T*1.3;
  for(var b=0;b<BX.length;b++)BX[b].length=0;
  for(var i=0;i<n;i+=stp){var x0=P[i*4],y=P[i*4+1],z0=P[i*4+2],r=P[i*4+3],x=x0*ca+z0*sa,z=-x0*sa+z0*ca,f=3.5/(3.5-z),px=cx+x*sc*f,py=cy-y*sc*f;
   var fade=(h*.98-py)/(h*.3);fade=fade<0?0:fade>1?1:fade;var bb=(.32+.6*(z+.55))*fade*al*(.75+.25*Math.sin(st13+r*40));if(bb<=.01)continue;if(bb>1)bb=1;
   var k=Math.min(NB-1,bb*NB|0)*2+(r>.5?1:0);BX[k].push(px,py,(r<.06?1.7:1.05)*(stp>1?1.35:1))}
  for(var b=0;b<BX.length;b++){var L=BX[b];if(!L.length)continue;g.fillStyle=COL[b];for(var q=0;q<L.length;q+=3)g.fillRect(L[q],L[q+1],L[q+2],L[q+2])}}})();
window.VCFG={pin:3.5,bootEnd:0,noFx:true,
 layout:function(T,W,H,u,ORBS){return {core:{x:0,y:0,d:0,s:1,o:0},orbs:[]}},
 draw:function(g,T,L,W,H,u){var st=window.STAGE_RECT||document.getElementById('stage').getBoundingClientRect();var m=u.mobile;
  if(window.SC3&&SC3.ready&&(!window.CINE||CINE.failed))SC3.frame(T,{x:st.left+(m?0:st.width*-.08),y:st.top,w:st.width,h:st.height},innerWidth,innerHeight,m);
  BUST(document.getElementById('jbust'),T,u.ease((T-3.6)/1.2))}};
