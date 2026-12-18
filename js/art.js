/* ===== Art: the car that assembles as you learn, icons, track geometry ===== */
const ART=(()=>{
const P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const I={
 home:P+'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 0:P+'<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/></svg>',
 1:P+'<path d="M3 19h18"/><path d="M6 19L17 7"/><circle cx="17.5" cy="6.5" r="2"/><path d="M5 15.5a3 3 0 0 1 3 3.5"/></svg>',
 2:P+'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3v6.8M12 14.2V21M3 12h6.8M14.2 12H21"/></svg>',
 3:P+'<path d="M3 20h18"/><path d="M5 16l3-3M10 16l3-3M15 16l3-3"/><rect x="4" y="5" width="12" height="6" rx="1.5"/><path d="M18 8h3"/></svg>',
 k:P+'<path d="M3 15h18"/><path d="M5 15v-3.5h8.5L17 15"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="17.5" r="2.5"/><path d="M9 11.5l4-5"/></svg>',
 4:P+'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 5:P+'<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/></svg>',
 6:P+'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 21h6M10 17h4"/></svg>',
 lock:P+'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 check:P+'<path d="M5 12.5l4.5 4.5L19 7"/></svg>',
 x:P+'<path d="M6 6l12 12M18 6L6 18"/></svg>',
 right:P+'<path d="M9 6l6 6-6 6"/></svg>',left:P+'<path d="M15 6l-6 6 6 6"/></svg>',
 flame:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c4.4 0 7.5-3 7.5-7.2 0-3.7-2.6-6.1-4.5-8.6-.4 2.2-1.6 3.5-3 3.9C12.6 6.8 10.9 4.2 8.7 2.4c.3 3.3-3.2 6.1-3.2 11.4C5.5 18.9 8.4 22 12 22z" fill="#ff9600"/><path d="M12 22c2.3 0 4-1.7 4-4 0-2.1-1.5-3.4-2.6-4.8-.3 1.2-.9 1.9-1.7 2.1.1-1.6-.9-3-2.1-4 .2 1.8-1.7 3.3-1.7 6.2 0 2.6 1.7 4.5 4.1 4.5z" fill="#ffc800"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2L4 14h7l-1.5 8L20 9.5h-7z" fill="#ffc531" stroke="#e0a100" stroke-width="1.2" stroke-linejoin="round"/></svg>',
 sound:P+'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
 book:P+'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/></svg>',
 eye:P+'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 route:P+'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/></svg>',
 flag:P+'<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/></svg>',
 timer:P+'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
 menu:P+'<path d="M4 7h16M4 12h16M4 17h16"/></svg>'};
const PARTS={0:'Chassis',1:'Spring trap and lever',2:'Drive wheels',3:'Rubber-band tires',k:'Front wheels and string',4:'Racing stripe',5:'Race number',6:'Champion flag'};
let uid=0;
/* has: set of done tab keys; paint: hex */
function car(has,paint,opts={}){const id='c'+(++uid),bp='class="bp"',h=k=>has.has(k);
  const solid=k=>h(k)?'':bp;
  return`<svg viewBox="0 0 660 320" class="car ${opts.cls||''}" aria-hidden="true"><defs>
<linearGradient id="${id}f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${paint}"/><stop offset="1" stop-color="${paint}" stop-opacity=".62"/></linearGradient>
<linearGradient id="${id}w" x1="0" x2="1"><stop offset="0" stop-color="#e9bd78"/><stop offset="1" stop-color="#b9843e"/></linearGradient>
<radialGradient id="${id}h" cx=".4" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${paint}"/><stop offset="1" stop-color="${paint}" stop-opacity=".75"/></radialGradient>
<linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
${h('6')?`<g class="flagp"><path d="M590 250V40" stroke="#c9ced8" stroke-width="5"/><path d="M590 44h64v44h-64z" fill="#fff"/><path d="M590 44h16v11h-16zM622 44h16v11h-16zM606 55h16v11h-16zM638 55h16v11h-16zM590 66h16v11h-16zM622 66h16v11h-16zM606 77h16v11h-16zM638 77h16v11h-16z" fill="#111"/></g>`:`<g ${bp}><path d="M590 250V40"/><path d="M590 44h64v44h-64z"/></g>`}
<ellipse cx="340" cy="290" rx="290" ry="16" class="shadow"/>
<g ${solid('k')}><path d="M590 56 Q 430 175 190 200" class="${h('k')?'str':''}" fill="none"/></g>
<g ${solid('0')}><rect x="150" y="192" width="400" height="20" rx="6" ${h('0')?`fill="url(#${id}f)"`:''}/>${h('0')?`<rect x="150" y="192" width="400" height="6" rx="3" fill="url(#${id}g)"/>`:''}</g>
${h('4')?`<rect x="160" y="200" width="380" height="5" rx="2" fill="#fff" opacity=".85"/><rect x="160" y="207" width="380" height="2" rx="1" fill="#fff" opacity=".5"/>`:`<g ${bp}><path d="M160 202h380"/></g>`}
<g ${solid('1')}><rect x="300" y="160" width="110" height="32" rx="5" ${h('1')?`fill="url(#${id}w)"`:''}/>${h('1')?'<rect x="308" y="150" width="44" height="12" rx="3" fill="#9aa0aa"/><circle cx="330" cy="166" r="9" fill="#c9ced8"/>':''}<path d="M330 162 L590 52" ${h('1')?'stroke="#ecd09b" stroke-width="9" stroke-linecap="round"':''}/></g>
${h('5')?`<g><circle cx="470" cy="202" r="15" fill="#fff"/><text x="470" y="208" text-anchor="middle" font-size="17" font-weight="800" fill="#111" font-family="Sora,sans-serif">7</text></g>`:''}
<g class="wheel rear ${h('2')?'':'bp'}"><circle cx="190" cy="212" r="74" ${h('2')?`fill="url(#${id}h)"`:''}/>${h('2')?`<circle cx="190" cy="212" r="56" fill="none" stroke="#0006" stroke-width="2"/><circle cx="190" cy="212" r="11" fill="#e3e6ec"/><path d="M190 146v132M124 212h132" stroke="#fff3" stroke-width="3"/>`:''}${h('3')?`<circle cx="190" cy="212" r="71" fill="none" stroke="#15171c" stroke-width="8"/>`:`<circle cx="190" cy="212" r="71" class="bp2"/>`}</g>
<g class="wheel front ${h('k')?'':'bp'}"><circle cx="520" cy="236" r="50" ${h('k')?`fill="url(#${id}h)"`:''}/>${h('k')?`<circle cx="520" cy="236" r="9" fill="#e3e6ec"/><path d="M520 190v92M474 236h92" stroke="#fff3" stroke-width="3"/>`:''}</g>
</svg>`}
const TRACK={
 wide:{w:1000,h:400,d:'M70 320 C 20 320 20 220 90 210 L 300 190 C 380 182 380 90 450 80 L 640 70 C 720 66 720 170 800 170 L 880 170 C 960 170 970 300 890 310 L 560 330 C 500 334 500 380 560 380 L 930 380'},
 tall:{w:400,h:1060,d:'M200 40 C 380 60 380 180 200 200 S 20 340 200 360 S 380 500 200 520 S 20 660 200 680 S 380 820 200 840 S 20 980 200 1020'}};
const STOPS=[.0,.14,.28,.42,.56,.70,.84,1];
return{I,PARTS,car,TRACK,STOPS};
})();
