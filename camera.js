'use strict';
(()=>{
  const {$,all,sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round,TAU,clamp,lerp,smooth,reactions,icon}=Pond;
  const state=Pond.state;
  const el=(tag,cls='')=>Object.assign(document.createElement(tag),{className:cls});
  const next=()=>globalThis.scheduler?.yield?globalThis.scheduler.yield():new Promise(resolve=>setTimeout(resolve,0));
  const cap={generation:0,clear:false,stage:null,size:0,url:null,kind:'png'};
  function resetCamera(){
    clearTimeout(cap.timer);cap.generation++;cap.busy=false;
    if(cap.url){URL.revokeObjectURL(cap.url);cap.url=null}
  }

  // Instant replay contains only bounded, in-memory poses of this character.
  // No screen images, audio, pointer locations or device events are retained.
  const tape={frames:[],seen:-10,next:0,last:null,scene:null};
  function freeze(s,p,scene){
    // Enclose the real deformed vertices in camera coordinates. A common crop
    // for the entire take preserves the arc of a throw, a turn or a stretched cheek.
    const c=s.camera,a=c.right,b=c.up,d=c.forward,data=scene.data;
    let left=1e3,right=-1e3,top=1e3,bottom=-1e3;
    for(let i=0;i<10*scene.total;i+=90){
      const x=data[i],y=data[i+1]-c.aim,z=data[i+2];
      const scale=c.depth/(c.depth-(x*d[0]+y*d[1]+z*d[2]));
      const u=(a[0]*x+a[2]*z)*scale,v=-(b[0]*x+b[1]*y+b[2]*z)*scale;
      left=min(left,u);right=max(right,u);top=min(top,v);bottom=max(bottom,v);
    }
    const {zone,mode,active,side,strength,squeeze,x,y,z,dx,dy,dz,dual,pin}=s.grip;
    const grip={zone,mode,active,side,strength,squeeze,x,y,z,dx,dy,dz,dual:!!dual,
      pin:pin?{ground:pin.ground,joint:pin.joint?.slice()}:null};
    // Save only the square film gate in world coordinates. Gestures and
    // screen dimensions are not needed to reproduce a close-up.
    const tight=c.weight>.002?{x:c.weight*(s.view.focalX-s.view.shiftX),
      y:c.weight*(s.view.focalY-s.view.shiftY)+(1-c.weight)*((s.reframe||0)-.28*(s.air||0)),
      size:lerp(4.119+.55*(s.air||0),4.119,c.weight)/s.view.zoom}:null;
    return {framePose:p,grip,tight,view:{...Pond.homeView,aim:s.view.aim,yaw:s.view.yaw,pitch:s.view.pitch+(c.rise||0)},t:s.t,age:s.age,side:s.side,
      source:s.source,motion:s.motion,duration:s.duration,night:s.night,reduced:s.reduced,
      bounds:[left,right,top,bottom]};
  }
  function trackPose(s,p,scene){
    tape.last=p;tape.scene=scene;
    const active=s.grip.active||s.grab?.tracking||(s.motion&&s.source==='gesture');
    const frames=tape.frames;
    if(active){
      if(s.t-tape.seen>.47||s.t<tape.seen){frames.length=0;tape.next=s.t}
      tape.seen=s.t;
    }else if(s.t-tape.seen>.233||!frames.length)return;
    if(s.t<tape.next-.003)return;
    frames.push(freeze(s,p,scene));
    tape.next=max(tape.next+.066667,s.t+.025);
    while(frames.length>88||s.t-frames[0].t>5.85)frames.shift();
  }
  function frameCrop(frames){
    let left=1e3,right=-1e3,top=1e3,bottom=-1e3;
    for(const {bounds:[l,r,u,b]} of frames){
      left=min(l,left);right=max(r,right);top=min(u,top);bottom=max(b,bottom);
    }
    return {x:.5*(left+right),y:.5*(top+bottom),size:1.119*max(right-left,bottom-top,.41)};
  }
  Pond.trackPose=trackPose;

  // Maximum reach of each unusual pose in a square crop, including orbit.
  // Hold the same camera throughout the clip, so an outstretched hand never
  // causes an animated sticker to pulse in and out.
  const reserve={frock:1.079,sweater:1.114,jacket:1.051,twins:1.198,chorale:1.173,duet:1.342,melon:1.123,spotlight:1.018,pleats:1.025,doze:1.115,bedphone:1.021,footlaugh:1.104,squeeze:1.032,high:1.166,heckle:1.174,disco:1.115,float:1.047,nap:1.047,
    trip:1.194,rose:1.094,rainlaugh:1.112,rollarm:1.079,sidestep:1.158,tumble:1.093,
    sit:1.051,snooze:1.039,stretchup:1.047,chorus:1.148,floor:1.088,smack:1.073,
    alarm:1.067,wave:1.143,fist:1.106,thumb:1.044,crawl:1.174,sole:1.239,
    shadow:1.111,backflop:1.093,smooch:1.112,psst:1.084,
    dash:1.196,squat:1.11,airspin:1.143,dizzy:1.082};
  function pose(s,sz){
    s.w=s.h=sz;s.dpr=1;s.portrait=!s.framePose;if(!s.framePose)s.reduced=sz<=384;
    s.view.shiftX=s.view.shiftY=0;s.view.zoom=1;
    const cam=Pond.camera(s);
    // Center the full pose independently of the floating controls in the main window.
    const pad=reactions[s.motion]?.[4]||0;
    const settle=s.motion==='trip'?2.114:s.motion==='floor'?.662:s.motion==='snooze'?.437:.12;
    const dim={flop:.382,trip:.744,floor:.624,snooze:.734,crawl:.573,smack:.23,sit:.267,squat:.292};
    let close=(dim[s.motion]||0)*smooth(settle,settle+.53,s.age)*smooth(1,.786,s.age/max(.1,s.duration));
    const t=s.age;
    if(s.motion==='melon')close=.243*smooth(1.579,2.087,t)*smooth(5.369,4.742,t);
    if(s.motion==='bedphone')close=.461*smooth(.14,.79,t)*smooth(5.46,4.53,t);
    if(s.motion==='footlaugh')close=.376*smooth(.23,.906,t)*smooth(5.023,4.163,t);
    if(s.motion==='squeeze')close=.886*smooth(.083,.788,t)*smooth(2.721,2.135,t);
    if(s.motion==='doze')close=.674*(smooth(.118,.551,t)*smooth(1.28,.831,t)+smooth(2.341,2.942,t)*smooth(4.931,4.319,t));
    cam.cx=sz*.5;cam.cy=sz*.501;
    const top=smooth(.082,.591,s.view.pitch),low=smooth(.02,-.171,s.view.pitch);
    const over=s.motion==='stretchup';
    const feet=s.motion==='flop'||s.motion==='sit'||s.motion==='tumble';
    const room=(reserve[s.motion]||1)+(.086+(feet?.104:s.motion==='bedphone'?.071:0))*top+.021*low;
    cam.aim=1.762+.302*pad-close+(over?.191:0);
    cam.unit=s.unit=sz/((4.119+.84*pad)*room);
    if(s.takeLens&&!s.framePose){
      const {zoom,follow,focalX,focalY,shiftX,shiftY}=s.takeLens;
      Object.assign(s.view,{follow,focalX,focalY,shiftX,shiftY});
      const w=cam.weight=(zoom-1+smooth(1,3.46,zoom))/zoom;
      s.focusStamp=undefined;
      const base=sz/cam.unit;
      cam.unit=s.unit=sz*zoom/lerp(base,4.119,w);
      cam.aim=lerp(cam.aim,1.765,w);
      cam.cx=sz*.5+w*(shiftX-focalX)*cam.unit;cam.cy=sz*.5+w*(shiftY-focalY)*cam.unit;
    }
    if(s.framePose){
      const crop=s.crop;
      cam.aim=s.view.aim;cam.unit=s.unit=sz/crop.size;
      cam.cx=sz*.5-crop.x*cam.unit;cam.cy=sz*.5-crop.y*cam.unit;
    }
    cam.project=(x,y,z)=>{
      if(Array.isArray(x))[x,y,z]=x;
      let {right:a,up:b,forward:f}=cam;y-=cam.aim;
      const d=x*f[0]+y*f[1]+z*f[2],r=cam.depth/(cam.depth-d);
      return {x:cam.cx+cam.unit*r*(x*a[0]+z*a[2]),y:cam.cy-cam.unit*r*(x*b[0]+y*b[1]+z*b[2]),d,r};
    };
    return s.framePose||Pond.animate(s);
  }
  function decorate(s,sz,clear,p,image,x,y){
    const c=cap.c;
    c.clearRect(0,0,sz,sz);
    if(!clear){c.drawImage(cap.back,0,0);Pond.surface(s,cap.ink);c.drawImage(cap.fx,0,0)}
    if(image===cap.sheet)c.drawImage(image,x,y,sz,sz,0,0,sz,sz);
    else c.drawImage(image,0,0,sz,sz);
    Pond.drawFx(s,cap.ink,p,true);c.drawImage(cap.fx,0,0);
    return cap.out;
  }
  // An atlas amortizes expensive GPU-to-CPU synchronization over several poses.
  // All shots in a batch are prepared locally and copied before the browser swaps the buffer.
  function batch(shots,sz,clear,finish){
    const scene=cap.stage||(cap.stage=new Pond.DressedStage(el('canvas')));
    if(!cap.out){
      cap.out=el('canvas');cap.back=el('canvas');cap.fx=el('canvas');cap.sheet=el('canvas');
      const surface=c=>c.getContext('2d',{willReadFrequently:true});
      cap.c=surface(cap.out);cap.ink=surface(cap.fx);cap.atlas=surface(cap.sheet);cap.paint=surface(cap.back);
    }
    scene.forCapture=true;
    const gpu=scene.gl&&!scene.gl.isContextLost(),cols=gpu?min(4,shots.length):1,rows=gpu?Math.ceil(shots.length/cols):1;
    const width=sz*cols,height=sz*rows;
    if(scene.target.width!==width||scene.target.height!==height){
      scene.target.width=cap.sheet.width=width;scene.target.height=cap.sheet.height=height;
    }
    if(cap.size!==sz){
      cap.size=sz;
      for(const target of [cap.out,cap.fx])target.width=target.height=sz;
    }
    if(!clear&&(cap.back.width!==sz||cap.night!==shots[0].night)){
      cap.night=shots[0].night;cap.back.width=cap.back.height=sz;Pond.pond(cap.paint,sz,sz,cap.night);
    }
    const tiles=[];
    for(let i=0;i<shots.length;i++){
      const s=shots[i],p=pose(s,sz),x=i%cols*sz,y=Math.floor(i/cols)*sz;
      scene.draw(s,p,clear,gpu?{x,y,sz}:null);
      if(!clear)Pond.contactShade(s,scene);
      if(gpu)tiles.push({s,p,x,y});
      else finish(decorate(s,sz,clear,p,scene.flat,0,0),i);
    }
    if(!gpu)return;
    cap.atlas.clearRect(0,0,width,height);
    cap.atlas.drawImage(scene.target,0,0);
    for(let i=0;i<tiles.length;i++){
      const {s,p,x,y}=tiles[i];
      finish(decorate(s,sz,clear,p,cap.sheet,x,y),i);
    }
  }
  function render(s,sz,clear){
    batch([s],sz,clear,()=>{});
    return cap.out;
  }
  function shorten(s){
    return {...s,view:{...s.view},grip:{...s.grip},gaze:{...s.gaze},projected:{},joints:{},grab:null,blend:null,shade:null};
  }
  // Palette is learned from this particular clip, rather than a fixed web-safe cube.
  function palette(frames){
    const hist=new Uint32Array(32768);
    for(const f of frames)for(let i=0;i<f.length;i+=4)if(f[i+3]>135)hist[(f[i]>>3)*1024+(f[i+1]>>3)*32+(f[i+2]>>3)]++;
    const keys=[];
    for(let i=0;i<hist.length;i++)if(hist[i])keys.push(i);
    function box(a){
      let lo=[31,31,31],hi=[0,0,0],sum=0;
      for(let k of a){
        for(let j=0;j<3;j++){const v=(k>>(10-5*j))&31;lo[j]=min(lo[j],v);hi[j]=max(hi[j],v)}
        sum+=hist[k];
      }
      const ranges=hi.map((v,i)=>(v-lo[i])*[1,1.093,.88][i]),span=max(...ranges);
      return {a,score:span*pow(sum,.33),weight:sum,axis:ranges.indexOf(span)};
    }
    const bins=[box(keys)];
    while(bins.length<255){
      let best=0;
      for(let i=1;i<bins.length;i++)if(bins[i].score>bins[best].score)best=i;
      const b=bins[best];if(b.score<=0||b.a.length<2)break;
      const shift=10-5*b.axis;
      b.a.sort((a,c)=>((a>>shift)&31)-((c>>shift)&31));
      let split=0,mass=0;
      while(split<b.a.length-1&&mass<b.weight/2)mass+=hist[b.a[split++]];
      bins.splice(best,1,box(b.a.slice(0,split)),box(b.a.slice(split)));
    }
    const pal=new Uint8Array(768),lookup=new Uint8Array(32768);
    for(let j=0;j<bins.length;j++){
      let a=0,b=0,c=0,bin=bins[j];
      for(let k of bin.a){lookup[k]=j+1;a+=(k>>10)*hist[k];b+=((k>>5)&31)*hist[k];c+=(k&31)*hist[k]}
      pal[3+j*3]=min(255,round(a/bin.weight*8+4));pal[4+j*3]=min(255,round(b/bin.weight*8+4));pal[5+j*3]=min(255,round(c/bin.weight*8+4));
    }
    return {pal,lookup};
  }
  function indexFrame(bytes,table){
    const out=new Uint8Array(bytes.length/4);
    for(let i=0;i<out.length;i++){
      let j=i*4;
      out[i]=bytes[j+3]<136?0:table[(bytes[j]>>3)*1024+(bytes[j+1]>>3)*32+(bytes[j+2]>>3)];
    }
    return out;
  }
  function compress(data){
    const bytes=[],dict=new Map();let n=0,acc=0,bits=9,nextCode=258;
    const send=v=>{acc|=v<<n;n+=bits;while(n>=8){bytes.push(acc&255);acc>>>=8;n-=8}};
    send(256);let cur=data[0];
    for(let i=1;i<data.length;i++){
      const k=data[i],key=(cur<<8)|k;
      const found=dict.get(key);
      if(found!==undefined){cur=found;continue}
      send(cur);
      if(nextCode<4096){
        if(nextCode===(1<<bits)&&bits<12)bits++;
        dict.set(key,nextCode++);
      }else{
        send(256);dict.clear();nextCode=258;bits=9;
      }
      cur=k;
    }
    send(cur);if(nextCode===(1<<bits)&&bits<12)bits++;
    send(257);if(n>0)bytes.push(acc&255);
    return new Uint8Array(bytes);
  }
  async function gif(frames,size,delay,job,progress){
    const {pal,lookup}=palette(frames),blocks=[];
    const b=(...bytes)=>blocks.push(new Uint8Array(bytes));
    const word=x=>[x&255,x>>8];
    const str=t=>blocks.push(new TextEncoder().encode(t));
    str('GIF89a');b(...word(size),...word(size),247,0,0);blocks.push(pal);
    b(33,255,11);str('NETSCAPE2.0');b(3,1,0,0,0);
    for(let i=0;i<frames.length;i++){
      if(job!==cap.generation)return null;
      b(33,249,4,9,...word(Array.isArray(delay)?delay[i]:delay),0,0);
      b(44,0,0,0,0,...word(size),...word(size),0,8);
      let data=compress(indexFrame(frames[i],lookup));
      for(let off=0;off<data.length;off+=255){const v=data.subarray(off,off+255);b(v.length);blocks.push(v)}
      b(0);
      if(i%4===2){progress(i);await next()}
    }
    b(59);return new Blob(blocks,{type:'image/gif'});
  }
  const clips=Object.keys(reactions),thumbs=new Map();
  function previewPose(id,time=null){
    const s=shorten(state);
    s.duration=reactions[id][1];s.motion=id;s.age=s.duration*(time??reactions[id][2]);s.t=1.73+s.age;
    s.grip.strength=0;s.grip.active=false;s.night=false;s.gaze.until=0;s.side=1;
    s.view.pitch=.068;s.view.yaw=id==='back'?PI:.337;
    return s;
  }
  // Animate only the card under the cursor. Reuse the portrait renderer and copy
  // GPU→canvas directly rather than encoding a PNG and decoding it every frame.
  Pond.previewThumbnail=(id,time,dst)=>{
    const stage=cap.stage||(cap.stage=new Pond.DressedStage(el('canvas')));
    const s=previewPose(id,time),sz=dst.width,p=pose(s,sz);
    if(stage.target.width!==sz||stage.target.height!==sz)stage.target.width=stage.target.height=sz;
    stage.draw(s,p,true);
    const c=dst.getContext('2d');c.clearRect(0,0,sz,sz);
    c.drawImage(stage.gl&&!stage.gl.isContextLost()?stage.target:stage.flat,0,0,sz,sz);
    if(!cap.halo)cap.halo=el('canvas');
    if(cap.halo.width!==sz||cap.halo.height!==sz)cap.halo.width=cap.halo.height=sz;
    Pond.drawFx(s,cap.halo.getContext('2d'),p,true);c.drawImage(cap.halo,0,0);
  };
  function thumbnails(ids){
    if(Pond.cardImages)return ids.map(k=>Pond.cardImages[k]);
    const missing=ids.filter(k=>!thumbs.has(k));
    if(missing.length)batch(missing.map(id=>previewPose(id)),152,true,(out,i)=>thumbs.set(missing[i],out.toDataURL('image/png')));
    return ids.map(k=>thumbs.get(k));
  }
  function photo(selected='',wantGif=false){
    const snap=shorten(state),recent=selected||(state.motion&&state.source!=='idle'?state.motion:state.lastMotion)||'laugh';
    const current=!selected&&tape.scene&&tape.last?freeze(state,tape.last,tape.scene):null;
    if(current)current.crop=frameCrop([current]);
    const film=!selected&&tape.frames.length>=4?tape.frames.slice():null;
    const crop=film?frameCrop(film):null;
    const lens=current?.tight?{...snap.view}:null;
    const replayHasLens=!!film&&film.every(f=>f.tight);
    let chosen=recent,manual=!!selected,memory=false,framed=!!lens;
    const container=Pond.panel('capture','制作表情');
    cap.kind=wantGif?'gif':'png';
    $('#actions').innerHTML='<button id="prev" aria-label="上一张">'+icon('left')+'</button><button id="next" aria-label="下一张">'+icon('right')+'</button><button id="toc" aria-label="表情谱">'+icon('grid')+'</button>';
    const cropBtn=(lens||replayHasLens)?el('button',''):null;
    if(cropBtn){
      cropBtn.id='crop';cropBtn.type='button';cropBtn.innerHTML=icon('crop');
      cropBtn.setAttribute('aria-label','保留近景构图');
      cropBtn.onclick=()=>{framed=!framed;restart()};$('#actions').append(cropBtn);
    }
    container.innerHTML='<img id="picture" alt=""><div class="progress"><i id="progress"></i></div><div class="controls"><button id="still" aria-pressed="true" aria-label="静态照片">'+icon('still')+'</button><button id="clip" aria-pressed="false" aria-label="循环动图">'+icon('clip')+'</button>'+(film?'<button id="memory" aria-label="刚才的互动" aria-pressed="false">'+icon('history')+'</button>':'')+'<button id="clear" aria-pressed="'+cap.clear+'" aria-label="透明背景">'+icon('clear')+'</button><a id="save" role="button" aria-label="保存到设备" tabindex="0">'+icon('download')+'</a></div>';
    const pic=$('#picture'),save=$('#save'),clip=$('#clip'),still=$('#still'),clear=$('#clear'),status=$('#progress');
    if(film)$('#memory').onclick=()=>{memory=true;cap.kind='gif';restart()};
    $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#toc').onclick=()=>Pond.album();
    function step(dir){
      chosen=clips[(clips.indexOf(chosen)+clips.length+dir)%clips.length];manual=true;memory=false;
      restart()
    }
    let x0;
    pic.onpointerdown=e=>{x0=e.clientX};
    pic.onpointerup=e=>{const dx=e.clientX-x0;if(abs(dx)>57)step(dx>0?-1:1)};
    pic.ondragstart=e=>e.preventDefault();
    function progress(n){status.style.width=round(n)+'%'}
    function show(blob){
      if(cap.url)URL.revokeObjectURL(cap.url);
      cap.url=URL.createObjectURL(blob);pic.src=save.href=cap.url;
      save.download='奶蛙-'+(memory?'刚才的互动':!manual&&cap.kind==='png'?'照片':reactions[chosen][0])+'.'+cap.kind;
      save.removeAttribute('aria-disabled');save.innerHTML=icon('download');progress(0);cap.busy=false;
    }
    async function refresh(){
      const job=++cap.generation,transparent=cap.clear,animated=cap.kind==='gif';
      const replay=memory,available=replay?replayHasLens:!!lens&&!manual;
      const close=available&&framed;
      if(cropBtn){
        cropBtn.hidden=!available;cropBtn.setAttribute('aria-pressed',String(close));
      }
      const s=manual?previewPose(chosen):shorten(snap);
      s.night=snap.night;
      pic.classList.toggle('clear',transparent);clear.setAttribute('aria-pressed',String(transparent));
      if(film)$('#memory').setAttribute('aria-pressed',String(replay));
      clip.setAttribute('aria-pressed',String(animated&&!replay));still.setAttribute('aria-pressed',String(!animated));
      save.removeAttribute('href');save.setAttribute('aria-disabled','true');cap.busy=true;
      progress(4);
      if(!animated){
        render(!manual&&current?{...current,crop:close?current.tight:current.crop,view:{...current.view}}:s,1280,transparent).toBlob(blob=>{if(job===cap.generation&&blob)show(blob)},'image/png');
        return;
      }
      const size=320,frames=[],dur=reactions[chosen][1],count=replay?film.length:clamp(round(dur*15),25,78);
      const clock=i=>round(100*(film[i].t-film[0].t));
      // Centiseconds are rounded on the timeline, not separately, avoiding
      // a growing tempo error when a clip has many frames.
      const delay=Array.from({length:count},(_,i)=>replay?
        (i+1<count?max(2,clock(i+1)-clock(i)):16):round((i+1)*dur*100/count)-round(i*dur*100/count));
      const take=i=>({...film[i],view:{...film[i].view},crop:close?film[i].tight:crop,night:snap.night});
      if(close&&!replay)s.takeLens=lens;
      s.motion=chosen;s.duration=dur;s.grip.strength=0;s.grip.active=false;
      if(!manual&&chosen==='back'&&abs(s.view.yaw)<1.65)s.view.yaw=PI;
      s.age=dur*reactions[chosen][2];
      pic.src=render(replay?take(Math.floor(count*.5)):s,size,transparent).toDataURL('image/png');
      await next();
      for(let i=0;i<count;){
        if(job!==cap.generation)return;
        const span=min(count-i,cap.stage.gl?8:3),shots=[];
        for(let j=i;j<i+span;j++)shots.push(replay?take(j):Object.assign(shorten(s),{t:snap.t+j*dur/count,age:dur*j/count}));
        batch(shots,size,transparent,()=>frames.push(cap.c.getImageData(0,0,size,size).data));
        i+=span;progress(4+74*i/count);await next();
      }
      if(job!==cap.generation)return;
      const blob=await gif(frames,size,delay,job,i=>progress(79+21*(i+1)/count));
      if(job===cap.generation&&blob)show(blob);
    }
    function restart(){
      refresh().catch(()=>{cap.busy=false;save.innerHTML=icon('replay');save.removeAttribute('aria-disabled');progress(0)});
    }
    clear.onclick=()=>{cap.clear=!cap.clear;restart()};
    still.onclick=()=>{memory=false;cap.kind='png';restart()};clip.onclick=()=>{memory=false;cap.kind='gif';restart()};
    save.onclick=e=>{if(!save.getAttribute('href')){e.preventDefault();if(!cap.busy)restart()}};
    save.onkeydown=e=>{if(e.key===' '){e.preventDefault();save.click()}};
    restart();
  }
  Object.assign(Pond,{photo,resetCamera,thumbnails});
})();
