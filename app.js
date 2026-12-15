'use strict';
(()=>{
  const {$,all,sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round,TAU,clamp,lerp,smooth,reactions,food,icon}=Pond;
  const s=Pond.state,app=$('#app'),canvas=$('#body'),water=$('#swim'),fx=$('#sparkles'),modal=$('#panel'),main=$('#inside');
  const stage=new Pond.DressedStage(canvas),surface=water.getContext('2d'),sparkles=fx.getContext('2d');
  const lastRoom={w:0,h:0};
  let last=0,drawnAt=0,adapt=1,slow=0,fast=0,rendered=0;
  function paint(){
    Pond.filmGate();
    Pond.camera(s);
    let pose=Pond.animate(s);
    Pond.contact(s,pose);
    stage.draw(s,pose);
    Pond.trackPose(s,pose,stage);
    Pond.surface(s,surface,stage);
    Pond.drawFx(s,sparkles,pose);
  }
  function shade(){
    document.body.dataset.night=String(s.night);
    $('meta[name=theme-color]').content=Pond.paper(s.night);
    $('#light').innerHTML=icon(s.night?'sun':'moon');
  }
  function volume(){
    $('#audio').innerHTML=icon(s.audio?'audio':'mute');
    $('#audio').setAttribute('aria-pressed',String(s.audio));
  }
  // Measure only when the controls change, never in the animation loop.
  // Use the untransformed tray size even during its entrance animation.
  function measureTray(){
    const rail=$('#bottom').getBoundingClientRect(),tray=$('#foods');
    const side=s.w>=1.22*s.h&&s.h<625;
    s.devicePad=side?max(0,s.w-rail.right-clamp(s.w*.0271,9,32)):
      max(0,s.h-rail.bottom-clamp(s.h*.0418,17,47));
    if(!tray.hidden)s.traySize=side?tray.offsetWidth+9:tray.offsetHeight+12;
  }
  Pond.measureTray=measureTray;
  // Preserve the model's native edge detail even when a sluggish
  // animation clock lowers supersampling. Keep this local to the body.
  function modelDpr(){
    const native=min(s.dpr,min(s.w,s.h)<700?1.78:1,sqrt(1640000/(s.w*s.h)));
    return max(native,s.dpr*adapt);
  }
  function layout(){
    const w=max(1,app.clientWidth),h=max(1,app.clientHeight);
    const dpr=min(window.devicePixelRatio||1,2.4,sqrt(2460000/(w*h)));
    s.w=w;s.h=h;s.dpr=dpr;s.reduced=!stage.gl;
    for(let target of [water,canvas,fx]){
      let d=target===canvas?modelDpr():target===water?min(1.4,dpr):dpr;
      target.width=round(w*d);target.height=round(h*d);
      if(target!==canvas)target.getContext('2d').setTransform(d,0,0,d,0,0);
    }
    lastRoom.w=w;lastRoom.h=h;
    measureTray();shade();paint();
  }
  // If a visible panel supplies a frame only once per second, a short
  // syllable can start and finish between frames. During a live gesture or a
  // chosen performance keep a bounded clock for the mouth and the grip.
  // On ordinary displays rAF is the only source of paints. No background
  // timers are kept for the invisible page, modal, or idle choreography.
  let pulse=0,rafAt=0;
  const sceneActive=()=>!modal.open&&!document.hidden&&
    (s.grip.active||s.grab?.tracking||s.motion&&s.source!=='idle');
  function needClock(){
    if(!sceneActive())return;
    const now=performance.now();
    if(now-last>86)last=now;
    if(!pulse)pulse=setTimeout(checkFrame,88);
  }
  function checkFrame(){
    pulse=0;
    if(!sceneActive())return;
    const now=performance.now();
    if(now-rafAt<84){
      pulse=setTimeout(checkFrame,now-rafAt<29?128:86-(now-rafAt));
      return;
    }
    present(now,true);
    const interval=s.quiet?82:stage.gl?47:62;
    if(!pulse&&sceneActive())pulse=setTimeout(checkFrame,max(16,interval-(performance.now()-now)));
  }
  Pond.needClock=needClock;
  function cycle(){
    requestAnimationFrame(cycle);
    rafAt=performance.now();
    if(!pulse&&sceneActive()&&last&&rafAt-last>99)pulse=setTimeout(checkFrame,88);
    present(rafAt,false);
  }
  function present(now,spare){
    if(document.hidden||modal.open){last=0;return}
    const idle=s.idle>5&&!s.motion&&!s.grip.active&&!s.grab;
    const gap=!stage.gl?44:idle||s.quiet&&!s.motion?32:1000/65;
    if(now-drawnAt<gap-.9)return;
    let ms=last?now-last:16;
    last=now;drawnAt=now;
    const dt=clamp(ms*.001,.0002,sceneActive()?.179:.082);
    if(dt>.084){
      Pond.tick(s,dt*.5,dt*.5);Pond.tick(s,dt*.5);
    }else Pond.tick(s,dt);
    if(s.w!==app.clientWidth||s.h!==app.clientHeight){layout();return}
    if(stage.gl&&!idle&&ms<800&&rendered>12){
      // The backup clock targets about 21Hz. Only degrade its quality when
      // it genuinely misses its own budget, not on a healthy 47ms timer.
      slow=ms>(spare?80:39)?slow+1:max(0,slow-1);
      fast=!spare&&ms<20?fast+1:0;
      const next=slow>15?max(.64,adapt-.12):fast>430?min(1,adapt+.08):adapt;
      if(next!==adapt){
        slow=fast=0;adapt=next;
        // Avoid repainting twice or invalidating the two 2-D surfaces.
        const scale=modelDpr(),w=round(s.w*scale),h=round(s.h*scale);
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      }
    }
    paint();rendered++;
  }
  const ids=Object.keys(reactions),pause=$('#pause');
  function stopReel(){s.reel=false;pause.hidden=true}
  function act(id,source='album'){
    const auto=source==='reel';
    Pond.home();Pond.choose('pet',true);
    if(id==='back'){s.view.yaw=PI;Pond.viewMoved()}
    if(auto){s.reel=true;pause.hidden=false}else stopReel();
    Pond.play(id,1,auto&&id==='long'?'album':source)
  }
  function nextClip(){
    const id=playlist[(playlist.indexOf(s.lastMotion)+1)%playlist.length];
    act(id,'reel');
  }
  function random(){shuffle(ids)}
  function shuffle(group){
    const pool=group.filter(id=>id!==s.lastMotion&&id!=='back'&&id!=='long');
    Pond.enable();act(pool[Math.floor(Math.random()*pool.length)])
  }
  Object.assign(Pond,{stopReel,nextClip});
  pause.onclick=stopReel;$('#mix').onclick=random;
  function panel(type,label){
    Pond.stopVoice();Pond.resetGrip();Pond.resetCamera();stopReel();
    modal.onscroll=null;modal.className=type;modal.setAttribute('aria-label',label);
    $('#actions').replaceChildren();main.replaceChildren();
    if(!modal.open)modal.showModal();modal.scrollTop=0;
    $('#close').focus({preventScroll:true});
    return main;
  }
  function close(){if(modal.open)modal.close()}
  Pond.panel=panel;
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  modal.addEventListener('close',()=>{if(modal.open)return;modal.onscroll=null;Pond.resetCamera();s.idle=0;last=0;main.replaceChildren();$('#actions').replaceChildren()});
  $('#close').onclick=close;
  let shelf=0,playlist=ids;
  const scrolls=[];
  // Each shelf can be watched in sequence, shuffled, or scrubbed by hand.
  // Repeat a handful of cross-over acts where either route makes sense.
  const shelves=[
    ['grid','全部',ids],
    ['grin','笑声','laugh giggle holdhead splitsides peekaboo gasp chorus heckle floor smack flop sweater twins chorale sill rainlaugh airspin bedphone footlaugh savefruit smile'],
    ['glance','小表情','side glare think lean blink pout shy alarm disgust rain catchrain rub nod shake lick call chat listen dizzy cupface psst glass readpalm shrug smile'],
    ['palm','手势','wave high fist peace salute thumb bonk prayer clap warm hug love smooch angel rose stretchup readpalm shrug'],
    ['beat','跳舞','dance disco spotlight pleats frock crossstep jacket duet funk squat prance swayback rollarm sidestep shadow balance tiptoe kick stomp jump spin'],
    ['arc','翻滚与打盹','dash tumble airspin trip backflop stair kip home long float sit crawl snooze nap doze squeeze back sole footlaugh bedphone'],
    ['feast','零食与道具','melon savefruit sip gulp slice cold spicy phone bedphone rose'],
    ['hanger','换装','sweater jacket frock pleats spotlight angel flop doze']
  ].map(([symbol,label,items])=>[symbol,label,typeof items==='string'?items.split(' '):items]);
  function album(){
    const box=panel('book','表情谱');
    $('#actions').innerHTML='<button id="perform" aria-label="全部连播">'+icon('play')+'</button><button id="lucky" aria-label="随机表情">'+icon('shuffle')+'</button><div id="shelves" role="group" aria-label="表情分类"></div>';
    $('#perform').onclick=()=>{playlist=shelves[shelf][2];close();Pond.enable();act(playlist[0],'reel')};
    $('#lucky').onclick=()=>{close();shuffle(shelves[shelf][2])};
    box.innerHTML='<div class="grid" role="group" aria-label="点击播放，横滑预览，长按存图"></div>';
    const grid=box.querySelector('.grid');
    const live=document.createElement('canvas');live.width=live.height=160;
    const lens=document.createElement('div'),zoom=document.createElement('canvas');
    lens.className='lens';lens.setAttribute('aria-hidden','true');zoom.width=zoom.height=288;lens.append(zoom);
    let token=0,current=null,stroke=null,render=0,timer=0;
    function leave(){
      if(!current)return;
      token++;current.classList.remove('moving');current=null;live.remove();
    }
    function preview(b,id){
      if(s.quiet||current===b||stroke||!b.firstChild.naturalWidth)return;
      leave();current=b;
      const ticket=++token,duration=reactions[id][1]*1000;
      let start=0;
      function show(t){
        if(ticket!==token||!grid.isConnected||!modal.open||document.hidden)return;
        if(!start)start=t;
        Pond.previewThumbnail(id,((t-start)%duration)/duration,live);
        if(!live.isConnected){b.append(live);b.classList.add('moving')}
        setTimeout(()=>requestAnimationFrame(show),55);
      }
      setTimeout(()=>{if(ticket===token)requestAnimationFrame(show)},131)
    }
    function lift(){
      clearTimeout(timer);cancelAnimationFrame(render);render=0;
      if(stroke)stroke.b.classList.remove('reviewing');
      stroke=null;lens.remove();
    }
    function film(){
      render=0;
      if(!stroke||!stroke.scrub||!grid.isConnected||!modal.open)return;
      const {b,id,x,y,at}=stroke,rect=b.getBoundingClientRect();
      const side=min(212,innerWidth-36,innerHeight*.498);
      const top=y>side+53?rect.top-side-12:rect.bottom+12;
      const left=clamp(x-.5*side,12,innerWidth-side-12);
      Object.assign(lens.style,{width:side+'px',left:left+'px',top:clamp(top,10,innerHeight-side-10)+'px'});
      lens.style.setProperty('--at',100*at+'%');
      Pond.previewThumbnail(id,at,zoom);
      if(!lens.isConnected)box.append(lens);
    }
    const cards=new Map();
    for(const id of ids){
      const b=document.createElement('button'),label=reactions[id][0];
      b.dataset.id=id;b.innerHTML='<img alt="" width="90" height="90" draggable="false">';
      b.setAttribute('aria-label',label);if(s.lastMotion===id)b.className='recent';
      const image=b.firstChild;
      if(Pond.cardImages?.[id])image.src=Pond.cardImages[id];
      let held=false;
      b.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary||stroke)return;
        leave();held=false;
        stroke={b,id,x:e.clientX,y:e.clientY,pid:e.pointerId,scrub:false};
        b.setPointerCapture(e.pointerId);
        timer=setTimeout(()=>{
          if(!stroke||stroke.b!==b||!grid.isConnected||!modal.open)return;
          held=true;lift();Pond.photo(id,true)
        },568);
      };
      b.onpointermove=e=>{
        if(!stroke){if(e.pointerType==='mouse'&&!e.buttons)preview(b,id);return}
        if(e.pointerId!==stroke.pid||stroke.b!==b)return;
        const dx=e.clientX-stroke.x,dy=e.clientY-stroke.y;
        if(!stroke.scrub){
          if(hypot(dx,dy)<=11)return;
          clearTimeout(timer);held=true;
          if(abs(dx)<abs(dy)*1.13)return;
          leave();stroke.scrub=true;b.classList.add('reviewing');
        }
        const span=clamp(innerWidth*.459,121,233);
        // Begin at the cover pose. Wrap in either direction so the edge
        // cards can be explored using just one thumb.
        let q=reactions[id][2]+dx/span;
        stroke.at=q-Math.floor(q);
        if(!render)render=requestAnimationFrame(film);
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(stroke?.pid===e.pointerId)lift()};
      b.oncontextmenu=e=>e.preventDefault();
      b.onpointerleave=()=>{if(current===b)leave()};
      b.onfocus=()=>{if(b.matches(':focus-visible'))preview(b,id)};
      b.onblur=()=>{if(current===b)leave()};
      b.onclick=e=>{
        if(held&&e.detail)return;
        close();Pond.enable();act(id)
      };
      cards.set(id,b);
    }
    const tabs=$('#shelves');
    function showShelf(i,fromTab=false){
      lift();leave();shelf=i;
      const list=shelves[i][2];
      grid.replaceChildren(...list.map(id=>cards.get(id)));
      $('#perform').setAttribute('aria-label',shelves[i][1]+'连播');
      $('#lucky').setAttribute('aria-label',i?'分类内随机':'随机表情');
      for(const [j,t] of Array.from(tabs.children).entries())t.setAttribute('aria-pressed',String(i===j));
      if(fromTab)scrolls[i]=0;
      modal.scrollTop=scrolls[i]||0;
    }
    shelves.forEach(([symbol,label],i)=>{
      const t=document.createElement('button');t.innerHTML=icon(symbol);t.setAttribute('aria-label',label);
      t.onclick=()=>showShelf(i,true);tabs.append(t);
    });
    showShelf(shelf);
    modal.onscroll=()=>{
      if(!modal.open||!grid.isConnected)return;
      scrolls[shelf]=modal.scrollTop;leave();lift()
    };
    grid.onkeydown=e=>{
      const list=shelves[shelf][2],i=list.indexOf(e.target.dataset.id);
      if(i<0)return;
      const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols,Home:-i,End:list.length-1-i}[e.key];
      if(step===undefined)return;
      e.preventDefault();const b=cards.get(list[clamp(i+step,0,list.length-1)]);
      b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
    };
    grid.addEventListener('wheel',leave,{passive:true});
    if(!Pond.cardImages){
      let i=0;
      const thumbs=()=>{
        if(!grid.isConnected||!modal.open)return;
        const row=ids.slice(i,i+6);i+=row.length;
        const urls=Pond.thumbnails(row);
        row.forEach((id,j)=>cards.get(id).firstChild.src=urls[j]);
        if(i<ids.length)setTimeout(thumbs,0)
      };
      requestAnimationFrame(thumbs)
    }
  }
  Pond.album=album;
  $('#album').onclick=album;$('#photo').onclick=()=>Pond.photo();
  $('#light').onclick=()=>{s.night=!s.night;Pond.save('night',s.night);shade();Pond.enable();Pond.sound('swap');s.idle=0};
  $('#audio').onclick=()=>{s.audio=!s.audio;Pond.save('audio',s.audio);volume();if(s.audio){Pond.enable();Pond.play('call',1)}else Pond.silence()};
  window.addEventListener('keydown',e=>{
    if(modal.open||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key.toLowerCase(),v=s.view;
    if(k===' '&&e.target.nodeName==='BUTTON')return;
    if(k==='escape'){Pond.choose('pet',true);Pond.home()}
    else if(k==='r')Pond.home();
    else if(k==='p')Pond.photo();
    else if(k==='b')album();
    else if(k==='s')random();
    else if(k==='arrowleft')v.yaw-=.18;
    else if(k==='arrowright')v.yaw+=.18;
    else if(k==='arrowup')v.pitch=clamp(v.pitch+.10,-.18,1.04);
    else if(k==='arrowdown')v.pitch=clamp(v.pitch-.10,-.18,1.04);
    else if(k==='+'||k==='=')Pond.focusZoom(v.zoom*1.197);
    else if(k==='-')Pond.focusZoom(v.zoom/1.197);
    else if('12345'.includes(k)&&k.length===1)Pond.choose(Pond.modes[Number(k)-1]);
    else if(k===' '){
      Pond.enable();
      if(s.mode==='feed')Pond.eat('tea');
      else Pond.play(({pet:'rub',pinch:'pout',stretch:'long',tickle:'laugh'})[s.mode],1);
    }else return;
    e.preventDefault();s.idle=0;Pond.viewMoved();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();s.reduced=true});
  canvas.addEventListener('webglcontextrestored',()=>{stage.start();if(stage.gl&&stage.flat)stage.flat.hidden=true;layout()});
  s.quiet=Pond.read('quiet',s.quiet);
  window.addEventListener('resize',layout);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)Pond.silence();else{last=0;Pond.enable()}});
  s.rest=1;
  Pond.bindGestures(stage);Pond.choose('pet',true);volume();layout();
  requestAnimationFrame(cycle);
})();
