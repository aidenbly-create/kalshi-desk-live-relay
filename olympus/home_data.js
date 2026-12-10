/* Desk data in the same shape the dashboard keeps in window.JVS.M[k] ({eq, today, trades, open, status:[cls,text]}).
   Built live from the relay feeds by window.LIVE (live.js); see buildJVS below. */
window.DESKS_META=[
 {k:'p',name:'Kalshi Perps',sub:'Perps scalper + S4',acc:'#f1d9a6'},
 {k:'w',name:'Powell 10am',sub:'Event desk',acc:'#e8c9a0'},
 {k:'d',name:'Desk300',sub:'$300/day goal',acc:'#f0cf9a'},
 {k:'b',name:'Edge Book',sub:'Daily edge',acc:'#efe1c4'},
 {k:'s',name:'Strategy Book',sub:'Strategy search',acc:'#e9d3a2'},
 {k:'x',name:'Bot Team',sub:'0DTE lives',acc:'#e6c9b0'},
 {k:'m',name:'Master Bot',sub:'5 sleeves',acc:'#f3e3c1'},
 {k:'t',name:'Tournament',sub:'1,000 strategies',acc:'#efd9ae'},
 {k:'f',name:'Finances',sub:'Read-only',acc:'#e9cf8f'},
 {k:'me',name:'Personal',sub:'ARES plan',acc:'#e3d3bd'}];
window.fmt={usd:function(v,d){var s=Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});return(v<0?'−':'')+'$'+s},
 usdS:function(v,d){if(Math.abs(v)<.005)v=0;return(v===0?'':v<0?'−':'+')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})},
 cls:function(v){return v>=.005?'up':v<=-.005?'dn':'flat'}};

/* window.JVS for the home: same shape the V2 dashboard publishes ({M:{k:{eq,today,trades,open,status}},teq,tpl,ttr,n,ok}) plus the month-to-date goal */
window.buildJVS=function(){var L=window.LIVE,h=L.home(),M={};
 L.ORDER.forEach(function(k){var m=L.M[k];if(!m)return;if(k==='t'){var t=h.tour||{};M.t={eq:t.best!=null?t.best:null,today:0,trades:0,n:t.n||1000,day:t.day||1,days:t.days||30,open:0,status:m.status||['wait','']};return}
  M[k]={eq:m.eq||0,today:m.today||0,trades:m.trades||0,open:m.open||0,status:m.status||['wait','']}});
 return {M:M,teq:h.teq,tpl:h.tpl,ttr:h.ttr,n:h.n,ok:h.ok,mtd:h.mtd,mtdParts:h.mtdParts,at:Date.now()}};
