/* OLYMPUS live data layer (relay). The desk adapters below are copied verbatim from desk.html (the V2 dashboard) so both pages read the
   feeds the same way: perps/state, r3/state, ss/state, team/state, master/state, tournament/state, desk300/state, powell/state, trades/state,
   personal/state. Paper desks only; nothing here can place an order. Finance numbers are never read by this page (privacy).
   window.LIVE = {S, M, TF, ready, on(fn), view(k), home()} */
(function(){
/* desk.html L836-875 */
const $=id=>document.getElementById(id);let M={};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const usd=(v,sign)=>{if(v==null||isNaN(v))return'—';const a=Math.abs(v),s=a.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});return(v<0&&a>=0.005?'−$':(sign&&v>0&&a>=0.005?'+$':'$'))+s};
const usd0=(v,sign)=>{if(v==null||isNaN(v))return'—';if(Math.round(Math.abs(v))===0)v=0;const a=Math.round(Math.abs(v)).toLocaleString('en-US');return(v<0?'−$':(sign&&v>0?'+$':'$'))+a};
/* compact signed money: cents under $100 so "down a few cents" never shows as a red $0 */
const usdS=(v,sign)=>v==null||isNaN(v)?'—':Math.abs(v)<100?usd(v,sign):usd0(v,sign);
const cls=v=>v>=0.005?'g':v<=-0.005?'r':'m';
const TZ='America/New_York';
const fT=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',second:'2-digit'});
const fHM=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
const fWD=new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short',hour:'numeric',minute:'2-digit'});
const f24=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
const fShort=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false});
const fDate=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
const fMD=new Intl.DateTimeFormat('en-US',{timeZone:TZ,month:'short',day:'numeric'});
const fDay=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
const fH=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',hour12:true});
const tET=ts=>ts?fT.format(new Date(ts*1000))+' ET':'—';
const hmET=ts=>ts?fHM.format(new Date(ts*1000))+' ET':'—';
function secOfDayET(d){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(d).map(x=>[x.type,x.value]));return(+p.hour%24)*3600+(+p.minute)*60+(+p.second)}
function etStrToTs(s){if(!s)return 0;const m=String(s).match(/(\d+):(\d+):?(\d+)?/);if(!m)return 0;const now=Date.now()/1000,sod=secOfDayET(new Date());let t=now-sod+(+m[1])*3600+(+m[2])*60+(+(m[3]||0));if(t>now+300)t-=86400;return t}
function et24ToStr(s){const t=etStrToTs(s);return t?tET(t):(s||'—')}
const dur=s=>{s=Math.max(0,Math.round(s));if(s<60)return s+'s';if(s<3600)return Math.floor(s/60)+'m '+(s%60)+'s';return Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m'};
const PAL=['#ff2bd6','#ff8a00','#ffd400','#00e5ff','#2f7bff','#a64dff','#39ff6a','#ff3b5c','#00ffc8','#ff5fa2','#7dff00','#5b8cff','#ff6b3d','#c86bff'];
const hcol=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]};
const FIX={BTC:'#ff8a00',ETH:'#5b8cff',SOL:'#a64dff',XRP:'#00e5ff',DOGE:'#ffd400',BNB:'#ffbf00',HYPE:'#00ffc8',ZEC:'#ff6b3d',NEAR:'#39ff6a',ADA:'#2f7bff',BCH:'#7dff00',TON:'#00b3ff',
 TECH100:'#ff2bd6',US500:'#c86bff',GOLD:'#ffd400',SILVER:'#cfe3ff',SPY:'#00e5ff',QQQ:'#ff2bd6',BTCP:'#ff8a00',SSO:'#7ff0ff',QLD:'#ff7be0',MNQ:'#d9b8ff'};
const colOf=g=>FIX[g]||hcol(g);
const SIGC='#b9a8ff',WIN='#3dffa0',LOSS='#ff4d7a',FLAT='#9a9aa3';
const DESKS={k:{name:'KALSHI EVENTS',short:'Kalshi',sub:'event contracts · 15m crypto',acc:'#00e5ff'},p:{name:'KALSHI PERPS',short:'Perps',sub:'indices · metals · 5x',acc:'#ff2bd6'},o:{name:'0DTE OPTIONS',short:'0DTE',sub:'SPY · QQQ same-day',acc:'#ffb000'},b:{name:'EDGE BOOK',short:'Book',sub:'SSO · QLD 2x · 5 daily signals',acc:'#b6ff3d'},n:{name:'NAM MOMENTUM',short:'NAM',sub:'1 MNQ · noise-area · intraday',acc:'#a05cff'},s:{name:'STRATEGY BOOK',short:'Strategy',sub:'7 sleeves · stocks · ETFs · crypto',acc:'#ff6a3d'},x:{name:'BOT TEAM',short:'Team',sub:'\$1,000 life · X1/X3 0DTE',acc:'#f5e663'},m:{name:'MASTER BOT',short:'Master',sub:'splits the money across desks',acc:'#dfe3ee'},t:{name:'TOURNAMENT',short:'Tourney',sub:'1,000 strategies · 30 days',acc:'#ff8fb5'},d:{name:'DESK300',short:'Desk300',sub:'\$500 → \$300/day · MNQ + condors',acc:'#3dffa8'},w:{name:'POWELL 10AM (PAPER)',short:'Powell',sub:'\$5,000 paper account · MNQ risk-sized · 10am rejection block',acc:'#7df9ff'}};
const KEYS=['p','b','s','x','m','t','d','w'];   // 'n' NAM Momentum cut 2026-12-09   // 'w' Powell 10am paper account added 2026-12-09 (AJ: "go all in on Powell")
//   // 2026-12-09: Kalshi Events 'k' removed at AJ's request
const META={m:1,t:1,d:1,w:1},AGGK=KEYS.filter(k=>!META[k]);   // m / t are virtual (allocator + tournament): shown, but never added into totals
const isMobile=()=>matchMedia('(max-width:900px)').matches;
function hexA(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ACCS={teal:'#2de2d0',orange:'#ff9d42',purple:'#9b7bff',green:'#3dffa0'};
let ACC=LS.get('dc2_acc','orange');if(!ACCS[ACC])ACC='orange';
const accHex=()=>ACCS[ACC];

/* desk.html L990-998 */
const S={k:null,p:null,o:null,b:null,n:null,s:null,kAt:0,pAt:0,oAt:0,bAt:0,nAt:0,sAt:0};
const hubName=g=>String(g||'?').replace(/^KX/,'').replace(/15M$/,'');
const kv=rows=>'<div class="kv">'+rows.filter(r=>r&&r[1]!=null&&r[1]!=='').map(r=>`<span>${esc(r[0])}</span><span${r[2]?` class="${r[2]}"`:''}>${esc(r[1])}</span>`).join('')+'</div>';
const head=(c,t,sub)=>`<h4><i style="background:${c};box-shadow:0 0 8px ${c}"></i>${esc(t)}${sub?`<span class="m" style="font-weight:500;margin-left:auto;font-size:10.5px">${esc(sub)}</span>`:''}</h4>`;
const tipHTML=n=>head(n.c,n.title||n.label,n.sub)+kv(n.rows||[])+(n.note?`<p>${esc(n.note)}</p>`:'');
const tcol=(pnl,open)=>pnl>=0.005?WIN:pnl<=-0.005?LOSS:(open?'#e8e8ee':FLAT);
const tr=st=>3.2+Math.sqrt(Math.max(st||0,1))*.62;
const R=(...a)=>a; // row helper [label,value,class]
const px=v=>v==null||isNaN(v)?null:(+v).toLocaleString('en-US',{maximumFractionDigits:Math.abs(v)<20?4:2});
/* desk.html L1031-1031 */
function perpsFill(s){const m=s.maker||{},t=m.today||m,fr=t.fill_rate!=null?t.fill_rate:s.fill_rate!=null?s.fill_rate:(s.exec_stats||{}).fill_rate;if(fr==null)return null;return{rate:fr>1?fr/100:fr,posted:t.posted,filled:t.filled,cancelled:t.cancelled}}
/* desk.html L1091-1160 */
/* ---------- desk metrics ---------- */
function mK(s){if(!s)return null;const st=s.strategies||[];let w=0,l=0;for(const x of st){w+=x.w||0;l+=x.l||0}
 const age=Date.now()/1000-(s.server_ts||s.hb&&s.hb.ts||0),alive=s.hb&&s.hb.alive!==false&&age<180;
 return{eq:s.equity,today:s.sod!=null&&s.equity!=null?s.equity-s.sod:(s.target||{}).pnl,start:s.sod!=null?s.sod:s.start,win:w+l?w/(w+l):null,w,l,wl:w+'W / '+l+'L',open:(s.positions||[]).length,risk:s.open_stake||0,
  trades:s.trades_today||0,status:alive?['live','LIVE · CYCLE '+((s.hb||{}).cycle||'–')]:['bad',age<1e8?'STALE '+dur(age):'WAITING'],series:s.eq_series||[],ok:alive,closedN:(s.closed||[]).length}}
function mP(s){if(!s||!s.ts)return null;const age=Date.now()/1000-s.ts,ok=age<180;const td=s.today||{};const fill=perpsFill(s);
 return{eq:s.equity,today:s.today_pnl,start:s.day_start,win:td.win_rate!=null?td.win_rate/100:null,w:td.wins||0,l:(td.n||0)-(td.wins||0),wl:(td.wins||0)+'W / '+((td.n||0)-(td.wins||0))+'L',open:(s.open||[]).length,risk:s.margin_used||0,trades:(td.n||0)+(s.open||[]).length,fill,
  pending:Array.isArray(s.pending_orders)?s.pending_orders.length:null,
  status:s.halt?['bad','HALTED']:ok?['live','LIVE · '+(s.watch||[]).length+' MARKETS']:['bad','STALE '+dur(age)],series:s.eq_series||[],ok:ok&&!s.halt,closedN:(s.closed||[]).length}}
function mO(s){if(!s||!s.ts)return null;const age=Date.now()/1000-s.ts,ok=age<240;const td=s.today||{};const open=s.market&&s.market!=='CLOSED'&&/OPEN|REG/i.test(s.market);
 const nx=s.next_open?'OPENS '+fWD.format(new Date(s.next_open*1000)).toUpperCase()+' ET':'MARKET CLOSED';
 return{eq:s.equity,today:s.today_pnl,start:s.day_start,win:td.win_rate!=null?(td.win_rate>1?td.win_rate/100:td.win_rate):null,w:td.wins||0,l:(td.n||0)-(td.wins||0),wl:(td.wins||0)+'W / '+((td.n||0)-(td.wins||0))+'L',open:(s.open||[]).length,risk:s.deployed||0,trades:(td.n||0)+(s.open||[]).length,
  status:s.halt?['bad','HALTED']:!ok?['bad','STALE '+dur(age)]:open?['live','LIVE · '+s.market]:['wait',nx],series:s.eq_series||[],ok,idle:!open,closedN:(s.closed||[]).length}}
/* ---------- Round-3 paper desks: Daily Edge Book (b) + Nasdaq Momentum / NAM probation (n) ----------
   Source: box pusher -> relay POST /push-r3 -> GET r3/state = {ts,up,err,state_at,loop_age_s,state:{desks:{book,nam_mnq},next,errors,data,...},equity:{book:[{ts,equity}],nam_mnq:[...]}}.
   Everything below reads fields defensively: the desk may add fields but never renames existing ones. */
const R3={
 num:v=>v==null||v===''||isNaN(+v)?null:+v,
 isoT:x=>{if(x==null)return null;if(typeof x==='number')return x>1e11?x/1000:x;const t=Date.parse(x);return isNaN(t)?null:t/1000},
 etOff(ms){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(ms)).map(x=>[x.type,x.value]));return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-Math.floor(ms/1000)*1000},
 etTs(d,h,m){const[y,mo,da]=d.split('-').map(Number);const g=Date.UTC(y,mo-1,da,h,m);let t=g-R3.etOff(g);t=g-R3.etOff(t);return t/1000},
 parseAt(s){const m=String(s||'').match(/(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})/);return m?{d:m[1],h:+m[2],m:+m[3],ts:R3.etTs(m[1],+m[2],+m[3])}:null},
 events(key,nx){const out=[];if(!nx)return out;
  if(key==='book'){const a=R3.parseAt(nx.book_open_fill),b=R3.parseAt(nx.book_close_decision);
   if(a)out.push({ts:a.ts,label:'Drop overnight leg · open fill',short:'Open fill'});if(b)out.push({ts:b.ts,label:'Signals + rebalance SSO / QLD',short:'Rebalance'})}
  else{const m=String(nx.nam_decisions||'').match(/(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})\.\.(\d{1,2}):(\d{2})/);
   if(m){let t=+m[2]*60+ +m[3];const e=+m[4]*60+ +m[5];for(;t<=e;t+=30)out.push({ts:R3.etTs(m[1],Math.floor(t/60),t%60),label:'Momentum decision',short:'Decision'})}
   const f=R3.parseAt(nx.nam_flat);if(f)out.push({ts:f.ts,label:'Flatten MNQ',short:'Flat'})}
  return out.sort((a,b)=>a.ts-b.ts)},
 desk(w,key){const st=w&&w.state,d=st&&st.desks&&st.desks[key];if(!d)return null;const num=R3.num,isoT=R3.isoT,isB=key==='book',now=Date.now()/1000,today=etDate();
  const start=num(d.start)!=null?num(d.start):2000;
  const tr=(Array.isArray(d.trades)?d.trades:[]).map(t=>Object.assign({},t,{t:isoT(t.ts),qty:num(t.qty),price:num(t.price),cost:num(t.cost)||0,pnl:num(t.pnl)||0})).filter(t=>t.t).sort((a,b)=>a.t-b.t||(a.id||0)-(b.id||0));
  let series=((w.equity&&w.equity[key])||[]).map(p=>[isoT(p.ts),num(p.equity)]).filter(p=>p[0]&&p[1]!=null).sort((a,b)=>a[0]-b[0]);
  // replay the fills we were given: entry prices + closed trades
  const pos={},closed=[];let opn=null;
  for(const t of tr){
   if(isB){const p=pos[t.symbol]||(pos[t.symbol]={q:0,avg:0,t:null});
    if(t.side==='BUY'){p.avg=(p.avg*p.q+t.qty*t.price)/((p.q+t.qty)||1);p.q+=t.qty;p.t=p.t||t.t}
    else{closed.push({id:t.id,sym:t.symbol,side:'LONG',qty:t.qty,entry:p.q>0?p.avg:null,exit:t.price,pnl:t.pnl,fees:t.cost,reason:t.reason,t:t.t,opened:p.t});p.q-=t.qty;if(p.q<=1e-9){p.q=0;p.avg=0;p.t=null}}}
   else{if(t.cost>0||t.pnl!==0){closed.push({id:t.id,sym:t.symbol||'MNQ',side:opn?(opn.side==='BUY'?'LONG':'SHORT'):(t.side==='SELL'?'LONG':'SHORT'),qty:t.qty||1,entry:opn?opn.price:null,exit:t.price,pnl:t.pnl,fees:t.cost,reason:t.reason,t:t.t,opened:opn?opn.t:null});opn=null}else opn=t}}
  const open=[];
  if(isB){for(const[sym,q]of Object.entries(d.shares||{})){const qty=num(q);if(!qty||qty<=1e-9)continue;const mk=num((d.last_px||{})[sym]);let avg=num((d.avg||{})[sym]);const rp=pos[sym];
    if(avg==null&&rp&&rp.q>0&&Math.abs(rp.q-qty)<=Math.max(.01,qty*.02))avg=rp.avg;
    open.push({id:'o'+sym,sym,side:'LONG',qty,entry:avg,mark:mk,upnl:avg!=null&&mk!=null?(mk-avg)*qty:null,value:mk!=null?mk*qty:null,opened:rp&&rp.t||null})}}
  else{const p=num(d.position);if(p){open.push({id:'oMNQ',sym:'MNQ',side:p>0?'LONG':'SHORT',qty:Math.abs(p),entry:num(d.entry_pts),mark:num(d.mark_pts!=null?d.mark_pts:d.mark),upnl:num(d.upnl!=null?d.upnl:d.unrealized),value:null,opened:opn?opn.t:null})}}
  // equity: book marks to last_px itself; NAM's snapshot is cash only, so use the newest 5-min curve mark while a position is open
  let eq=num(d.equity_mtm!=null?d.equity_mtm:d.equity);const eqRaw=num(d.equity);
  if(!isB&&open.length&&series.length&&d.equity_mtm==null){const lp=series[series.length-1];if(lp[0]>=(open[0].opened||0)&&now-lp[0]<1800){eq=lp[1];if(open[0].upnl==null&&eqRaw!=null)open[0].upnl=lp[1]-eqRaw}}
  let ds=start;for(let i=series.length-1;i>=0;i--){if(etDate(series[i][0])<today){ds=series[i][1];break}}
  const nx=st.next||{},ev=R3.events(key,nx),sess=nx.session||null;
  const mk0=sess?R3.etTs(sess,9,30):null,fl=ev.length?ev[ev.length-1].ts:null,mk1=key==='nam_mnq'&&fl?fl+60:(sess?R3.etTs(sess,16,0):null);
  series=series.filter(p=>etDate(p[0])===today);
  if(mk0&&sess===today&&mk0<=now&&(!series.length||series[0][0]>mk0+60))series.unshift([mk0,ds]);
  return{key,isB,label:d.label||'',start,eq,eqRaw,ds,pnl:eq!=null?eq-ds:null,cash:num(d.cash),open,closed,fills:tr,series,ts:num(w.ts)||now,up:w.up!==false,err:w.err,stateAt:num(w.state_at),loopAge:num(w.loop_age_s),
   errors:Array.isArray(st.errors)?st.errors:[],ver:st.version,mode:st.mode,data:st.data||{},next:nx,events:ev,sess,mk0,mk1,targets:d.overnight_targets||null,last:d.last_decision||null,raw:d,
   prob:key==='nam_mnq'||/probation/i.test(d.label||'')}},
 nextEvt(s){const now=Date.now()/1000;return s.sess===etDate()||s.sess>etDate()?s.events.find(e=>e.ts>now)||null:null},
 isOpen(s){const now=Date.now()/1000;return !!(s.mk0&&s.mk1&&now>=s.mk0&&now<s.mk1)},
 metrics(s){if(!s)return null;const now=Date.now()/1000,age=now-s.ts,isOpen=R3.isOpen(s),td=etDate();
  const tc=s.closed.filter(c=>etDate(c.t)===td),W=s.closed.filter(c=>c.pnl>=0.005).length,Lc=s.closed.filter(c=>c.pnl<=-0.005).length;
  const ne=R3.nextEvt(s);let status;
  if(age>120)status=['bad','STALE '+dur(age)];
  else if(!s.up)status=['bad','DESK OFFLINE'];
  else if(s.loopAge!=null&&s.loopAge>180)status=['bad','STALLED '+dur(s.loopAge)];
  else if(isOpen)status=['live',s.open.length?'LIVE · '+(s.isB?s.open.map(p=>p.sym).join('+')+' HELD':s.open[0].side):s.isB?'LIVE · OPEN':'LIVE · WATCHING'];
  else status=['wait',ne?'ARMED · '+fHM.format(new Date(ne.ts*1000)):'ARMED'];
  const ok=age<=120&&s.up&&!(s.loopAge!=null&&s.loopAge>180);
  return{eq:s.eq,today:s.pnl,start:s.ds,win:W+Lc?W/(W+Lc):null,w:W,l:Lc,wl:W+'W / '+Lc+'L',open:s.open.length,risk:s.open.reduce((a,p)=>a+(p.value||0),0),trades:tc.length+s.open.length,status,series:s.series,ok,idle:!isOpen,closedN:s.closed.length}}
};
const R3NAME={SSO:'S&P 500 2x',QLD:'Nasdaq-100 2x',MNQ:'Micro Nasdaq future',QQQ:'signal feed'};
/* desk.html L1196-1226 */
/* ---------- strategy-search paper book (s) ----------
   Source: box pusher -> relay POST /push-ss -> GET ss/state = {ts,up,err,state_at,loop_age_s,state:{equity,start,cash,positions,components,next,...},equity:[{ts,equity}]}.
   Entry prices + closed trades come from the Live Trades feed (trades/state) because the desk only reports current positions. */
const SS={
 NAME:{C1_crypto_xsmom:'Crypto momentum',F03_xsmom_stock:'Stock momentum',F04_xsrev_stock:'Stock reversal',F01_xsmom_etf:'ETF momentum',F06_tstrend_multi:'Trend following',F13_riskparity:'Risk parity',F14_voltarget:'Volatility target'},
 INFO:{C1_crypto_xsmom:'Buys the strongest crypto coins each day',F03_xsmom_stock:'Buys big stocks that have been rising',F04_xsrev_stock:'Buys big stocks that dropped lately',F01_xsmom_etf:'Holds the strongest ETF of the month',F06_tstrend_multi:'Follows trends across stocks, bonds, gold',F13_riskparity:'Balances risk across asset classes',F14_voltarget:'Scales exposure to keep volatility steady'},
 etAt:s=>{const m=String(s||'').match(/(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})\s*ET/);return m?R3.etTs(m[1],+m[2],+m[3]):null},
 desk(j){const st=j&&j.state;if(!st||st.equity==null)return null;const num=R3.num,now=Date.now()/1000,today=etDate();
  let series=(Array.isArray(j.equity)?j.equity:[]).map(p=>[R3.isoT(p.ts),num(p.equity)]).filter(p=>p[0]&&p[1]!=null).sort((a,b)=>a[0]-b[0]);
  const start=num(st.start)!=null?num(st.start):2000;let ds=start;for(let i=series.length-1;i>=0;i--)if(etDate(series[i][0])<today){ds=series[i][1];break}
  series=series.filter(p=>etDate(p[0])===today);const eq=num(st.equity);
  const doc=TF.doc||{},hold={};for(const h of doc.holdings||[])if(h.desk==='s')hold[h.ref]=h;
  const sleeveOf={};for(const[sl,ws]of Object.entries(st.components||{}))for(const[sym,w]of Object.entries(ws||{}))(sleeveOf[sym]=sleeveOf[sym]||[]).push([sl,+w||0]);
  const open=Object.entries(st.positions||{}).map(([sym,p])=>{const q=num(p.qty),mk=num(p.px),h=hold[sym],avg=h&&h.entry_n!=null?+h.entry_n:null;
   return{id:'o'+sym,sym,side:q<0?'SHORT':'LONG',qty:Math.abs(q||0),entry:avg,mark:mk,upnl:avg!=null&&mk!=null?(mk-avg)*q:(h&&h.unreal!=null?+h.unreal:null),value:num(p.usd)!=null?Math.abs(num(p.usd)):(mk!=null&&q?Math.abs(mk*q):null),opened:h&&h.t||null,
    sleeves:(sleeveOf[sym]||[]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}}).filter(p=>p.qty>1e-9);
  const closed=(doc.events||[]).filter(e=>e.desk==='s'&&e.pnl!=null).map(e=>({id:e.id,sym:e.sym,side:e.act==='Covered'?'SHORT':'LONG',qty:e.qty_n,entry:null,exit:e.px_n,pnl:+e.pnl,reason:'',t:e.t,opened:null})).sort((a,b)=>a.t-b.t);
  const nx=st.next||{},ev=[];const e1=SS.etAt(nx.equity_rebalance),e2=SS.etAt(nx.crypto_rebalance);
  if(e1)ev.push({ts:e1,label:'Stock + ETF rebalance',short:'Equities'});if(e2)ev.push({ts:e2,label:'Crypto rebalance',short:'Crypto'});ev.sort((a,b)=>a.ts-b.ts);
  const lastFill=(doc.events||[]).filter(e=>e.desk==='s').reduce((m,e)=>Math.max(m,e.t),0);
  return{key:'s',isB:true,isS:true,label:st.label||'',start,eq,eqRaw:eq,ds,pnl:eq!=null?eq-ds:null,cash:num(st.cash),open,closed,fills:[],series,ts:Date.parse(st.ts)/1000||num(j.ts)||now,
   up:j.up!==false,err:j.err,stateAt:num(j.state_at),loopAge:num(j.loop_age_s),errors:Array.isArray(st.errors)?st.errors:[],ver:st.version,mode:st.mode,data:{},next:nx,events:ev,sess:today,mk0:null,mk1:null,
   targets:null,last:null,raw:st,prob:false,comps:st.components||{},expo:st.exposure_per_dollar||{},gross:num(st.gross_exposure),lastFill,pushTs:num(j.ts)||now}},
 metrics(s){if(!s)return null;const now=Date.now()/1000,age=now-s.pushTs,td=etDate();
  const W=s.closed.filter(c=>c.pnl>=0.005&&etDate(c.t)===td).length,Lc=s.closed.filter(c=>c.pnl<=-0.005&&etDate(c.t)===td).length;const ne=R3.nextEvt(s);let status;
  const busy=now-s.lastFill<900;
  if(age>120)status=['bad','STALE '+dur(age)];else if(!s.up)status=['bad','DESK OFFLINE'];else if(s.loopAge!=null&&s.loopAge>180)status=['bad','STALLED '+dur(s.loopAge)];
  else if(busy)status=['live','LIVE · REBALANCING'];else status=['wait',ne?'ARMED · '+(etDate(ne.ts)===td?hmET(ne.ts).replace(' ET',''):fWD.format(new Date(ne.ts*1000))):'ARMED'];
  const ok=age<=120&&s.up&&!(s.loopAge!=null&&s.loopAge>180);
  return{eq:s.eq,today:s.pnl,start:s.ds,win:W+Lc?W/(W+Lc):null,w:W,l:Lc,wl:W+'W / '+Lc+'L',open:s.open.length,risk:s.open.reduce((a,p)=>a+(p.value||0),0),trades:s.closed.filter(c=>etDate(c.t)===td).length+s.open.length,status,series:s.series,ok,idle:!busy,closedN:s.closed.length}}
};
/* desk.html L1249-1276 */
/* ---------- bot team (x) ----------
   Source: box pusher_team.py -> relay POST /push-team -> GET team/state = {ts,up,err,state_at,seen,state:<norm_team doc>}.
   A real $1,000 paper life (X1 first-hour / X3 FOMC-day 0DTE + ETF sleeves). Counts in the totals like any other desk.
   Trades come from the Live Trades feed (trades/state, desk 'x'); open positions + the equity curve come from the team's own state. */
const TEAM={
 STRAT:{X1:'First-hour move',X3:'FOMC day',NAM:'Nasdaq noise-area',RP:'Risk parity',RSI2:'RSI-2 dip',TOM:'Turn of month',VT:'Volatility target',TREND:'Trend',EMOM:'ETF momentum',CMOM:'Crypto momentum'},
 INFO:{X1:'Trades the first-hour move in SPY/QQQ 0DTE options',X3:'Trades the 2 PM FOMC announcement move with 0DTE options'},
 desk(j){const st=j&&j.state;if(!st||!st.account)return null;const num=R3.num,isoT=R3.isoT,now=Date.now()/1000,today=etDate(),a=st.account;
  const start=num(a.life_start)!=null?num(a.life_start):500,eq=num(a.equity),ds=num(a.day_start_equity)!=null?num(a.day_start_equity):start;
  const doc=TF.doc||{},hold={};for(const h of doc.holdings||[])if(h.desk==='x')hold[h.ref]=h;
  const open=(Array.isArray(st.positions)?st.positions:[]).filter(p=>p&&typeof p==='object'&&p.symbol).map(p=>{const ref=p.strategy+'|'+p.symbol,h=hold[ref],q=num(p.qty)||0;return{id:'o'+ref,ref,strat:String(p.strategy||'?'),sym:h?h.sym:p.symbol,name:h?h.name:'',side:q<0?'SHORT':'LONG',qty:Math.abs(q),qtyTxt:h?h.qty:String(Math.abs(q)),entry:num(p.avg_px),mark:num(p.last_px),upnl:num(p.upl),value:num(p.value)!=null?Math.abs(num(p.value)):null,opened:isoT(p.opened)||(h&&h.t)||null}});
  let closed=(doc.events||[]).filter(e=>e&&e.desk==='x'&&e.pnl!=null).map(e=>({id:e.id,sym:e.sym,name:e.name,side:e.act==='Covered'?'SHORT':'LONG',qtyTxt:e.qty,entry:null,exit:e.px_n!=null?e.px_n:null,pnl:+e.pnl,reason:e.note||'',t:e.t,strat:e.strat||''})).sort((a,b)=>a.t-b.t);
  if(!closed.length&&!doc.events)closed=(st.today_trades||[]).filter(t=>t.pnl!=null).map((t,i)=>({id:'tt'+i,sym:t.symbol,name:'',side:/sell/i.test(t.side)?'LONG':'SHORT',qtyTxt:String(t.qty||''),entry:null,exit:num(t.price),pnl:+t.pnl,reason:t.reason||t.text||'',t:isoT(t.ts||t.time)||now,strat:t.strategy||''}));
  const series=(Array.isArray(st.curve)?st.curve:[]).filter(p=>Array.isArray(p)).map(p=>[isoT(p[0]),num(p[1])]).filter(p=>p[0]&&p[1]!=null).filter(p=>etDate(p[0])===today);
  const events=(Array.isArray(st.next)?st.next:[]).filter(n=>n&&n.at).map(n=>({ts:n.at,label:n.job,short:n.job})).sort((a,b)=>a.ts-b.ts);
  const lastFill=(doc.events||[]).filter(e=>e.desk==='x').reduce((m,e)=>Math.max(m,e.t),0);
  return{key:'x',isX:true,isB:true,label:'',start,eq,eqRaw:eq,ds,pnl:eq!=null?eq-ds:null,cash:num(a.cash),open,closed,fills:[],series,ts:num(st.ts)||now,up:j.up!==false,err:j.err,stateAt:num(j.state_at),ver:st.version,mode:st.mode,
   life:st.life||{},lives:st.lives||{},shield:st.shield||{},roles:Object.fromEntries(Object.entries(st.roles&&typeof st.roles==='object'?st.roles:{}).filter(e=>e[1]&&typeof e[1]==='object')),registry:Array.isArray(st.registry)?st.registry:[],journal:st.journal||[],alerts:st.alerts||[],errors:st.errors||[],marketOpen:!!st.market_open,goal:num(a.goal),prog:num(a.progress_to_goal_pct),peak:num(a.life_peak),ret:num(a.life_return_pct),
   events,sess:today,data:{},next:events,mk0:null,mk1:null,targets:null,last:null,raw:st,prob:false,lastFill,pushTs:num(j.ts)||now}},
 metrics(s){if(!s)return null;const now=Date.now()/1000,age=now-s.pushTs,td=etDate();
  const cl=s.closed.filter(c=>etDate(c.t)===td),W=cl.filter(c=>c.pnl>=.005).length,Lc=cl.filter(c=>c.pnl<=-.005).length,ne=R3.nextEvt(s);
  const halted=/halt|stop|lock|trip|block|cool|dead/i.test(String(s.shield.status||'')),roleErr=Object.values(s.roles||{}).some(r=>r&&r.err);let status;
  if(age>120)status=['bad','STALE '+dur(age)];else if(!s.up)status=['bad','DESK OFFLINE'];else if(halted)status=['bad','SHIELD · '+String(s.shield.status).toUpperCase()];else if(roleErr)status=['bad','ROLE ERROR'];
  else if(s.open.length)status=['live','LIVE · '+s.open.length+' OPEN'];else if(s.marketOpen)status=['live','LIVE · WATCHING'];
  else status=['wait','ARMED'+(ne?' · '+(etDate(ne.ts)===td?hmET(ne.ts).replace(' ET',''):fWD.format(new Date(ne.ts*1000))):'')];
  const ok=age<=120&&s.up&&!halted&&!roleErr;
  return{eq:s.eq,today:s.pnl,start:s.ds,win:W+Lc?W/(W+Lc):null,w:W,l:Lc,wl:W+'W / '+Lc+'L',open:s.open.length,risk:s.open.reduce((a,p)=>a+(p.value||0),0),trades:cl.length+s.open.length,status,series:s.series,ok,idle:!s.open.length,closedN:s.closed.length}}
};
/* desk.html L1293-1305 */
/* ---------- master bot (m): a virtual meta-allocator, shown as an allocation panel; not counted in totals ----------
   Source: pusher_master.py -> /push-master -> GET master/state = {ts,up,err,seen,state:<norm_master doc>} (state null while the bot is not running). */
const MAS={
 desk(j){if(!j||typeof j!=='object')return null;const num=R3.num,now=Date.now()/1000,st=j.state,today=etDate();
  const base={key:'m',isM:true,virtual:1,up:j.up!==false&&!!st,err:j.err,seen:!!j.seen,pushTs:num(j.ts)||now,sess:today,events:[],next:[],open:[],closed:[],fills:[],series:[],alloc:[],notes:[],data:{}};
  if(!st||typeof st!=='object')return Object.assign(base,{stub:true,eq:null,start:null,pnl:null,cashW:null,ts:now});
  const series=(Array.isArray(st.curve)?st.curve:[]).filter(p=>Array.isArray(p)).map(p=>[R3.isoT(p[0]),num(p[1])]).filter(p=>p[0]&&p[1]!=null).filter(p=>etDate(p[0])===today);
  const all=(Array.isArray(st.alloc)?st.alloc:[]).filter(a=>a&&typeof a==='object'&&num(a.w)!=null),cashA=all.find(a=>String(a.key).toLowerCase()==='cash');
  return Object.assign(base,{eq:num(st.equity),start:num(st.start),pnl:num(st.day_pnl),cashW:num(st.cash_w)!=null?num(st.cash_w):cashA?cashA.w:null,alloc:all.filter(x=>x!==cashA),notes:(Array.isArray(st.notes)?st.notes:[]).filter(n=>typeof n==='string'),series,mode:st.mode,status:st.status,ver:st.version,ts:num(st.ts)||now,nextTxt:st.next,fullCurve:st.curve||[]})},
 metrics(s){if(!s)return null;const now=Date.now()/1000,age=now-s.pushTs;let status;
  if(s.stub)status=['wait',s.seen?'MASTER OFFLINE':'NOT STARTED YET'];else if(age>120)status=['bad','STALE '+dur(age)];else if(!s.up)status=['bad','MASTER OFFLINE'];else status=['live','LIVE · '+s.alloc.length+' SLEEVES'];
  return{eq:s.eq,today:s.pnl,start:s.start,win:null,w:0,l:0,wl:'',open:0,risk:0,trades:0,status,series:s.series,ok:!s.stub&&age<=120&&s.up,idle:true,closedN:0,optional:true,virtual:true}}
};
/* desk.html L1312-1322 */
/* ---------- 1,000-strategy tournament (t): a leaderboard panel; only a compact summary ever reaches the page ----------
   Source: pusher_tournament.py -> /push-tournament -> GET tournament/state = {ts,up,err,seen,state:<norm_tournament doc>}. */
const TOUR={
 desk(j){if(!j||typeof j!=='object')return null;const num=R3.num,now=Date.now()/1000,st=j.state;
  const base={key:'t',isT:true,virtual:1,up:j.up!==false&&!!st,err:j.err,seen:!!j.seen,pushTs:num(j.ts)||now,sess:etDate(),events:[],next:[],open:[],closed:[],fills:[],series:[],data:{},ts:now};
  if(!st||typeof st!=='object')return Object.assign(base,{stub:true,leaders:[],start:500,days:30});
  return Object.assign(base,{leaders:(Array.isArray(st.leaders)?st.leaders:[]).filter(l=>l&&typeof l==='object'&&num(l.balance)!=null),start:num(st.start)!=null?num(st.start):500,day:num(st.day),days:num(st.days)||30,n:num(st.n),above:num(st.above),busts:num(st.busts),median:num(st.median),best:num(st.best),worst:num(st.worst),top3:st.top3||[],status:String(st.status||''),startDate:st.start_date||null,mode:st.mode,ts:num(st.ts)||now})},
 metrics(s){if(!s)return null;const age=Date.now()/1000-s.pushTs;let status;
  if(s.stub)status=['wait',s.seen?'TOURNAMENT OFFLINE':'NOT STARTED YET'];else if(age>120)status=['bad','STALE '+dur(age)];else if(!s.up)status=['bad','TOURNAMENT OFFLINE'];else if(s.status==='pre-start')status=['wait','STARTS '+(s.startDate?new Date(s.startDate+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}).toUpperCase():'SOON')];else if(s.status==='finished')status=['wait','FINISHED · DAY '+s.days];else status=['live','DAY '+(s.day!=null?s.day:'?')+' OF '+s.days];
  return{eq:s.stub?null:s.best,today:null,start:s.start,win:null,w:0,l:0,wl:'',open:0,risk:0,trades:0,status,series:[],ok:!s.stub&&age<=120&&s.up,idle:true,closedN:0,optional:true,virtual:true}}
};
/* desk.html L1328-1340 */
/* ---------- DESK300 (d): $500 -> $300/day paper desk. A panel desk (not in the combined totals). Source: pusher_desk300.py -> /push-desk300 -> GET desk300/state ---------- */
const DSK={
 desk(j){if(!j||typeof j!=='object')return null;const num=R3.num,now=Date.now()/1000,st=j.state;
  const base={key:'d',isD:true,virtual:1,up:j.up!==false&&!!st,err:j.err,seen:!!j.seen,pushTs:num(j.ts)||now,sess:etDate(),events:[],next:[],open:[],closed:[],fills:[],series:[],data:{},ts:now};
  if(!st||typeof st!=='object')return Object.assign(base,{stub:true,eq:null,start:500,goal:300,avg20:0,daily:[],pos:[],bt:{}});
  const ser=(Array.isArray(st.curve)?st.curve:[]).filter(p=>Array.isArray(p)).map(p=>[R3.isoT(p[0]),num(p[1])]).filter(p=>p[0]&&p[1]!=null);
  return Object.assign(base,{eq:num(st.equity),start:num(st.start)!=null?num(st.start):500,goal:num(st.goal)||300,avg20:num(st.avg20)||0,avgLife:num(st.avg_life)||0,pct:num(st.goal_pct)||0,daysIn:num(st.days_in_life)||0,life:num(st.life)||1,livesN:num(st.lives_n)||1,busts:num(st.busts)||0,
   today:num(st.today_pnl)||0,contracts:num(st.contracts)||0,alloc:st.alloc||null,daysTo:st.days_to,needBt:num(st.need_bt),needLive:num(st.need_live),sizing:st.sizing||'',phase:st.phase,window:num(st.window)||20,
   daily:Array.isArray(st.daily)?st.daily:[],pos:Array.isArray(st.positions)?st.positions:[],bt:st.backtest||{},lives:Array.isArray(st.lives)?st.lives:[],series:ser,busted:!!st.busted_today,ts:num(st.ts)||now})},
 metrics(s){if(!s)return null;const age=Date.now()/1000-s.pushTs;let status;
  if(s.stub)status=['wait',s.seen?'DESK300 OFFLINE':'NOT STARTED YET'];else if(age>120)status=['bad','STALE '+dur(age)];else if(!s.up)status=['bad','DESK300 OFFLINE'];else if(s.phase==='pre-start')status=['wait','STARTS DEC 9'];else status=['live','LIVE · LIFE #'+s.life];
  return{eq:s.stub?null:s.eq,today:s.stub?null:s.today,start:s.start,win:null,w:0,l:0,wl:'',open:s.stub?0:s.pos.length,risk:0,trades:0,status,series:s.series,ok:!s.stub&&age<=120&&s.up,idle:true,closedN:0,optional:true,virtual:true}}
};
/* desk.html L1360-1373 */
/* ---------- POWELL (w): $5,000 PAPER account following one pre-declared 10am rejection-block rule on MNQ (risk-sized), plus the 1-lot rule lab.
   Panel desk (not in the combined totals). Source: /workspace/futures-desk/powell-live -> r3push/pusher_powell.py -> /push-powell -> GET powell/state ---------- */
const POW={
 desk(j){if(!j||typeof j!=='object')return null;const num=R3.num,now=Date.now()/1000,st=j.state;
  const base={key:'w',virtual:1,up:j.up!==false&&!!st,err:j.err,seen:!!j.seen,pushTs:num(j.ts)||now,sess:etDate(),events:[],next:[],open:[],closed:[],fills:[],series:[],data:{},ts:now};
  if(!st||typeof st!=='object')return Object.assign(base,{stub:true,eq:null,start:5000});
  const ser=(Array.isArray(st.curve)?st.curve:[]).filter(p=>Array.isArray(p)).map(p=>[R3.isoT(p[0]),num(p[1])]).filter(p=>p[0]&&p[1]!=null);
  const arr=v=>Array.isArray(v)?v:[];
  return Object.assign(base,{eq:num(st.equity_live)!=null?num(st.equity_live):num(st.equity),eqReal:num(st.equity),start:num(st.start)||5000,today:num(st.today_pnl)||0,trades:num(st.trades)||0,wins:num(st.wins)||0,losses:num(st.losses)||0,
   rule:st.rule||'',sizing:st.sizing||{},openPos:st.open&&typeof st.open==='object'?st.open:null,ledger:arr(st.ledger),lv:st.levels||{},vix:num(st.vix),news:arr(st.news),cands:arr(st.candidates),vars:arr(st.variants),sc:st.scorecard||{},phase:st.phase||'',day:st.day,series:ser,ts:num(st.ts)||now})},
 metrics(s){if(!s)return null;const age=Date.now()/1000-s.pushTs;let status;
  if(s.stub)status=['wait',s.seen?'POWELL OFFLINE':'NOT STARTED YET'];else if(age>120)status=['bad','STALE '+dur(age)];else if(!s.up)status=['bad','LEARNER OFFLINE'];else status=['live','PAPER · '+(s.phase||'live').toUpperCase()];
  return{eq:s.stub?null:s.eq,today:s.stub?null:s.today,start:s.start,win:null,w:s.wins||0,l:s.losses||0,wl:'',open:s.stub?0:(s.openPos?1:0),risk:0,trades:s.trades||0,status,series:s.series,ok:!s.stub&&age<=120&&s.up,idle:true,closedN:s.trades||0,optional:true,virtual:true}}
};
/* desk.html L1415-1424 */
const FEEDN={k:'Kalshi',p:'Perps',o:'Options',b:'Daily Book',n:'Momentum',s:'Strategy',x:'Bot team',m:'Master',t:'Tournament',d:'Desk300',w:'Powell paper'},CHIPN={m:'Master bot',t:'Tournament top 3',w:'Powell 10am (paper)'};
const FEED_LIVE={
 k:h=>{const s=S.k;if(!s)return null;const p=(s.positions||[]).find(x=>x.tk+'|'+String(x.side).toLowerCase()===h.ref);return p?(p.pnl_net!=null?p.pnl_net:p.pnl):null},
 p:h=>{const s=S.p;if(!s)return null;const p=(s.open||[]).find(x=>String(x.id)===h.ref);return p?p.upnl:null},
 o:h=>{const s=S.o;if(!s)return null;const p=(s.open||[]).find(x=>String(x.id)===h.ref);return p?p.upnl:null},
 b:h=>{const s=S.b;const p=s&&s.open.find(x=>x.sym===h.ref);return p?p.upnl:null},
 n:h=>{const s=S.n;const p=s&&s.open[0];return p?p.upnl:null},
 s:h=>{const s=S.s;const p=s&&s.open.find(x=>x.sym===h.ref);return p?p.upnl:null},
 x:h=>{const s=S.x;const p=s&&s.open.find(q=>q.ref===h.ref);return p?p.upnl:null}};
const TF={doc:null,at:0,filter:LS.get('dc2_tf','all'),seen:null,sig:'',more:0,etag:''};
/* desk.html L1541-1541 */
function etDate(t){return fDate.format(new Date((t||Date.now()/1000)*1000))}
/* ---------- transport ---------- */
const ETAGS={};
/* last-known snapshot cache (2026-12-10 outage fix). The relay keeps feeds in memory only, so a relay restart (deploy, or Render's free tier
   spinning it down while the box is paused) or a network gap used to leave the page with nothing and it rendered "0 of 3 desks, $0.00".
   Now every good feed doc is saved in localStorage; when a feed fails, returns {} (relay just restarted) or the page boots without data,
   the last known doc is used instead, and the page shows a "STALE SINCE h:mm" / "RECONNECTING" badge (NET below) until fresh data flows. */
const LC_PRE='olc1_',LC_AT={},LC_USED={};
const NET={okAt:0,failAt:0,fails:0,newest:0,empty:false,booted:Date.now()};
function lcPut(name,j){const now=Date.now();if(now-(LC_AT[name]||0)<15000)return;LC_AT[name]=now;try{const s=JSON.stringify(j);if(s.length<600000)localStorage.setItem(LC_PRE+name,s)}catch(e){}}
function lcGet(name){try{const j=JSON.parse(localStorage.getItem(LC_PRE+name)||'null');return j&&typeof j==='object'&&Object.keys(j).length&&(!j.ts||Date.now()/1000-j.ts<4*86400)?j:null}catch(e){return null}}
function seenTs(j){const t=Number(j&&j.ts);if(t>NET.newest&&t<Date.now()/1000+600)NET.newest=t}
function fromCache(name){if(LC_USED[name])return null;const j=lcGet(name);if(!j)return null;LC_USED[name]=1;seenTs(j);return j}
function netOk(){NET.okAt=Date.now();NET.fails=0;NET.empty=false;badge()}
function netFail(){NET.failAt=Date.now();NET.fails++;badge()}
async function pollFeed(name){const h={};if(ETAGS[name])h['If-None-Match']=ETAGS[name];let r;
 try{r=await fetch(name+'/state',{cache:'no-store',headers:h})}catch(e){netFail();return fromCache(name)}
 if(r.status===304){netOk();return null}
 if(!r.ok){netFail();return fromCache(name)}
 const et=r.headers.get('ETag');let j;try{j=await r.json()}catch(e){netFail();return fromCache(name)}
 if(!j||typeof j!=='object'||!Object.keys(j).length){NET.okAt=Date.now();NET.empty=true;badge();return fromCache(name)}   /* relay restarted, box hasn't re-pushed yet */
 if(et)ETAGS[name]=et;LC_USED[name]=1;netOk();seenTs(j);lcPut(name,j);return j}
/* the badge: data is "stale" when the newest feed doc is over 2.5 minutes old; "reconnecting" when the relay can't be reached at all */
function fresh(){const now=Date.now()/1000,age=NET.newest?now-NET.newest:1e9,down=NET.fails>=2&&(!NET.okAt||Date.now()-NET.okAt>12000);
 return{age,stale:age>150,down,since:NET.newest?NET.newest*1000:0,none:!NET.newest}}
function hmMs(ms){try{return new Date(ms).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
let BADGE=null;
function badge(){try{if(!document.body)return;const f=fresh(),boot=Date.now()-NET.booted<4000;
 if(!BADGE){BADGE=document.createElement('div');BADGE.id='olstale';BADGE.setAttribute('role','status');
  const st=document.createElement('style');st.textContent='#olstale{position:fixed;z-index:2147483603;left:50%;transform:translateX(-50%);top:max(8px,env(safe-area-inset-top));display:none;align-items:center;gap:7px;padding:5px 12px;border-radius:14px;border:1px solid rgba(255,190,120,.35);background:rgba(20,12,4,.86);color:#ffd6a0;font:700 10px/1.2 Manrope,Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);pointer-events:none;white-space:nowrap}#olstale.on{display:flex}@media (max-width:760px){#olstale{top:auto;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 92px);padding:4px 10px;font-size:9px}}#olstale i{width:7px;height:7px;border-radius:50%;background:#ffb060;box-shadow:0 0 8px rgba(255,170,90,.9);animation:olsp 1.6s ease-in-out infinite}@keyframes olsp{0%,100%{opacity:.4}50%{opacity:1}}';
  document.head.appendChild(st);document.body.appendChild(BADGE)}
 let t='';if(f.down)t=f.none?'Reconnecting to the desks\u2026':'Reconnecting \u00b7 last data '+hmMs(f.since);
 else if(f.none&&!boot)t='Waiting for the desks\u2026';else if(f.stale&&!f.none)t='Stale since '+hmMs(f.since)+' \u00b7 reconnecting';
 BADGE.innerHTML=t?'<i></i>'+t:'';BADGE.classList.toggle('on',!!t);document.documentElement.classList.toggle('ol-stale',!!t)}catch(e){}}
setInterval(badge,5000);
const subs=[];let pend=0;function upd(){if(pend)return;pend=setTimeout(()=>{pend=0;compute();subs.forEach(f=>{try{f()}catch(e){console.error(e)}})},120)}
let SSDOC=null,TEAMDOC=null,PERS=null;
function refreshX(){if(!TEAMDOC)return;const d=TEAM.desk(TEAMDOC);if(d){S.x=d;upd()}}
function refreshS(){if(!SSDOC)return;const d=SS.desk(SSDOC);if(d){S.s=d;upd()}}
async function pollP(){try{const j=await pollFeed('perps');if(j&&Object.keys(j).length){S.p=j;upd()}}catch(e){}}
async function pollR3(){try{const j=await pollFeed('r3');if(!j||!j.state)return;const d=R3.desk(j,'book');if(d){S.b=d;upd()}}catch(e){console.error(e)}}
async function pollSS(){try{const j=await pollFeed('ss');if(j&&j.state){SSDOC=j;refreshS()}}catch(e){console.error(e)}}
async function pollTeam(){try{const j=await pollFeed('team');if(j&&j.state){TEAMDOC=j;refreshX()}}catch(e){console.error(e)}}
async function pollVirtual(k,name,mod){try{const j=await pollFeed(name);if(j&&typeof j==='object'&&Object.keys(j).length){const d=mod.desk(j);if(d){S[k]=d;upd()}}else if(!S[k]){S[k]=mod.desk({up:false,seen:false,state:null});upd()}}catch(e){if(!S[k]){S[k]=mod.desk({up:false,seen:false,state:null});upd()}}}
async function pollTrades(){try{const j=await pollFeed('trades');if(j&&Array.isArray(j.events)){TF.doc=j;TF.at=Date.now();refreshX();refreshS();upd()}}catch(e){console.error(e)}}
async function pollPersonal(){try{const j=await pollFeed('personal');if(j&&(j.today||j.week)){PERS=j;upd()}}catch(e){}}
const VIRT=()=>[pollVirtual('m','master',MAS),pollVirtual('t','tournament',TOUR),pollVirtual('d','desk300',DSK),pollVirtual('w','powell',POW)];
/* ---------- registry (gold/black theme; Powell is champagne) ---------- */
const REG={
 p:{name:'Kalshi Perps',sub:'Index & metal perpetuals',planet:'jupiter',acc:'#f1d9a6'},
 w:{name:'Powell 10am',sub:'$5k MNQ account · 10am rejection block',planet:'mars',acc:'#e8c9a0'},
 d:{name:'Desk300',sub:'$500 → $300/day goal · MNQ + legs',planet:'venus',acc:'#f0cf9a'},
 b:{name:'Edge Book',sub:'Daily edge book on SSO / QLD 2x',planet:'mercury',acc:'#efe1c4'},
 s:{name:'Strategy Book',sub:'Strategy-search sleeves',planet:'moon',acc:'#e9d3a2'},
 x:{name:'Bot Team',sub:'0DTE lives · $30k moonshot',planet:'saturn',acc:'#e6c9b0'},
 m:{name:'Master Bot',sub:'Meta-allocator across desks',planet:'earth',acc:'#f3e3c1'},
 t:{name:'Tournament',sub:'1,000 strategies · 30 days',planet:'sun',acc:'#efd9ae'},
 me:{name:'Personal',sub:'ARES training plan',planet:'moon',acc:'#e3d3bd',module:true},
 f:{name:'Finances',sub:'Read-only · private',planet:'earth',acc:'#e9cf8f',module:true}};
const ORDER=['p','w','d','b','s','x','m','t'];
const ALIAS={perps:'p',kalshi:'p','kalshi-perps':'p',powell:'w',powell10am:'w',desk300:'d',edge:'b',edgebook:'b',book:'b',r3:'b',strategy:'s',strategybook:'s',ss:'s',team:'x',botteam:'x',bots:'x',master:'m',masterbot:'m',tournament:'t',tour:'t',personal:'me',ares:'me',finance:'f',finances:'f'};
function deskKey(raw){raw=String(raw||'').toLowerCase().replace(/[^a-z0-9-]/g,'');return REG[raw]?raw:ALIAS[raw]||null}
/* life-start balance (for "since start" and the month-to-date goal) */
function lifeStart(k){const s=S[k];if(!s)return null;const n=R3.num;
 if(k==='p')return n(s.start_equity);if(k==='s')return n(((SSDOC||{}).state||{}).start);if(k==='x')return n((((TEAMDOC||{}).state||{}).account||{}).life_start);
 if(k==='b')return n(s.start);return n(s.start)}
const MTDK=['p','w','d','s','m'];   // the 5 desks that started this month with a fixed start balance
function compute(){M={p:mP(S.p),b:R3.metrics(S.b),s:SS.metrics(S.s),x:TEAM.metrics(S.x),m:MAS.metrics(S.m),t:TOUR.metrics(S.t),d:DSK.metrics(S.d),w:POW.metrics(S.w)};LIVE.M=M;LIVE.ready=ORDER.filter(k=>M[k]).length>=5}
function home(){const rows=[];let teq=0,tpl=0,ttr=0,n=0,ok=0;
 for(const k of ORDER){const m=M[k];if(!m)continue;if(k==='t')continue;rows.push({k,name:REG[k].name,sub:REG[k].sub,eq:m.eq||0,pl:m.today||0,st:(m.status||[])[1]||'',ok:m.ok});teq+=m.eq||0;tpl+=m.today||0;ttr+=m.trades||0;n++;if(m.ok)ok++}
 const parts=MTDK.map(k=>{const m=M[k],ls=lifeStart(k);return m&&m.eq!=null&&ls!=null?[REG[k].name,m.eq-ls]:null}).filter(Boolean);
 const t=S.t&&!S.t.stub?S.t:null;
 return{rows,teq,tpl,ttr,n,ok,mtd:parts.reduce((a,p)=>a+p[1],0),mtdParts:parts,tour:t?{day:t.day||1,days:t.days||30,n:t.n||1000,best:t.best,above:t.above,busts:t.busts}:null}}
/* ---------- per-desk view model for the OLYMPUS desk interior ---------- */
const m$=(v,d)=>v==null||isNaN(v)?'—':'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
const s$=(v,d)=>v==null||isNaN(v)?'—':Math.abs(v)<.005?m$(0,d):(v>=0?'+':'−')+m$(v,d);
const c$=v=>v==null||isNaN(v)?'—':(v<0?'−':'')+m$(v);const pc=(v,d)=>v==null||isNaN(v)?'—':(+v).toFixed(d==null?1:d)+'%';
const hm=ts=>ts?fHM.format(new Date(ts*1000)):'';
const day=ts=>ts?new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short'}).format(new Date(ts*1000)):'';
function evText(e){const v=e.act||'';let px=e.px?' at '+e.px:'';if(!px&&e.desk==='w'&&/Closed/.test(v)&&S.w&&S.w.ledger&&S.w.ledger.length){const L=S.w.ledger[S.w.ledger.length-1];px=' at '+(L.side==='SELL'?L.entry-L.pts:L.entry+L.pts).toLocaleString('en-US',{maximumFractionDigits:2})}return (v+' '+(e.sym||'')+(e.side&&/Closed/.test(v)?' '+String(e.side).toLowerCase():'')+px).trim()}
function feedOf(k){const ev=((TF.doc||{}).events||[]).filter(e=>e.desk===k&&(k!=='w'||/^wA/.test(e.id||''))).sort((a,b)=>b.t-a.t);
 return ev.map(e=>({t:e.t,text:evText(e),sub:[hm(e.t),e.qty,e.note].filter(Boolean).join(' · '),pnl:e.pnl==null?null:+e.pnl}))}
function holdOf(k){return((TF.doc||{}).holdings||[]).filter(h=>h.desk===k).map(h=>({t1:(h.sym||'')+' '+String(h.side||'').toLowerCase(),t2:[h.qty,h.t?'since '+hm(h.t):''].filter(Boolean).join(' · '),r:h.entry||'',u:h.unreal}))}
function view(k){k=deskKey(k)||'p';const R=REG[k],s=S[k],m=M[k];
 const v={key:k,name:R.name,sub:R.sub,acc:R.acc,planet:R.planet,module:!!R.module,ok:!!(m&&m.ok),status:m&&m.status?m.status[1]:'WAITING FOR FEED'};
 if(k==='f'){v.status='PRIVATE · READ-ONLY';v.ok=true;return Object.assign(v,{hero:null,stats:[['Connection','Read-only'],['Shared here','Nothing'],['Where','JARVIS on the box'],['Mode','Private']],sats:[],positions:[],feed:[],cards:[],
   brief:['Your finances stay private, sir. The shared dashboard link never shows balances, transactions or account numbers.','Ask me on the box for a spending summary; I read the connection read-only.']})}
 if(k==='me'){v.status=PERS?'ARES PLAN · TODAY':'WAITING FOR PLAN';v.ok=!!PERS;const P=PERS||{},td=P.today||{},wk=P.week||{};const sch=(td.schedule||[]).map(x=>[x.time||'',x.what||'']);
   return Object.assign(v,{hero:{label:'Today · '+(td.day||''),big:td.focus||(td.workout&&td.workout.name)||'Plan loading…',small:'ARES training plan'},
   stats:[['Workout',(td.workout||{}).name||'—'],['Exercises',String(((td.workout||{}).exercises||[]).length||'—')],['Week of',wk.week_of||'—'],['Updated',td.updated?new Date(td.updated).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:TZ}):'—']],
   sats:[],positions:sch.map(x=>({t1:x[0],t2:x[1],r:''})),feed:(td.reminders||[]).slice(0,4).map(r=>({text:typeof r==='string'?r:(r.text||r.what||''),sub:typeof r==='object'&&r.time?r.time:'',pnl:null})),
   cards:[{h:'Workout',sub:(td.workout||{}).name||'',rows:((td.workout||{}).exercises||[]).slice(0,6).map(x=>[typeof x==='string'?x:(x.name||x.ex||''),typeof x==='object'?(x.sets||x.scheme||x.reps||''):''])},
          {h:'This week',sub:wk.week_of?'week of '+wk.week_of:'',rows:(wk.days||[]).map(d=>[d.day+(d.is_today?' · today':''),d.status||''])},
          {h:'Recent lifts',sub:'',rows:(wk.lifts||[]).map(l=>[l.lift,l.result]).concat((wk.track||[]).map(t=>[t.event,t.time]))}],
   brief:[td.focus?'Today is '+td.focus+', sir.':'Your plan for today has not loaded yet, sir.',sch.length?'First up: '+sch[0][1]+' at '+sch[0][0]+'.':'' ].filter(Boolean)})}
 if(!s||!m){return Object.assign(v,{hero:null,stats:[],sats:[],positions:[],feed:feedOf(k).slice(0,6),cards:[],brief:['The '+R.name+' feed has not reported yet, sir. Real numbers appear the moment it does.']})}
 const ls=lifeStart(k),eq=k==='t'?(s.best!=null?s.best:null):m.eq,today=m.today,dayStart=m.start!=null?m.start:(eq!=null&&today!=null?eq-today:null);
 Object.assign(v,{eq,today,start:ls,dayStart,total:eq!=null&&ls!=null&&k!=='t'?eq-ls:null,trades:m.trades||0,wins:m.w||0,losses:m.l||0,series:(m.series||[]).filter(p=>p&&p[0]&&p[1]!=null)});
 v.feed=feedOf(k);v.positions=holdOf(k);v.cards=[];
 const F=v.feed.filter(f=>f.pnl!=null);
 if(k==='p'){const P=S.p,td=P.today||{},c=P.config||{},s4=P.s4||{};
   v.stats=[['Win rate',td.win_rate!=null?Math.round(td.win_rate)+'%':'—'],['Fees today',m$(td.fees)],['Margin',m$(P.margin_used,0)],['Next window',s4.next_session_ts?day(s4.next_session_ts)+' '+hm(s4.next_session_ts):'—']];
   v.positions=(P.open||[]).map(o=>({t1:o.coin+' '+String(o.side).toLowerCase(),t2:m$(o.margin)+' at '+o.lev+'x',r:'$'+px(o.entry),u:o.upnl})).concat(v.positions.filter(()=>!(P.open||[]).length));
   v.sats=[['pos','Positions',(P.open||[]).length+' open'],['tr','Trades',(td.n||0)+' today'],['rule','Rules',(c.max_pos?6:5)+' active'],['risk','Risk',(s4.risk_pct!=null?s4.risk_pct+'%':'—')+' / trade']];
   const dly={};for(const c2 of P.closed||[]){const d=new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short'}).format(new Date(c2.ts*1000));dly[d]=(dly[d]||0)+c2.pnl}
   v.daily=Object.entries(dly).slice(-5);}
 else if(k==='w'){const L=(s.ledger||[]).slice(-1)[0],lv=s.lv||{};
   v.stats=[['Result',(s.wins||0)+'W · '+(s.losses||0)+'L'],['Status',s.phase||'—'],['VIX',s.vix!=null?(+s.vix).toFixed(1):'—'],['Start',m$(s.start,0)]];
   v.sats=[['pos','Positions',s.openPos?'1 open':'flat'],['tr','Trades',(s.trades||0)+' today'],['rule','Rules','10 AM block'],['risk','Risk',L?L.risk_pct+'% used':'—']];
   if(L){const ex=L.side==='SELL'?L.entry-L.pts:L.entry+L.pts;v.trade={side:L.side,inst:L.inst,entry:L.entry,stop:L.stop,target:L.target,exit:ex,kind:L.exit_kind,exit_time:L.exit_time,pnl:L.pnl,risk:L.risk_usd,risk_pct:L.risk_pct,day:L.day}}
   if(s.openPos)v.positions=[{t1:(s.openPos.inst||'MNQ')+' '+String(s.openPos.side||'').toLowerCase(),t2:'entry '+px(s.openPos.entry),r:'',u:s.openPos.upnl}];else v.positions=[];
   v.feed=v.feed.filter(f=>!/^Powell V\d/.test(f.sub.split(' · ').slice(-1)[0]||'')||true);
   const lvl=[['Last',lv.last],['10:00 line',lv.line_10am],['9:30 open',lv.open_930],['Prev day high',lv.PDH],['Prev day low',lv.PDL],['High of day',lv.hod],['Low of day',lv.lod]].filter(x=>x[1]!=null);
   v.cards.push({h:'Key levels',sub:'MNQ',rows:lvl.map(x=>[x[0],Math.round(x[1]).toLocaleString('en-US')])});
   const vars=(s.vars||[]).filter(x=>x&&x.usd!=null).sort((a,b)=>b.usd-a.usd);if(vars.length)v.best={v:String(vars[0].v||'').replace(/^V\d+_/,''),usd:vars[0].usd,n:vars.length};}
 else if(k==='d'){const bt=(s.bt||{}).full||{};
   v.stats=[['Avg / day',s$(s.avg20)],['Goal',m$(s.goal,0)+'/day'],['Life','#'+(s.life||1)+' · day '+(s.daysIn||0)],['Contracts',String(s.contracts||0)]];
   v.sats=[['pos','Positions',(s.pos||[]).length+' open'],['tr','Today',s$(s.today)],['rule','Sizing','2x Kelly'],['risk','Busts',String(s.bustsN!=null?s.bustsN:(s.busts||0))]];
   v.positions=(s.pos||[]).map(p=>({t1:(p.sym||p.leg)+' '+String(p.side||'').toLowerCase(),t2:(p.leg||'')+' · '+(+p.qty).toFixed(2)+' '+(p.kind||''),r:'$'+px(p.entry),u:p.unreal}));
   v.cards.push({h:'Backtest odds',sub:'full model',rows:[['Hit goal in 30 days',pc(bt.p30*100)],['In 90 days',pc(bt.p90*100)],['In 365 days',pc(bt.p365*100)],['Bust risk',pc(bt.bust*100)]].filter(r=>r[1]!=='—')});}
 else if(k==='b'){const nx=R3.nextEvt(s);
   v.stats=[['Cash',c$(s.cash)],['Holdings',String(s.open.length)],['Next',nx?nx.short+' '+hm(nx.ts):'—'],['Mode',s.mode||'PAPER']];
   v.sats=[['pos','Holdings',s.open.length+' open'],['tr','Trades',m.trades+' today'],['rule','Signals','RSI2 · TOM · IBS'],['risk','Leverage','2x ETFs']];
   v.positions=s.open.map(p=>({t1:p.sym+' long',t2:(+p.qty).toFixed(3)+' sh'+(p.opened?' · since '+hm(p.opened):''),r:p.mark!=null?'$'+px(p.mark):'',u:p.upnl}));
   v.cards.push({h:'Holdings',sub:'marked to last price',rows:s.open.map(p=>[p.sym,m$(p.value)])});}
 else if(k==='s'){const ex=s.expo||{};const nx=R3.nextEvt(s);
   v.stats=[['Cash',c$(s.cash)],['Gross exposure',s.gross!=null?(s.gross*100).toFixed(0)+'%':'—'],['Positions',String(s.open.length)],['Next',nx?nx.short+' '+day(nx.ts)+' '+hm(nx.ts):'—']];
   v.sats=[['pos','Positions',s.open.length+' open'],['tr','Trades',m.trades+' today'],['rule','Sleeves',Object.keys(s.comps||{}).length+' active'],['risk','Exposure',s.gross!=null?(s.gross*100).toFixed(0)+'%':'—']];
   v.positions=s.open.slice().sort((a,b)=>(b.value||0)-(a.value||0)).map(p=>({t1:p.sym+' '+p.side.toLowerCase(),t2:m$(p.value)+(p.sleeves&&p.sleeves[0]?' · '+(SS.NAME[p.sleeves[0]]||p.sleeves[0]):''),r:p.mark!=null?'$'+px(p.mark):'',u:p.upnl}));
   v.cards.push({h:'Sleeves',sub:'exposure per $1',rows:Object.entries(ex).sort((a,b)=>b[1]-a[1]).map(e=>[SS.NAME[e[0]]||e[0],(e[1]*100).toFixed(1)+'%'])});}
 else if(k==='x'){const a=((TEAMDOC||{}).state||{}).account||{};v.hist=((TEAMDOC||{}).state||{}).history||null;
   v.stats=[['Life','#'+(s.life.id!=null?s.life.id:'?')],['Goal',m$(a.goal,0)],['Shield',String(s.shield.status||'—')],['Entries today',String(s.shield.entries_today!=null?s.shield.entries_today:'—')]];
   v.sats=[['pos','Positions',s.open.length+' open'],['tr','Trades',m.trades+' today'],['rule','Strategy',String(s.life.arm||'—').replace(/_/g,' ')],['risk','Ends below',m$(s.life.ends_below,0)]];
   v.cards.push({h:'Roles',sub:'bot team',rows:Object.entries(s.roles||{}).map(([n,r])=>[n,r.err?'error':(r.status||'ok')])});}
 else if(k==='m'){
   v.stats=[['Day P&L',s$(s.pnl)],['Cash',s.cashW!=null?(s.cashW*100).toFixed(1)+'%':'—'],['Sleeves',String(s.alloc.length)],['Mode','PAPER']];
   v.sats=[['pos','Sleeves',s.alloc.length+' funded'],['tr','Cash',s.cashW!=null?(s.cashW*100).toFixed(0)+'%':'—'],['rule','Rebalance','daily close'],['risk','Counted','not in totals']];
   v.positions=s.alloc.slice().sort((a,b)=>b.w-a.w).map(a=>({t1:a.name||a.key,t2:(a.why||'').slice(0,64),r:(a.w*100).toFixed(1)+'%',u:null}));
   v.cards.push({h:'Allocation',sub:'of $'+Math.round(s.start||2000).toLocaleString('en-US'),rows:s.alloc.slice().sort((a,b)=>b.w-a.w).map(a=>[a.name||a.key,m$(a.usd!=null?a.usd:a.w*(s.eq||0),0)])});}
 else if(k==='t'){
   v.stats=[['Day',(s.day||1)+' of '+(s.days||30)],['Above start',String(s.above!=null?s.above:'—')],['Busted',String(s.busts!=null?s.busts:'—')],['Median',m$(s.median)]];
   v.sats=[['pos','Strategies',(s.n||1000).toLocaleString('en-US')],['tr','Above start',String(s.above!=null?s.above:'—')],['rule','Start',m$(s.start,0)+' each'],['risk','Busted',String(s.busts!=null?s.busts:'—')]];
   v.heroLabel='Best balance';v.today=null;v.total=s.best!=null&&s.start!=null?s.best-s.start:null;
   v.positions=(s.leaders||[]).slice(0,5).map((l,i)=>({t1:'#'+(i+1)+' '+String(l.name||l.id).slice(0,44),t2:(l.family||'')+(l.trades!=null?' · '+l.trades+' trades':''),r:m$(l.balance),u:null}));
   v.cards.push({h:'Leaders',sub:'top balance',rows:(s.leaders||[]).slice(0,6).map(l=>[String(l.name||l.id).slice(0,30),m$(l.balance)])});}
 /* JARVIS desk brief: every number comes from the feed */
 const b=[];if(eq!=null&&k!=='t'){const fl=today!=null&&Math.abs(today)<.005;b.push(R.name+(today!=null?(fl?' is flat today':' is '+(today>=0?'up ':'down ')+m$(today)+' today'):' is at '+m$(eq))+(dayStart&&today!=null&&!fl?' ('+(today>=0?'+':'')+(today/dayStart*100).toFixed(2)+'%)':'')+', sir.')}
 if(k==='t'&&s.best!=null)b.push('Day '+(s.day||1)+' of '+(s.days||30)+': the best of '+(s.n||1000).toLocaleString('en-US')+' strategies is at '+m$(s.best)+', '+(s.above||0)+' are above their start and '+(s.busts||0)+' have busted, sir.');
 if(v.trade)b.push('It '+(v.trade.side==='SELL'?'shorted':'bought')+' '+v.trade.inst+' at '+Math.round(v.trade.entry).toLocaleString('en-US')+' risking '+m$(v.trade.risk)+' ('+v.trade.risk_pct+'%), and the '+v.trade.kind+' hit at '+v.trade.exit_time+'.');
 else if(F.length){const w=F.filter(f=>f.pnl>0).length;b.push(F.length+' closed trade'+(F.length>1?'s':'')+' on record, '+w+' winner'+(w===1?'':'s')+'; the latest '+(F[0].pnl>=0?'made ':'lost ')+m$(F[0].pnl)+'.')}
 if(v.best)b.push('Of '+v.best.n+' shadow variants, '+v.best.v+' did best at '+s$(v.best.usd)+'.');
 if(v.positions.length&&k!=='t'&&k!=='m')b.push(v.positions.length+' position'+(v.positions.length>1?'s':'')+' open: '+v.positions.slice(0,3).map(p=>p.t1).join(', ')+(v.positions.length>3?'…':'')+'.');
 else if(k!=='t'&&k!=='m')b.push('Flat right now.');
 if(k==='m'&&s.alloc.length){const top=s.alloc.slice().sort((a,b)=>b.w-a.w)[0];b.push('Largest sleeve: '+(top.name||top.key)+' at '+(top.w*100).toFixed(1)+'%; cash '+(s.cashW*100).toFixed(1)+'%.')}
 if(k==='d'&&s.avg20!=null)b.push('20-day average '+s$(s.avg20)+' a day against the '+m$(s.goal,0)+' goal.');
 v.brief=b;return v}
const S2=S;window.LIVE={S:S2,get M(){return M},set M(x){},TF,REG,ORDER,ALIAS,deskKey,view,home,ready:false,lifeStart,fresh,NET,m$,s$,on(f){subs.push(f)},
 start(){pollP();pollR3();pollTrades();pollSS();pollTeam();VIRT();pollPersonal();
  setInterval(()=>{if(!document.hidden)pollP()},5000);setInterval(()=>{if(!document.hidden){pollR3();pollTrades()}},6000);
  setInterval(()=>{if(!document.hidden){pollSS();pollTeam()}},8000);setInterval(()=>{if(!document.hidden)VIRT()},10000);setInterval(()=>{if(!document.hidden)pollPersonal()},60000);
  setInterval(()=>{if(!document.hidden)upd()},15000)}};
})();
