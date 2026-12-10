/* OLYMPUS home boot: deep links, then wait for live data + textures + fonts before the intro clock starts (no stutter), then keep numbers live. */
(function(){
var Q=new URLSearchParams(location.search),L=window.LIVE,started=false;
var dk=Q.get('desk')||decodeURIComponent((location.hash||'').slice(1)),k=dk&&L.deskKey(dk);
if(k){location.replace('desk?desk='+k+(Q.get('intro')==='0'?'&intro=0':''));return}
L.on(function(){window.JVS=window.buildJVS();if(started&&window.OL_REFRESH)window.OL_REFRESH()});
L.start();
var t0=performance.now(),fontsOk=false;(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){fontsOk=true});
function go(){if(started)return;started=true;if(!window.JVS)window.JVS=window.buildJVS();window.OL_START();var ld=document.getElementById('ld');if(ld){ld.style.opacity=0;setTimeout(function(){ld.remove()},600)}}
(function wait(){var el=performance.now()-t0,texOk=(window.CINE&&CINE.ok&&!CINE.failed)||(window.SC3&&SC3.ready),dataOk=L.ready;
 if((texOk&&dataOk&&(fontsOk||el>2500))||(texOk&&el>7000)||el>14000)return go();setTimeout(wait,60)})();
})();
