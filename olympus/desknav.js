/* OLYMPUS desk page controls: tabs and orbit chips jump to the card they name (or open the detail sheet), cards and chrome open real destinations. */
(function(){
var D=document,UI=window.OLUI;if(!UI)return;
var L=window.LIVE,q=new URLSearchParams(location.search),K=(L&&L.deskKey&&L.deskKey(q.get('desk')||decodeURIComponent((location.hash||'').slice(1))))||'p',R=(L&&L.REG&&L.REG[K])||{name:'Desk',sub:''};
function card(id){var e=D.getElementById(id);return e&&e.closest?e.closest('section')||e:null}
function flash(el){if(!el)return false;[].forEach.call(D.querySelectorAll('.ous-hl'),function(x){x.classList.remove('ous-hl')});el.classList.add('ous-hl');try{el.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}setTimeout(function(){el.classList.remove('ous-hl')},2400);return true}
function sat(t){return D.querySelector('#sats .sat[data-t="'+t+'"]')||D.querySelector('#mchips .sat[data-t="'+t+'"]')}
function detail(kind){var t=kind==='strategy'?'rule':'risk',s=sat(t),lab=s?(s.querySelector('b')||{}).textContent:'',val=s?(s.querySelector('span:last-child')||{}).textContent:'';
 var title=(kind==='strategy'?'Strategy':'Risk')+' · '+R.name,body=s?'<div class="ous-r"><div><b>'+lab+'</b><small>'+val+'</small></div></div>':'<div class="ous-n">This desk does not report '+(kind==='strategy'?'rules':'risk limits')+' yet.</div>';
 body+='<div class="ous-r"><div><b>About this desk</b><small>'+(R.sub||'')+'</small></div></div><div class="ous-n">Numbers here are the live paper feed. Ask JARVIS for the plain-English version.</div><button class="ous-b" type="button" data-ask="'+(kind==='strategy'?'What is this desk\\u2019s strategy and its rules right now':'What is the risk on this desk right now')+'">Ask JARVIS</button>';
 UI.open(title,'Paper · live',body,{name:kind})}
function focusTab(t){var tabs=D.querySelectorAll('#tabs a[data-tab]');[].forEach.call(tabs,function(a){a.classList.toggle('on',a.getAttribute('data-tab')===t)});
 if(t==='overview'){[].forEach.call(D.querySelectorAll('.ous-hl'),function(x){x.classList.remove('ous-hl')});UI.close();return}
 if(t==='history'){try{OLHIST.open((L.view('x')||{}).hist)}catch(e){OLHIST.open(null)}return}
 if(t==='trades'){if(!flash(card('feed')))UI.sheet('datahub');return}
 if(t==='positions'){if(!flash(card('pos')))UI.sheet('datahub');return}
 detail(t)}
D.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest||t.closest('.ous,#jvtp,#jvtalk'))return;var a;
 if(a=t.closest('#tabs a[data-tab]')){e.preventDefault();focusTab(a.getAttribute('data-tab'));return}
 if(a=t.closest('.sat[data-t]')){var k=a.getAttribute('data-t');if(k==='pos')focusTab('positions');else if(k==='tr')focusTab('trades');else if(k==='rule')focusTab('strategy');else focusTab('risk');return}
 if(a=t.closest('[data-hist]')){focusTab('history');return}
 if(a=t.closest('[data-go]')){location.href=a.getAttribute('data-go');return}
 if(a=t.closest('[data-sheet]')){UI.sheet(a.getAttribute('data-sheet'));return}
 if(a=t.closest('aside .nv')){if(a.tagName==='A'){if(a.classList.contains('on')){e.preventDefault();focusTab('overview');return}return}
  if(a.hasAttribute('data-talk'))return;var tx=(a.textContent||'').toLowerCase();if(tx.indexOf('trading')>=0){UI.sheet('desks');return}if(tx.indexOf('command')>=0)return}
 if(t.closest('.sys,.pill.hm')){UI.sheet('datahub');return}
 if(t.closest('.prof')){UI.sheet('settings');return}
 if(t.closest('.jv')&&!t.closest('[data-talk]')){if(window.JV_TALK&&JV_TALK.type)JV_TALK.type();return}
},false);
D.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&!e.target.classList.contains('ous-r')){e.preventDefault();e.target.click()}});
})();
