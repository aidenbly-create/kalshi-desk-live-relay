// Builds the OLYMPUS pages served by the relay: public/oly/home.html (+ home.js bundle) and public/oly/desk.html (+ desk.js).
// node olympus/build.js
const fs=require('fs'),path=require('path'),D=__dirname,OUT=path.join(D,'..','public','oly'),R=f=>fs.readFileSync(path.join(D,f),'utf8');
const V=String(Date.now()).slice(-7); // cache-buster for the bundles
const credit='Earth &amp; planet textures: Solar System Scope (CC BY 4.0), NASA · Milky Way: ESO/S. Brunier (CC BY 4.0) · Head scan: Infinite-Realities (CC BY 3.0)';
const pp=['CopyShader','LuminosityHighPassShader','EffectComposer','RenderPass','ShaderPass','MaskPass','UnrealBloomPass'].map(n=>`<script src="oly/lib/pp/${n}.js"></script>`).join('');
const fonts='<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=Michroma&display=swap" rel="stylesheet">';
const pre=['oly/t/earth_night_4k.webp','oly/t/sky_4k.webp'].map(h=>`<link rel="preload" as="image" href="${h}">`).join('');
// ---- home
fs.writeFileSync(path.join(OUT,'home.js'),['window.OLY_TEX="oly/t/";window.A={};',R('home_data.js'),R('bust.js'),R('scene3.js'),R('v3.js'),R('ui.js'),R('ol.js'),R('nav.js'),R('cine.js'),R('boot.js')].join('\n;\n'));
const css=R('ol.css').replace('@@VCSS@@',()=>R('v3.css'))+`
#ld{position:fixed;inset:0;z-index:50;background:#000;display:flex;align-items:center;justify-content:center;transition:opacity .6s;pointer-events:none}
#ld b{font:400 12px Michroma,Manrope,sans-serif;letter-spacing:.42em;color:#bfa77a;animation:ldp 1.6s ease-in-out infinite}@keyframes ldp{50%{opacity:.35}}
#cine{position:absolute;inset:0;z-index:0;overflow:hidden;background:#000;pointer-events:none}
#cine img,#cine .cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .35s}#cine .cv{z-index:1}#cineP{z-index:0}
#cine:after{content:"";position:absolute;inset:0;z-index:3;background:radial-gradient(120% 90% at 50% 45%,transparent 55%,rgba(0,0,0,.38) 100%)}
html:not(.cine-off) #gl3{visibility:hidden}html.cine-off #cine{display:none}
#desks .r{cursor:pointer}#desks .r:hover{background:rgba(255,236,200,.04)}`;
const home=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#000000"><title>OLYMPUS OS</title>
${fonts}${pre}<style>${css}</style></head><body><div id="jv" data-v="3"><div id="cine"><picture><source media="(max-aspect-ratio: 3/4), (max-width: 700px)" srcset="oly/v/b_phone_poster.jpg"><img id="cineP" src="oly/v/b_desk_poster.jpg" alt="" decoding="async" fetchpriority="high"></picture></div><canvas id="gl3"></canvas><div id="bg"></div><div id="ui"></div><button id="rp"></button><div id="boot"></div>
<button id="mic" aria-label="Talk to JARVIS"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button id="skip">Skip</button></div><div id="ld"><b>OLYMPUS OS</b></div>
<script src="oly/lib/three.min.js"></script>${pp}<script src="oly/live.js?v=${V}"></script><script src="oly/home.js?v=${V}"></script>
<script>document.getElementById('ui').insertAdjacentHTML('beforeend','<div id="credit">${credit}</div>')</script><script src="oly/talk.js?v=${V}"></script><script src="oly/jvhf.js?v=${V}"></script></body></html>`;
fs.writeFileSync(path.join(OUT,'home.html'),home);
console.log('home.html',(home.length/1e3).toFixed(1)+'KB','home.js',(fs.statSync(path.join(OUT,'home.js')).size/1e3).toFixed(0)+'KB');
if(fs.existsSync(path.join(D,'desk_build.js')))require('./desk_build.js')({OUT,R,V,fonts,credit});
