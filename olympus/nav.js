/* OLYMPUS home router: every tab, side item, card, tool and agent does something real (desk page, sheet, or JARVIS). One delegated listener, so it never depends on when the panels were built. */
(function(){
var D=document,UI=window.OLUI;if(!UI)return;
function go(u){location.href=u}
function sheet(n,a){UI.sheet(n,a);mark(n)}
var NAME={home:'home',desks:'desks',trading:'desks',intelligence:'go:desk?desk=t',agents:'agents',goals:'goals',archive:'archive',performance:'performance',business:'business',health:'health','data hub':'datahub',security:'security'};
function mark(n){var map={home:'home',desks:'desks',agents:'agents',goals:'goals',archive:'archive',performance:'performance',business:'business',health:'health',datahub:'data hub',security:'security'};var k=map[n]||'home';
 [].forEach.call(D.querySelectorAll('#tabs a,#tabm a,#side a'),function(a){var t=(a.textContent||'').trim().toLowerCase(),on=t===k||(k==='desks'&&t==='trading');a.classList.toggle('on',on)})}
function route(name,arg){var t=NAME[name];if(!t)return false;if(t==='home'){UI.close();var u=D.getElementById('ui');if(u)u.scrollTop=0;scrollTo(0,0);mark('home');return true}
 if(t.indexOf('go:')===0){go(t.slice(3));return true}sheet(t,arg);return true}
var origClose=UI.close;UI.close=function(){origClose();mark('home')};
function topDesk(){try{var r=LIVE.home().rows.slice().sort(function(a,b){return b.pl-a.pl})[0];return r&&r.pl>=.005?r.k:null}catch(e){return null}}
D.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;if(t.closest('.ous,#jvtp,#jvtalk,#skip'))return;var a;
 if(a=t.closest('#tabs a,#tabm a,#side a')){var n=(a.textContent||'').trim().toLowerCase();if(route(n)){e.preventDefault()}return}
 if(t.closest('#brand')){route('home');return}
 if(a=t.closest('#tools .ic')){sheet(a.classList.contains('gear')?'settings':'alerts');return}
 if(a=t.closest('#alist .ao,#alistm .ao')){var nm=((a.querySelector('b')||{}).textContent||'').replace(/\W/g,'');sheet('agents',nm);return}
 if(t.closest('#tcard')){go('desk?desk=t');return}
 if(t.closest('#goal')){sheet('goals');return}
 if(t.closest('#topd')){var k=topDesk();if(k)go('desk?desk='+k);else sheet('desks');return}
 if(t.closest('#hcard')){sheet('health');return}
 if(a=t.closest('#today .srow')){var l=((a.querySelector('.l')||{}).textContent||'').toLowerCase();if(l.indexOf('calendar')>=0)sheet('calendar');else if(l.indexOf('desks')>=0)sheet('datahub');else if(l.indexOf('tournament')>=0)go('desk?desk=t');else if(l.indexOf('finance')>=0)go('desk?desk=f');return}
 if(t.closest('#today')){sheet('datahub');return}
 if(t.closest('#eq')){sheet('desks');return}
 if(t.closest('#gcard')){if(window.JV_TALK&&JV_TALK.type)JV_TALK.type();return}
},false);
D.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('[data-nav]')){e.preventDefault();e.target.click()}});
function decorate(){['#tabs a','#tabm a','#side a','#tools .ic','#tools .ask','#alist .ao','#alistm .ao','#tcard','#goal','#topd','#hcard','#eq','#gcard','#brand','#today .srow'].forEach(function(s){[].forEach.call(D.querySelectorAll(s),function(el){if(el._dn)return;el._dn=1;el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('data-nav','');
  if(s==='#tools .ic'&&!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.classList.contains('gear')?'Settings':'Alerts')})})}
var S=window.OL_START;if(S)window.OL_START=function(){S.apply(this,arguments);decorate()};
var R=window.OL_REFRESH;setInterval(decorate,4000);
window.OL_NAV={route:route,sheet:sheet};
})();
