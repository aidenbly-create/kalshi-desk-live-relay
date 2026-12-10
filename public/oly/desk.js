/* OLYMPUS desk interior (relay): one page for every desk, ?desk=<key|name> (also #name). Data: window.LIVE (live.js) over the relay feeds; real numbers only. */
(function(){
const L=window.LIVE,$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const K=L.deskKey(q.get('desk')||decodeURIComponent((location.hash||'').slice(1)))||'p',R=L.REG[K];
const mob=()=>innerWidth<901;let MOB=mob();
window.JV_CTX=R.name;document.title='OLYMPUS OS · '+R.name;
if(MOB)document.querySelector('.brand.mob').style.display='flex';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const m$=L.m$,s$=L.s$,cls=v=>v==null?'':v>=.005?'up':v<=-.005?'down':'';
const tET=()=>new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'});
const IC={pos:'<path d="M2 13h12M4 13V7M8 13V3M12 13V9"/>',tr:'<path d="M2 5h10l-3-3M14 11H4l3 3"/>',rule:'<rect x="3" y="2" width="10" height="12" rx="1.5"/><path d="M6 6h4M6 9h4"/>',risk:'<path d="M8 2l6 11H2z"/><path d="M8 7v3"/>'};
const PLN={jupiter:'Jupiter',mars:'Mars',venus:'Venus',mercury:'Mercury',moon:'Moon',saturn:'Saturn',earth:'Earth',sun:'Sun'};
const SHORT={p:'Perps',w:'Powell',d:'Desk300',b:'Edge Book',s:'Strategy',x:'Bot Team',m:'Master',t:'Tournament',me:'Personal',f:'Finances'};
/* static chrome */
function tabs(){$('tabs').innerHTML=MOB?['<a href="./">Home</a>'].concat(L.ORDER.concat(['me']).map(k=>`<a href="desk?desk=${k}" class="${k===K?'on':''}">${SHORT[k]}</a>`)).join('')
 :['Overview','Trades','Positions','Strategy','Risk'].concat(K==='x'?['History']:[]).map((t,i)=>`<a class="${i?'':'on'}" role="button" tabindex="0" data-tab="${t.toLowerCase()}">${t}</a>`).join('');if(MOB){const on=$('tabs').querySelector('.on');if(on)$('tabs').scrollLeft=Math.max(0,on.offsetLeft-120)}}tabs();
$('wv').innerHTML=Array.from({length:14},(_,i)=>`<i style="animation-delay:${(i*.09)%1.3}s"></i>`).join('');
const navTop=document.querySelectorAll('aside > .nv');if(navTop[0]){navTop[0].onclick=()=>location.href='./';navTop[0].style.cursor='pointer'}
if(navTop[2]){navTop[2].setAttribute('data-talk','');navTop[2].style.cursor='pointer'}
document.querySelectorAll('.ask').forEach(a=>{const sp=a.querySelector('span');if(sp)sp.setAttribute('data-type','');const m=a.querySelector('.m');if(m){m.setAttribute('data-talk','');m.style.cursor='pointer'}a.style.cursor='text'});
const bm=document.querySelector('.brand.mob');if(bm){bm.style.cursor='pointer';bm.onclick=()=>location.href='./'}
const jp=document.querySelector('.jpill');if(jp){jp.setAttribute('data-talk','');jp.style.cursor='pointer';jp.style.pointerEvents='auto'}
window.onJVState=st=>{if(jp)jp.lastChild.nodeValue=st==='listen'?'JARVIS · listening…':st==='busy'?'JARVIS · thinking…':'JARVIS · standing by'};
/* chart (svg) */
function chart(el,series,o){const W=el.clientWidth,H=el.clientHeight;if(!W||!H||series.length<2)return;const [pt,pr,pb,pl]=o.pad,xs=series.map(p=>p[0]),ys=series.map(p=>p[1]).concat(o.base!=null?[o.base]:[]);
 const x0=xs[0],x1=xs[xs.length-1]||x0+1;let y0=Math.min(...ys),y1=Math.max(...ys);const pd=(y1-y0)*.14||1;y0-=pd;y1+=pd;
 const X=x=>pl+(x-x0)/((x1-x0)||1)*(W-pl-pr),Y=y=>pt+(1-(y-y0)/(y1-y0))*(H-pt-pb);
 let d=`M${X(xs[0])},${Y(series[0][1])}`;for(let i=1;i<series.length;i++){const xa=X(series[i-1][0]),ya=Y(series[i-1][1]),xb=X(series[i][0]),yb=Y(series[i][1]),m=(xa+xb)/2;d+=` C${m},${ya} ${m},${yb} ${xb},${yb}`}
 let gr='';for(let i=0;i<=3;i++){const v=y0+(y1-y0)*i/3,y=Y(v);gr+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="rgba(255,236,210,.05)"/><text x="${pl-10}" y="${y+4}" text-anchor="end" class="ax">${m$(v,0)}</text>`}
 const nt=3;for(let i=0;i<=nt;i++){const t=x0+(x1-x0)*i/nt;gr+=`<text x="${X(t)}" y="${H-5}" text-anchor="middle" class="ax">${new Date(t*1000).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})}</text>`}
 const by=o.base!=null?Y(o.base):null,lx=X(x1),ly=Y(series[series.length-1][1]),id='c'+K;
 el.innerHTML=`<svg width="${W}" height="${H}"><defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.color}" stop-opacity=".16"/><stop offset="1" stop-color="${o.color}" stop-opacity="0"/></linearGradient></defs>
 ${gr}${by!=null?`<line x1="${pl}" x2="${W-pr}" y1="${by}" y2="${by}" stroke="rgba(233,195,127,.45)" stroke-dasharray="2 5"/><text x="${pl+8}" y="${by-7}" class="ax" style="fill:#b89a6a">day open ${m$(o.base,0)}</text>`:''}
 <path d="${d} L${lx},${H-pb} L${X(x0)},${H-pb} Z" fill="url(#${id}f)"/><path d="${d}" fill="none" stroke="${o.color}" stroke-width="1.8"/><circle cx="${lx}" cy="${ly}" r="9" fill="${o.color}" opacity=".2"/><circle cx="${lx}" cy="${ly}" r="3.2" fill="#fff"/></svg>`}
function ring(size,frac){const r=size/2-6,C=2*Math.PI*r,f=Math.max(0,Math.min(1,frac));return`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,236,210,.08)" stroke-width="5"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#ffdda0" stroke-width="5" stroke-linecap="round" stroke-dasharray="${Math.max(.001,C*f)} ${C}" transform="rotate(-90 ${size/2} ${size/2})"/></svg>`}
const kv=rows=>rows.map(x=>`<div class="kv"><span>${esc(x[0])}</span><b class="${x[2]||''}">${esc(x[1])}</b></div>`).join('');
const satHTML=s=>`<div class="gl sat" role="button" tabindex="0" data-t="${s[0]}"><span class="ic"><svg viewBox="0 0 16 16">${IC[s[0]]}</svg></span><div><b>${esc(s[1])}</b><span>${esc(s[2])}</span></div></div>`;
/* scene */
function place(){const h=$('hero').getBoundingClientRect();
 if(MOB){const pr=86;return{planet:{x:h.left+h.width/2,y:h.top+150,r:pr},earth:{x:h.left+h.width*.5,y:h.top+330+h.width*.62,r:h.width*.78},moon:K==='w'||K==='p'?{x:h.right-40,y:h.top+50,r:12}:null}}
 const pr=Math.min(h.height*.2,104),px=h.left+h.width*.64,py=h.top+h.height*.43,er=h.width*.52;
 return{planet:{x:px,y:py,r:pr},earth:{x:h.left+h.width*.55,y:h.bottom+er*.74,r:er},moon:R.planet==='moon'?null:{x:h.right-70,y:h.top+50,r:16}}}
const sc=window.RealScene.mount($('scene'),{planet:R.planet,place,lite:MOB});
function orbit(v){if(MOB)return;const h=$('hero').getBoundingClientRect(),p=place().planet,cx=p.x-h.left,cy=p.y-h.top,rx=p.r*2.55,ry=p.r*.92,tl=-7*Math.PI/180;
 const pt=a=>[cx+Math.cos(a)*rx*Math.cos(tl)-Math.sin(a)*ry*Math.sin(tl),cy+Math.cos(a)*rx*Math.sin(tl)+Math.sin(a)*ry*Math.cos(tl)];
 $('orbit').innerHTML=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(-7 ${cx} ${cy})" fill="none" stroke="rgba(255,236,200,.16)"/><ellipse cx="${cx}" cy="${cy}" rx="${rx*1.22}" ry="${ry*1.3}" transform="rotate(-7 ${cx} ${cy})" fill="none" stroke="rgba(255,236,200,.06)" stroke-dasharray="2 6"/>
  <circle r="2.4" fill="#ffdda0"><animateMotion dur="26s" repeatCount="indefinite" path="M${pt(0)} ${Array.from({length:72},(_,i)=>'L'+pt((i+1)/72*6.283)).join(' ')}"/></circle>`;
 const A=[3.55,5.15,.35,2.2];[...$('sats').children].forEach((el,i)=>{const [x,y]=pt(A[i]);el.style.left=x+'px';el.style.top=y+'px'});
 $('plab').style.left=cx+'px';$('plab').style.top=(cy+p.r+12)+'px';$('plab').textContent=(PLN[R.planet]||'')+' · '+SHORT[K]}
/* render */
let last='',lastV=null;
function render(){const v=L.view(K),H=L.home(),M=L.M;lastV=v;
 const navK=L.ORDER.concat(['me','f']);
 $('nav').innerHTML=navK.map(k=>{const m=M[k],on=k===K,col=on?(k==='w'?'#e8c9a0':'#ffdda0'):'#5a5650';return`<a class="nv${on?' on':''}" href="desk?desk=${k}"><span class="pl" style="background:${col}"></span>${esc(L.REG[k].name)}${m&&m.today!=null&&k!=='t'?`<span class="v ${cls(m.today)}">${s$(m.today,0)}</span>`:''}</a>`}).join('');
 $('sys').innerHTML=`${H.ok} of ${H.n} desks reporting P&amp;L<br>Paper only · feeds ${tET()} ET`;
 $('clk').textContent=tET();
 document.querySelector('.ht .cap').textContent=v.module?(K==='f'?'Private module':'Personal module'):'Trading desk · paper';
 $('nm').textContent=v.name;$('sb').textContent=v.sub;
 if(v.hero){$('eq').innerHTML=`<span style="display:block;font-size:24px;line-height:1.25;font-weight:400;letter-spacing:-.01em;max-width:330px">${esc(v.hero.big)}</span>`;$('ch').innerHTML=`<span>${esc(v.hero.label)}</span>`}
 else if(v.eq!=null){const [w,c]=(+v.eq).toFixed(2).split('.');$('eq').innerHTML=`$${(+w).toLocaleString()}<small>.${c}</small>`;
  $('ch').innerHTML=K==='t'?`<span><b>${esc(v.heroLabel)}</b></span><span><b class="${cls(v.total)}">${s$(v.total)}</b>vs ${m$(v.start,0)} start</span>`
   :`<span><b class="${cls(v.today)}">${s$(v.today)}</b>today</span><span><b class="${cls(v.total)}">${s$(v.total)}</b>since start</span>`}
 else if(K==='f'){$('eq').innerHTML='<span style="font-size:.5em;font-weight:500">Private</span>';$('ch').innerHTML='<span>Nothing financial is shown on this link</span>'}
 else{$('eq').innerHTML='<span style="font-size:.4em;color:var(--ink3)">Waiting for the feed…</span>';$('ch').innerHTML=''}
 $('mini').innerHTML=(v.stats||[]).map(m=>`<div><span class="cap">${esc(m[0])}</span><b>${esc(m[1])}</b></div>`).join('');
 const sats=(v.sats||[]).slice(0,4);$('sats').innerHTML=sats.map(satHTML).join('');$('mchips').innerHTML=sats.map(satHTML).join('');$('mchips').style.display=sats.length&&MOB?'':'none';
 /* bottom row */
 const B=[];let chartOn=false;const cards=(v.cards||[]).slice();
 if(v.series&&v.series.length>5&&K!=='t'){chartOn=true;B.push(`<section class="gl cd"><div class="h"><h3>Equity · today</h3><span>${m$(v.dayStart)} → ${m$(v.eq)}</span></div><div id="chart"></div></section>`)}
 else if(v.trade){const t=v.trade,f=x=>x.toLocaleString('en-US',{maximumFractionDigits:2});const lo=Math.min(t.target,t.stop,t.entry,t.exit),hi=Math.max(t.target,t.stop,t.entry,t.exit),P=x=>(x-lo)/((hi-lo)||1)*100;
  B.push(`<section class="gl cd"><div class="h"><h3>${t.day&&t.day!==new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'})?'Last trade':'Today\u2019s trade'}</h3><span>${t.side==='SELL'?'Short':'Long'} 1 ${esc(t.inst)} · ${esc(t.kind)} ${esc(t.exit_time)}</span><span class="r mono ${cls(t.pnl)}">${s$(t.pnl)}</span></div>
  <div style="position:relative;height:84px;margin:18px 10px 0"><div style="position:absolute;left:0;right:0;top:38px;height:2px;background:rgba(255,255,255,.08)"></div>
  <div style="position:absolute;top:38px;height:2px;left:${Math.min(P(t.entry),P(t.target))}%;width:${Math.abs(P(t.entry)-P(t.target))}%;background:rgba(143,224,172,.45)"></div>
  <div style="position:absolute;top:38px;height:2px;left:${Math.min(P(t.entry),P(t.stop))}%;width:${Math.abs(P(t.entry)-P(t.stop))}%;background:var(--down)"></div>
  ${[['Target',t.target,'var(--up)',58,'left'],['Entry',t.entry,'var(--ink)',0,'center'],['Stop · exit',t.stop,'var(--down)',58,'right']].map(m=>`<div style="position:absolute;left:${P(m[1])}%;top:0;width:0"><i style="position:absolute;left:-4px;top:35px;width:8px;height:8px;border-radius:50%;background:${m[2]}"></i><span style="position:absolute;top:${m[3]}px;${m[4]==='left'?'left:-4px':m[4]==='right'?'right:-4px':'left:0;transform:translateX(-50%)'};font-size:11px;color:var(--ink3);white-space:nowrap;text-align:${m[4]}">${m[0]}<br><b class="mono" style="color:var(--ink);font-weight:500">${f(m[1])}</b></span></div>`).join('')}</div>
  <div style="display:flex;gap:26px;margin-top:auto;padding-top:10px;border-top:1px solid rgba(255,255,255,.06);font-size:11px;color:var(--ink3)"><span>Risked <b class="mono" style="color:var(--ink);font-weight:500">${m$(t.risk)}</b></span><span>Result <b class="mono ${cls(t.pnl)}" style="font-weight:500">${(t.pnl/t.risk).toFixed(1)}R</b></span></div></section>`)}
 else if(cards.length){const c=cards.shift();B.push(`<section class="gl cd"><div class="h"><h3>${esc(c.h)}</h3><span>${esc(c.sub)}</span></div>${kv(c.rows.slice(0,7))}</section>`)}
 if(!v.module)B.push(`<section class="gl cd"><div class="h"><h3>Desk performance</h3><span>today</span></div>${H.rows.map(r=>`<div class="kv" role="button" tabindex="0" data-go="desk?desk=${r.k}" style="cursor:pointer"><span><i class="pl" style="background:${r.k===K?(r.k==='w'?'#e8c9a0':'#ffdda0'):'#5a5650'}"></i>${esc(r.name)}</span><b class="${cls(r.pl)}">${s$(r.pl)}</b></div>`).join('')}</section>`);
 if(v.daily&&v.daily.length){const mx=Math.max(...v.daily.map(d=>Math.abs(d[1])))||1;B.push(`<section class="gl cd"><div class="h"><h3>Daily P&amp;L</h3><span>closed</span></div><div class="bars">${v.daily.map(d=>`<div><span class="mono ${cls(d[1])}">${s$(d[1],0)}</span><i style="height:${Math.max(6,Math.abs(d[1])/mx*110)}px;background:${d[1]>=0?'rgba(143,224,172,.75)':'rgba(255,154,138,.75)'}"></i>${esc(d[0])}</div>`).join('')}</div></section>`)}
 while(cards.length&&B.length<(v.module?4:3)){const c=cards.shift();B.push(`<section class="gl cd"><div class="h"><h3>${esc(c.h)}</h3><span>${esc(c.sub)}</span></div>${kv(c.rows.slice(0,7))}</section>`)}
 if(K==='x'&&v.hist&&v.hist.summary)B.push(window.OLHIST?OLHIST.card(v.hist):'');
 else if(!v.module)B.push(`<section class="gl cd" role="button" tabindex="0" data-sheet="goals" style="cursor:pointer"><div class="h"><h3>$50K / month</h3></div><div class="goal">${ring(96,H.mtd/50000)}<b class="${cls(H.mtd)}">${s$(H.mtd)}</b><span>month to date · ${H.mtdParts.length} desks</span></div></section>`);
 const bh=B.join('');if(bh!==last){last=bh;$('bottom').innerHTML=bh;$('bottom').style.gridTemplateColumns=B.length===4?'1.35fr 1.15fr .9fr .85fr':B.length===3?'1.4fr 1fr .9fr':'1fr 1fr';if(chartOn)drawChart()}
 /* right column */
 const pos=v.positions||[];$('pc').textContent=v.module?(K==='me'?pos.length+' today':''):K==='t'?'top '+pos.length:K==='m'?pos.length+' sleeves':pos.length+' open';
 document.querySelector('.right .cd .h h3').textContent=K==='me'?'Schedule':K==='m'?'Allocation':K==='t'?'Leaders':'Live positions';
 $('pos').innerHTML=pos.length?pos.slice(0,MOB?6:4).map(p=>`<div class="fd"><b>${esc(p.t1)}</b><span class="p ${cls(p.u)}">${p.u!=null&&K!=='me'?s$(p.u):esc(p.r)}</span><span>${esc(p.t2)}</span></div>`).join('')+(pos.length>4&&!MOB?`<div class="fd"><span>+${pos.length-4} more</span></div>`:'')
  :`<div class="fd"><b>${K==='f'?'Private':'Flat'}</b><span>${K==='f'?'Balances are never sent to this page':'Nothing open right now'}</span></div>`;
 const feed=v.feed||[];document.querySelectorAll('.right .cd .h h3')[1].textContent=K==='me'?'Reminders':'Live trades';
 $('fc').textContent=feed.length?(feed.length>3?'latest 3 of '+feed.length:feed.length+' event'+(feed.length>1?'s':'')):'';
 $('feed').innerHTML=feed.length?feed.slice(0,3).map(f=>`<div class="fd"><b>${esc(f.text)}</b><span class="p ${cls(f.pnl)}">${f.pnl==null?(K==='me'?'':'<span style="color:var(--ink3)">opened</span>'):s$(f.pnl)}</span><span>${esc(f.sub)}</span></div>`).join(''):`<div class="fd e"><b>${K==='f'?'Private':'No trades yet'}</b><span>${K==='f'?'Transactions stay on the box':'Fills appear here the moment they happen'}</span></div>`;
 $('jt').textContent='Desk brief · '+tET()+' ET';$('brief').innerHTML=(v.brief||[]).slice(0,MOB?4:3).map(s=>`<p>${esc(s)}</p>`).join('');
 orbit(v)}
function drawChart(){if(lastV&&$('chart'))chart($('chart'),lastV.series,{color:'#ffdda0',pad:[10,8,22,50],base:lastV.dayStart})}
addEventListener('resize',()=>{const was=MOB;MOB=mob();if(was!==MOB)tabs();orbit(lastV);drawChart()});
/* JARVIS orb: thin breathing ring (time-based) */
(function(){const cv=$('jorb'),d=Math.min(devicePixelRatio||1,2),s=46*d;cv.width=cv.height=s;const g=cv.getContext('2d');
 function f(ts){requestAnimationFrame(f);if(document.hidden)return;g.clearRect(0,0,s,s);const c=s/2;g.lineWidth=1*d;for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<=96;i++){const a=i/96*6.283;const r=c*.62+Math.sin(a*6+ts*.002*(k?1.3:1))*c*.05*(k?.6:1)+Math.sin(a*3-ts*.0013)*c*.03;const x=c+Math.cos(a)*r,y=c+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=k?'rgba(255,221,160,.8)':'rgba(243,239,232,.85)';g.stroke()}
  const cg=g.createRadialGradient(c,c,0,c,c,c*.45);cg.addColorStop(0,'rgba(255,221,160,.35)');cg.addColorStop(1,'rgba(255,221,160,0)');g.fillStyle=cg;g.fillRect(0,0,s,s)}requestAnimationFrame(f)})();
L.on(render);L.start();render();setInterval(()=>{$('clk').textContent=tET()},15000);
window.scrollTo(0,0);window.__ready=true;
})();
