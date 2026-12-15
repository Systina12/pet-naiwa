'use strict';
const Pond = (() => {
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const {sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round}=Math;
  const TAU=PI*2, clamp=(v,a=0,b=1)=>min(b,max(a,v)), lerp=(a,b,u)=>a+(b-a)*u;
  const smooth=(a,b,x)=>{let f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
  const title='摸摸奶蛙';
  const icons={
    grin:'<circle cx="12" cy="12" r="9.4"/><path d="M6.6 10q1.8-3 3.5 0m3.8 0q1.8-3 3.5 0M7.3 13.4q4.7 1.3 9.4 0c-1.1 6-8.3 6-9.4 0Z" fill="currentColor"/>',
    glance:'<path d="M1.8 12Q5.8 4.8 12 5.2T22.2 12Q18.5 18.9 12 18.9T1.8 12Z"/><circle cx="10.2" cy="11.8" r="3.8" fill="currentColor"/><circle cx="9.1" cy="10.7" r="1.16" stroke="none" fill="var(--tile)"/>',
    palm:'<g transform="rotate(19 12 12)"><path d="M6.7 13V6.4a1.47 1.47 0 0 1 3 0v4.1-6.4a1.48 1.48 0 1 1 3 0v6.3-5a1.47 1.47 0 1 1 3 0v5.7-3a1.44 1.44 0 1 1 2.9 0v6.8a6.4 6.4 0 0 1-11.9 3.4l-3.9-5.4c-1.3-2 1-3.8 2.3-2Z"/></g><path d="M3 7 2.6 4.5M5.2 3.1 7 4.6"/>',
    beat:'<path d="M9.6 16.8V6.1l10-2.5v10.1M10 9.5l9.2-2.3"/><ellipse cx="6.1" cy="17.4" rx="3.5" ry="2.8" fill="currentColor"/><ellipse cx="16.4" cy="14.4" rx="3.2" ry="2.7" fill="currentColor"/>',
    arc:'<path d="M3.2 16.4c.1-8.6 6.1-13 10.3-8.6 2.1 2.2.9 5.6-1.7 5.6-3.9 0-2.5-7.7 3.6-7.7 3 0 4.8 2.2 5.5 4.2m.4-4.6.1 5.5-5.4-.7M2.4 19.6h4.9"/>',
    hanger:'<path d="M9.4 6a2.6 2.6 0 1 1 4.3 2Q12 9.2 12 11M12 11 2.6 17.3Q1.2 19 3.6 19h16.8q2.4 0 1-1.7Z"/>',
    feast:'<path d="M4.1 8h15.8l-1.9 12q-.3 1.4-1.9 1.4H7.9Q6.5 21.4 6.2 20ZM3.2 7.8h17.6M6.1 7.4Q7.5 3.8 12 3.8t5.9 3.6M14 6.8l3-5.6"/><path d="M9 14h.1m4 3h.1m2-5h.1" stroke-width="2.7"/>',
    download:'<path d="M12 3v12M6 9l6 6 6-6M3 15v3q0 3 3 3h12q3 0 3-3v-3"/>',
    still:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="8.6" r="1.65"/><path d="m4 17 4-4 3 3 5-6 5 5"/>',
    history:'<path d="M3 10a9 9 0 1 1 .8 6M2.6 5.5v5h5"/><path d="m10.6 8.7 5.1 3.3-5.1 3.3Z" fill="currentColor"/>',
    clip:'<rect x="2.5" y="4" width="19" height="16" rx="4"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
    clear:'<g fill="currentColor" stroke="none"><path d="M3 3h6v6H3Zm12 0h6v6h-6ZM9 9h6v6H9Zm-6 6h6v6H3Zm12 0h6v6h-6Z"/></g><rect x="3" y="3" width="18" height="18" rx="2.7" stroke-width="1.4"/>',
    pause:'<rect x="5" y="4" width="5" height="16" rx="2" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="2" fill="currentColor"/>',
    play:'<path d="m6 5q.05-3 2.7-1.5l11 7q2 1.5 0 3l-11 7Q6 22 6 19Z" fill="currentColor"/>',
    shuffle:'<path d="M3 6h2c5.4 0 6.9 12 12 12h4m-3-3 3 3-3 3M3 18h2c2 0 3.7-2.1 5.2-4.2M14.2 7.6Q15.5 6 17 6h4m-3-3 3 3-3 3"/>',
    left:'<path d="m14.5 5-7 7 7 7"/>',
    right:'<path d="m9.5 5 7 7-7 7"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    replay:'<path d="M4 11a8 8 0 1 1 1.8 6.5M4 4v7h7"/>',
    audio:'<path d="M10 4 5 9H2v6h3l5 5zM14 8a5 5 0 0 1 0 8M17 4a10 10 0 0 1 0 16"/>',
    mute:'<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6m-6 0 6-6"/>',
    moon:'<path d="M20.8 14.4a9 9 0 0 1-11-11 9 9 0 1 0 11 11ZM17 3v6m3-3h-6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.3 2.3m11 11 2.3 2.3M4.2 19.8l2.3-2.3m11-11 2.3-2.3"/>',
    crop:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    camera:'<path d="M2 9q0-3 3-3h2l2-3h6l2 3h2q3 0 3 3v8q0 3-3 3H5q-3 0-3-3z"/><circle cx="12" cy="12.5" r="4.3"/><path d="M18 9h.2"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M8.9 9a3.2 3.2 0 1 1 5.1 2.7c-1.6 1.1-2 1.2-2 2.1m0 2.7v.2"/>',
    x:'<path d="M6 6l12 12m0-12L6 18"/>',
    home:'<path d="M3 11 12 3l9 8v9H3Zm7 9v-7h4v7"/>',
    full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
    orbit:'<circle cx="12" cy="12" r="7.6"/><path d="M2 10C-2 16 26 16 22 10M11 17l3-2-3-2"/>'
  };
  const pics={
    melon:'<g transform="rotate(-21 24 25)"><path d="M4 16Q4 40 24 41Q44 40 44 16Z" fill="#74b971"/><path d="M8 16Q10 36 24 36Q38 36 40 16Z" fill="#f4eed7" stroke="none"/><path d="M9 16Q12 33 24 33Q36 33 39 16Z" fill="#fb615b" stroke="none"/><path d="M4 16h40M16 22l1 2m6-4 1 2m7-1-.5 2M24 27v1.5"/></g>',
    pet:'<path d="M15 43c-3-6-8-9-10-13-2-4 2-7 6-4l4 3-5-14c-1-4 4-6 6-2l4 10-3-15c0-4 5-5 6-1l3 14V8c0-4 6-4 6 0v14l3-8c1-4 7-2 6 2l-4 19q-1 7-9 8Z" fill="#ffdfbd"/><path d="M14 28q9 0 10 7" opacity=".6"/><path d="M36 5l4-2m1 5h4M7 20l-4-2M6 13l-2-3" stroke="#e87f3c"/>',
    pinch:'<path d="M33 42H17C12 35 4 33 5 27c0-6 6-9 12-8l-1-2c-2-4 2-7 5-5l2 1c1-5 5-5 7-3l4 5 4-9q3-4 6-1 1 2-1 6l-5 14c1 7-2 11-5 17Z" fill="#ffdcb7"/><path d="M32 34q0-5-7-8L13 24c-4-1-6 6 0 7l6 1M15 15l4 6m5-7 3 6m6-4 1 4" fill="#ffdfbd"/><path d="M4 10 8 8l-3-4m6 2 1-4" stroke="#e77a36"/>',
    stretch:'<path d="M17 9h-6a8 8 0 0 0-8 8v14a8 8 0 0 0 8 8h6M31 9h6a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-6" fill="#ffdc91"/><path d="M11 18q13 6 26 0v12q-13-6-26 0Z" fill="#fff8dc"/><path d="M20 9h-9l4-4m-4 4 4 4m13-4h9l-4-4m4 4-4 4"/>',
    tickle:'<path d="M12 35C8 22 19 2 42 5c0 9-1 13-5 18l-9 1 6 3c-8 8-13 9-22 8Z" fill="#a8dfae"/><path d="M5 43Q17 27 32 15m-12 9-1-6"/><path d="M5 10q5 0 5-6 0 6 5 6-5 0-5 6 0-6-5-6Zm27 26q6 0 6-6 0 6 6 6-6 0-6 6 0-6-6-6Z" fill="#ffcf54" stroke="#997138"/>',
    bottle:'<g transform="rotate(16 24 24)"><path d="M19 10Q19 16 14 18T11 35V39Q11 43 16 43H32Q37 43 37 39V23Q37 19 33 17T29 10Z" fill="#b5dff5"/><path d="M17 5Q17 3 20 3H28Q31 3 31 5V10H17Z" fill="#79a4d7"/><path d="M11 24H37V33H11Z" fill="#fff"/><path d="M16 20H29M17 38H30"/></g>',
    mobile:'<g transform="rotate(-11 24 24)"><rect x="11" y="3" width="26" height="42" rx="5" fill="#d4cdbe"/><rect x="15" y="7" width="12" height="12" rx="3" fill="#918c86"/><circle cx="18.5" cy="10.5" r="1.6" fill="#303236"/><circle cx="23" cy="15" r="1.6" fill="#303236"/></g>',
    pizza:'<path d="m26 4 17 33q-18 10-38 0Z" fill="#ffdb6e"/><path d="M7 33q17 9 34 0l3 6q-18 11-40 0Z" fill="#cb7948"/><g fill="#e04c36"><circle cx="25" cy="18" r="3.4"/><circle cx="18" cy="29" r="3.2"/><circle cx="32" cy="30" r="3.4"/></g>',
    flower:'<path d="M11 45 26 23M24 28Q47 21 36 30T20 32M14 36Q-1 18 10 21T16 34" fill="#90c679"/><path d="M17 6q8 1 11 4 12-10 11 0l5 1q-1 17-15 16Q11 26 17 6Z" fill="#f16975"/><path d="M26 12q2 1 3 10M29 18q4-7 10-7"/>',
    shrimp:'<path d="M14 35C36 39 40 13 24 12c-5 0-8 4-8 8L7 19c-1-7 5-15 16-15 24 0 25 36-6 37Z" fill="#ff8b61"/><path d="m22 13 3-8m4 11 6-7m-3 14 8-3M29 29l7 4m-15-1 4 6" fill="none"/><path fill="#fa5953" d="m18 36-6-8-7 5 7 4-5 6 8-1 4-4Z"/><circle cx="13" cy="14" r="2" fill="currentColor"/><path d="M20 25c3-5 8-7 10-5-1 5-5 7-10 7Z" fill="#f44139"/><path d="m20 26-4-2" fill="none"/>',
    tea:'<path d="m25 20 7-17 4 1-6 17" fill="#8ad9ba"/><path d="m10 17 4 22q10 6 20 0l4-22Z" fill="#ffd195"/><path d="M8 12h32v6H8Z" fill="#fbfff2"/><g fill="#78433d" stroke="none"><circle cx="19" cy="35" r="3"/><circle cx="25" cy="37" r="3"/><circle cx="29" cy="31" r="3"/><circle cx="21" cy="26" r="2.5"/></g>',
    ice:'<path d="M20 29h7v13q-4 6-7 0Z" fill="#df9959"/><path d="M11 15c0-15 25-15 25 0v14q0 4-4 4H15q-4 0-4-4Z" fill="#9ce3f2"/><path d="M19 13v12m9-12v12" stroke="#ecfff8" stroke-width="3.5"/>',
  };
  const svg=(body,big=false)=>'<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(big?'48 48':'24 24')+'" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="'+(big?'#503921':'currentColor')+'" stroke-width="'+(big?'2.34':'1.89')+'">'+body+'</svg>';
  function icon(key){return pics[key]?svg(pics[key],true):svg(icons[key])}
  all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
  const save=(k,v)=>{try {localStorage.setItem('nw:2:'+k,JSON.stringify(v))}catch{}};
  const read=(k,v)=>{try {return JSON.parse(localStorage.getItem('nw:2:'+k))??v}catch{return v}};
  return {$,all,sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round,TAU,clamp,lerp,smooth,title,icon,svg,save,read};
})();
