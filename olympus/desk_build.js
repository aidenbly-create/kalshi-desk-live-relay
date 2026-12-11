// Part of build.js: public/oly/desk.html from desk_src.html (the approved v1p layout) + real.css, wired to live.js / desk.js / talk.js.
const fs=require('fs'),path=require('path');
module.exports=function({OUT,R,V,fonts,credit}){
 let h=R('desk_src.html');
 const real=R('real.css').replace(/@font-face\{[^}]*\}/g,'').replace(/--font:Geist,Inter,system-ui,sans-serif/,'--font:Manrope,Inter,system-ui,sans-serif').replace(/--mono:GeistMono,ui-monospace,monospace/,'--mono:Manrope,Inter,system-ui,sans-serif').replace(/font:10.5px Geist,sans-serif/,'font:10.5px Manrope,sans-serif');
 h=h.replace(/<title>[^<]*<\/title><link href="https:\/\/fonts.googleapis.com[^>]*><link rel="stylesheet" href="realdesk\/real.css">/,
  `<title>OLYMPUS OS · Desk</title><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#000000">${fonts}<style>${real}</style>`);
 if(h.includes('realdesk/real.css'))throw new Error('real.css link not replaced');
 h=h.replace('</style></head>',`
a.nv{text-decoration:none;cursor:pointer}a.nv:hover{color:var(--ink)}
.fd.e{display:block}#feed .fd.e b,#feed .fd.e span{display:block;white-space:normal;overflow:visible;text-overflow:clip}#feed .fd.e span{margin-top:3px}.fd b{min-width:0}.feed .fd b,#feed .fd b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pos .fd span:not(.p),#feed .fd span:not(.p){white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.jpill{cursor:pointer}
.tabs a{text-decoration:none;color:var(--ink3)}.tabs a.on{color:var(--ink)}
.bottom .kv{padding:5.5px 0}
</style></head>`);
 h=h.replace(/<div id="film"><\/div><div class="credit">[^<]*<\/div>[\s\S]*<\/body><\/html>\s*$/,
  `<div id="film"></div><div class="credit">${credit.replace(' · Head scan: Infinite-Realities (CC BY 3.0)','')}</div>
<script src="oly/lib/three.min.js"></script><script src="oly/deskscene.js?v=${V}"></script><script src="oly/live.js?v=${V}"></script><script src="oly/ui.js?v=${V}"></script><script src="oly/desk.js?v=${V}"></script><script src="oly/desknav.js?v=${V}"></script><script src="oly/talk.js?v=${V}"></script><script src="oly/jvhf.js?v=${V}"></script></body></html>`);
 if(!h.includes('oly/desk.js'))throw new Error('script block not replaced');
 fs.writeFileSync(path.join(OUT,'desk.html'),h);
 fs.writeFileSync(path.join(OUT,'desk.js'),R('desk.js'));fs.writeFileSync(path.join(OUT,'ui.js'),R('ui.js'));fs.writeFileSync(path.join(OUT,'desknav.js'),R('desknav.js'));fs.writeFileSync(path.join(OUT,'deskscene.js'),R('deskscene.js'));
 console.log('desk.html',(h.length/1e3).toFixed(1)+'KB');
};
