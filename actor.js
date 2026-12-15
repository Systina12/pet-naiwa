'use strict';
(() => {
  const {$,sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round,TAU,clamp,lerp,smooth}=Pond;
  // Name is used by screen readers only. Durations are in seconds, then the cover frame,
  // followed by how much extra space a gesture needs horizontally and vertically.
  const reactions={
    laugh:['捧腹大笑',5.65,.46,.176,.124],giggle:['掩嘴偷笑',2.38,.46,.653],chorus:['双手上天',3.66,.29,1.119,.735],
    heckle:['指着你笑',3.64,.293,.56,.14],floor:['笑到满地打滚',5.35,.55,1.12],smack:['笑到拍地',4.1,.52,.84],
    side:['惊鸿一瞥',3.24,.45,.1],glare:['眼神游移',2.73,.431],think:['托腮沉思',3.86,.475],lean:['探头',2.84,.44],
    blink:['眨眼',1.67,.38],pout:['气鼓鼓',2.32,.42],shy:['捂脸偷看',3.12,.42],
    alarm:['吓到抱头',2.75,.293,.29,.553],disgust:['抱臂嫌弃',2.84,.463],rain:['委屈抹泪',3.58,.37],
    rub:['摸头眯眼',2.39,.34],nod:['点头',2.23,.37],shake:['使劲摇头',2.42,.313],lick:['吐舌头',2.71,.371],
    wave:['招手',2.78,.34,.81,.11],high:['击掌',2.17,.399,.65,.18],fist:['握拳',2.9,.438,.42],peace:['剪刀手',2.95,.37,.24,.11],
    salute:['敬礼',2.42,.33,.36],thumb:['竖大拇指',2.48,.369,.47],bonk:['挠后脑勺',2.94,.51,.35],
    prayer:['拜托了',3.48,.417],clap:['拍手',2.99,.412,.23],warm:['搓搓手',2.69,.36],hug:['张开手抱抱',3.52,.306,1.13],
    kick:['踢腿',2.11,.331,.907],stomp:['跺脚',2.94,.414,.28,.19],dance:['扭摆舞',4.35,.434,.93,.25],
    disco:['左右指天',4.39,.328,1.03,.55],jump:['蹦起来',2.02,.362,.98,1],spin:['转圈',2.61,.137,1.11],
    long:['拉长脸',2.04,.279,.83,.393],float:['拎起来',2.83,.343,1.089,1.41],sit:['一屁股坐下',3.05,.46,.65],
    crawl:['手脚并用',4.37,.399,1.514,.233],snooze:['躺平',5.37,.54,1.09],nap:['捂嘴打哈欠',4.88,.38],back:['回头',2.66,.449,.42],
    sip:['吸珍珠奶茶',4.21,.457],gulp:['仰头喝水',4.62,.515,.24,1.031],phone:['看手机笑出声',5.14,.57,.15],rose:['递玫瑰',3.99,.53,.65],
    slice:['吃披萨',3.87,.336],cold:['咬冰棍',3.67,.356],love:['捧心',3.2,.455],smile:['歪头笑',2.07,.37],
    call:['招手喊安迪',2.64,.223,.367,.2],chat:['嘎嘎滴辣',2.364,.239,.502,.124],spicy:['吃辣虾',4.589,.132,.49,.29],
    holdhead:['抱头大笑',5.28,.375,.452,.345],gasp:['张大嘴笑',4.04,.417,.242,.172],rainlaugh:['仰天大笑',4.318,.35,1.259,.462],
    sole:['抬脚给你看',3.309,.403,.464,.136],peekaboo:['先捂脸再捧腹',3.716,.23,.512,.076],listen:['听到了',3.215,.357,.334,.179],
    dash:['大步跑来',3.587,.492,.93,.294],rollarm:['大抡臂',4.229,.433,.983,.585],sidestep:['闪身步',3.759,.437,.872,.135],
    crossstep:['叉腰交叉步',4.683,.347,.396,.08],funk:['捂嘴抱臂舞',4.207,.423,.577,.146],squat:['摊手蹲下',3.887,.481,1.417,.114],
    tumble:['失足前滚翻',4.974,.321,1.292,.441],airspin:['笑到空中打转',4.543,.384,1.439,1.898],stretchup:['长手打招呼',3.581,.413,1.177,1.562],
    prance:['探步摇摆',4.713,.372,.875,.55],cupface:['捧脸歪头',3.351,.337,.093],swayback:['背手摇肚子',4.312,.36,.181,.161],trip:['跑着跑着摔了',5.053,.593,1.29,.23],
    dizzy:['被拍得头晕',3.381,.271,1.109,.099],
    splitsides:['笑弯了腰',4.881,0.379,0.31,0.07],
    backflop:['后空翻趴趴',4.427,0.286,1.496,1.133],
    shadow:['和空气打拳',4.569,0.14,1.907,0.637],
    balance:['独脚抱臂',4.268,0.413,1.484,0.437],
    psst:['迈小步喊安迪',3.924,0.373,0.571,0.197],
    stair:['两手轮流招',4.887,0.304,1.184,0.259],
    tiptoe:['踮脚转身',4.656,0.393,1.375,0.264],
    kip:['趴下再弹起',4.433,0.619,1.395,0.586],
    glass:['挤脸吐舌',4.071,0.492,0.32,0.092],
    smooch:['送你飞吻',2.948,0.422,0.47,0.287],
    bedphone:['躺着刷手机',5.73,.51,1.497,.35],footlaugh:['看脚丫笑翻',5.246,.568,1.645,.237],
    readpalm:['盯着手心看',3.619,.525,.591,.283],shrug:['两手一摊',3.39,.338,1.408,.21],
    squeeze:['挤成一团',3.883,.398,1.048,.857],doze:['吵醒了又睡',5.207,.302,1.457,.221],
    angel:['合掌长出小翅膀',4.336,.242,.716,.533],spotlight:['戴上墨镜登场',4.712,.422,.648,.532],
    pleats:['领结百褶舞',4.932,.615,1.119,.738],flop:['垂耳坐地笑',4.882,.417,.516,.219],
    melon:['西瓜摔了',5.537,.184,.628,.271],savefruit:['接住西瓜',4.47,.559,.361,.147],
    catchrain:['伸手接雨',4.398,.369,.545,.24],sill:['倚栏笑出声',4.584,.411,.572,.186],
    frock:['蝴蝶结蓬蓬舞',4.795,.219,.535,.291],
    sweater:['红毛衣捧腹',5.65,.455,.44,.661],jacket:['领带交叉步',4.683,.481,.785,.241],
    twins:['拍肩一起笑',5.865,.394,2.165,.161],chorale:['一唱一和',5.619,.58,2.175,.182],duet:['一起交叉步',5.374,.453,2.688,.219],
    home:['站好给你看',4.738,.132,.019,.005]
  };
  // Clip, start in the motion, start in the source, audible duration, playback rate.
  const cues={
    frock:['laugh',3.894,.13,.672,1.092],
    sweater:['laugh',.226,.136,4.816,.978],jacket:['laugh',3.274,3.127,.825,1.062],
    twins:['laugh',1.11,.147,4.148,1.031],chorale:['laugh',.643,.561,4.289,1.018],
    flop:['laugh',.571,.342,3.341,1.037],pleats:['laugh',3.471,3.063,.864,1.108],
    bedphone:['laugh',2.058,.416,2.171,1.025],footlaugh:['laugh',2.071,.91,2.132,1.044],
    psst:['andi',1.237,0,1.152,1.043],splitsides:['laugh',.227,.251,4.286,1.011],laugh:['laugh',.16,0,5.041,1],giggle:['laugh',.245,1.191,1.219,1.127],
    chorus:['laugh',.196,0,3.16,1.046],floor:['laugh',.229,.006,4.782,1],
    smack:['laugh',.179,.089,3.386,1.072],heckle:['laugh',.24,.237,2.89,.973],
    phone:['laugh',2.01,.313,2.297,1],holdhead:['laugh',.261,0,4.685,1.032],
    tumble:['laugh',.428,0,3.581,1.046],sole:['laugh',.557,1.016,1.518,1.098],
    call:['andi',.173,0,1.152,1],wave:['andi',.359,0,1.152,1],
    spicy:['spicy',1.561,0,1.128,1],chat:['spicy',.342,0,1.128,1],
    savefruit:['laugh',1.442,.232,2.133,1.118],sill:['laugh',1.612,.158,2.267,1.014],rainlaugh:['laugh',.414,0,3.087,.971],crossstep:['laugh',.457,.36,3.219,1.046],
    prance:['laugh',3.683,1.206,.618,1.12],peekaboo:['laugh',1.49,1.409,1.393,1.14],
    gasp:['laugh',.976,0,2.555,1.1],airspin:['laugh',.377,.38,3.52,1.033]
  };
  const cueLevel=(id,f)=>{
    const cue=cues[id];if(!cue)return 0;
    const [name,start,offset,span,rate]=cue,frame=(f-start)*rate;
    if(frame<0||frame>span)return 0;
    const env=Pond.levels?.[name];if(!env)return 0;
    const pos=(frame+offset)*40,base=Math.floor(pos);
    const sample=i=>((env[i]||0)*.715+(env[i+1]||0)*.146+(env[i-1]||0)*.139)*.01;
    return lerp(sample(base),sample(base+1),pos-base)*smooth(span,span-.071,frame);
  };
  const food={tea:['奶茶','sip'],bottle:['水','gulp'],pizza:['披萨','slice'],ice:['冰棍','cold'],flower:['玫瑰','rose'],mobile:['手机','phone'],shrimp:['辣虾','spicy'],melon:['西瓜','melon']};
  const modes=['pet','pinch','stretch','tickle','feed'];
  const home={yaw:.176,pitch:.068,zoom:1,aim:1.765,shiftX:0,shiftY:0,focalX:0,focalY:0,follow:''};
  const state={
    w:1,h:1,unit:1,dpr:1,night:!!Pond.read('night',false),audio:!!Pond.read('audio',true),mode:'pet',
    t:0,idle:0,frame:0,motion:'',age:0,duration:0,side:1,food:'tea',serial:0,
    quiet:matchMedia('(prefers-reduced-motion: reduce)').matches,
    view:{...home,yaw:.853,pitch:.106},
    gaze:{x:0,y:0,tx:0,ty:0,until:0},
    grip:{active:false,side:1,zone:'',x:0,y:0,z:0,tx:0,ty:0,tz:0,
      dx:0,dy:0,dz:0,vx:0,vy:0,vz:0,squeeze:0,strength:0,hold:0,mode:''},
    paws:[],projected:{},joints:{},
    grab:null,portrait:false,
    reduced:false
  };
  function camera(s){
    const {yaw,zoom,aim,shiftX,shiftY}=s.view;
    let pitch=s.view.pitch,rise=0;
    // Match the high angle of r17. This is deliberately relative to the
    // current orbit; cancel the cut gently when the viewer interrupts.
    if(!s.framePose&&!s.quiet){
      if(s.motion==='rainlaugh')rise=smooth(.201,1.179,s.age)*smooth(3.949,2.886,s.age)*
        (.565+.113*smooth(.67,1.436,s.age)+.051*sin(s.age*3.117))*smooth(1.023,.361,pitch);
      if(!s.portrait&&s.blend?.rainView&&s.age<.584)
        rise=lerp(s.blend.rainView,rise,smooth(0,.584,s.age));
    }
    pitch+=rise;
    const a=cos(yaw),b=sin(yaw),u=sin(pitch),v=cos(pitch);
    const sideRail=s.w>=1.22*s.h&&s.h<625;
    const reserve=s.portrait?0:(s.devicePad||0)+(s.trayOpen||0)*(s.traySize||0);
    const dx=sideRail?reserve:0,dy=sideRail?0:reserve;
    const margin=sideRail?36:min(208,max(161,s.h*.231)),usableH=max(138,s.h-margin-dy);
    const reach=s.room||0,air=s.air||0;
    const unit=min(usableH/(3.986+air*.80),max(124,s.w-(sideRail?150:18)-dx)/(2.65+reach*1.11))*zoom;
    // During a pinch the selected point must stay under the finger.
    // Only follow a moving eye / paw when all the skin handles are free.
    // Distances are camera-plane world units so rotating the phone, opening
    // the food drawer or squatting never leaves a stale pixel offset.
    const frame=zoom>1&&!s.portrait&&!s.framePose;
    const weight=frame?(zoom-1+smooth(1,3.46,zoom))/zoom:0;
    const cx=(s.w-dx)*.5+weight*unit*(shiftX-(s.view.focalX||0));
    const cy=(s.h-dy)*.5-(sideRail?0:17)+weight*unit*(shiftY-(s.view.focalY||0))
      +(1-weight)*(air*.28-(s.reframe||0))*unit;
    s.unit=unit;
    const cam={rise,weight,right:[a,0,-b],up:[-b*u,v,-a*u],forward:[b*v,u,a*v],aim,cx,cy,unit,depth:12.7};
    cam.project=(x,y,z)=>{
      if(Array.isArray(x))[x,y,z]=x;
      y-=aim;
      let flat=x*b+z*a,d=flat*v+y*u,r=cam.depth/(cam.depth-d);
      return {x:cam.cx+(x*a-z*b)*unit*r,y:cam.cy-(y*v-flat*u)*unit*r,d,r};
    };
    cam.unproject=(dx,dy,d=0)=>{
      let k=(1-d/cam.depth)/unit;
      return [(a*dx+b*u*dy)*k,-v*dy*k,(-b*dx+a*u*dy)*k];
    };
    s.camera=cam;
    return cam;
  }
  // Keep the full expression in frame even on the laugh's deep bow.
  // Perspective stays identical to orbit mode: move the film gate, not the actor.
  function followLens(s){
    const c=s.camera,v=s.view;
    if(!c.weight||!v.follow)return;
    const locked=s.grip.active||s.grab?.tracking;
    const now=s.t;
    if(locked){s.focusStamp=now;return}
    const anchor=s.projected[v.follow];
    if(!anchor)return;
    let x=anchor.x,y=anchor.y;
    if(v.follow==='nose'){
      const brow=s.projected.eye,mouth=s.projected.mouth,chin=s.projected.chin;
      x=.45*brow.x+.42*mouth.x+.13*chin.x;
      y=.45*brow.y+.42*mouth.y+.13*chin.y;
    }
    const amount=s.focusStamp===undefined?1:1-exp(-min(.145,max(0,now-s.focusStamp))*15);
    s.focusStamp=now;
    const moveX=amount*((x-c.cx)/c.unit-v.focalX),moveY=amount*((y-c.cy)/c.unit-v.focalY);
    v.focalX+=moveX;v.focalY+=moveY;
    const dx=c.weight*c.unit*moveX,dy=c.weight*c.unit*moveY;
    c.cx-=dx;c.cy-=dy;
    for(const id in s.projected){
      const spot=s.projected[id];spot.x-=dx;spot.y-=dy;
    }
  }
  const newPose=()=>({
    bend:0,lean:0,turn:0,spin:0,stretch:1,width:1,lift:0,tilt:0,slide:0,glide:0,swing:0,tuck:0,lie:0,roll:0,twist:0,
    pupil:1,close:0,wink:0,smile:.434,open:.001,mouth:.445,pout:0,blush:.03,squint:0,brow:0,
    gazeX:0,gazeY:0,breath:0,shiver:0,head:0,cheek:0,tear:0,tongue:0,tongueX:0,grin:0,weight:0,
    hands:[[.321,1.769,.91],[.321,1.8,.91]],feet:[[.487,.099,-.087],[.487,.099,-.087]],
    palmPitch:[0,0],palmYaw:[0,0],contact:0,sole:[0,0],toeTurn:[0,0],boot:[1,1],
    elbow:[.185,.185],curl:[0,0],aim:[0,0],manual:[0,0],fan:[0,0],fist:[0,0],palm:[1,1],sign:[0,0],reach:[0,0],
    splay:[0,0],flex:[0,0],groundPalm:[0,0],palmLift:[0,0],swallow:0,lip:0,jaw:0,flank:0,soften:0,prop:'',propSize:0,propX:0,propY:0,propZ:0,propTip:0,propRoll:0,liquid:1,bite:0,drop:0,smash:0,scroll:0,swipe:0,press:0
  });
  // Grounded actions have a stationary support leg. Solve ankle targets
  // back through the body's yaw and squash; a swinging foot is released
  // to follow its own arc. No integration or hidden pose history, so a
  // thumbnail, GIF, an interrupted gesture, and live playback all agree.
  const freeSteps=new Set(['home','flop','airspin','floor','trip','backflop','kip',
    'spin','dash','prance','sidestep','crossstep','tiptoe','tumble','snooze','bedphone','footlaugh','doze']);
  function footing(p,id,t,side){
    if(freeSteps.has(id))return;
    if(id==='shadow')p.twist*=.468;
    const a=p.spin+p.twist,A=cos(a),B=sin(a),w=p.width+.46*(1-p.stretch)+p.breath;
    const S=(l,r)=>smooth(l,r,t),arc=(l,r)=>sin(PI*S(l,r));
    const anchor=id==='stair'?S(2.731,2.239)+S(3.89,4.327):1;
    for(let i=0;i<2;i++){
      const sign=i*2-1,d=sign*side,q=p.feet[i];
      const loose=1-smooth(.12,.299,q[1]);
      let X=sign*.487,Z=-.089,yaw=sign*.682,k=loose,raise=0;
      if(id==='shadow'){
        const at=d>0?.032:.24,out=d>0?3.935:3.696;
        const step=S(at,at+.242)-S(out,out+.361);
        X+=sign*.038*step;Z+=(.093-d*.218)*step;yaw-=.361*side*step;
        raise=.145*arc(at,at+.242)+.152*arc(out,out+.361);
        k=1;
        raise+=.611*max(0,-p.sole[i])+.078*max(0,-p.flex[i]);
      }else if(id==='swayback'){
        const pitch=max(0,-p.sole[i]);
        q[1]+=.273*pitch+.052*max(0,-p.flex[i]);
        k=1-.618*smooth(.116,.56,pitch);
      }else if(id==='crawl'){
        // A four-beat gait. A grounded hand and the opposite foot form
        // the diagonal brace; they only advance while in flight.
        const at=sign>0?.059:.274,out=sign>0?3.261:3.599;
        const step=S(at,at+.294)-S(out,out+.351);
        const phase=(t-.731)*8.932,turn=-.551*side,R=cos(turn),T=sin(turn);
        const shift=leg=>{
          let b=0;
          for(let n=leg===1?PI:0;n<8*PI;n+=TAU){
            const u=.731+(n+PI)/8.932;
            b=lerp(b,smooth(.529,3.127,u),smooth(n-1.482,n+1.482,phase));
          }
          return b;
        };
        const stepAt=(x,z,b)=>[R*x+T*z+side*(.327-.607*b),R*z-T*x-.349+.725*b];
        const [xf,zf]=stepAt(sign*.611,-.382,shift(sign));
        X=lerp(X,xf,step);Z=lerp(Z,zf,step);yaw+=turn*step;k=1;
        raise=.179*arc(at,at+.294)+.196*arc(out,out+.351);
        const arm=S(.327,.583)-S(3.223,3.482);
        if(arm){
          const [hx,hz]=stepAt(.746*sign,1.14,shift(-sign)),h=p.hands[i];
          const jx=hx-p.slide,jz=hz-p.glide,up=p.palmLift[i];
          h[0]=lerp(h[0],sign*(jx*A-jz*B)/w,arm);
          h[2]=lerp(h[2],(jx*B+jz*A)/(w+.021)-.374*up+.019,arm);
        }
      }else if(id==='smack'||id==='sit'){
        const slap=id==='smack',at=slap?(d>0?.252:.541):(d>0?.022:.13),
          out=slap?(d>0?3.324:3.001):(d>0?2.511:2.306),span=slap?.339:.327;
        const step=S(at,at+span)-S(out,out+.357);
        const r=slap?-.325*side:-.24*side,
          x=sign*(slap?(d>0?.366:.84):.627),z=slap?.857:1.161;
        X=lerp(X,x*cos(r)+z*sin(r)+(slap?.143:.105)*side,step);
        Z=lerp(Z,z*cos(r)-x*sin(r),step);yaw+=r*step;
        raise=(slap?.246:.19)*(arc(at,at+span)+arc(out,out+.357));k=1;
      }else if(id==='squat'){
        const at=d>0?.224:.674,out=d>0?3.188:2.874;
        const step=S(at,at+.467)-S(out,out+.369);
        X+=sign*.246*step;Z+=(.179-.127*d)*step;
        raise=.159*arc(out,out+.369);k=1;
        yaw+=side*.173*step;
      }else if(id==='psst'){
        const stride=.292,phase=(t-.237)/stride;
        // Each foot lands where the chest will be half a stride later.
        const beat=u=>.711*(smooth(.19,2.152,u)-smooth(2.994,3.628,u));
        for(let j=d>0?0:1;j<12;j+=2){
          const end=.237+(j+1.49)*stride;
          const k=smooth(j+.021,j+.974,phase);
          Z=lerp(Z,-.089+beat(end),k);
        }
        if(t>3.13)raise=.139*arc(d>0?3.181:3.433,d>0?3.433:3.707);
        k=.91+.09*loose;
      }else if(id==='smooch'){
        const at=d>0?.452:.85,out=d>0?2.187:2.417;
        const step=S(at,at+.43)-S(out,out+.382);
        Z+=(.386+.104*d)*step;X-=.106*sign*step;
        raise=.106*arc(at,at+.43)+.136*arc(out,out+.382);k=1;
      }else if(id==='balance'&&d<0){
        const gather=S(.691,1.076)-S(3.055,3.518);
        X-=sign*.203*gather;Z+=.048*gather;raise=.088*arc(3.055,3.518);
      }else if(id==='back'){
        const at=d>0?.098:.426,out=d>0?1.941:1.613;
        const step=S(at,at+.321)-S(out,out+.318);
        X=lerp(X,-.085*side,step);Z=lerp(Z,-.48*d,step);
        q[1]=.099;
        raise=(d>0?.346:.201)*(arc(at,at+.321)+arc(out,out+.318));
        yaw+=side*1.517*step;k=1;
      }else if(id==='funk'){
        const gate=S(.096,.521)-S(3.231,3.791);
        k=.986-.574*smooth(.118,.311,q[1]);
        X-=.063*sign*gate;
      }
      if(!k||!anchor)continue;
      k*=anchor;
      if(raise>0)q[1]=max(q[1],.099+raise);
      const x=X-p.slide,z=Z-p.glide;
      const xx=(x*A-z*B)/w,zz=(x*B+z*A)/(w+.021);
      q[0]=lerp(q[0],sign*xx,k);q[2]=lerp(q[2],zz,k);
      const angle=a-TAU*round(a/TAU),local=sign*(yaw-angle)-.682+.261*max(0,q[2]);
      p.toeTurn[i]=lerp(p.toeTurn[i],local,k*.968);
    }
  }
  // Hand-keyed laugh. A short false start, two overlapping fits and a
  // wind-up before the deadpan. Neck, palms and centre of gravity lag by
  // different amounts so that the rib cage does not move as a rigid board.
  const surges=[
    [0,0,0,0],[0.19,0.14,0,0.1],[0.44,0.29,0.024,0.151],[0.663,0.742,0.118,0.334],
    [0.845,0.847,0.123,0.502],[1.042,0.731,0.164,0.423],[1.254,0.199,0.045,0.135],[1.402,0.281,0.031,0.188],
    [1.694,0.819,0.434,0.536],[1.874,0.91,0.484,0.586],[2.019,0.819,0.432,0.568],[2.248,0.863,0.691,0.649],
    [2.403,1,0.91,0.729],[2.568,0.959,0.731,0.735],[2.781,0.707,0.367,0.655],[2.925,0.776,0.62,0.661],
    [3.087,0.94,1,0.784],[3.261,0.97,0.871,0.766],[3.507,0.793,0.67,0.691],[3.746,0.705,0.575,0.643],
    [3.987,0.667,0.541,0.629],[4.138,0.417,0.276,0.436],[4.316,0.115,0.123,0.263],[4.512,-0.254,0.026,0.073],
    [4.681,-0.339,0,-0.134],[4.943,-0.361,0,-0.143],[5.14,-0.336,0,-0.162],[5.269,-0.257,0.023,-0.079],
    [5.51,0,0,0],
  ];
  function surge(sec,axis){
    const a=surges,n=a.length;
    if(sec<=0)return 0;
    let k=1;
    while(k<n&&a[k][0]<sec)k++;
    if(k===n)return 0;
    const A=a[max(0,k-2)][axis],B=a[k-1][axis],C=a[k][axis],D=a[min(n-1,k+1)][axis];
    const t=(sec-a[k-1][0])/(a[k][0]-a[k-1][0]);
    return B+.5*t*((C-A)+t*((2*A-5*B+4*C-D)+t*(3*B-3*C+D-A)));
  }
  // Both actors have their own planted feet, wrists and torso clock.
  // The one on the left surprises a stone-faced friend, then the two
  // alternate catching their breath as the same laugh overtakes them.
  function partner(s,p,side){
    const f=s.age,tag=s.motion;
    if(tag!=='twins'&&tag!=='chorale'&&tag!=='duet')return;
    const d=side,am=tag==='twins',dance=tag==='duet',span=s.duration;
    const carry=!s.portrait&&s.keepPair;
    const appear=(carry?1:smooth(.073,.551,f))*smooth(span-.013,span-.527,f);
    const vis=(carry?1:smooth(.116,.573,f))*smooth(span-.034,span-.477,f);
    const start=am?1.122:dance?.381:.648;
    const ramp=smooth(start-.161,start+.094,f)*smooth(span-.296,span-.723,f);
    const q=f-start;
    function take(guest){
      const phase=guest?.641:0;
      const clip=dance?'crossstep':'laugh';
      const duration=reactions[clip][1];
      const age=clamp(q*(guest?1.047:.992)+.212+phase,.007,duration-.501);
      const c={...s,age,t:s.t+phase,motion:clip,duration,side:guest?-d:d,rest:0,portrait:true,
        grip:{active:false,strength:0},gaze:{until:0},grab:null,blend:null,framePose:null};
      return animate(c);
    }
    const A=take(false),B=take(true);
    const right=d>0?1:0;
    const faceIn=am?smooth(.252,.63,f)*smooth(1.62,.997,f):smooth(.221,.53,f)*smooth(1.717,.894,f);
    const distance=dance?1.379:am?1.068:1.063;
    function stage(person,reference,sign,guest){
      const wait=sin(6.931*f+(guest?.571:0));
      const weight=ramp*(guest&&am?smooth(.968,1.407,f):1);
      for(const key of ['smile','grin','mouth','open','close','tilt','soften','lean','head','flank','twist','jaw','tuck','stretch','bend','turn','spin','swing','pupil','breath','shiver','gazeX','gazeY','squint','blush','lip']){
        person[key]=lerp(person[key],reference[key],weight);
      }
      person.slide=sign*distance*appear;
      person.glide+=guest?-.069*appear:0;
      person.spin=person.spin*.596-sign*(faceIn*(am&&!guest?.74:.241)+(dance?.187:.194)*ramp);
      person.lean=person.lean*.647-sign*.024*faceIn;
      person.turn-=sign*(.222*faceIn+.086*ramp);
      person.bend*=dance?.901:.874;
      person.gazeX=lerp(person.gazeX,-sign*.721,faceIn);
      person.grin*=.918+.071*wait;
      for(let i=0;i<2;i++){
        for(const key of ['hands','feet']){
          const a=person[key][i],b=reference[key][i];
          for(let k=0;k<3;k++)a[k]=lerp(a[k],b[k],weight);
        }
        for(const k of ['elbow','curl','aim','manual','fan','fist','sign','palm','reach','splay','flex','sole','toeTurn','boot','palmPitch','palmYaw']){
          person[k][i]=lerp(person[k][i],reference[k][i],weight);
        }
        if(i!==(sign>0?0:1)){
          person.feet[i][1]+=.188*sin(PI*appear);
        }
      }
    }
    const guest=newPose();
    stage(p,A,-d,false);stage(guest,B,d,true);
    if(am){
      // A quick double pat while the statuesque friend looks over.
      const tap=smooth(.329,.747,f)*smooth(1.29,.958,f),beat=sin(28.5*f+.361);
      const a=p.hands[right];
      a[0]=lerp(a[0],1.057+.112*beat,tap);
      a[1]=lerp(a[1],2.774+.031*beat,tap);
      a[2]=lerp(a[2],1.169+.097*beat,tap);
      p.manual[right]=lerp(p.manual[right],1,tap);
      p.aim[right]=lerp(p.aim[right],.493,tap);
      p.fan[right]=lerp(p.fan[right],.526,tap);
      p.reach[right]=lerp(p.reach[right],.475,tap);
      p.elbow[right]=lerp(p.elbow[right],.218,tap);
      guest.tilt+=.118*d*tap;guest.head-=.129*tap;
      const h=guest.hands[right];h[0]+=.289*faceIn;h[1]-=.394*faceIn;h[2]-=.448*faceIn;
    }
    if(!am&&!dance){
      // Both turn in to catch the other's eye, then one doubles over
      // while the other throws their head back. Inner hands drop loose.
      const call=sin((f-.36)*3.671+.221*sin(5.91*f));
      for(const [actor,sign]of [[p,-d],[guest,d]]){
        const alternate=sign*call,turn=smooth(.087,.689,alternate);
        const exhale=sin(14.91*f+sign*.663);
        const back=1-turn,spare=sign<0?1:0,other=1-spare;
        actor.turn+=sign*ramp*(-.217-.083*turn);
        actor.spin-=sign*.201*ramp;
        actor.lean+=sign*(.051*back-.019*turn)*ramp;
        actor.tilt+=sign*(.117*back-.037*turn)*ramp;
        actor.bend=lerp(actor.bend,.36*alternate-.067+.112*exhale,ramp*.662);
        actor.tuck+=ramp*(.129*turn+.017*exhale);
        actor.head+=ramp*(.117*turn-.063*back);
        actor.stretch+=ramp*(.037*back-.018*turn);
        for(let j=0;j<2;j++){
          const i=j?other:spare,a=actor.hands[i];
          const hang=j?back:1;
          const w=ramp*(j?.726:.982)*hang;
          a[0]=lerp(a[0],j?.993:.899,w);
          a[1]=lerp(a[1],1.029+.061*exhale+.074*turn,w);
          a[2]=lerp(a[2],.091+.212*back,w);
          actor.manual[i]*=1-w;actor.elbow[i]=lerp(actor.elbow[i],.144,w);
          actor.palmPitch[i]=lerp(actor.palmPitch[i],-.072,w);
        }
      }
    }
    // A single shader pass shares the expression, but not the silhouette.
    for(const k of ['grin','smile','open','close','pout','mouth','pupil','lip','squint','blush','jaw','wink','tear','tongue'])guest[k]=p[k];
    guest.weight=1;
    if(vis>.002)p.partner={pose:guest,vis,scale:vis*(dance?.889:am?1.025:.931),group:tag,side:d};
  }
  function animate(s){
    const p=newPose(),t=s.t,id=s.motion,f=s.age,n=clamp(f/max(s.duration,.01));
    const active=id&&n<1, w=active?smooth(0,.164,f)*smooth(s.duration,s.duration-min(s.duration*.204,id==='laugh'?.414:.691),f):0;
    const g=s.grip, side=s.blend?.nextSide||s.side, hand=side>0?1:0,inv=1-hand;
    const e=sin(9*f),pulse=sin(18*f),sw=sin(4*f),sway=sin(6*f),soft=s.quiet?.35:1;
    const wiggle=sin(3*f),raw=sin(1.9*t);
    const a=(i,j)=>smooth(i,j,f), gate=(i,j,k,l)=>a(i,j)*a(l,k);
    const pulseAt=(o,length)=>sin(PI*clamp((f-o)/length));
    const set=(kv,b=w)=>{for(let k in kv)p[k]=lerp(p[k],kv[k],b)};
    const mixpoint=(pt,x,y,z,amt=w)=>{
      pt[0]=lerp(pt[0],x,amt);pt[1]=lerp(pt[1],y,amt);pt[2]=lerp(pt[2],z,amt);
    };
    const arm=(i,x,y,z,elb=.24,curl=0,b=w)=>{mixpoint(p.hands[i],x,y,z,b);p.elbow[i]=lerp(p.elbow[i],elb,b);p.curl[i]=lerp(p.curl[i],curl,b)};
    const both=(...args)=>{arm(0,...args);arm(1,...args)};
    // Wrist angle is local to the side of the body. Each hand can open, fold or point independently.
    const fingers=(i,theta,fan=0,fist=0,sign=0,size=1,reach=0,b=w)=>{
      p.aim[i]=theta;p.manual[i]=b;p.fan[i]=fan*b;p.fist[i]=fist*b;p.sign[i]=sign;
      p.palm[i]=lerp(1,size,b);p.reach[i]=reach*b;
    };
    const palms=(...args)=>{fingers(0,...args);fingers(1,...args)};
    const foot=(i,x,y,z,b=w)=>mixpoint(p.feet[i],x,y,z,b);
    // Contact is staged heel → pad → toes. Keep the same foot as pivot
    // while the other one folds, lands or turns out to take its weight.
    const toes=(i,spread,curl,out=0,b=w)=>{
      p.splay[i]=lerp(p.splay[i],spread,b);p.flex[i]=lerp(p.flex[i],curl,b);
      p.toeTurn[i]+=out*b;
    };
    const flick=(on,top,off)=>gate(on,top,top,off);
    const prop=(kind,x,y,z,size,tip=0,roll=0)=>{
      p.prop=kind; p.propX=x;p.propY=y;p.propZ=z;p.propSize=size*w;p.propTip=tip;p.propRoll=roll;
    };
    const blinkTime=(t+1.2)%5.67;
    p.close=clamp(1-abs(blinkTime-.165)/.115)+clamp(1-abs(blinkTime-3.83)/.107);
    const free=s.gaze.until<t;
    let gx=free?.16+.134*sin(t*1.43)+.113*sin(.79*t):s.gaze.x;
    let gy=free?.04*cos(t*1.43)-.03:s.gaze.y;
    p.gazeX=(free||s.gaze.until===0)&&!id?gx+1.128*sin(s.view.yaw):gx;p.gazeY=gy;
    p.breath=.014*raw*soft;p.lean=.008*sin(1.25*t)*soft;p.bend=.007*sin(1.9*t)*soft;
    p.turn=.041*gx+.012*sin(t*.9);p.head=.018*gy+.006*raw;
    p.tilt=.01*cos(1.2*t);
    for(let i=0;i<2;i++){
      p.hands[i][1]+=.014*sin(t*1.9+i*.6);p.hands[i][0]+=.008*cos(t*1.92+i);
    }
    p.weight=w;
    // Idle palms settle on the forward curve of the belly, not at the sides.
    if(s.rest&&!id){
      for(let i=0;i<2;i++){
        const r=smooth(i*.086,.914+i*.086,s.rest);
        arm(i,.313,1.891+.014*sin(t*1.87+.37*i),.914+.009*cos(1.97*t+i*.47),.133,0,r);
        p.palm[i]=1+.13*r;
        p.palmPitch[i]=.146*r;
        if(!i){
          p.mouth*=1+.038*r;p.smile-=.456*r;
          p.pupil*=1-.037*r;p.head-=.082*r;
        }
      }
    }
    const touchRoof=(b=1)=>{
      both(.485,3.268+.06*e,.291,.68,1.044,w*b);palms(1.971,.51,.17,0,1.085,0,w*b)
    };
    const tickle=(rock,loud=1,b=1)=>{
      const beat=.5+.5*sin(17.1*f),amp=b*w;
      set({smile:1,open:.255+loud*(.428+.223*beat-.058*rock),mouth:.499+.151*loud+.022*e,
        close:1,tilt:-.101+.081*sw+.023*sin(13*f),blush:.44,bend:.06+.371*rock+.038*pulse,
        lean:.03*sw+.015*pulse,stretch:.976+.024*pulse-.022*rock,grin:1,
        head:-.018+.046*rock+.026*e,tear:.053+.083*beat,shiver:.011*pulse,turn:-.046+.087*sw,tuck:.028+.049*beat},amp);
      both(.224+.012*e,1.782+.043*pulse-.036*rock,.93,.159,-.201,amp);
      p.hands[hand][1]+=.035*amp;p.hands[inv][1]-=.03*amp;
    };
    const flop=(b,laughing)=>{
      set({lie:1.343+.061*sw,spin:-1.13*side,roll:.04*sway,bend:0,lean:0,tilt:.02*e,head:.2+.026*sw,stretch:1.001,
        slide:-.034*side,tuck:.027,wink:0,turn:.42*side},w*b);
      for(let i=0;i<2;i++){
        const d=i*2-1,q=.5+.5*d*sin(10.5*f);
        foot(i,.481+.123*q,laughing?.221+.364*q:.116,laughing?.186+.606*q:-.184,w*b)
      }
    };
    const fold=(amount=1)=>{
      arm(0,-.285,2.084,.824,.17,.05,w*amount);arm(1,-.317,2.277,.726,.146,.09,w*amount);
      palms(2.982,0,.43,0,1,0,w*amount)
    };
    switch(id){
      case 'sweater':case 'laugh':{
        const burst=a(.114,.297)*a(5.258,5.119);
        const bow=surge(f,1),hunch=surge(f-.049,1),press=surge(f-.063,3);
        const slant=surge(f+.043,2),deep=surge(f-.103,2),back=max(0,-bow);
        const ha=sin(15.16*f-1.067),kick=sin(15.16*f+.582),roll=sin(6.214*f+.798);
        const pop=cueLevel(id,f),hold=a(.203,.487)*a(5.473,5.124);
        tickle(.17+.49*bow+.081*ha,1,burst);
        set({grin:1,smile:1,close:1,mouth:.669+.037*ha+.031*pop,open:.931+.066*ha,
          lean:-.023*bow-.102*slant+.021*roll,tilt:.014*roll+.427*slant,
          swing:.075*deep-.022*roll,flank:.044*roll+.022*deep,soften:.024*kick-.064*press+.013*ha,
          lip:.017*roll,jaw:.027+.008*kick,shiver:.008*ha,
          bend:.073+.552*bow-.348*back+.031*ha+.029*roll,
          turn:-.021-.038*roll-.103*deep,stretch:.99+.016*kick-.059*press,
          spin:-.211*bow-.085*slant-.042*roll,twist:.053*press+.071*deep,
          tuck:.054+.255*press+.041*roll-.021*kick,
          head:.002+.256*(hunch-bow)+.088*bow-.261*back+.031*ha-.041*deep,tear:.055*deep},w*burst);
        both(.183+.007*ha,1.883+.202*bow+.031*kick+.057*back,.806-.078*bow-.017*press,.315+.066*roll,-.214,w*hold);
        for(let i=0;i<2;i++){
          const d=i*2-1,load=clamp(.306+.617*press-.126*d*roll);
          const fingerBend=.146+.107*deep+.061*pop+.032*d*roll;
          p.hands[i][0]+=w*hold*(.024*d*slant-.016*press);
          p.hands[i][1]+=w*hold*(.026*d*roll-.054*d-.012*press);
          p.hands[i][2]+=w*hold*(.016*d+.003*pop);
          fingers(i,3.096+.101*d*roll+.061*press,.192+.027*kick,fingerBend,0,1.021,0,w*hold);
          toes(i,load,-.147*load,.036*d*roll,w*burst);
        }
        if(id==='sweater'){
          const slide=side*(.181*sin(4.403*f-.721)+.092*sin(2.532*f+.226))*hold;
          const crown=flick(.069,.338,.893),shake=flick(4.072,4.694,5.114);
          const tip=side>0?1:0;
          p.twist+=slide*.414;p.slide+=slide*.621;p.spin-=slide*1.627;
          p.bend+=shake*.213-.196*crown;p.head+=.153*shake-.271*crown;
          p.tilt+=.173*side*shake;p.lip-=side*.009*ha;
          for(let i=0;i<2;i++){
            const a=2*i-1,load=.92-.112*shake+.031*ha;
            foot(i,.422+.183*hold+.032*a*roll,.071+.039*max(0,a*slide*3.327),-.051-.186*a*slide,w);
            p.hands[i][0]+=.009*hold+.043*max(0,a*slide)*load;
            p.hands[i][2]+=.086*hold;
            p.hands[i][1]-=(.053+.049*abs(slide))*hold;
            p.elbow[i]+=.126*hold;
            p.curl[i]+=.093*shake;
          }
          arm(tip,.542,3.437,.202,.643,-.42,w*crown);
          fingers(tip,1.644, .156,.211,0,.927,0,w*crown);
          set({gazeX:.421*side,gazeY:.719,grin:.16,open:.083,smile:.361,close:.143},w*crown);
        }
        set({gazeX:.017,smile:-.061,close:0,open:.001,grin:0,bend:-.083,stretch:1.025},w*a(5.117,5.257));
      }break;
      case 'holdhead':{
        // Exhale backwards, clamp the temples, bow from the waist. Let each
        // hand find the belly separately instead of dropping both at once.
        const wave=sin(5.478*f-.829),ha=sin(16.734*f+.626),rock=sin(5.478*f+.392);
        const rise=gate(.174,.472,1.309,1.687),down=gate(1.328,1.913,2.333,2.936),last=gate(2.729,3.348,4.128,4.835);
        const pop=flick(2.331,2.664,3.145)+flick(4.229,4.584,4.916),catchBreath=flick(.67,1,1.42)+flick(3.553,3.815,4.076);
        tickle(.317+.149*rock,1,a(.072,.34));
        set({smile:1,grin:1,close:.999,mouth:.691+.033*ha,open:.875+.114*ha+.101*pop,
          bend:.128-.33*rise+.217*down+.265*last+.049*wave+.044*ha-.198*pop-.144*catchBreath,
          turn:side*(.144*down-.113*last+.048*wave),head:-.127*rise-.092*down+.054*ha,
          lean:side*(.057*rise+.059*rock-.087*last),tilt:side*(.128*down-.067*wave),
          tuck:.094+.142*down+.161*last-.072*pop+.045*ha,stretch:.991+.062*rise-.041*last+.018*ha,
          swing:side*(.061*wave+.087*last),flank:.039*rock,soften:.057*ha-.032*last,
          tear:.104*down+.171*last,jaw:.029+.012*ha,lip:.018*side*wave},w*a(.124,.317));
        for(let i=0;i<2;i++){
          const d=2*i-1,lag=i===hand?0:.089,l=gate(.44+lag,.91+lag,2.417+lag,2.911+lag);
          const arc=sin(PI*l),cap=gate(.896+lag,1.257+lag,2.039,2.407);
          arm(i,.361-.117*cap+.023*wave,3.392+.184*cap+.017*ha+.011*d,.176+.032*cap,.331,1.013,w*l);
          p.hands[i][0]+=w*arc*.256;p.hands[i][2]+=w*arc*.154;
          fingers(i,1.974+.316*cap+.061*d*wave,.445+.091*ha,.097,0,1.107,0,w*l);
          p.palmYaw[i]=(.942+.172*cap)*w*l;p.palmPitch[i]=-.267*w*cap;
          toes(i,.225+.586*last+.123*d*rock,-.193*last+.304*rise,.061*wave);
        }
      }break;
      case 'gasp':{
        const puff=gate(.074,.333,.721,.924),hold=gate(.689,1.149,2.377,3.074),slack=gate(.731,1.006,2.521,3.289);
        const bow=gate(2.397,3.054,3.317,3.88),cough=flick(.653,.805,.962),blink=flick(3.53,3.685,3.792);
        const ha=sin(16.7*f+.24),inhale=flick(.203,.548,.968),hip=sin(5.212*f-.031);
        set({pupil:.61+.454*puff,smile:.082,gazeY:.313*puff,open:.049+.106*puff,mouth:.324+.07*puff,
          cheek:.123*puff,bend:.088-.091*inhale,stretch:.986+.064*inhale,close:.541*cough+blink,head:-.065*puff});
        tickle(.269+.425*bow+.093*hip,.971,a(.756,1.269)*a(3.776,3.366));
        set({smile:.838,grin:1,close:.998,pupil:.555,stretch:1.027+.017*ha,bend:-.182+.051*hip+.066*ha,
          mouth:.811+.042*ha,open:.997+.067*hip+.013*ha,head:-.111+.071*ha,jaw:.053+.012*hip,
          lean:.031*hip,tilt:.04*sw,soften:.035*ha-.034,flank:.024*hip,tear:.109},w*hold);
        for(let i=0;i<2;i++){
          const d=2*i-1,blow=flick(.898,.997,1.421)+.406*hold;
          arm(i,.881+.051*blow,1.24+.051*d*hip+.072*ha+.299*blow,.291+.049*d*hip,.044,-.217,w*slack);
          fingers(i,-1.489+.234*d*hip+.057*ha,.324+.312*blow,.064,0,1.028,0,w*slack);
          p.palmYaw[i]=-.532*w*slack;
          p.hands[i][0]+=.147*sin(PI*slack*w);
          toes(i,.657*bow+.19*puff,.297*hold+.133*ha,-.081*hold);
        }
      }break;
      case 'melon':
      case 'savefruit':{
        // r73: high steps and the tiniest hesitation before it slips.
        // A tap on the fruit can turn the fall into a relieved hug.
        const saved=id==='savefruit',haul=gate(.192,.471,1.604,1.833),
          lilt=sin(7.532*f-.641)*haul,hop=abs(lilt),look=gate(.128,.47,1.212,1.548),
          teeter=flick(1.167,1.541,1.86),slip=gate(1.481,1.744,2.259,2.779),spill=flick(2.041,2.232,2.593),
          duck=gate(1.769,2.189,2.902,3.607),mad=gate(3.124,3.583,4.728,5.374),
          huff=flick(3.633,3.851,4.155)+flick(4.291,4.482,4.771);
        const catchit=flick(.072,.364,.702),lift=gate(.552,1.191,1.334,2.094),
          laugh=gate(1.27,1.622,3.311,3.961),cuddle=gate(1.503,2.05,3.712,4.248),
          whew=flick(.552,.779,1.055),bashful=flick(3.256,3.759,4.111);
        let x,y,z,angle;
        if(saved){
          const beat=sin(16.904*f)*laugh,bounce=sin(6.714*f)*laugh;
          x=side*(.094*catchit+.067*lift-.045*cuddle+.036*bounce);
          y=1.987-.266*catchit+.65*lift+.231*cuddle+.047*beat;
          z=1.316+.109*catchit-.475*lift-.164*cuddle+.032*bounce;
          angle=-.267*side*lift+.177*side*cuddle+.12*beat;
          set({smile:.123+.757*laugh+.278*whew,close:.762*catchit+.928*laugh+.805*whew,
            open:.132+.572*laugh+.144*beat-.119*catchit-.069*bashful,mouth:.37+.24*laugh,
            grin:.984*laugh,bend:.31*catchit-.182*lift+.015*beat+.111*bashful,
            gazeY:-.921+.777*lift,gazeX:side*(.14*catchit-.091*lift),pupil:1+.232*lift,
            tilt:side*(.134*cuddle+.082*bounce-.068*lift),head:.079*catchit-.109*lift-.148*laugh+.042*beat,
            lean:side*(.082*catchit+.064*bounce),turn:side*(.232*cuddle-.127*lift),blush:.687*cuddle,
            tuck:.259*catchit+.066*cuddle+.034*beat,stretch:1+.046*lift+.019*beat,
            breath:.054*whew,soften:-.031*catchit+.019*beat,flank:.025*bounce,twist:.071*side*lift});
          for(let i=0;i<2;i++){
            const d=i*2-1;
            arm(i,.371+x*d,y-.045-.072*lift,z+.042+.081*cuddle,.237,.109);
            fingers(i,2.681+.12*cuddle,.286+.043*beat,.233+.192*cuddle,0,1.109);
            p.palmPitch[i]=.584*w;p.palmYaw[i]=.236*w;
            foot(i,.555,.107+.041*catchit,-.113+.179*d*side*lift);
            toes(i,.337+.063*bounce,-.137*catchit,.098*beat);
          }
          prop('melon',x,y,z,lerp(.837,1,a(.022,.231))*a(4.279,3.791),-.153*lift,angle);
          break;
        }
        const wobble=sin(10.81*f-.457)*teeter;
        x=side*(.086*lilt+.143*teeter+.024*wobble);
        y=2.105+.087*hop-.068*teeter-.071*slip;
        z=1.148+.022*hop+.075*teeter+.159*slip;
        angle=.152*side*lilt-.263*side*teeter+.13*wobble;
        const stomp=sin(9.729*(f-3.468))*mad,shake=sin(25.671*f)*huff;
        set({smile:.751*look-.542*slip-.84*mad,open:.12*look+.312*slip+.149*spill+.303*huff,
          mouth:.324+.068*look-.12*slip+.056*huff,pupil:1+.201*teeter-.381*spill,
          gazeX:-side*.541*look+.152*lilt+.117*teeter,gazeY:.021*look-.926*(teeter+duck)+.112*huff,
          head:-.076*haul+.209*slip+.273*duck-.094*spill-.12*mad+.044*shake,close:.137*haul+.977*spill+.431*huff,
          squint:.516*mad+.263*duck,brow:.914*mad,blush:.319*haul+.613*mad,pout:.856*mad,lip:.024*side*mad,
          tilt:side*(-.072*lilt+.199*teeter-.103*slip+.122*stomp),lean:side*(.11*lilt-.112*teeter+.052*stomp),
          spin:-.095*side*lilt+.181*side*teeter-.188*side*duck+.11*stomp,
          bend:-.1*haul-.128*teeter+.42*duck+.092*spill-.108*mad+.071*huff,
          tuck:.073*hop+.123*teeter+.181*duck+.241*spill+.094*abs(stomp),lift:.013*hop,
          stretch:1+.033*teeter-.093*spill+.05*huff,cheek:.124*mad+.041*huff,
          twist:.114*side*lilt-.146*teeter,flank:.042*lilt-.054*teeter,soften:-.04*spill+.039*huff,
          slide:side*(.045*lilt-.086*duck),shiver:.013*shake,breath:.061*huff});
        const loose=gate(1.667,1.973,2.637,3.532),snatch=flick(1.653,1.928,2.213);
        for(let i=0;i<2;i++){
          const d=i*2-1,sign=d*side,step=max(0,lilt*sign),stamp=max(0,-stomp*sign);
          arm(i,.378+x*d,y-.024-.012*teeter,z+.046,.24,.117);
          fingers(i,2.708+.139*teeter,.271,.249,0,1.097);
          arm(i,.669+.196*spill-.182*snatch,1.628-.201*duck+.083*sign-.17*snatch,1.176+.141*snatch,.206,.008,w*loose);
          fingers(i,-1.877+.271*sign*spill,.85,.038,0,1.093,0,w*loose);
          arm(i,.668+.121*stamp,1.938+.113*huff-.211*stamp,.716+.116*stamp,.442,.526,w*mad);
          fingers(i,2.956-.173*stamp,.063,.992,0,1.126,0,w*mad);
          p.palmPitch[i]=(.536*haul+.337*loose+.021*mad)*w;
          p.palmYaw[i]=(.247*haul+.183*loose+.251*mad)*w;
          foot(i,.512+.035*duck+.081*stamp,.106+.281*step+.224*stamp+.14*teeter*(sign<0?1:0),
            -.077+.477*step+.27*stamp+.163*sign*slip);
          toes(i,.287+.136*stamp,-.167*step+.271*teeter*sign,-.124*stamp);
        }
        prop('melon',x,y,z,a(.023,.342)*a(5.219,4.663),-.094*teeter,angle);
        p.drop=clamp((f-1.722)/.481);
        p.smash=clamp((f-2.203)/1.089);
      }break;
      case 'sill':{
        // The r19 pause matters: stare blankly, look away, inhale, and
        // only then let the shoulders shake. One elbow stays on the sill.
        const rest=gate(.069,.618,3.657,4.299),burst=gate(1.454,1.827,3.388,3.986),
          blink=flick(.698,.817,.937)+flick(3.972,4.076,4.214),back=flick(1.197,1.44,1.737),
          brace=flick(.328,.532,.778),catchup=flick(2.138,2.473,2.617)+.78*flick(2.971,3.159,3.43),
          look=gate(.208,.51,1.053,1.336),right=gate(.925,1.137,1.682,1.769);
        const ha=sin(f*17.437+.28)*burst,huh=sin(f*5.512)*burst;
        const relaxed=.018*sin(2.9*f),roll=.021*ha+.073*huh;
        set({lean:side*(.088*rest+.032*burst+.013*huh),swing:side*(-.109*rest+.081*burst),
          bend:-.106*rest+.047*brace-.142*burst+.176*catchup-.055*back+.037*ha,
          spin:side*(.117*rest-.256*burst+.065*huh),turn:side*(-.261*look+.29*right+.193*huh-.112*burst),
          tilt:side*(-.136*rest-.048*look+.165*burst+roll),head:-.014*rest-.075*right-.157*burst+.046*ha+.08*catchup,
          gazeX:side*(-.658*look+.786*right),gazeY:-.252*look+.238*right,squint:.184*look,
          pupil:1+.19*back,close:blink+burst,blush:.061+.306*burst,smile:.026+.952*burst,
          open:.002+.066*back+.794*burst+.108*ha-.278*catchup,lip:side*(.02*right-.012*ha),
          mouth:.364+.312*burst+.033*ha,jaw:.031*burst,grin:.991*burst,cheek:.071*back,tear:.08*burst,
          tuck:.101*rest+.063*brace+.022*ha,twist:-side*.081*rest,flank:side*(.084*rest+relaxed),
          stretch:1-.034*rest+.019*ha+.051*back,breath:relaxed+.067*back,soften:-.033*brace+.016*ha});
        const left=gate(1.493,1.919,3.686,4.258);
        arm(inv,.251,1.651+.043*ha+.032*huh,.921,.17,-.218,w*left);
        arm(hand,1.126+.017*ha,2.131+.051*brace-.019*ha,.832+.034*huh,.236,.112,w*rest);
        fingers(hand,-1.114+.098*huh,.211+.114*burst,.43+.042*ha,0,1.061,0,w*rest);
        p.palmPitch[hand]=.376*w*rest;p.palmYaw[hand]=.573*w*rest;
        foot(hand,.467,.104,-.09);toes(hand,.312,0,0);
        foot(inv,.542,.104+.078*brace,.347*rest-.118);toes(inv,.381,-.191*rest,-.116*rest);
      }break;
      case 'catchrain':{
        // r38: shoulders low, one wrist hangs. The first drop escapes;
        // on the next one the eyes follow it to the tip of the near hand.
        const slouch=gate(.143,.664,3.337,4.062),reach=gate(.638,1.181,3.562,4.056),
          study=gate(1.387,1.948,2.685,3.175),look=gate(2.716,3.215,3.61,4.134),
          blink=flick(.392,.513,.692)+flick(1.231,1.323,1.447)+flick(2.637,2.714,2.852),
          plink=flick(1.269,1.369,1.558)+flick(2.064,2.174,2.387)+flick(2.643,2.741,2.907);
        const shrug=flick(3.143,3.412,3.869),step=flick(.144,.327,.597);
        const glance=smooth(1.079,1.521,f)-smooth(1.797,2.086,f);
        set({head:.183*slouch+.151*study-.322*look,turn:side*(.416*reach-.251*study-.306*look),
          tilt:side*(.123*slouch-.061*study-.199*look),spin:-.419*side*slouch,lean:-.127*side*slouch,
          gazeX:side*(.213*slouch+.559*reach+.124*glance-.414*study-.551*look),gazeY:-.548*slouch-.239*glance+.15*plink+1.137*look,
          squint:.287*slouch+.264*study-.136*plink,brow:.193*study,pupil:1+.144*plink,close:blink+.081*slouch,
          smile:-.267*slouch+.497*look,lip:.014*side*study,mouth:.315+.084*look,open:.001+.081*plink+.037*shrug,
          bend:.068*slouch+.165*study-.227*look,twist:.17*side*reach,flank:-.085*side*slouch,stretch:1-.028*slouch+.046*shrug,
          slide:-side*.066*slouch,tuck:.053*slouch+.106*step+.083*shrug,soften:-.031*step,breath:.026*sw});
        arm(inv,1.128-.086*study,1.971-.037*study+.031*shrug,.717+.078*study,.279,.216,w*slouch);
        fingers(inv,-1.217+.027*sw,.322,.285,0,1.027,0,w*slouch);
        p.palmPitch[inv]=.091*slouch*w;p.palmYaw[inv]=.961*slouch*w;
        arm(hand,.856-.412*study+.239*look,2.242+.272*study-.087*plink+.145*shrug,.89+.099*study-.231*look,.27,.032,w*reach);
        fingers(hand,1.245+.427*study-.309*look,.653+.162*look-.212*plink,.144+.278*plink,0,1.127,0,w*reach);
        p.palmPitch[hand]=(1.374-.229*study-.095*plink)*reach*w;p.palmYaw[hand]=(.219+.106*study)*reach*w;
        foot(hand,.541,.106+.126*step,.046+.151*slouch);toes(hand,.295,-.273*step,-.16*slouch);
        foot(inv,.466,.104,-.131);
      }break;
      case 'rainlaugh':{
        const rise=gate(.169,.778,3.079,3.742),high=gate(.758,1.314,1.708,2.365)+gate(2.312,2.876,2.931,3.304);
        const gust=sin(4.093*f-.146),tilt=sin(4.093*f+1.109),ha=sin(16.808*f+.636);
        const bow=gate(3.097,3.503,3.649,4.075);
        tickle(.108+.444*bow+.079*gust,1,a(.161,.528)*a(3.924,3.471));
        set({bend:-.247-.076*high+.062*gust+.033*ha,head:-.232+.058*ha,turn:.207*gust*side,
          tilt:.129*tilt*side,lean:.113*gust*side,swing:-.102*gust*side,flank:.064*side*tilt,soften:.029*ha,
          stretch:1.022+.033*high+.011*ha,smile:1,grin:.988,close:.998,mouth:.719,open:.928+.047*ha,
          tuck:.058+.051*ha,tear:.132*high,jaw:.031,lip:.014*gust,twist:.166*side*tilt},w*rise);
        for(const i of [0,1]){
          const d=(i*2-1)*side,h=sin(4.093*f-.641+d*.68),u=gate(.121+.06*d,.667+.041*d,3.023+.073*d,3.596+.08*d);
          const arc=sin(PI*u);
          arm(i,1.579+.086*h-.263*high,2.517+.29*h+.703*high+.023*ha,.374+.211*d*gust,.222,.114,w*u);
          p.hands[i][1]-=.288*w*arc;
          fingers(i,.213+.417*high+.222*h,.838+.06*ha,.046,0,1.116,0,w*u);
          p.palmYaw[i]=(-.142+.437*h)*w*u;p.palmPitch[i]=(.613-.238*high)*w*u;
          foot(i,.537+.11*u,.107,-.026+.057*d*tilt);toes(i,.462+.161*gust*d,.324*high,-.129*d*tilt);
        }
      }break;
      case 'call':{
        const cry=gate(.037,.199,1.271,1.647),hi=gate(1.111,1.465,2.084,2.392);
        const step=flick(.102,.329,.592)+flick(.95,1.187,1.408),shout=cueLevel(id,f);
        set({smile:.762,head:-.058*cry+.011,tilt:-.096*side,lean:.069*side*sw,
          gazeX:.478*side-.133*e,gazeY:.238,open:.344*cry,mouth:.322,bend:.079*cry+.074*hi,blush:.325,
          jaw:.033*shout,flank:.047*sw*side,turn:side*(.112*cry-.21*hi),stretch:1-.024*step+.029*shout});
        arm(hand,.308,3.049+.032*sw,.456,.18,.84,w*cry);
        fingers(hand,1.934,.121,.127,0,1.041,0,w*cry);p.palmYaw[hand]=1.041*cry*w;
        arm(inv,.321,3.011,.443,.213,.817,w*cry);
        fingers(inv,1.932,.276,.094,0,1.077,0,w*cry);p.palmYaw[inv]=1.011*cry*w;
        arm(hand,1.033+.23*e,3.064+.068*sw,.608,.637,.756,w*hi);
        fingers(hand,1.378+.659*e,.855,0,0,1.28,0,w*hi);
        set({smile:.978,open:.146,grin:.503,close:.625,tilt:.09*side},w*hi);
        p.palmYaw[hand]*=1-hi;
        foot(hand,.451,.103+.178*step,.143*cry+.131*step);toes(hand,.224+.34*shout,-.314*step,.1*cry);
      }break;
      case 'chat':{
        const jab=gate(.023,.247,.734,1.061),wide=gate(.712,.989,1.428,1.896);
        const brag=flick(.134,.382,.773)+.893*flick(.673,1.009,1.403),level=cueLevel(id,f),halt=flick(1.428,1.746,2.016);
        set({bend:.104-.149*wide+.048*e,lean:-.072*side*sw,gazeX:side*(.173+.139*e),
          tilt:.077*sw,open:.17,mouth:.379,smile:.732,grin:.316,
          spin:side*(.096*jab-.179*wide),turn:side*(.081*wide-.177*halt),close:.963*halt,
          jaw:.029*level,flank:.043*side*e,soften:-.028*brag,tuck:.1*brag,lip:.019*side*halt});
        fold(.62*(1-wide));
        arm(hand,.587+.141*sway,2.794+.083*e,1.088,.268,.34,w*jab);
        fingers(hand,1.684,.275,.895,1,1.23,0,w*jab);
        both(1.167,2.575+.063*e,.591,.588,.471,w*wide);
        palms(.978+.079*sw,.649,.08,0,1.108,0,w*wide);
        foot(inv,.479,.099+.22*halt,.252*halt);toes(inv,.487*brag,.373*halt,.068*wide);
      }break;
      case 'spicy':{
        const bite=gate(.319,.913,1.182,1.458),snap=a(1.169,1.438);
        const shudder=gate(2.444,2.759,3.653,4.125),cry=gate(1.297,1.622,2.298,2.622);
        const surprise=flick(1.204,1.449,1.699),burn=flick(2.459,2.781,3.231)+.884*flick(3.268,3.573,3.975);
        const x=lerp(.657,.067,bite),y=lerp(2.184,2.834,bite),z=lerp(1.048,.595,bite);
        set({smile:.528,open:.011+.357*bite*(1-snap),mouth:.421,close:.078+.869*pulseAt(.879,.616),
          head:.083*bite,gazeY:-.744*bite,gazeX:.636*side*(1-bite),bend:.139*bite-.172*cry,cheek:.094*gate(1,1.289,1.41,1.707)});
        set({pupil:1+.244*surprise,stretch:1+.053*surprise,turn:.116*side*cry,flank:.048*e*shudder,
          soften:-.033*surprise,jaw:.029*burn,tuck:.126*burn,lip:.016*side*cry});
        arm(hand,x+.097,y-.183,z-.062,.192,.266);fingers(hand,1.995,.127,.577);
        p.contact=snap>0?1:bite;prop('shrimp',x*side,y,z,a(.018,.371)*(1-snap),-.346,.294*side);
        set({smile:.817,open:.32,mouth:.439,tilt:.087*side+.043*e,gazeY:.31,bend:-.11+.055*e},w*cry);
        arm(hand,.505,2.349+.056*sway,.937,.203,.223,w*cry);fingers(hand,1.656,.045,.71,3,1.131,0,w*cry);
        set({close:.095,pupil:.482,smile:-.578,tilt:.039*pulse,blush:1,open:.54+.053*pulse,mouth:.45,lean:.074*sw,
          tongue:.827+.13*e,tongueX:.097*e,shiver:.013*e,bend:.167+.065*e,stretch:.943+.017*e},w*shudder);
        for(let i=0;i<2;i++){
          const fan=(i*2-1)*pulse,hop=max(0,fan)*shudder;
          foot(i,.522,.102+.17*hop,.202*hop);toes(i,.605*burn,-.347*hop,.129*hop);
          arm(i,.459+.186*fan,2.756+.113*sway,.617+.176*fan,.578,.816,w*shudder);
          fingers(i,1.799-.33*fan,.429,0,0,1.078,0,w*shudder);p.palmYaw[i]=(.981+.417*fan)*shudder*w;
        }
      }break;
      case 'peekaboo':{
        const cover=gate(.163,.447,1.178,1.639),peek=gate(.521,.717,.914,1.18),fling=flick(1.143,1.444,1.844);
        const bow=gate(1.64,1.981,2.47,3.138),second=flick(2.429,2.781,3.116),rock=sin(7.07*f-.34);
        set({smile:.271,gazeX:side*.816*peek,gazeY:-.031,blush:.829,close:.998*cover*(1-peek),wink:-side*peek,
          tilt:.138*side*peek,bend:.126*cover,tuck:.064*cover,lean:side*.074*peek,turn:.086*side*peek});
        both(.15,3.142,.428,.063,.647,w*cover);
        palms(1.531,.097,0,0,1.199,0,w*cover);
        arm(hand,.337,3.017,.323,.143,.481,w*peek);
        fingers(hand,1.956,.603,.087,0,1.082,0,w*peek);
        tickle(.169+.423*bow+.14*rock+.422*second,1,a(1.17,1.638)*a(3.269,2.816));
        set({bend:-.173,smile:1,grin:.881,open:.911,close:1,stretch:1.045},w*fling);
        both(.971,2.859,.472,.234,.211,w*fling);palms(.978,.78,.06,0,1.096,0,w*fling);
        set({flank:.041*rock,soften:.031*pulse,lean:-.084*side*second-.018*rock,tuck:.219*bow+.029*pulse,
          lip:.03*side*second,jaw:.027,tear:.135*second},w*bow);
        toes(hand,.647*bow,.357*fling);toes(inv,.478*bow,-.138*fling);
      }break;
      case 'listen':{
        const ear=gate(.164,.606,2.378,2.829),pause=flick(.841,1.063,1.357);
        const again=gate(1.166,1.574,2.019,2.487),jump=flick(2.032,2.288,2.769);
        const closer=gate(.64,1.297,1.759,2.529);
        set({smile:-.147+.524*jump,gazeX:side*(.926*ear-.472*pause-.406*jump),gazeY:.217*ear-.662*again,
          head:.074*ear+.095*pause-.167*jump,open:.036+.151*jump,mouth:.294,pupil:.843+.358*jump,
          brow:-.119*again,turn:side*(-.391*ear-.189*again+.537*jump),tilt:side*(.192*ear-.256*jump),
          bend:.131*ear+.134*closer-.357*jump,lean:side*(-.114*ear-.082*again+.259*jump),stretch:1+.051*jump,
          spin:-.122*side*ear,tuck:.079*again+.067*pause,swing:side*.109*ear,flank:.054*side*again,
          wink:-side*.732*again,close:flick(2.003,2.083,2.214),lip:-.035*side*pause,glide:.18*closer});
        arm(hand,.451+.039*again+.042*pause,3.194+.103*again-.104*jump,.136+.08*pause,.414,.821,w*ear);
        fingers(hand,1.684+.309*pause-.119*jump,.331+.429*jump,.146,0,1.186,0,w*ear);
        p.palmYaw[hand]=.833*w*ear;p.palmPitch[hand]=-.134*w*again;
        arm(inv,.92-.2*closer,1.414+.317*closer,.225+.399*closer,.049+.231*closer,-.156);
        fingers(inv,-1.44-.914*closer,.104,.238);
        p.hands[inv][0]+=.053*sin(PI*w);
        toes(hand,.428,.396*jump,-.164*ear);toes(inv,.488,.792*closer,.089*jump);
      }break;
      case 'sole':{
        // Start by studying the upturned foot. The last push fills the
        // foreground with a soft stretching pad, both arms already crossed.
        const wind=flick(.024,.309,.773),raise=gate(.249,.813,2.315,2.945);
        const near=gate(.967,1.366,2.144,2.537),leanBack=flick(1.149,1.446,1.834),laugh=flick(.473,.817,1.45);
        const tongue=gate(1.136,1.44,2.209,2.458),drop=flick(2.564,2.835,3.132),wig=sin(f*8.163-.533);
        set({lean:side*(.059*raise-.108*near),bend:-.098*raise+.116*wind+.071*drop,head:.108*raise-.147*near-.09*laugh,
          turn:side*(.163*raise-.249*near),smile:.337+.631*raise,open:.071+.417*laugh+.513*tongue,
          tongue:1.032*tongue,tongueX:wig*.08,mouth:.546+.045*tongue,grin:.822*laugh+.109*tongue,
          gazeX:side*(.781*raise-.99*near),gazeY:-.884*raise+.851*near,close:.986*laugh+.648*drop,pupil:1+.224*tongue,
          stretch:1.011-.065*wind-.056*drop,tuck:.172*wind+.087*raise+.131*drop,tilt:-.089*wig,
          slide:-side*(.136*raise+.103*near),swing:-side*.096*raise,soften:.032*drop-.045*near,flank:.058*wig*raise,
          jaw:.029*tongue,lip:-.011*wig*tongue,glide:.126*raise});
        foot(hand,.479+.159*near+.033*wig,1.386+.151*wig-.269*near,1.291+.584*near+.063*wig,w*raise);
        p.sole[hand]=(1.226+.068*near)*w*raise;p.boot[hand]=1+w*raise*(.727+1.388*near+.14*leanBack);
        toes(hand,.714+.142*wig,.422*wig-.174*near,.248+.085*wig,w*raise);
        toes(inv,.834,-.171*raise,-.108*raise);
        arm(hand,.787,1.806+.221*wig,.676,.169,.131,w*raise);
        arm(inv,.339,2.366+.086*wig,.721,.134,.115,w*raise);
        fingers(hand,-2.431,.47,.087,0,1.07,0,w*raise);fingers(inv,2.986,.32,.33,0,1.037,0,w*raise);
        fold(gate(.696,1.065,2.271,2.794));
      }break;
      case 'dash':{
        // Heel strikes are 321 ms apart. A low run-in, a longer airborne
        // stride, then heel skid and a slow exhale in front of the camera.
        const stride=(f-.266)*PI/.321,run=gate(.016,.219,2.766,3.118);
        const contact=.5+.5*cos(stride*2),air=pow(1-contact,1.267),step=sin(stride),reach=cos(stride);
        const turn=sin(2.626*f+.272),stop=flick(2.665,2.923,3.311),slide=gate(2.637,2.905,3.077,3.433);
        const go=a(.034,2.828),beat=run*contact;
        set({spin:side*(.483*turn-.135)*run,turn:side*(-.242*turn+.037)*run,
          slide:side*(.163*step+.209*turn)*run,glide:(go-.492)*1.467*gate(0,.37,3.01,3.455),
          smile:-.124+.774*stop,mouth:.294,open:.088+.137*contact+.207*stop,lip:.024*reach,
          tuck:.035+.121*beat+.237*stop,lean:side*(.061*step-.153*stop),
          bend:.195*run+.051*beat-.333*stop,head:-.073*run+.084*stop,lift:.158*air*run,
          stretch:.993+.041*air*run-.036*beat-.066*stop,gazeX:-.57*side*turn,close:.853*stop,
          twist:-.155*reach*side*run,flank:.046*step*run,soften:.041*sin(2*stride-.631)*run-.041*stop});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,q=d*reach,up=pow(max(0,d*step),1.191),back=max(0,-q),fore=max(0,q);
          foot(i,.356-.041*q,.101+.431*up+.209*back,.711*q-.061,w*run);
          p.sole[i]=(.164*fore-.679*back-.433*up)*w*run;
          toes(i,.527*fore+.169,.288*fore-.696*back,-.604+.247*back,w*run);
          const pump=.5-.5*q;
          arm(i,.748-.337*pump+.279*sin(PI*pump),1.797+.733*pump+.121*q*q,-.471+1.266*pump,.219+.209*q,-.111,w*run);
          fingers(i,-1.861+3.112*pump,.131,.877,0,1.077,0,w*run);
          p.palmYaw[i]=-.543*w*run;
          arm(i,.993,1.83+.274*d,.449+.374*d,.157,.218,w*slide);
          fingers(i,-.909+1.617*d,.793,.071,0,1.057,0,w*slide);
          p.hands[i][0]+=.187*sin(PI*w*run)+.151*sin(PI*w*slide);
          p.hands[i][2]+=.106*sin(PI*w*run);
          foot(i,.546,.103,.124+.36*d,w*slide);
          toes(i,.817,-.109,.048,w*slide);
        }
      }break;
      case 'sidestep':{
        const t=(f-.389)*PI/.456,shift=gate(.083,.377,3.108,3.566);
        const hold=.5+.5*cos(t*2),air=sin(t),one=cos(t),z=sin(t+.706);
        const feint=gate(.443,.815,1.271,1.742),raise=gate(1.442,1.93,2.156,2.646),duck=flick(2.635,3.016,3.426);
        const pause=flick(1.17,1.311,1.493)+flick(2.798,2.941,3.126);
        set({spin:side*(.214*one-.529*feint+.354*raise),twist:side*(.214*z+.217*raise),
          turn:side*(.264*feint-.198*raise+.157*cos(t+.846)),tilt:-side*.108*air,
          slide:side*(.311*one-.114*duck)*shift,lean:side*(.123*z-.078*raise)*shift,
          swing:-side*.062*air*shift,flank:-side*.047*z,soften:.04*air*one-.049*duck,
          smile:.592-.354*feint+.33*raise,open:.028+.168*raise,mouth:.427,gazeX:-.771*side*z,
          bend:.084*hold+.221*duck,head:-.107*duck,tuck:.039+.126*hold+.19*duck,
          stretch:.986+.033*(1-hold)-.066*duck,close:.899*pause,lip:side*.019*one,
          lift:.096*(1-hold)*shift*(1-duck)});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,q=d*one,travel=max(0,d*air),up=i===hand?raise:feint;
          foot(i,.478-.254*q+.115*travel,.107+.292*travel,.169*q+.107*travel-.041,w*shift);
          p.sole[i]=.231*travel*w*shift;
          toes(i,.528*hold,-.473*travel,-.172-.251*d*z,w*shift);
          arm(i,.864+.321*up-.461*duck+.106*q,1.743+.25*air*d+1.466*up-.116*duck,
            .376-.209*q+.474*duck,.241,.228,w*shift);
          fingers(i,-1.482+2.579*up+.396*q-1.24*duck,.281+.467*up,.31-.237*up,0,1.087,0,w*shift);
        }
      }break;
      case 'rollarm':{
        const up=gate(.161,.538,3.347,3.846),t=a(.357,3.499);
        const phase=TAU*t*2+.132*sin(TAU*t*2),lead=phase+.332,trail=phase-.591;
        const roll=sin(phase),reach=cos(phase),swish=sin(trail),dip=.5-.5*cos(lead);
        const wind=flick(.004,.244,.497),brake=flick(3.14,3.481,3.946);
        set({lean:side*(.147*cos(lead)-.098*wind+.043*brake),tilt:-.097*side*swish,spin:-.337*side*roll,
          twist:-.26*side*swish,turn:.181*side*swish,bend:.119-.146*reach+.087*brake,
          head:-.131*dip,smile:.592+.336*brake,open:.039+.13*dip,mouth:.364,
          close:.093+.79*pow(dip,4),grin:.614,tuck:.143*dip+.154*wind+.093*brake,
          swing:-.094*side*cos(lead),flank:.046*side*cos(trail),soften:-.031*swish,lip:.018*side*reach,
          gazeX:side*(.478*roll+.239),gazeY:.539*reach});
        arm(hand,.902+.746*roll,2.368+1.153*reach,.911+.194*cos(trail),.387+.083*roll,.089,w*up);
        fingers(hand,PI*.5-trail,.574+.197*reach,.151,0,1.146,0,w*up);
        p.palmYaw[hand]=(.522*swish-.214)*up*w;p.palmPitch[hand]=.233*reach*up*w;
        arm(inv,.796+.041*reach,1.873+.077*swish,.483,.323,.076);
        fingers(inv,-2.276,.117,.351);
        foot(hand,.707,.104,.138);foot(inv,.534,.104,-.21);
        toes(hand,.349+.416*dip,.252*swish,.081*roll);toes(inv,.463,.39*reach,-.266*dip);
      }break;
      case 'jacket':case 'crossstep':{
        // Elbows stay on the waist; one web folds behind the weight-bearing shin.
        const dock=gate(.071,.34,3.89,4.376),t=(f-.331)*PI/.441,
          beat=cos(t),air=sin(t),load=beat*beat,lead=cos(t+.496),late=cos(t-.533),
          laugh=gate(.28,.598,3.401,3.929),louder=flick(1.864,2.402,3.116),
          chuff=.5+.5*sin(2*t-.94);
        set({lean:side*.084*lead,bend:.041-.076*(1-load)+.046*louder,
          stretch:.987+.039*(1-load),tuck:.028+.109*load,lift:.071*(1-load)*dock,
          smile:.313+.686*laugh,grin:.99*laugh,open:.031+(.491+.143*chuff+.129*louder)*laugh,
          mouth:.379+.221*laugh,close:laugh*(.386+.367*louder),lip:side*.016*late,jaw:.028*laugh,
          turn:-.19*side*lead,tilt:.088*side*late,head:-.107*laugh,spin:.112*side*beat,
          twist:-.082*side*late,gazeX:-.526*side*lead,slide:.137*side*beat*dock,
          swing:side*.084*air,flank:-.054*side*late,soften:.039*sin(t*2-1.72)});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,q=d*beat,up=max(0,d*air),cross=smooth(.018,.988,q),
            bend=smooth(-.443,.848,q),fall=smooth(.03,.94,-q);
          foot(i,.421-.602*cross-.128*up,.104+.398*up,-.032+.241*bend-.267*up-.082*fall,w*dock);
          p.sole[i]=w*dock*(-.701*up+.126*cross);
          toes(i,.523*load,-.639*up,-.813*bend-.197*up,w*dock);
          arm(i,.894+.014*q,1.636+.055*d*late,.263+.063*d*air,.461,-.792,w*dock);
          fingers(i,-1.624+.067*d*air,.081,.103,0,1.039,0,w*dock);
          p.hands[i][0]+=.083*sin(PI*dock*w);
          p.palmYaw[i]=.146*dock*w;
          if(id==='jacket'){
            const stride=gate(.296,.885,3.339,3.871),strut=max(0,-d*air)*stride;
            const hold=gate(.218,.509,1.299,1.662),snap=flick(3.409,3.761,4.262);
            const lapel=flick(1.741,2.122,2.51);
            const flicker=flick(2.549,2.803,3.111);
            const armWeight=w*(hold+lapel+.926*flicker+.86*snap);
            arm(i,.417+.059*q+.019*strut,2.162+.041*q+.108*hold,.618+.049*lead,.473,-.661,armWeight);
            fingers(i,1.937+.161*d,.077,.453,0,1.061,0,armWeight);
            p.hands[i][2]+=.094*dock;p.feet[i][1]+=.187*strut;p.feet[i][2]+=.121*strut;
            p.sole[i]-=.611*strut;
            if(i){
              p.spin+=side*(gate(.609,1.212,1.212,2.243)*.775-gate(2.177,2.674,2.674,3.353)*.919);
              p.slide+=side*.236*stride*lead;p.tuck+=snap*.167;
              p.head+=.181*hold+.242*lapel+.133*snap;
              set({gazeX:.13*side,open:.011,grin:.041,smile:.13,close:.193+.211*hold,gazeY:-.763*hold},w*gate(.267,.561,2.874,3.347));
            }
          }
        }
      }break;
      case 'funk':{
        const t=(f-.353)*PI/.406,lead=cos(t+.391),lag=cos(t-.462),hop=sin(t),contact=cos(t)**2,
          start=gate(.091,.347,3.498,3.933),sneak=gate(.058,.372,.728,1.148),peek=flick(.376,.617,.799),
          offer=gate(.644,1.079,1.31,1.854),fall=gate(1.119,1.444,1.562,1.983),
          folded=gate(1.532,1.974,2.502,3.009),repeat=gate(2.402,2.861,3.038,3.489),
          settle=gate(3.011,3.47,3.68,3.982),cross=folded+settle;
        set({close:.65*sneak-.431*peek+.132*cross+.809*fall+.81*repeat,smile:.592-.733*cross,
          mouth:.391+.062*offer,open:.111*sneak+.076*offer+.003,grin:.552*sneak,
          lip:side*(.027*peek+.017*lead),jaw:.014*repeat,blush:.274*sneak,
          bend:.142*sneak-.094*cross+.136*fall,lean:side*.12*lag,turn:-side*.193*lead,
          tilt:side*(.132*lag+.167*peek),spin:side*(.352*lag-.258*cross),
          twist:-side*.216*lead,slide:side*.2*lag*start,tuck:.076+.113*contact+.078*fall,
          stretch:.972+.062*(1-contact),gazeX:side*(.66*lead+.25*peek),
          swing:-side*.076*hop,flank:side*.049*lead,soften:.037*sin(2*t-.56)});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,up=max(0,hop*d),q=cos(t)*d,high=i===hand?1:.36,
            cover=sneak+repeat;
          foot(i,.45-.168*q,.098+.228*up,.162*q-.077*up,w*start);
          p.sole[i]=.281*up*w*start;toes(i,.561*contact,-.493*up,-.188+.059*q,w*start);
          arm(i,.727,1.581,.326,.231,-.266,w);
          arm(i,.146+.04*d,3.007-.098*d+.031*lag,.556,.375,.632,w*cover);
          arm(i,.484+.176*high,2.845+.412*high+.154*q,.701,.354,.611,w*offer);
          arm(i,.215,2.235+.078*d,.88,.199,.281,w*fall);
          const left=i===0;
          arm(i,left?-.268:-.337,(left?2.074:2.281)+.024*d*lag,left?.864:.756,.167,.021,w*cross);
          fingers(i,lerp(lerp(lerp(2.929,.918+.771*high,offer),4.687,fall),2.994,cross),
            .323*cover+.522*offer+.15*fall,.33*cross+.08*cover,0,1.034,0,w*start);
        }
      }break;
      case 'squat':{
        const present=gate(.025,.343,.452,.812)+gate(2.594,3.079,3.352,3.822),
          stepA=flick(.124,.448,.793),stepB=flick(.599,.906,1.267),
          low=gate(.84,1.304,2.619,3.148),turn=gate(1.462,2.166,2.458,2.962),
          shake=sin((f-1.297)*11.75),bob=cos((f-1.297)*11.75),
          feet=gate(.142,1.201,2.808,3.441),bounce=flick(1.229,1.504,1.798),
          rock=side*(stepA-stepB+.444*shake*low);
        set({stretch:.989-.062*low+.052*present+.029*bob*low,tuck:low*(.541+.084*bob+.071*bounce),
          smile:-.088+.638*gate(2.687,3.113,3.404,3.814),open:.053+.103*low+.078*present,mouth:.343,bend:.183*low-.049*present,
          turn:-side*(.089+.426*turn),twist:side*.163*shake*low,tilt:.133*rock,spin:.937*side*turn,
          gazeY:.462*present-.31*low,lean:-.218*rock,slide:-.221*rock,
          swing:.168*rock,flank:.077*rock,soften:.063*low*shake,lip:.021*rock,close:bounce});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,lift=d>0?stepA:stepB,held=d>0?stepB:stepA;
          arm(i,1.276+.14*lift,2.524+.191*held+.16*lift,.436,.512,.33,w*present);
          arm(i,.948+.218*held,1.456+.119*lift,.268,.237,-.467,w*max(held,lift)*(1-present));
          arm(i,.576+.024*d*shake,1.823+.051*d*bob,.701,.214,-.068,w*low);
          const up=present*(1-.764*lift);
          fingers(i,.442*up-2.331*(1-up)-.429*low,.602*up+.269*low,.057,0,1.063,0,w);
          p.palmYaw[i]=w*1.216*up;
          foot(i,.49+.351*feet+.196*lift,.099+.37*lift,.114+.177*lift);
          p.sole[i]=.297*lift*w;toes(i,.831*low,-.555*lift,.108*feet-.441*lift);
        }
      }break;
      case 'tumble':{
        // Run out of space; a head-first somersault ends with a much smaller flop.
        const stumble=gate(.061,.373,.513,.741),turn=gate(.287,.983,1.274,1.844),
          coil=gate(.48,.953,1.262,1.992),reach=gate(.246,.517,.857,1.201),
          rise=flick(.434,.781,1.137),bounce=flick(1.137,1.51,1.862),
          puff=flick(1.051,1.157,1.39),thud=flick(1.734,1.901,2.11),
          flop=gate(1.921,2.471,3.598,4.473),take=flick(1.863,2.134,2.47),
          kick=flick(2.407,2.67,2.903)+.613*flick(2.956,3.222,3.574),
          shake=sin(f*11.432),getup=flick(3.615,4.167,4.722),feet=gate(1.464,1.86,2.119,2.644);
        tickle(.214+.127*sw,.896,gate(.198,.596,1.741,2.123));
        set({lean:side*(.161*stumble+.14*getup),head:.152*coil+.22*flop-.164*getup,
          turn:side*(-.489*flop+.188*getup),tuck:.162*stumble+.358*coil+.238*thud+.084*getup,
          stretch:.98-.038*coil-.074*puff-.067*thud+.052*take-.049*flop,
          lift:.438*rise+.28*bounce+.241*take,bend:.319*stumble+.102*coil+.086*flop+.214*getup,
          roll:side*(.171*turn-.083*flop+.263*getup),slide:side*(.233*stumble-.078*coil-.121*flop),
          twist:side*(-.274*flop+.206*getup),flank:side*.081*shake*flop,soften:.067*puff-.074*thud,
          jaw:.019*coil,lip:side*(.034*flop-.019*turn)});
        set({smile:-.217,grin:0,open:.223-.194*flop,mouth:.293,close:.168+.71*flop-.516*kick,
          gazeX:-.592*side,gazeY:-.446},w*a(1.633,2.051));
        p.lie=-1.012*PI*a(.51,1.19)-.988*PI*a(1.02,1.944)-1.448*flop-.208*take+.123*kick;
        p.spin=side*(.746*flop+.385*turn+.276*feet);
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,q=d*shake,push=flop+.535*getup;
          arm(i,.889,2.774+.211*d,.693,.321,.544,w*reach);
          arm(i,.55,1.329+.137*d,.703,.316,.318,w*coil);
          arm(i,1.191,1.901-.239*d,.174,.41,-.13,w*feet);
          arm(i,.883+.142*d,2.046+.316*d+.109*q*kick,.706+.086*d,.254,.107,w*push);
          fingers(i,1.432*reach-2.013*coil-.328*feet+1.764*push,
            .721*reach+.314*coil+.57*push,.061*coil,0,1.029,0,w*max(reach,coil,feet,push));
          foot(i,.534+.159*turn-.091*flop,.098+.421*coil+.296*flop+.184*q*kick+.269*stumble*max(0,d),
            .387*coil-.316*flop-.617*q*kick+.232*d*feet-.267*d*stumble);
          p.sole[i]=w*(.321*coil-.612*flop+.335*q*kick);
          toes(i,.691*thud+.593*puff,-.717*coil+.413*kick*q,-.147*turn+.224*flop);
        }
      }break;
      case 'airspin':{
        const crouch=gate(.078,.351,.394,.756),spin=a(.453,2.885),
          jump=clamp((f-.488)/2.387),rise=4*jump*(1-jump),
          high=gate(.911,1.345,1.786,2.196),float=gate(.419,.844,2.33,2.858),
          land=flick(2.753,2.918,3.153),recoil=flick(2.875,3.012,3.139),
          second=flick(3.092,3.168,3.439),hold=gate(2.873,3.279,3.693,4.146),
          phase=TAU*spin,wind=sin(phase),lag=cos(phase-.441);
        tickle(.182+.151*e,.959,gate(.23,.688,3.198,3.714));
        set({stretch:1.012-.071*crouch-.109*land+.057*rise-.046*second,tuck:.251*crouch+.319*land+.18*rise+.133*second,
          lift:1.283*rise+.153*recoil,tilt:.139*wind-.117*hold,lean:side*(.117*rise-.145*hold),
          bend:.191*land-.098*rise-.117*hold+.128*second,roll:side*(.228*rise-.135*wind+.066*second),
          twist:side*(-.171*crouch+.211*lag*rise-.159*hold),slide:side*(.119*rise-.13*hold),
          swing:side*.102*lag*float,flank:-.058*side*wind*rise,soften:.078*land-.042*second,
          lip:.017*side*lag,jaw:.021*rise});
        p.spin=side*(2*TAU*spin-.331*crouch+.217*land-.103*second);
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,up=.5+.5*d*lag,fly=d*wind;
          arm(i,.743,1.346,.111,.183,-.317,w*crouch);
          arm(i,1.378-.286*high,2.164+.533*fly+1.05*high,.194+.153*d*lag,.362,.084,w*float);
          fingers(i,.316+.65*fly+.814*high,.832,.029,0,1.171,0,w*float);
          foot(i,.624-.076*up,.108+(.264+.294*up)*float,.442*d*lag-.237*high+.141*fly);
          p.sole[i]=(.437*d*lag-.252*high)*w*float;
          toes(i,.658*land+.432*second,-.564*float*up,-.312*float*up);
        }
        set({smile:.121,open:.018,close:.328,tear:0,gazeX:.874*side},w*hold);
      }break;
      case 'stretchup':{
        const high=gate(.191,.733,2.483,3.073),arc=gate(.761,1.342,1.612,2.298),
          back=flick(2.044,2.421,2.816),shrug=flick(2.856,3.155,3.441),
          flicker=sin(9*f-.634),lag=cos(9*f+.239),down=flick(.077,.279,.618);
        set({bend:-.073*high+.112*shrug,smile:.711-.618*arc,open:.076+.107*high-.16*arc,
          mouth:.418,grin:.273*high,stretch:.996+.084*high-.083*down-.063*shrug,
          lean:side*(.121*high-.369*arc+.047*back),tilt:-side*(.139*high-.118*arc+.162*back),
          twist:-side*.123*arc,head:-.108*high,gazeY:.786*high,gazeX:side*(.87*high-1.677*arc),
          close:.828*shrug+.731*down,lip:.022*side*lag*high,tuck:.104*down+.105*shrug,
          slide:side*(.124*high-.288*arc),flank:side*(.036*lag*high-.05*arc),soften:.051*back-.022*high});
        arm(hand,.296+.163*flicker-.657*arc+.244*back,4.269+.093*lag-.212*arc,.063+.209*arc,.441,.63,w*high);
        fingers(hand,1.461+.577*flicker+1.617*arc,.872,.031,0,1.479,.34*high,w*high);
        arm(inv,.851+.139*arc,1.293+.086*high,.233,.193,-.532);fingers(inv,-1.631+.202*lag*high,.108,.119);
        foot(hand,.499,.094+.181*arc,.102,w*high);foot(inv,.493,.11+.092*back,.081,w*high);
        toes(hand,.612*high,-.492*arc,.068*arc);toes(inv,.614*arc,-.21*back,-.135*arc);
      }break;
      case 'dizzy':{
        // Start sharply then coast. The last sideways glance stays after the spin stops.
        const hit=flick(.074,.237,.447),jolt=flick(.239,.408,.671),
          shake=gate(.162,.468,1.204,2.986),phase=15.5*f-1.512*f*f,
          wobble=shake*sin(phase),drift=shake*cos(phase),late=shake*sin(phase-.891),
          tip=flick(.398,.752,1.176),counter=flick(1.03,1.47,1.983),
          stick=gate(1.791,2.278,2.683,3.19),blink=flick(2.286,2.438,2.59);
        set({tuck:.221*hit+.128*tip+.12*counter,stretch:1-.192*hit+.087*jolt+.023*late,
          pupil:1-.424*shake+.24*abs(wobble),smile:-.518+.633*stick,open:.096+.231*jolt-.069*stick,mouth:.29,
          turn:side*(.202*hit+.321*wobble-.233*stick),tilt:-.174*drift*side+.119*side*stick,
          lean:side*(.162*tip-.174*counter+.056*late),bend:.112*hit+.103*shake-.063*jolt,
          gazeX:side*(.901*drift-.674*stick),gazeY:.654*wobble,close:.995*hit+.928*blink,
          blush:.362,lip:.023*side*late,flank:.063*side*late,soften:.069*hit-.044*jolt,
          tongue:.584*jolt,tongueX:.067*side*late,slide:.142*side*(tip-counter)});
        arm(hand,.298,3.574-.033*abs(late),.125,.589,1.414,w*shake);
        fingers(hand,2.527+.12*late,.363,.115,0,1.119,0,w*shake);
        p.palmYaw[hand]=.978*shake*w;
        p.hands[hand][0]+=.401*sin(PI*shake*w);
        p.hands[hand][2]+=.128*sin(PI*shake*w);
        arm(inv,1.229,2.366+.324*late,.193,.291,.246,w*shake);
        fingers(inv,.389+.345*drift,.849,.087,0,1.1,0,w*shake);
        foot(hand,.579,.103+.134*counter,.013);foot(inv,.568,.094+.127*tip,-.086);
        toes(hand,.517*hit+.443*tip,-.403*counter,.052*late);toes(inv,.483*hit+.455*counter,-.579*tip,.064*late);
      }break;
      case 'cupface':{
        const nest=gate(.034,.454,2.754,3.257),rock=gate(.341,.789,2.111,2.654),
          pat=.5+.5*cos((f-.59)*9.278),shift=side*(.338*rock+.047*sw),
          press=flick(.396,.64,.955)+flick(1.626,1.944,2.338),peek=flick(2.185,2.454,2.874);
        set({tilt:shift,lean:.068*side*rock,bend:.075*nest+.048*press,head:-.057*nest,
          turn:side*(-.051+.113*peek),smile:.721+.116*pat+.157*press,blush:.216+.537*nest+.243*press,
          pupil:1.084+.051*pat+.109*peek,mouth:.459,open:.007+.024*peek,lip:-.022*side*rock,
          cheek:(.029+.02*press)*nest,gazeX:side*(-.096-.133*rock+.311*peek),gazeY:.187+.124*peek,
          close:.972*gate(1.724,1.863,2.061,2.231)+.36*flick(.527,.664,.804),
          tuck:.059*press,stretch:.99-.025*press+.027*peek,flank:side*.035*rock,soften:.031*press});
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,off=d>0?0:.099,angle=gate(.047+off,.412+off,2.667+off,3.064+off),
            squish=.5+.5*cos((f-.59)*9.278+.49*d);
          arm(i,.362+.012*squish-.038*press,3.061+.019*squish-.021*d*rock,.367+.039*pat,.105,.923,w*angle);
          fingers(i,1.694-.148*squish,.098+.127*peek,.202+.157*squish+.136*press,0,1.039,0,w*angle);
          p.palmYaw[i]=1.109*w*angle;
          toes(i,.337*press,-.273*peek,-.143*nest);
        }
      }break;
      case 'prance':{
        // The torso turns after the feet. One final low bow breaks into an upward grin.
        const pace=(f-.42)*PI/.4204,beat=cos(pace),hop=sin(pace),lag=cos(pace-.628),lead=cos(pace+.34),
          raise=gate(.688,1.092,2.446,2.896),hopturn=flick(2.103,2.316,2.523),
          bow=gate(2.984,3.314,3.441,3.883),burst=gate(3.479,3.889,4.122,4.472),
          pop=flick(3.783,3.997,4.204),step=gate(.063,.398,3.044,3.316),
          hip=gate(.343,1.017,2.763,3.107),face=1-2*a(2.062,2.699),impact=beat*beat,
          drop=flick(4.127,4.237,4.437);
        set({spin:side*(-.96*face+.118*hop),turn:side*(.341*face+.112*lead),tilt:side*.092*lag,
          smile:.379+.598*burst,close:.742*bow+.917*burst,head:.117*bow-.179*burst,
          open:.021+.591*burst,mouth:.424+.151*burst,grin:.956*burst,jaw:.033*burst,lip:.028*side*lag,
          lean:side*(.081*hop+.122*hopturn),swing:.087*beat*side,twist:.134*lead*side,
          stretch:.973+.049*burst+.034*hop*hop-.071*drop,lift:.117*hop*hop*step+.259*hopturn+.256*pop,
          tuck:.086*impact+.273*bow+.186*drop,slide:side*(.103*hop-.169*face),bend:.403*bow-.135*burst,
          gazeX:.622*lead,gazeY:.258*burst,flank:.058*lag*side,soften:.028*sin(pace*2-.723)-.06*drop});
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,q=d*beat,up=max(0,hop*d),cross=max(0,q),swipe=sin(pace*.5+.3*d);
          foot(i,.463-.429*cross*step,.097+(.36*up+.142*hopturn)*step+.218*pop*max(0,d),(.522*q-.105)*step-.081*pop*d);
          p.sole[i]=(.291*cross*step-.348*up*step-.413*pop*d)*w;
          toes(i,.446*impact+.34*drop,-.538*up-.37*pop,(-.657+.078*d)*step);
          arm(i,.336,1.884+.085*swipe-.078*d,.887,.137,.133);
          if(i===hand)arm(i,.941,1.611+.154*beat,.121-.203*q,.146,.381,w*hip);
          else arm(i,.983+.285*swipe,2.617+.466*max(-swipe,0),.496,.341,.41,w*raise);
          arm(i,.472,2.172,.777,.214,.298,w*bow);
          arm(i,1.051+.088*e,3.127+.135*sw,.361,.579,.242,w*burst);
          const armUp=i===hand?hip:raise,theta=i===hand?-1.861+.059*hop:.613-.757*swipe;
          if(armUp>.001)fingers(i,theta,i===hand?.19:.616,.157,0,1.055,0,w*armUp);
          if(i===hand)p.hands[i][0]+=.267*sin(PI*hip);
          if(burst>.001)fingers(i,1.276+.124*d,.811,.021,0,1.177,0,w*burst);
        }
      }break;
      case 'swayback':{
        // Hands travel around the sides before meeting just behind the lower back.
        const turn=gate(.217,.782,3.266,3.936),phase=(f-.261)*5.91,
          rock=sin(phase)*turn*side,delay=sin(phase-.65)*turn*side,
          tip=flick(.424,.891,1.425)+flick(2.269,2.769,3.326),
          blink=flick(1.524,1.664,1.814)+flick(2.781,2.936,3.098),
          bounce=cos(phase*2-.226)*turn;
        set({swing:.212*rock,spin:.251*rock-.526*side*tip,turn:-.216*delay+.313*side*tip,
          twist:.111*delay,lean:-.044*rock,tilt:.073*delay,stretch:.991-.019*bounce,
          gazeX:-.197*rock+.521*side*tip,gazeY:.092*tip,head:.06*tip,bend:-.068*turn,
          smile:.674+.156*tip,blush:.337,open:.002,lip:-.019*delay,close:.902*blink,
          flank:.073*delay,soften:.038*bounce,tuck:.057*(1+bounce),slide:.079*rock});
        for(let i=0;i<2;i++){
          const d=2*i-1,h=gate(.029+.074*i,.677+.087*i,3.467+.057*i,4.059+.074*i),
            path=.351+2.673*h,arc=sin(PI*h),push=max(0,d*rock),up=tip*max(0,-d*side);
          arm(i,.963*sin(path),1.766-.237*arc+.086*d*h+.031*delay,(.931-.217*h)*cos(path),.097-.215*h,.18*h,w);
          fingers(i,-3.086+1.48*arc+.062*d*delay,.117,.21,0,1.022,0,w*h);
          p.palmYaw[i]=(2.926*h-.327*arc)*w;
          foot(i,.476-.067*turn-.092*tip,.097+.099*push+.196*up,-.095+.103*push-.183*up);
          p.sole[i]=w*(-.209*push-.536*up);
          toes(i,.535*max(0,-d*rock),-.647*up-.293*push,-.193*turn-.15*up);
        }
      }break;
      case 'trip':{
        const run=gate(.024,.167,1.327,1.746),phase=(f-.273)*PI/.268,step=cos(phase),air=sin(phase),
          lurch=gate(1.272,1.81,2.242,2.682),down=gate(1.822,2.703,4.08,4.89),
          brace=gate(1.244,1.816,4.169,4.716),flat=gate(2.558,2.831,3.899,4.631),
          tip=flick(1.549,1.695,1.909),float=flick(1.682,2.186,2.63),
          smack=flick(2.661,2.84,3.042),rebound=flick(2.831,2.949,3.079),
          kick=gate(2.901,3.229,3.894,4.218),push=flick(3.896,4.331,4.774),
          blink=flick(3.613,3.734,3.857),soften=sin(phase*2-1.283)*run,
          slap=gate(2.354,2.632,4.104,4.397);
        set({spin:side*(.273*run-.803*down),bend:.147*run+.427*lurch-.074*flat+.223*push,
          lie:-1.521*down+.083*rebound,head:.162*lurch-.554*down+.65*flat,
          lean:side*(.087*step*run+.138*lurch-.132*push),twist:side*(.144*air*run-.244*flat),
          gazeY:-.147-.701*lurch+.291*kick,turn:.132*air*run-side*(.049+.366*flat),
          tilt:side*(.144*flat-.171*tip),gazeX:-.443*side*flat,lip:side*(.029*flat-.017*push),
          smile:-.181-.481*down,mouth:.293,open:.083*run+.319*lurch+.136*push,
          close:.978*smack+.193*flat+.763*blink,pupil:1-.319*lurch+.113*rebound,
          blush:.518*down,stretch:1-.062*smack-.053*tip+.046*float-.08*push,tuck:.097*step*step*run+.077*tip,
          lift:.148*air*air*run+.308*float+.069*rebound,slide:side*(.131*run-.193*down),
          swing:.069*side*step*run,flank:.074*side*step*run,soften:.037*soften-.063*smack});
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,q=d*step,h=max(0,d*air),leg=(1-d)*.5,
            bounce=.315*sin(13.771*(f-3.088)+d*1.257)*kick,hit=d>0?1:.82;
          foot(i,.402-.078*q*run+.166*down,.104+.417*h*run+leg*.392*lurch+.199*kick+.274*push*leg,
            -.054+.568*q*run-.522*leg*lurch-.589*kick+bounce+.318*push);
          p.sole[i]=w*(.429*run*max(0,q)-.349*kick+.577*bounce-.427*lurch*leg);
          toes(i,.364*step*step*run+.467*tip,-.394*h*run-.538*kick+.39*bounce,-.546*run-.24*flat);
          arm(i,.955-.466*max(0,-q),1.722+.836*max(0,-q),.293-.531*q,.169+.125*q,-.069,w*run);
          arm(i,1.397-.671*down,2.678+.367*d*lurch+.282*down,.522+.295*down-.099*smack,.534-.296*down,.746,w*brace);
          const aim=lerp(-1.846-1.034*q,.118+.331*d*lurch+1.315*down,brace);
          fingers(i,aim,.126*run+.55*brace,.632*run*(1-brace)+.041*brace,0,1.068,0,w*max(run,brace));
          p.groundPalm[i]=w*slap*hit;
          p.palmLift[i]=.089*rebound+.099*push;
        }
      }break;
      case 'splitsides':{
        // Pull the fingers into a knot, then double over in three uneven waves.
        // The hands stay laced for an instant after the chest has come back up.
        const clasp=gate(.207,.612,3.963,4.496),wave=sin((f-.514)*4.71),echo=sin((f-.693)*4.71),
          a1=flick(.218,.783,1.196),a2=gate(.925,1.549,2.141,2.926),a3=flick(2.611,3.152,3.701),
          last=flick(3.397,3.924,4.525),dip=.83*a1+1.09*a2+.68*a3,shut=gate(.304,.639,3.504,4.164),
          fit=gate(.189,.512,4.03,4.607),twitch=sin(22.173*f+.33*sin(6*f));
        tickle(dip,.95,fit);
        set({lean:side*(.177*wave*shut-.036*last),bend:.489*dip-.136*last+.023*twitch*fit,
          spin:-side*(.291*clasp+.198*echo*shut),turn:side*(.101*wave+.114*last),
          tilt:-side*(.087*echo+.107*last),tuck:.143*dip+.031*twitch*shut,
          head:-.091*last+.056*dip+.044*e*shut,stretch:1-.052*dip+.043*last+.02*twitch*shut,
          twist:side*.19*echo*shut,flank:side*.102*wave*shut,soften:-.058*dip+.033*twitch*shut,
          lip:.023*side*echo*fit,blush:.607*shut,close:.97*shut+.63*last,gazeY:-.573+.891*last,
          smile:.33+.67*fit,jaw:.021*shut+.036*last,tear:.089*a2+.067*a3});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,kick=max(0,d*wave)*shut;
          arm(i,.139+.009*twitch,1.931+.047*d+.047*twitch-.054*dip,.808-.016*d+.017*dip-.01*twitch,.167+.074*dip,-.171,w*clasp);
          fingers(i,3.248+.225*d+.104*twitch,.134,.472,0,1.018,0,w*clasp);
          p.palmPitch[i]=clasp*w*(.211*d+.074*twitch);
          foot(i,.441+.131*clasp,.101+.048*kick,-.043+.103*d*echo*clasp);
          toes(i,.217*dip+.41*last,-.459*kick,.16*clasp);
        }
      }break;
      case 'backflop':{
        // An exuberant backwards leap, a soft belly landing, and one unamused look.
        const ready=flick(.041,.406,.717),front=gate(.179,.556,.766,1.158),wheel=gate(.576,.965,1.499,2.151),
          twist=a(.455,1.842),air=flick(.483,1.149,1.787),smack=flick(1.679,1.829,2.064),
          ba=flick(1.807,1.978,2.187),flat=gate(1.553,1.825,3.056,3.712),
          eye=gate(2.14,2.491,3.133,3.796),rise=flick(2.981,3.399,3.87),halt=flick(3.683,3.852,4.143),
          curl=sin(PI*twist),wob=sin(14.884*f)*flick(1.893,2.262,2.837);
        set({spin:side*(1.179*gate(.048,.56,3.04,4.029)-.386*eye),head:-.23*front+.183*wheel-.54*eye,
          turn:-side*(.114*wheel+.783*eye)+.132*e*halt,tilt:.127*eye*side,
          lean:.039*side*ready,bend:.224*ready-.176*front+.098*wheel+.224*rise,roll:-side*.077*eye,
          lift:.711*air+.069*ba+.061*rise,tuck:.264*ready+.114*curl+.095*halt,
          slide:side*(.139*front-.256*flat),stretch:1-.061*ready+.029*air-.094*smack-.028*halt,
          gazeY:.734*front-.196*rise,gazeX:-side*.923*eye,smile:.241+.517*air-.794*flat-.393*rise,
          open:.249*front+.411*air+.136*eye,close:.838*air+.964*smack+.662*flat-.536*eye,
          blush:.441*flat,flank:-.073*wob,soften:-.061*smack+.043*ba,lip:side*.031*eye});
        p.lie=1.5*PI*twist+.5*PI*a(3.061,3.885)-.114*ready+.106*ba-.126*eye;
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side;
          arm(i,1.083,1.314,.061-.306*ready,.114,.241,w*ready);
          arm(i,.751+.121*d,3.491+.161*d,.213+.424*front,.189,.462,w*max(front,wheel));
          arm(i,1.106-.338*rise,1.219+.262*d+.884*rise,.228+.559*rise,.124,.177,w*max(flat,rise));
          fingers(i,1.413*max(front,wheel)-1.562*max(flat,ready)+.563*rise,.676,.034,0,1.045,0,w*max(front,wheel,flat,ready,rise));
          p.groundPalm[i]=w*gate(1.711,1.911,3.231,3.574);
          foot(i,.437+.054*d*wheel,.104+.302*curl+.095*flat,.181*front-.633*air-.095*flat+.226*wob*d+.293*rise);
          p.sole[i]=w*(-.686*air-.325*flat+.328*wob*d);
          toes(i,.531*smack+.437*halt,-.803*air-.386*wob*d,-.382*air);
        }
      }break;
      case 'shadow':{
        const guard=gate(.036,.363,3.809,4.233),duck=flick(1.372,1.68,1.971)+.77*flick(2.847,3.124,3.618),
          aim=i=>i===hand?flick(.331,.638,.893)+flick(1.911,2.187,2.508)+flick(3.164,3.481,3.794):
            flick(.793,1.078,1.413)+flick(2.304,2.682,2.995),
          l=aim(0),r=aim(1),jab=r-l,pre=r+l,step=sin((f-.251)*TAU/.934);
        set({spin:-.413*side*guard+.361*jab,turn:.073*side*guard-.332*jab,
          tilt:-.114*jab-.091*duck*side,lean:.129*jab-.163*side*duck,head:.099*guard+.041*pre,
          twist:.369*jab,bend:.224*guard+.183*duck+.073*pre,slide:.092*step*guard,
          stretch:1-.061*duck+.027*pre,tuck:.06*guard+.084*duck+.018*step,
          brow:guard,close:.816*duck,pupil:1-.096*guard,gazeX:-.417*side*guard+.52*jab,
          gazeY:.083*guard+.367*duck,smile:.073-.647*guard+.45*duck,open:.091*pre+.036*duck,
          flank:.104*jab,lip:.031*jab});
        for(let i=0;i<2;i++){
          const j=aim(i),d=(2*i-1)*side,k=max(0,d*step)*guard;
          arm(i,.436+.127*j-.068*duck,2.743+.106*j-.072*d+.105*duck,.611+1.048*j+.095*duck,.139+.035*j,.391-.406*j,w*guard);
          fingers(i,1.973-.383*j,.03,.971,0,1.087,0,w*guard);
          p.palmPitch[i]=w*guard*(.352+1.213*j);p.palmYaw[i]=-.242*guard*w;
          foot(i,.463+.123*guard,.105+.079*k,-d*.284*guard+.104*j);
          p.sole[i]=-.228*k*w;toes(i,.156*guard+.323*j,-.43*k,-.083*guard);
        }
      }break;
      case 'balance':{
        const run=gate(.036,.249,.673,1.083),step=cos((f-.207)*PI/.31),hop=flick(.643,.887,1.194),
          proud=gate(.611,1.243,2.908,3.469),quake=sin(f*15.543)*gate(1.744,2.439,2.922,3.429),
          dip=flick(2.811,3.139,3.461),save=flick(3.128,3.551,3.923),hit=flick(3.417,3.638,3.886);
        set({spin:side*(-.433*proud+.259*step*run+.399*save),turn:side*(.363*proud-.207*save),
          head:-.103*proud+.179*dip,lean:side*(-.118*proud+.087*quake+.178*save),flank:.073*quake,
          tilt:side*(.142*proud-.131*quake-.117*dip),twist:.217*quake,
          stretch:1+.043*proud-.109*hit+.021*quake,lift:.22*hop+.073*run*(1-step*step),
          slide:side*(-.169*proud+.166*save),bend:.081*run+.287*dip,tuck:.032*run+.174*dip+.083*hit,
          gazeX:-.28*proud*side+.847*quake,gazeY:.318*proud-.825*dip,grin:.236*proud,
          smile:.138+.589*proud-.499*dip,mouth:.31+.114*proud,open:.044*proud+.378*dip,
          close:.691*hop+.677*proud-.594*abs(quake)+.912*hit,blush:.391*hit,lip:.024*quake});
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,q=step*d*run;
          arm(i,.717-.282*q,1.876+.503*q,.379+.372*q,.152,.067,w*run);
          foot(i,.498-.198*proud+.068*d*hop,.095+.286*max(0,-q)+.134*hop,.417*q-.046*proud);
          toes(i,.47*hit+.219*proud,-.409*max(0,-q),-.234*proud);
        }
        fold(proud);
        foot(hand,.14+.12*quake,1.004-.099*dip+.061*quake,.149+.119*quake,w*proud);
        p.sole[hand]=w*(-.936*proud+.141*quake);
        both(1.42,2.529+.182*e,.106,.093,.438,w*save);if(save>0)palms(.189,.757,.003,0,1.094,0,w*save);
      }break;
      case 'psst':{
        // Shuffle closer, cup both hands, call; drop one hand as if listening.
        const ask=gate(.08,.45,.996,1.397),come=gate(.235,.563,2.937,3.498),step=(f-.237)*PI/.292,
          rock=cos(step),walk=sin(step),cup=gate(.85,1.24,2.572,2.926),listen=gate(2.417,2.831,3.137,3.492),
          breath=flick(.423,.873,1.219),amp=cueLevel(id,f),laugh=flick(2.581,3.028,3.529);
        set({turn:side*(.229*ask-.367*listen),lean:side*(-.072*walk*come+.121*listen),bend:.083*come-.078*breath+.131*listen,
          twist:side*.113*rock*come,tilt:side*(.057*ask+.239*listen),spin:-side*.092*rock*come,head:.062*ask-.112*cup,
          glide:.711*gate(.19,2.152,2.994,3.628),smile:.186+.687*laugh,open:.074*ask+.229*cup+.143*laugh,
          gazeY:.129*cup-.15*ask,gazeX:-.39*listen*side,pupil:1+.116*breath,close:.951*flick(.711,.887,1.057)+.661*laugh,
          blush:.641*cup,stretch:1+.053*breath+.021*amp,tuck:.069*rock*rock*come,lift:.064*walk*walk*come,flank:.053*walk*come});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,lift=max(0,d*walk)*come,close=max(ask,cup,d>0?listen:0);
          arm(i,.237+.078*cup+.154*listen,2.954+.025*cup+.028*amp-.231*listen,.548-.137*listen,.194,.772,w*close);
          fingers(i,1.941+.092*d-.282*listen,.137+.292*amp,.163,0,1.052,0,w*close);p.palmYaw[i]=.976*close*w;
          foot(i,.392+.074*ask,.102+.192*lift,d*rock*.246*come);
          p.sole[i]=w*(-.297*lift+.178*max(0,d*rock)*come);toes(i,.316*come-.143*lift,-.485*lift,-.177*come);
        }
      }break;
      case 'stair':{
        const step=PI*(f-.376)/.449,rock=cos(step),swing=sin(step),stepIn=gate(.084,.327,3.967,4.529),
          present=gate(.094,.495,1.271,1.836)+gate(2.067,2.517,3.262,3.725),
          look=flick(1.17,1.618,2.187)+flick(3.312,3.768,4.408),turn=gate(2.246,3.671,4.126,4.582),
          pass=gate(.171,.527,4.082,4.446);
        set({lean:.107*rock*stepIn,twist:-.199*swing*stepIn,stretch:1+.024*abs(swing)*pass,
          turn:.371*swing*stepIn-.43*side*turn,head:-.107*present+.044*look,
          tilt:-.14*rock*stepIn,bend:-.053*stepIn+.101*look,smile:.473+.339*present,
          open:.048+.146*look,gazeX:.711*swing*stepIn,gazeY:.304*look,
          close:.946*flick(1.817,1.939,2.079)+.849*flick(3.51,3.642,3.783),
          swing:.093*swing,slide:.193*side*look,tuck:.064*rock*rock*pass,lift:.041*swing*swing*pass});
        p.spin=side*(TAU*a(2.46,4.223)+.253*rock*pass);
        for(let i=0;i<2;i++){
          const d=i*2-1,z=d*rock,r=(1+z)*.5,reach=sin(r*PI),step=max(0,d*swing)*stepIn;
          arm(i,1.176+.229*reach-.207*r,1.729+r*1.457+.154*present,.177+.468*r,.132+.323*r,.186+.541*r,w*stepIn);
          fingers(i,-.735+1.812*r,.658,.104,0,1.087,0,w*stepIn);p.palmPitch[i]=w*stepIn*(.121+.619*present);
          foot(i,.41+.097*d*rock*stepIn,.11+.234*step,.186*z*stepIn);
          toes(i,.514*pass,-.581*step,-.319*stepIn);p.sole[i]=w*(-.188*step+.146*present*step);
        }
      }break;
      case 'tiptoe':{
        // Swing the palms behind the hips and turn on the pointed feet.
        const phase=(f-.299)*PI/.334,swing=sin(phase),sway=cos(phase),tip=gate(.314,.923,3.432,4.081),
          back=gate(.536,1.218,3.039,3.751),front=gate(.022,.237,.594,1.096),last=gate(2.981,3.578,3.994,4.323),
          step=gate(.047,.389,3.981,4.366),swingOut=sin(PI*back),
          circle=a(1.897,3.682),glance=flick(.742,1.277,1.859);
        set({swing:.112*side*swing*step,tilt:side*(.091*sway*step-.17*glance),
          head:-.073*tip+.069*glance,turn:side*(.449*glance-.22*tip+.099*sway*step),twist:.24*swing*step,
          lean:.081*side*sway*step,bend:-.093*tip+.134*front+.057*last,stretch:1+.037*tip+.024*last,
          pupil:1+.114*glance,smile:.397+.379*last,open:.114*last+.062*glance,
          gazeX:side*(.683*glance-.646*last),gazeY:.192*last,close:.714*glance+.98*flick(2.614,2.84,3.146),
          slide:.121*side*sway*step,lip:-.016*side*swing*step,flank:.053*side*swing*step,soften:.048*tip,
          lift:.061*step*swing*swing,tuck:.074*step*sway*sway});
        p.spin=side*(-1.033*tip+.193*sway*step+TAU*circle);
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,r=max(0,d*swing)*step;
          arm(i,.817+.425*swingOut-.51*back+.143*sin(PI*back),1.542+.426*front+.099*d*sway*step,.438-1.16*back,.104,.178,w*step);
          fingers(i,-1.914-.387*back-.214*d*swing,.167,.289,0,.978,0,w*step);
          arm(i,1.457-.111*d,2.668+.139*d,.267,.262,.22,w*last);
          if(last>0)fingers(i,.317+.131*d,.652,.034,0,1.017,0,w*last);
          p.palmYaw[i]=-.739*back*w;
          foot(i,.427-.287*tip+.104*d*swing*step,.1+.276*r,.227*d*sway*step-.044*tip);
          p.sole[i]=w*(-.391*tip-.351*r);toes(i,.226*step,-.519*r+.32*tip,-.264*tip);
        }
      }break;
      case 'kip':{
        const down=gate(.071,.749,1.584,2.347),ready=flick(1.223,1.679,1.927),spring=flick(1.61,2.199,2.707),
          footup=gate(1.841,2.457,3.482,3.986),waver=sin(13.318*f)*flick(2.36,2.833,3.676),
          thump=flick(2.573,2.709,2.954),step=flick(3.781,3.969,4.177),peek=gate(.943,1.298,1.576,1.957),
          reach=gate(1.428,1.948,2.339,2.698),toss=flick(.236,.487,.822);
        set({lie:-1.481*down+.081*ready,roll:.221*down*side,spin:-side*(.879*down+.602*footup),
          bend:.137*toss+.256*ready-.14*spring+.052*thump,head:.147*down-.619*peek-.183*spring+.104*thump,
          turn:side*(.633*peek+.425*footup),tilt:.089*waver-.079*side*peek,
          lean:-.112*side*footup+.043*waver,twist:.126*side*reach,slide:.123*side*down-.181*side*footup,
          stretch:1-.071*ready+.061*spring-.092*thump-.061*step,lift:.453*spring+.071*toss,
          tuck:.147*ready+.166*thump+.042*step,close:.97*down-.751*peek+.894*thump,
          gazeY:.611*peek-.755*thump,gazeX:.421*waver,smile:.343-.617*down+.349*footup,open:.492*spring+.088*peek,
          mouth:.41+.131*spring,pupil:1-.221*peek,blush:.419*spring,lip:.016*side*footup});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side;
          arm(i,.712,2.077+.263*d,.843,.24,.721,w*down);
          p.groundPalm[i]=w*gate(.584,.806,1.514,1.901);
          arm(i,1.353,2.68+.517*d,.327,.272,.183,w*reach);
          arm(i,.826+.074*waver,1.422+.152*d,-.304-.123*d,.144,.031,w*footup);
          fingers(i,1.307*down+.406*reach-1.506*footup,.434*reach,.137,0,.993,0,w*max(down,reach,footup));
          foot(i,.412,.094+.283*down+.219*spring,-.342*down+.105*spring);
          toes(i,.697*thump+.467*step,-.567*spring,.169*down);
        }
        foot(hand,.427+.071*waver,.722+.141*waver,-.663+.14*waver,w*footup);
        p.sole[hand]=w*(-.591*footup+.28*waver);
      }break;
      case 'glass':{
        // A soft push against one cheek, a double take, then a sideways lick.
        const thump=flick(.087,.269,.493),stick=gate(.048,.264,.979,1.49),peek=gate(.442,.708,1.018,1.291),
          tongue=gate(1.317,1.79,2.656,3.026),pivot=gate(.871,1.536,2.934,3.697),
          swipe=sin(7.131*f+.14),bop=flick(2.578,2.829,3.198),blink=flick(2.694,2.86,3.09),
          after=flick(3.153,3.46,3.877);
        set({spin:-.611*side*pivot,turn:side*(-.682*stick+.779*pivot+.218*bop),tilt:side*(.212*stick-.144*pivot+.104*after),
          lean:side*(-.214*stick+.069*after),head:.118*stick-.074*tongue-.271*bop,bend:.178*stick+.116*tongue-.203*bop,
          smile:.1-.399*thump+.741*tongue+.35*after,pupil:1+.162*tongue,
          mouth:.427+.098*tongue,open:.16*thump+.049*peek+(.517+.089*swipe)*tongue,
          squint:.341*stick,close:.996*stick-.682*peek+.976*blink,blush:.609*stick+.416*tongue,
          tongue,tongueX:side*(-.056+.133*swipe)*tongue,jaw:.044*tongue,lip:.035*side*peek,
          cheek:.159*stick,flank:.071*thump*side,stretch:1-.074*thump+.046*bop,
          tuck:.099*stick,gazeX:side*(.77*peek-.349*tongue+.642*after),gazeY:.327*tongue-.651*after});
        both(.921,1.466,.189,.112,.021);palms(-1.749,.142,.211);
        arm(inv,.56,2.539,.813,.268,.521,w*stick);arm(hand,.644,2.11,.778,.241,.239,w*stick);
        for(let i=0;i<2;i++){
          if(stick>.002)fingers(i,1.686,.391,.044,0,1.045,0,w*stick);
          p.palmYaw[i]=w*.724*stick;
          foot(i,.457+.119*stick,.1+.125*bop,-.04+(i===hand?-.328:.218)*pivot);
          toes(i,.311*stick,-.332*bop,-.303*pivot);
        }
      }break;
      case 'smooch':{
        // An open little grin turns to a puckered mouth. The two palms
        // pause under the chin, then scatter apart on the release.
        const breath=flick(.072,.499,.839),kiss=gate(.553,1.066,1.426,1.769),
          inHand=gate(.381,.857,1.347,1.746),give=gate(1.337,1.76,2.263,2.633),
          pop=flick(1.391,1.567,1.86),wink=flick(1.96,2.195,2.526),bounce=flick(1.767,1.995,2.417);
        set({smile:.419+.562*breath-.677*kiss+.495*give,mouth:.445+.195*breath-.254*kiss,open:.52*breath+.044*kiss+.282*pop+.069*give,
          grin:.89*breath+.21*give,close:.963*kiss+.719*breath,wink:side*wink,
          cheek:.184*kiss,pout:kiss,lip:.022*side*wink,blush:.724*kiss+.448*give,
          lean:side*(.056*breath-.049*kiss+.094*wink),tilt:side*(.082*breath-.095*kiss+.163*wink),
          bend:-.096*breath+.094*kiss+.193*give,head:-.11*kiss-.127*give,turn:.077*side*sw,
          stretch:1+.011*breath-.049*kiss+.052*pop-.018*bounce,glide:.314*kiss+.474*give,
          lift:.078*pop,tuck:.088*bounce,flank:.052*breath,soften:-.071*kiss,gazeY:-.179*give,gazeX:side*.191*wink});
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side;
          arm(i,.151,2.903+.028*d,.468-.012*d,.14,.816,w*inHand);
          arm(i,.633+.064*d,2.694-.061*d-.068*bounce,1.141-.018*d,.243,.427,w*give);
          fingers(i,1.594+.447*inHand-.642*give,.17*inHand+.731*give,.136*inHand,0,1+.115*give,0,w*max(inHand,give));
          p.palmPitch[i]=w*(.531*inHand+1.317*give);p.palmYaw[i]=w*.711*inHand;
          foot(i,.387,.102+(d>0?.147*bounce:.096*pop),.121*give*d);toes(i,.443*bounce,-.472*kiss,-.22*give);
        }
      }break;
      case 'angel':{
        // r15: a hopeful glance upwards, hands opening with the wings.
        // The ring drops late, so the eyes follow it back down.
        const poise=gate(.038,.421,3.578,4.124),open=flick(.464,1.016,1.509)+
          .764*flick(1.633,1.989,2.389)+.482*flick(2.529,2.747,3.023);
        const bow=flick(2.906,3.237,3.651),oops=flick(3.518,3.749,4.008);
        const sky=gate(.326,.849,2.349,2.831),blink=flick(1.353,1.511,1.75)+flick(2.883,3.211,3.507);
        const breathe=sin(5.43*f),lift=open*.067,flap=sin((f-.339)*7.03);
        set({spin:-side*(.145+.109*open),turn:side*(.071+.127*bow),tilt:side*(.037*breathe+.124*oops),lean:.018*side*flap,
          bend:.015+.287*bow,head:-.214*sky+.118*bow+.087*oops,open:.023+.129*open+.151*oops,smile:.174+.479*blink-.25*oops,
          pupil:1.08+.124*sky,gazeY:.174+.621*sky+.742*oops,gazeX:-.14*side*open,
          mouth:.342+.031*open,close:.99*blink,blush:.463+.17*bow,tuck:.103+.197*bow+.082*oops,
          lift,stretch:1-.025*bow+.027*open,soften:.009*breathe,flank:.029*flap},w*poise);
        for(let i=0;i<2;i++){
          const d=side*(i*2-1),gap=open*(.664+.064*d);
          arm(i,.071+gap,2.382+.104*open+.023*breathe-.107*bow+.069*d*open,.813+.227*open+.067*bow,
            .214-.089*open,.076+.171*open,w*poise);
          fingers(i,1.565-.712*open+.082*open*d,.04+.419*open,.033+.157*open,0,1.105,0,w*poise);
          p.palmYaw[i]=(1.57-.392*open)*w*poise;p.palmPitch[i]=.872*open*w*poise;
          toes(i,.062+.32*open,.174*open,-.104+.072*d*oops,w*poise);
        }
      }break;
      case 'spotlight':{
        // r48: jump in on the downbeat. The glasses skate down the nose
        // after the heel plants; a small finger pushes them back in place.
        const cue=(f-.817)*PI/.473,step=gate(.859,1.148,2.849,3.165),beat=sin(cue)*step,
          hit=pow(.5+.5*cos(2*cue),3)*step,pulse=sin(2*cue-.781)*step;
        const prep=flick(.018,.263,.45),air=flick(.282,.534,.817),land=flick(.663,.823,1.106),
          flash=gate(.537,.877,3.558,4.221),show=gate(2.838,3.164,4.113,4.491);
        const drop=gate(2.937,3.352,3.753,3.943),flickUp=flick(3.728,3.959,4.197),nudge=gate(3.386,3.724,3.995,4.349);
        const hip=step*cos(cue-.42),watch=flick(3.357,3.697,4.014);
        set({spin:side*(.68*air-.301*flash-.259*beat-.102*show),turn:side*(.202*flash+.225*beat-.213*air),
          tilt:side*(-.146*beat+.13*air+.112*show-.082*flickUp),head:.103*prep-.077*flash+.147*drop-.129*flickUp,
          smile:.197+.653*show,open:.013+.047*flickUp,lip:.036*side*watch,pupil:.91+.131*drop,
          gazeY:-.761*watch+.521*flickUp,close:.908*land+.46*flash*(1-drop)+.681*flickUp,
          slide:side*(.179*air+.074*hip),lift:.371*air,tuck:.312*prep+.225*air+.469*land+.126*hit+.117*watch,
          stretch:1-.104*prep+.052*air-.104*land+.026*pulse,lean:side*(-.153*hip+.056*show),
          bend:.194*prep-.046*air+.136*land-.047*show,twist:side*(.271*hip+.054*watch),flank:.045*beat});
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,k=max(0,d*beat),swing=d*hip;
          foot(i,.488+.106*land+.068*air,.111+.241*k+air*(.222+.118*d),-.092+.384*k+.225*air*d);
          p.sole[i]=w*(.445*k-.477*air+.118*d*hit);
          toes(i,.287*land+.109*step,-.367*k,.163*d*beat-.14*air);
          arm(i,.911+.281*air+.084*swing,1.441+.829*air+.226*d*air+.397*step+.271*swing,
            .273+.354*swing+.383*air,.177+.264*air+.442*step,.036);
          fingers(i,-1.579+.891*air+.371*swing,.093+.454*air,.234+.462*step);
        }
        arm(hand,.47+.021*(1-drop),2.938+.113*(1-drop)+.017*flickUp,.448-.056*(1-drop),.369,.738,w*nudge);
        fingers(hand,2.128,.083,.741,1,.993,0,w*nudge);
        p.palmYaw[hand]=1.207*nudge*w;
        p.hands[hand][0]+=.198*sin(PI*nudge*w);
      }break;
      case 'frock':{
        // Alternating fists lifted in the mirror, then a fast half spin
        // to show the ribbons. One heel goes down before the other.
        const step=gate(.131,.393,3.886,4.361),t=(f-.41)*PI/.386,
          hip=cos(t)*step,lead=sin(t-.312)*step,trailing=sin(t-1.157)*step,
          spin=a(1.634,2.729),turn=sin(PI*spin),bounce=(.5+.5*cos(t*2+.379))*step,
          blink=flick(.276,.391,.507)+flick(1.469,1.623,1.757)+flick(2.642,2.722,2.814),
          wink=flick(3.687,4.021,4.465),dip=flick(3.779,4.006,4.441),smug=gate(.273,.484,4.246,4.561),
          bounceBack=flick(4.054,4.275,4.494),hop=flick(1.937,2.206,2.446);
        set({lean:side*.081*hip,bend:.061-.126*hop+.123*dip,turn:side*(-.14*lead+.487*turn),
          spin:side*(TAU*(spin>.5?spin-1:spin)+.16*hip),tilt:side*(.11*trailing+.232*wink),
          twist:-.13*side*lead,slide:side*(.231*lead-.151*turn),swing:side*.067*hip,
          flank:side*(.041*lead+.022*hop),stretch:1-.048*bounce+.081*hop+.034*bounceBack,
          tuck:.121*bounce+.246*dip,lift:.172*hop+.063*(step-bounce),
          smile:.321+.511*smug,grin:.256*smug+.729*bounceBack,
          open:.057+.146*smug+.09*bounce+.367*bounceBack,mouth:.359+.121*smug,
          gazeX:-.581*side*lead,gazeY:.5*wink+.091*hip,head:.04-.134*bounceBack+.04*dip,
          wink:side*wink,blush:.383+.311*smug+.271*wink,close:blink,lip:side*.015*trailing});
        for(let i=0;i<2;i++){
          const x=(i*2-1)*side,footUp=max(0,x*lead),armUp=.5*(1+x*trailing),
            kiss=(x>0?dip:0),out=turn+.412*bounceBack;
          foot(i,.382+.142*footUp+.131*hop,.091+.162*footUp+.165*hop-.019*dip,
            .11*footUp-.134*hop-.083*x*hip);
          toes(i,.561*bounce,-.491*footUp-.227*dip,.317*footUp-.291*x*turn);
          p.sole[i]=w*(.28*footUp-.313*hop);
          arm(i,.721+.163*armUp+.467*out,2.449+.563*armUp-.377*out,.647-.443*turn+.129*armUp,.521-.277*turn,-.363,w*step);
          arm(i,.389,2.968,.541,.363,-.428,w*kiss);
          arm(i,.796,3.146,.439,.426,.264,w*bounceBack);
          fingers(i,1.531+.271*armUp-.843*turn+.544*kiss,.094+.336*bounceBack,
            .871-.698*out-.681*kiss,0,1.043,0,w*min(1,step+bounceBack));
          p.palmPitch[i]=w*(.176*armUp-.643*kiss);
          p.palmYaw[i]=w*(.069-.347*turn);
        }
      }break;
      case 'pleats':{
        // r53/r59: an off-beat skirt swish trails the hips; the cuff
        // reaches its apex one eighth after the lifted knee.
        const cue=(f-.413)*PI/.418,base=gate(.132,.554,3.549,3.923),
          kick=sin(cue)*base,hip=cos(cue-.322)*base,handBeat=sin(cue-.578)*base;
        const lift=gate(.148,.535,1.113,1.513)+gate(2.635,2.983,3.329,3.745),
          spread=gate(1.102,1.459,2.517,2.902),pop=flick(3.527,3.798,4.039),
          settle=flick(3.854,4.054,4.31),bow=flick(4.057,4.329,4.685);
        const grin=gate(.392,.747,4.111,4.476),beat=.5+.5*cos(2*cue-.211),blink=flick(.551,.781,1.043)+flick(2.881,3.149,3.39);
        set({spin:side*(.483*hip-.244*base-.415*pop),turn:side*(-.343*hip+.137*base+.246*pop),
          tilt:side*(.141*handBeat+.248*pop-.121*bow),head:.125*bow-.084*grin-.124*pop,
          smile:.44+.484*grin,open:.044+.307*grin+.094*beat*grin+.228*pop,mouth:.521+.09*pop,
          grin:.538*grin+.416*pop,close:.164*grin+.799*blink+.985*bow+.711*pop,gazeX:-.372*kick*side,
          bend:.021+.51*bow+.134*settle,lean:side*(.089*kick-.124*pop),lift:.237*pop,
          twist:side*(-.269*kick+.266*pop),swing:side*.118*hip,slide:side*.088*kick,
          stretch:1-.106*settle+.043*pop+.036*base*(1-beat),tuck:.162*base*beat+.35*settle+.114*bow,flank:.033*kick});
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side,k=max(0,d*kick),up=.5+.5*d*handBeat,
            high=(d>0?lift:spread)+.29*up*base;
          foot(i,.484+.176*k+.064*settle,.108+.464*k+pop*(.237+.147*d),-.082+.327*k-.264*pop*d);
          p.sole[i]=w*(.438*k-.289*pop);
          toes(i,.336*k+.189*pop,.17*k,.163*d*hip-.233*pop);
          arm(i,1.014+.278*up,1.871+.478*up,.266+.304*up,.193,-.201);
          arm(i,.844+.143*hip,3.388+.124*d*handBeat,.332,.517,.511,w*min(1,high));
          arm(i,.862+side*.077*kick,3.706,.166,.488,.26,w*pop);
          arm(i,.38,1.852+.107*d,.858,.163,-.029,w*bow);
          fingers(i,-1.164+.684*up+1.831*high+.895*pop,.353+.41*up,.097,0,1.04,0,w);
          p.palmPitch[i]=w*bow*.336;
        }
      }break;
      case 'flop':{
        // r26: a pair of cocoa ears arrives with the seated belly laugh.
        // Their delayed downward swing is independent of the head.
        const seated=gate(.041,.533,3.855,4.521),land=flick(.329,.559,.793),
          after=flick(.526,.739,.948),raise=flick(3.872,4.124,4.573);
        const tick=(f-.821)*7.964,roll=sin(tick),laugh=gate(.536,.823,3.649,4.108),
          bend=sin(tick-.469),turn=cos(.414*tick),blip=cueLevel(id,f);
        const tumble=.537+.371*bend+.091*cos(tick*2.53),end=flick(3.149,3.477,3.862);
        set({spin:side*(-.298+.092*turn),head:.121*land+.237*raise-.234*laugh+.161*laugh*roll,
          smile:.462+.521*laugh,open:.029+.492*laugh+.267*blip+.174*tumble*laugh,mouth:.566+.051*laugh,
          grin:.938*laugh,close:.93*laugh+.781*land+.069*end,blush:.427*laugh,tear:.062*end,
          tilt:side*(.184*turn-.117*roll)*laugh,tuck:.982+.057*land-.042*after,
          stretch:1-.138*land+.058*after+.051*roll*laugh,twist:.103*turn*side*laugh,
          bend:-.143+.189*land+.471*raise+.476*tumble*laugh,flank:.029*turn*side*laugh,
          lean:side*.095*turn*laugh,soften:-.041*land+.042*roll*laugh},w*seated);
        for(let i=0;i<2;i++){
          const d=(i*2-1)*side,scoot=max(0,d*roll)*laugh;
          foot(i,.508+.104*land,.131+.062*scoot,1.363-.136*raise+.042*turn*d,w*seated);
          p.sole[i]=w*seated*(.286+.207*scoot-.125*raise);
          toes(i,.168+.114*scoot,.096*land-.162*scoot,.076-.079*turn,w*seated);
          arm(i,.145+.069*land+.033*scoot,1.863+.069*d+.197*tumble*laugh,.784-.031*tumble*laugh,
            .26+.094*scoot,-.143,w*seated);
          fingers(i,3.076+.082*d*roll,.116,.148+.133*blip,0,1.08,0,w*seated);
          p.palmPitch[i]=.168*d*w*seated;
        }
      }break;
      case 'home':{
        // Hold front, profile and back for a clean read of the silhouette.
        const a1=a(.562,1.433),a2=a(1.628,2.419),a3=a(2.821,3.572),a4=a(3.673,4.497);
        const arc=sin(PI*a1)+sin(PI*a2)+sin(PI*a3)+sin(PI*a4),delay=.5*sin(TAU*(a1+a2+a3+a4));
        set({turn:side*.078*arc,tilt:.006,lean:.028*side*delay,twist:side*.068*delay,smile:.741,mouth:.402,pupil:.887,head:-.014,
          gazeX:side*.286*arc,gazeY:.014,open:.001,breath:.009*raw,flank:.024*side*delay,
          stretch:1+.008*arc,tuck:.014*arc,close:.923*(flick(.73,.838,.934)+flick(3.858,3.967,4.076))});
        p.spin=side*(TAU*.25)*(a1+a2+a3+a4);
        for(let i=0;i<2;i++){
          const d=(2*i-1)*side;
          arm(i,.895+.027*d*delay,1.316+.026*arc,.247-.121*d*arc,.041,-.02);
          p.hands[i][0]+=.134*sin(PI*w);
          fingers(i,-1.682-.119*d*delay,.104,.196,0,.981,0,w);
          p.palmYaw[i]=-1.057*w;
          toes(i,.134*arc,-.177*max(0,d*delay),-.069*arc);
        }
      }break;
      case 'giggle':{
        const sneak=gate(.23,.416,1.604,1.924);
        const shh=gate(.598,.811,1.114,1.341),peek=gate(1.174,1.388,1.802,2.104);
        const burst=flick(.347,.541,.831)+flick(.807,1.007,1.292);
        const away=gate(1.581,1.77,1.963,2.208);
        set({smile:1,open:.038+sneak*(.135+.087*pulse),mouth:.46,close:.45+sneak*(.458+.089*e),stretch:.971+.017*pulse,bend:.066+.059*sneak+.024*pulse,tilt:.034*sw,blush:.75,grin:.411*sneak,gazeX:side*.91});
        set({close:.184,smile:.412,grin:.062,turn:-.312*side,tilt:-.16*side,gazeX:-1.09*side},w*peek);
        set({turn:.392*side,lean:.081*side,bend:.282},w*burst);
        set({lip:.023*side,flank:-.041*burst*side,soften:.029*pulse*sneak});
        arm(hand,.177+.052*peek,3.017+.026*pulse-.085*peek,.493,.269,.17,w*sneak);fingers(hand,2.876+.14*sw,.136,.073,0,1.022,0,w*sneak);
        arm(inv,.303,1.791,.915,.198);
        arm(inv,.339,2.71+.054*pulse,.648,.29,.061,w*shh);fingers(inv,2.293,.203,.213,0,1,0,w*shh);
        both(1.291,2.122+.165*e,.404,.743,.234,w*away);palms(.23+.117*e,.71,0,0,1.034,0,w*away);
      }break;
      case 'chorus':
      case 'heckle':
      case 'floor':
      case 'smack':{
        const boom=a(.188,.441),rock=sin((f-.262)*5.62+1.62);
        set({smile:-.086,gazeX:-.147,stretch:.986,head:.024,mouth:.386,squint:.19});
        tickle(rock,1,boom);
        const after=sin((f-.424)*5.62+1.62),huff=sin(f*17.1-.998);
        set({flank:.032*after*side,soften:-.031*after+.024*huff,jaw:.024+.012*huff,lip:.008*sw},w*boom);
        if(id==='chorus'){
          const s=gate(.247,.491,1.33,1.62)+gate(1.779,2.135,2.54,2.8);
          const big=gate(1.784,2.07,2.684,2.937),hop=flick(.338,.537,.827)+flick(1.943,2.168,2.456);
          const squash=flick(.159,.325,.533)+flick(.766,.918,1.236)+flick(1.707,1.868,2.042)+flick(2.341,2.502,2.721);
          for(let i=0;i<2;i++){
            const d=i*2-1,offset=.123*d*sin(f*6.14-.56);
            arm(i,.766+.467*big+.193*e+offset,3.353+.211*sway-offset,.329+.11*d*e,.706,1.084,w*s);
            fingers(i,1.22-.482*big+.288*e+.153*d,.875+.125*pulse,0,0,1.173,0,w*s);
            toes(i,squash,.62*hop,.071*d*hop,w*s);
          }
          set({lift:.253*hop,tuck:.244*squash,bend:-.244+.164*rock+.217*squash,stretch:.956+.083*e,
            lean:.125*side*sin(5*f),tilt:-.107*sw,spin:.193*side*sway},w*s)
        }
        if(id==='heckle'){
          const point=gate(.208,.436,1.44,1.923)+gate(2.34,2.597,2.671,2.84);
          const jab=flick(.269,.534,.893)+flick(.966,1.155,1.618)+flick(2.318,2.584,2.822);
          arm(hand,.708+.077*e-.137*jab,2.542+.125*sw+.208*jab,1.117+.393*jab,.184,.323,w*point);
          fingers(hand,2.636+.29*jab,.242,1,1,1.071+.263*jab,.341+.56*jab,w*point);
          set({turn:.195*side,bend:.092+.105*rock+.186*jab,lean:-.118*side,
            swing:.073*side*jab,flank:.044*side*sw,tuck:.103*jab,tilt:.112*side,lip:.017*side},w*point);
          set({close:0,squint:.285,pupil:1.102,grin:.147,gazeX:-.125*side},w*gate(.687,.828,.962,1.166));
        }
        if(id==='floor'){
          const fall=gate(.632,.996,4.201,5.106);
          flop(fall,true);
          const rockBack=sin((f-1.123)*4.49),sweep=gate(.935,1.387,3.638,4.308),kick=sin((f-.391)*9.515);
          const bounce=flick(.872,1.091,1.283)+.39*flick(1.213,1.362,1.531);
          set({lie:1.398+.124*sw,roll:.131*sway,turn:(.269-.187*rockBack)*side,head:.193+.06*sin(11*f),
            tuck:.119*abs(e),twist:side*sweep*(.433+.711*rockBack),slide:side*(.014-.261*sweep*rockBack),
            lift:.202*bounce,soften:.042*sin(f*9.515-.29)},w*fall);
          for(let i=0;i<2;i++){
            const d=i*2-1,u=.5+.5*d*kick;
            foot(i,.427+.263*u,.193+.581*u,.207+.557*(.5+.5*d*cos((f-.391)*9.515)),w*fall);
            toes(i,u,.619*d*kick,.173*d*kick,w*fall);
            p.sole[i]=w*fall*(.12+.471*u);
          }
          const recovery=gate(4.175,4.553,4.888,5.315);
          set({tuck:.77,bend:.228},w*recovery)
        }
        if(id==='smack'){
          const down=gate(.354,.826,3.04,3.68);
          const beat=((f+.147)%.56)/.56,slap=gate(2.649,2.686,2.708,2.784);
          const up=smooth(.061,.602,beat)*smooth(.997,.623,beat)*a(3.008,2.674),land=1-up;
          const thud=.92*clamp(1-min(beat,1-beat)*6.14)+.08*slap;
          set({tuck:.786+.067*land,bend:.284+.148*sw+.135*land,lean:(.121+.084*land)*side,slide:.143*side,
            tilt:.065*up*side,head:-.193+.062*thud,spin:-.325*side,soften:-.071*thud,flank:.053*side*thud},w*down);
          arm(hand,1.058+.123*up,1.026+.857*up,.604-.124*up,.361,-1.03,w*down);
          fingers(hand,-1.471+.589*up,.755+.194*land,.153*up,0,1.089,.148*land,w*down);
          p.groundPalm[hand]=w*down*smooth(.617,.009,up);
          p.palmPitch[hand]=1.23*w*land*down;
          toes(hand,.326,thud*.263,0,w*down);
          foot(inv,.84,.161,.859,w*down);foot(hand,.366,.158,.841,w*down);
        }
      }break;
      case 'side':{
        const turn=gate(.052,.36,2.498,2.995), look=gate(.689,.882,2.189,2.467),eyes=gate(.537,.674,2.048,2.34);
        const doubleTake=flick(1.506,1.757,2.011),step=flick(.043,.195,.399)+flick(2.536,2.735,2.967);
        set({spin:-.864*side*turn,turn:side*(.028+1.09*look+.121*doubleTake),smile:-.139+.313*doubleTake,
          mouth:.428,squint:.132+.219*look,tilt:side*(.076*look+.153*doubleTake),head:.044-.07*look,
          gazeX:1.29*side*(eyes-.384*look),blush:.02,brow:-.153,lip:.018*side*look,
          lean:-.052*side*look,flank:.035*side*turn,tuck:.059*step});
        arm(hand,.809,1.499,.416,.083,-.214,w*turn);fingers(hand,-1.611,.122,.161,0,1,0,w*turn);
        foot(hand,.508,.099+.127*step,.104,w*turn);toes(hand,.29,-.183*step,-.269,w*turn);
      }break;
      case 'glare':{
        const glance=gate(.07,.134,.774,.897)-gate(.851,.96,1.778,1.858);
        const chin=gate(.819,1.014,1.754,2.026),freeze=gate(1.874,2.013,2.275,2.501);
        set({gazeX:1.591*glance*side,turn:.319*glance*side,squint:.603+.166*chin-.43*freeze,
          brow:-.304,mouth:.383-.05*chin,smile:-.445,cheek:.042,tilt:-.102*side*glance,head:.081*chin-.036*freeze,
          lean:.057*glance*side,swing:-.058*glance*side,lip:.034*glance*side,
          close:flick(.759,.846,.966)+flick(1.761,1.856,1.941)});
        fold(gate(.181,.51,1.953,2.387));
      }break;
      case 'think':{
        const wonder=gate(1.041,1.355,2.469,2.847),settle=gate(.245,.548,2.942,3.336);
        const thinking=flick(.518,.707,.986)+flick(1.656,1.834,2.046)+flick(2.221,2.376,2.592);
        set({smile:-.284,squint:.642-.302*wonder,brow:-.39,tilt:.085*side,turn:-.178*side,
          head:.112-.187*wonder,gazeX:-.763*side*gate(.996,1.088,2.56,2.678),gazeY:-.57+1.394*wonder,bend:.046-.096*wonder,
          lean:-.041*side,lip:.023*side,jaw:.028*thinking,close:flick(.883,.988,1.152)+flick(2.593,2.696,2.883)});
        arm(inv,-.477,2.245,.554,.162,.144);fingers(inv,2.998,.113,.273);
        arm(hand,.129-.025*thinking,2.856+.032*thinking-.022*wonder,.453-.019*thinking,.015,.366,w*settle);
        fingers(hand,2.321+.263*thinking,.213,.083,0,.989,.026,w*settle);
        p.palmPitch[hand]=-.065*w*settle;
      }break;
      case 'lean':{
        // The eyes find you first. A second, smaller lean checks the opposite side.
        const peer=gate(.168,.587,1.971,2.394),again=gate(1.204,1.553,1.899,2.152);
        const glance=gate(.116,.212,1.136,1.25)-gate(1.156,1.303,1.972,2.106);
        const weight=side*(peer-.1*wiggle-1.731*again),step=flick(.178,.317,.586);
        set({bend:.412*peer-.135*again,head:-.264*peer,tilt:.265*weight,turn:-.223*weight,pupil:1.115+.069*again,
          mouth:.314,smile:.013-.135*again,tuck:.207*peer-.109*again,lean:.142*weight,swing:-.118*weight,flank:-.034*weight,
          gazeX:-.337*glance*side,gazeY:.15*peer,close:flick(1.023,1.153,1.234),lip:-.012*weight,open:.067*again});
        both(.906,1.37,.277,.093,-.296);
        for(let h of p.hands)h[0]+=.149*sin(PI*w);
        arm(inv,.938,1.811,.16,.341,-.275,w*peer);
        foot(hand,.513,.099+.147*step,-.087+.392*peer);toes(hand,.621,-.39*step,-.3,w*peer);
        toes(inv,.19,.261*again,.04,w*peer);
      }break;
      case 'blink':{
        const first=gate(.078,.211,.539,.742),again=gate(.858,.941,1.055,1.269),wink=first+again;
        const tilt=gate(.07,.342,.554,.851)+.53*flick(.884,1.118,1.364);
        set({smile:.419+.419*wink,wink:wink*side,close:.053*wink,blush:.149+.637*tilt,tilt:.292*side*tilt,
          head:-.071*tilt,pupil:1.112+.066*wink,gazeX:.215*side,lip:.041*wink*side,cheek:.055*wink,
          bend:.071*tilt,lean:.064*side*tilt,tuck:.087*tilt,stretch:1+.027*again});
        arm(hand,.366,1.847+.109*tilt,.856,.287,.145);
        fingers(hand,2.83,.31,.039,0,.984,0,w*tilt);
      }break;
      case 'pout':{
        const squeeze=gate(.126,.54,1.467,1.811),puff=gate(.113,.408,1.57,1.831),pop=flick(1.532,1.792,2.086);
        const wobble=sin(12.13*f)*puff,release=flick(1.664,1.905,2.189);
        set({blush:.286+.707*puff,smile:-.623+.741*release,stretch:.956+.071*release,width:1.033,
          pout:puff,squint:.31+.122*squeeze,turn:-.219*side*squeeze,mouth:.371-.144*puff,open:.021+.305*pop,
          cheek:.213*puff+.031*wobble,brow:.53,tilt:.081*side*wobble,close:.783*pop,lip:-.012*puff*side,
          tuck:.145*squeeze,swing:.062*side*squeeze,soften:.047*pop,lean:-.071*side*squeeze});
        both(.463+.079*puff+.158*release,3.054-.171*pop,.198+.128*release,.313,.679,a(.061,.311)*w);
        palms(1.794-.327*pop,.281+.473*pop,.102*squeeze,0,1,0,w*squeeze);
        for(let i=0;i<2;i++)p.palmYaw[i]=.993*squeeze*w;
      }break;
      case 'shy':{
        const peek=gate(.972,1.334,1.684,1.907),peek2=gate(2.026,2.261,2.328,2.56);
        const rock=(peek-.774*peek2)*side,cover=gate(.023,.281,2.486,2.926);
        set({smile:.274+.22*peek,open:.045,pupil:1.093,gazeX:.732*rock,close:1-peek-peek2,blush:.987,
          stretch:.974+.012*e,bend:.154-.096*peek,tilt:.177*rock,lean:.086*rock,turn:-.177*rock,
          tuck:.203*cover-.096*peek,flank:-.032*rock,swing:-.113*rock});
        both(.174,3.166,.514,.315,1.152,w*cover);palms(1.67,.215,0,0,1.126,0,w*cover);
        for(let i=0;i<2;i++){
          const b=i===hand?peek:peek2;
          p.hands[i][1]-=.25*w*b;p.hands[i][0]+=.157*w*b;
          p.aim[i]-=.653*b;p.fan[i]+=.315*b*w;p.palmYaw[i]=.361*w*b;
          toes(i,.393,-.23*b,-.239,w*cover);
        }
      }break;
      case 'alarm':{
        const shock=a(.016,.234),fall=flick(.362,.581,.921);
        const crouch=gate(.783,1.181,1.826,2.282),scan=gate(.859,1.018,1.308,1.68)-gate(1.326,1.566,1.927,2.316);
        const stiff=gate(.024,.185,.414,.623);
        set({smile:-.179,mouth:.289+.07*stiff,open:.354+.229*stiff+.053*sin(5*f),pupil:.511+.267*crouch,
          gazeX:.837*scan*side,gazeY:.105+.281*fall,bend:-.178*stiff+.27*crouch,tuck:.31*fall+.463*crouch,
          turn:.364*side*scan,tilt:.168*side*scan,lean:.094*side*scan,stretch:.988+.068*stiff-.068*fall+.01*pulse,
          shiver:.017*pulse*crouch,lift:.278*pulseAt(.042,.439),soften:.05*stiff-.067*fall,close:.779*fall});
        touchRoof(shock);
        for(let i=0;i<2;i++){
          p.hands[i][0]+=w*(.232*stiff-.078*crouch);p.hands[i][1]+=w*(.163*stiff+.05*crouch);
          p.fist[i]+=.316*w*crouch;p.palmYaw[i]=.628*w*crouch;
          foot(i,.487+.129*crouch,.099,.013,w*shock);
          toes(i,fall+.283*crouch,.69*stiff-.156*fall,.127*crouch);
        }
      }break;
      case 'disgust':{
        const foldArms=gate(.049,.492,2.201,2.543),huff=flick(.642,1.057,1.454);
        const turn=gate(.324,.821,1.824,2.267),look=gate(1.401,1.593,1.941,2.125);
        set({smile:-.625,mouth:.417,squint:.493+.272*turn-.348*look,head:-.071-.142*huff,
          turn:(-.279*turn+.46*look)*side,gazeX:1.126*side*(.434+.563*look),spin:-.487*side*turn,
          brow:.26,bend:-.103*turn,lip:-.036*turn*side,lean:-.099*side*turn,swing:.121*side*turn,
          open:.136*huff,stretch:1+.034*huff,tuck:.057*turn,close:flick(.289,.52,.73)});
        fold(foldArms);p.hands[hand][1]+=.057*w*huff;
        toes(hand,.276,.65*huff,-.187,w*turn);
      }break;
      case 'rain':{
        const wipe=gate(.482,.91,1.598,1.947),second=gate(1.779,2.085,2.511,2.87);
        const sniff=flick(.317,.504,.704)+flick(1.527,1.779,2.062)+flick(2.583,2.833,3.164),tilt=(wipe-second)*side;
        set({smile:-1,open:.044+.057*(.5+.5*pulse)+.16*sniff,mouth:.274,tilt:.152*tilt,
          bend:.157+.076*sniff,stretch:.973-.039*sniff,tuck:.107+.087*sniff,blush:.846,brow:1,pupil:1.31,
          gazeY:.419-.373*sniff,tear:.978-.341*sniff,shiver:.013*pulse,lean:.067*tilt,turn:-.091*tilt,close:.63*sniff+.176*(wipe+second),wink:side*.951*(wipe-second),
          jaw:.018*sniff,lip:.014*e,soften:-.036*sniff});
        for(let i=0;i<2;i++){
          const wiper=i===hand?wipe:second,circle=(f-(i===hand?.824:2.076))*10.07;
          arm(i,.236+.113*sin(circle),3.184+.044*cos(circle),.472-.034*sin(circle),.243,.437,w*wiper);
          fingers(i,2.752+.227*sin(circle),.071,.812,0,1.023,0,w*wiper);
        }
      }break;
      case 'rub':{
        const nuzzle=gate(.061,.392,1.676,2.079),arc=sin(5.835*f)*nuzzle;
        const lift=.5-.5*cos(5.835*f),weight=side*arc;
        set({smile:.802+.176*lift,close:.917+.076*sw,open:.021+.06*lift,blush:.764,tilt:.306*weight,
          lean:.096*weight,turn:.273*weight,stretch:1-.047*lift,head:-.139*nuzzle+.054*arc,
          swing:-.102*weight,tuck:.191*lift,bend:.103*lift-.062*nuzzle,soften:.031*cos(5.835*f)*nuzzle,lip:.013*weight});
        both(.332,1.933+.07*arc,.88,.224,-.235);
        for(let i=0;i<2;i++){
          const d=i*2-1;
          p.hands[i][1]+=w*d*weight*.084;toes(i,.238*lift,-.25*weight*d);
        }
      }break;
      case 'nod':{
        const yes=flick(.109,.374,.691)+.731*flick(.728,.889,1.188)+1.091*flick(1.313,1.641,1.935);
        const unwind=flick(.374,.618,.835)+.57*flick(.924,1.117,1.366)+.81*flick(1.681,1.873,2.097);
        set({smile:.495+.191*yes,head:.247*yes-.112*unwind,stretch:1-.034*yes+.014*unwind,
          close:.847*yes,turn:.087*side,bend:.188*yes-.051*unwind,tuck:.094*yes,tilt:.037*side*yes,
          soften:-.035*yes+.021*unwind,open:.046*unwind});
        both(.31,1.788-.081*yes,.909,.209,-.068);
      }break;
      case 'shake':{
        const no=gate(.102,.312,1.523,1.788),head=sin(11.46*f-.358)*no;
        const handBeat=sin(10.838*f-1.199),last=flick(1.528,1.776,2.113),refusal=gate(.082,.349,1.672,2.175);
        set({smile:-.39-.337*no,turn:(.562*head-.267*last)*side,spin:-.061*head*side,
          close:.944*no,blush:.552,head:.068*no-.069*last,lean:-.037*head*side,
          gazeX:-.989*side,tilt:.169*last*side,pout:.418*no+.781*last,flank:.022*side*head});
        arm(hand,.808+.117*handBeat,2.506+.047*sw,.812+.074*no,.224,.566,w*refusal);
        fingers(hand,1.46+.402*handBeat,.823,.034,0,1.046,0,w*refusal);
        p.palmYaw[hand]=-.145*handBeat*w*refusal;
        arm(inv,.776,1.594,.512,.256,-.387);fingers(inv,-2.552,.097,.333);
      }break;
      case 'lick':{
        const pull=gate(0,.273,.514,.864),tongue=gate(.538,.828,1.653,2.038);
        const swipe=sin(6.525*f+.365),squint=flick(.231,.429,.768)+flick(1.888,2.065,2.39);
        set({smile:.89-.802*pull,mouth:.51-.14*pull,open:.048+.402*tongue+.062*e*tongue,
          tilt:(.087+.059*sw)*side,head:.068*pull-.077*tongue,turn:(-.753*pull+.187*swipe*tongue)*side,
          spin:-.374*side*pull,lean:-.057*side*pull,bend:.195*pull-.052*tongue,blush:.568,
          close:.967*squint,pupil:1+.162*tongue,tongue,tongueX:.151*swipe*side,lip:-.025*swipe*side,
          jaw:.036*tongue,stretch:1-.053*pull+.034*flick(.48,.793,1.023)});
        both(.88,1.431,.258,.052,-.25);palms(-1.63,.089,.31);
        arm(hand,.782,1.963,.448,.466,0,w*pull);toes(hand,.319,-.28*pull,.094*pull);
      }break;
      case 'wave':{
        const reach=gate(.027,.424,2.014,2.524),stretch=flick(.287,.571,.943)+.79*flick(1.216,1.68,2.026);
        const across=flick(.641,1.064,1.483),flutter=sin(10.878*f+.489),step=flick(.144,.317,.621);
        set({smile:.841,open:.047+.119*stretch,turn:.115*side,tilt:(.129*across-.082*stretch)*side,
          bend:.054*stretch,lean:-.118*side*across+.029*side*flutter,stretch:1+.043*stretch,
          gazeX:.31*side*flutter,blush:.411,flank:.064*side*across,close:.883*flick(1.39,1.51,1.657)});
        arm(hand,.818+.263*flutter-.872*across,3.149+.414*across+.214*stretch,.321+.119*across,.58,.923,w*reach);
        fingers(hand,1.672+.431*flutter+.87*across,1.022,.03,0,1.103,0,w*reach);
        p.palmYaw[hand]=.29*flutter*w*reach;
        arm(inv,.919,1.38+.29*across,.198,.099,-.16);fingers(inv,-1.645,.081,.169);
        p.hands[inv][0]+=.097*sin(PI*w);
        foot(hand,.489+.087*reach,.123+.164*step,.198*reach);
        toes(hand,.238+.395*step,-.276*step,.131*reach);
      }break;
      case 'high':{
        const ready=gate(.031,.244,1.441,1.874),coil=flick(.188,.451,.63);
        const push=gate(.468,.659,.851,1.412),hit=flick(.627,.677,.819),after=flick(.695,.935,1.208);
        set({smile:.748,open:.047+.185*push,turn:.073*side,tilt:.069*sw,
          bend:.165*push-.091*coil-.081*after,lean:(-.093*coil+.061*push)*side,
          stretch:1-.04*coil+.039*push-.058*hit,close:.976*hit,tuck:.16*coil+.074*after,
          soften:.032*after,jaw:.022*push,blush:.47});
        arm(hand,1.071-.583*push,2.847+.192*coil-.336*push,.542+1.173*push-.334*coil-.132*after,.519,1.211,w*ready);
        fingers(hand,1.55+.446*coil-.138*after,1.12+.246*hit,0,0,1.217+.754*push+.164*hit,0,w*ready);
        p.palmYaw[hand]=-.292*coil*w;
        arm(inv,.941,1.525+.29*coil,.14-.411*push,.09,-.217);fingers(inv,-1.476,.177,.203);
        const step=flick(.385,.503,.652);
        foot(hand,.53,.119+.147*step,.358*push);toes(hand,.37+.451*hit,.377*step,.084*push);
      }break;
      case 'fist':{
        const guard=gate(.067,.325,1.969,2.449),coil=flick(.402,.712,.963);
        const thump=gate(.767,.987,1.273,1.688),dodge=flick(1.473,1.821,2.093),peace=flick(2.023,2.348,2.687);
        set({smile:-.48+.995*peace,squint:.47-.416*peace,brow:.373-.336*peace,
          head:.067,turn:(.212-.487*dodge)*side,gazeX:(.725-.971*thump)*side,spin:(.211*coil-.214*thump)*side,
          bend:.092*thump+.154*dodge,tilt:-.055*side*coil,lean:-.116*side*dodge,
          stretch:1-.039*dodge,open:.073*thump,lip:-.019*side*peace,tuck:.105*coil+.138*dodge});
        arm(hand,.861+.13*coil-.367*thump,2.57+.112*coil+.063*dodge,.656-.222*coil+.917*thump,.38,.408,w*guard);
        fingers(hand,1.71+.291*thump,.016,1,0,1.25+.427*thump,.017,w*guard);
        p.palmPitch[hand]=(.637+.37*thump)*guard*w;
        arm(inv,.43,2.416+.17*dodge,.817,.185,.172,w*guard);
        fingers(inv,1.901,.057,.918,0,1.07,0,w*guard);toes(inv,.199+.481*dodge,.161*coil,.152*guard);
      }break;
      case 'peace':{
        const pop=gate(.114,.569,2.184,2.604),tilt=gate(.133,.427,.944,1.383);
        const cheek=flick(.503,.712,.958)+.71*flick(1.643,1.84,2.089);
        const pose=gate(1.079,1.394,2.081,2.49),surprise=flick(1.276,1.563,1.913);
        set({smile:.927-.888*surprise,open:.074+.194*surprise,mouth:.467-.138*surprise,close:.169*pop,
          wink:side*tilt,tilt:(.144*tilt-.139*pose)*side,blush:.845*pop,turn:(.233*tilt-.199*pose)*side,
          lean:(.065*tilt-.043*pose)*side,stretch:1+.027*cheek,bend:.06*pose,lip:.026*side*cheek});
        arm(hand,.612-.142*cheek+.163*pose,3.011+.082*cheek-.384*pose,.469+.342*pose,.331,.943,w*pop);
        fingers(hand,1.551+.269*tilt-.542*pose,1.44,1,2,1.146+.172*pose,0,w*pop);
        p.palmYaw[hand]=-.31*pose*w;
        arm(inv,.823,1.706,.431,.355,-.04);fingers(inv,-2.412,.07,.331);
      }break;
      case 'salute':{
        const snap=gate(.081,.313,1.768,2.109),draw=flick(.01,.217,.402)+flick(1.767,1.952,2.263);
        const swing=sin(4.691*f+.431)*snap,step=flick(.092,.311,.571)+flick(1.638,1.812,2.127);
        set({smile:.42+.34*snap,open:.172*snap,mouth:.415,turn:.107*side,tilt:-.142*swing*side,
          lean:.089*swing*side,swing:.118*swing*side,slide:.06*swing*side,
          bend:.062*draw,stretch:1+.023*swing,blush:.422,gazeX:.258*swing*side,flank:-.059*swing*side});
        arm(hand,.494+.329*draw,3.38-.217*draw,.339+.11*draw,.681,.746,w*snap);
        fingers(hand,2.976-.974*draw,.039,.025,0,1.04,0,w*snap);
        p.palmYaw[hand]=-.616*snap*w;
        arm(inv,.784,1.872,.499,.65,-.448);fingers(inv,-2.124,.099,.229);
        foot(inv,.44-.21*snap,.124+.174*step,.225*snap);toes(inv,.363,-.431*step,.275*snap);
      }break;
      case 'bonk':{
        const scratch=gate(.082,.46,1.92,2.297),rub=sin(16.556*f)*gate(.368,.529,1.816,2.161);
        const look=gate(.0,.19,.617,.966),shrug=flick(1.79,2.199,2.653);
        const arc=flick(.112,.289,.514)+flick(1.895,2.091,2.343);
        set({smile:.853-.617*look-.181*shrug,mouth:.424,close:.756*scratch-.659*look+.123*rub,
          gazeX:(-.817*look+.56*shrug)*side,head:.089*scratch+.041*rub,
          open:.071*scratch+.093*shrug,turn:(.207*scratch-.288*look)*side,tilt:(-.119*scratch+.066*shrug)*side,
          blush:.887*scratch,stretch:.982+.016*shrug+.011*rub});
        arm(hand,.436+.011*rub+.456*arc,3.218+.083*rub,-.106+.361*arc,.558,.415,w*scratch);
        fingers(hand,2.219+.362*rub,.152,.423,0,1.101,0,w*scratch);
        p.palmYaw[hand]=-.872*scratch*w;
        arm(inv,.88+.24*shrug,1.438+.595*shrug,.181+.397*shrug,.131,-.569);
        fingers(inv,-1.812+2.239*shrug,.104+.731*shrug,.39-.324*shrug);
      }break;
      case 'thumb':{
        const lift=gate(.025,.447,1.783,2.212),offer=gate(.311,.616,1.178,1.594);
        const nod=flick(.598,.833,1.137)+.71*flick(1.296,1.539,1.861),bounce=flick(.356,.505,.815);
        set({smile:.741,open:.033+.086*nod,head:.139*nod-.059*bounce,turn:.119*side,tilt:.049*side,
          bend:.098*offer+.063*nod,blush:.416,close:.847*nod,stretch:1-.027*nod+.028*bounce,lip:.021*side});
        arm(hand,.731-.181*offer,2.364+.236*bounce+.147*offer-.053*nod,.744+.552*offer,.258,.82,w*lift);
        fingers(hand,1.514+.087*nod-.166*bounce,.043,.995,3,1.427+.292*offer,0,w*lift);
        p.palmYaw[hand]=.583*lift*w;
        arm(inv,.88,1.351,.212,.062,-.136);fingers(inv,-1.743,.134,.228);
      }break;
      case 'prayer':{
        const ask=flick(.103,.478,.856)+.754*flick(.845,1.078,1.477)+1.063*flick(1.571,1.966,2.317);
        const bow=flick(2.217,2.598,3.147),gather=gate(.047,.283,2.957,3.272);
        const shiver=.019*sin(20.38*f),knees=.157+.167*ask+.221*bow;
        set({smile:-.146-.255*ask+.622*bow,mouth:.311,open:.086*ask,pupil:1.11+.116*ask,
          bend:.085+.13*ask+.363*bow,head:-.196-.126*ask+.317*bow,tilt:.061*sw*side,
          gazeY:.883,squint:.145,blush:.789,close:.98*bow,tuck:knees,stretch:1-.038*bow,soften:-.022*ask});
        both(.071,2.402+.157*ask+shiver-.144*bow,.839+.067*bow,.214,.076,w*gather);
        palms(1.567,.012,.034,0,1.106,0,w*gather);p.palmYaw[0]=p.palmYaw[1]=1.568*w*gather;
        toes(0,.227+.331*ask,0,-.243);toes(1,.227+.331*ask,0,-.243);
      }break;
      case 'clap':{
        const together=gate(.007,.173,2.471,2.823),theta=(f-.308)*TAU/.407;
        const apart=pow(.5-.5*cos(theta),.681),hit=pow(.5+.5*cos(theta),4.3);
        const large=.954+.155*sin(5.315*f-.395),bob=sin(theta-.774);
        set({smile:.86,open:.119+.093*large+.076*bob,mouth:.471,stretch:.993+.019*bob,
          tilt:.079*wiggle,bend:.092+.033*sway+.018*hit,close:.305+.268*e+.232*hit,
          grin:.37,tuck:.031+.047*hit,flank:.024*sw,soften:.016*bob});
        both(.067+(.521*large)*apart,2.325+.151*sw+.029*bob,.916-.183*apart,.233+.094*apart,.224,w*together);
        p.palmYaw[0]=p.palmYaw[1]=(1.569-.421*apart)*w*together;
        p.hands[hand][1]+=.051*apart*w*together;
        palms(1.565+.271*apart,.049+.129*apart,0,0,1.094,0,w*together);
        toes(hand,.252,.268*max(0,bob)*apart,-.048*apart);
      }break;
      case 'warm':{
        const ready=gate(.0,.243,2.243,2.572),knead=sin(17.418*f-.137)*ready;
        const drop=gate(.754,1.137,1.422,1.856),peek=flick(1.554,1.917,2.467),smirk=sin(4.85*f);
        set({smile:.969-.271*drop,open:.112+.116*peek,mouth:.456,bend:.122+.236*drop-.055*peek,
          head:-.113+.243*drop,tuck:.094+.126*drop,turn:(.117-.355*peek)*side,
          squint:.396-.139*drop,gazeY:.332-1.14*drop,tilt:.064*smirk,gazeX:-.764*peek*side,lip:.026*peek*side,blush:.354});
        for(let i=0;i<2;i++){
          const d=i*2-1,high=.105*knead*d+.142*drop*d*side;
          arm(i,.072+.214*drop,2.241+high+.078*smirk+(d===side?.326:-.056)*drop,.916+.035*knead*d-.072*drop,.168,.331,w*ready);
          p.palmYaw[i]=(1.529-.637*drop)*w*ready;
          fingers(i,1.756+.408*drop+.111*high,.034,.167+.548*drop,0,1.039,0,w*ready);
        }
      }break;
      case 'hug':{
        const spread=gate(.009,.417,1.103,1.936),squeeze=gate(1.297,1.84,2.938,3.34);
        const reach=flick(1.084,1.426,1.817),pat=flick(1.849,2.111,2.323)+.773*flick(2.387,2.579,2.819);
        const rock=sin(4.923*f-.364),ready=gate(0,.279,2.891,3.394),step=flick(.772,1.167,1.475);
        set({smile:.894,close:.994*squeeze,open:.021+.129*spread,blush:.554+.319*squeeze,
          tilt:.12*rock,lean:.071*rock,bend:.174*squeeze-.069*spread+.06*reach,
          stretch:1-.063*squeeze-.019*pat+.027*spread,flank:-.056*rock*squeeze,
          soften:.042*squeeze+.025*pat,tuck:.132*squeeze+.073*pat,turn:-.243*side*squeeze});
        both(-.399+1.739*spread,1.992+.349*spread+.035*sw,.751-.167*spread+.477*reach,
          .086+.195*spread,.068+.156*spread,w*ready);
        p.hands[hand][1]+=(.242*squeeze+.081*pat)*w;
        p.hands[hand][2]+=(.074*pat-.047*squeeze)*w;
        palms(3.086-2.746*spread,.062+.931*spread,.054*squeeze,0,1.068+.118*reach,0,w*ready);
        p.palmYaw[0]=p.palmYaw[1]=(.914*reach+.198*spread)*w;
        foot(hand,.523,.11+.29*step,.261*gate(.861,1.457,2.877,3.224));toes(hand,.465,.522*step,-.109*step);
      }break;
      case 'kick':{
        const spread=gate(.007,.192,1.34,1.786),coil=flick(.009,.207,.391);
        const bend=gate(.204,.425,.99,1.283),front=gate(.412,.614,.788,1.085),land=flick(1.116,1.307,1.538);
        const snap=flick(.51,.672,.895),guard=gate(.021,.232,1.381,1.891);
        set({smile:-.123,open:.064+.204*front,mouth:.334,lean:(.042*coil-.263*front-.083*bend)*side,
          tilt:.076*side,bend:.067*coil-.103*front+.118*land,spin:-.112*side*front,twist:.383*side*front,
          slide:-.096*side*bend,swing:-.183*side*bend,tuck:.279*coil+.147*land,
          gazeX:.926*side*front,turn:.29*side*front,flank:-.065*side*snap,soften:.049*land,close:.547*land});
        foot(hand,.519+.166*spread+.953*front,.101+.487*bend+1.07*front+.14*snap,.153*bend+.264*front);
        p.sole[hand]=(.59*front-.374*bend)*w;
        foot(inv,.497+.153*spread,.104,-.068);toes(inv,.469,.041,-.077*front);
        toes(hand,.249+.572*front,.554*front-.405*bend,-.27*bend+.792*front);
        arm(hand,.956-.276*front,2.311+.243*spread-.213*front,.292+.292*front,.308,.31,w*guard);
        fingers(hand,1.413+.514*front,.219,.952,0,1.101,0,w*guard);
        arm(inv,.483+.087*front,2.163+.38*front,.79,.225,.031,w*guard);
        fingers(inv,1.779,.078,.927,0,1.104,0,w*guard);
      }break;
      case 'stomp':{
        const t=(f-.392)/.562,run=gate(.022,.162,2.111,2.322);
        const lift=pow(max(0,-sin(t*TAU+.024)),1.333)*run,hit=pow(.5+.5*cos(t*TAU),4)*run;
        const heat=gate(.008,.281,2.093,2.482),sigh=flick(2.076,2.381,2.689);
        set({smile:-.971+.554*sigh,pout:.822*heat,open:.082+.135*sigh,mouth:.31,cheek:.148*heat,
          blush:.978*heat,brow:.77*heat,squint:.361*heat,bend:.043+.084*hit+.137*sigh,
          lean:-.074*side*lift,stretch:.993-.055*hit+.021*lift,shiver:.016*pulse*heat,
          tuck:.101*hit+.072*sigh,soften:-.059*hit+.021*lift,flank:.032*side*lift,close:.578*hit+.934*sigh});
        both(.893,1.91+.093*lift-.296*sigh,.307,.622-.34*sigh,-.226);palms(-1.862,.127,.917-.452*sigh);
        foot(hand,.523,.101+.51*lift,.233*lift);toes(hand,.337+.564*hit,-.477*lift,.137*lift);
        toes(inv,.261+.337*hit,.036,-.141);
      }break;
      case 'dance':
      case 'disco':{
        const disco=id==='disco',t=(f-.594)*PI/.592,ready=gate(.005,.327,3.579,4.061);
        const swing=sin(t+.825)*ready,turn=sin(t-.236)*ready,beat=(.5+.5*cos(t*2))*ready,skip=sin(t*2-.08)*ready;
        const cross=flick(1.51,1.841,2.189)+.47*flick(2.855,3.282,3.621);
        const post=gate(3.416,3.697,3.867,4.208),blink=flick(1.403,1.567,1.738)+flick(3.496,3.647,3.809);
        set({smile:disco?.984:.138+.663*post,open:disco?.112+.069*skip:.016+.128*post,
          blush:.535,tilt:.09*turn+.051*swing,lean:.054*turn,turn:.333*turn-.25*cross,
          spin:.151*swing,twist:.276*turn,stretch:1-.034*beat+.029*skip,close:disco?.363+.296*swing+.323*blink:.863*blink,
          swing:.174*swing,tuck:.161*beat+.088*post,flank:-.057*turn,soften:-.025*beat+.029*skip,
          gazeX:.592*swing,lip:.016*turn});
        for(let i=0;i<2;i++){
          const d=2*i-1,up=smooth(-.55,.565,d*swing),step=pow(max(0,d*sin(t)),1.44)*ready,strut=d*swing;
          if(disco){
            arm(i,.859+.271*up,1.716+1.726*up,.346+.243*cross,.31,.364,w*ready);
            fingers(i,up*2.681-1.611,.091,.998,1,1.132,0,w*ready);
            p.palmYaw[i]=.322*(1-up)*w*ready;
          }else{
            arm(i,.699+.357*strut-.451*cross,2.117+.411*strut+.131*beat+.151*cross,
              .776-.358*strut+.167*cross,.254,.052,w*ready);
            fingers(i,1.132+.849*strut+1.19*cross,.288,.624+.246*cross,0,1.051,0,w*ready);
          }
          foot(i,.486-.397*step,.107+.316*step,.377*step-.059*(1-step));
          toes(i,.148+.516*beat,.594*step-.143*skip,-.186*step-.128*d*swing);
          p.sole[i]=.336*step*w;
        }
      }break;
      case 'jump':{
        const flight=clamp((f-.329)/1.033),jump=4*flight*(1-flight);
        const squat=flick(.002,.245,.378),land=flick(1.301,1.459,1.692),bounce=flick(1.49,1.652,1.824);
        const spread=gate(.153,.585,1.172,1.65),knee=gate(.386,.768,.903,1.261);
        set({smile:.817,open:.278*jump,mouth:.426,tilt:.079*sw,lift:.68*jump+.075*bounce,
          tuck:.412*squat+.365*land+.081*knee,stretch:1+.056*jump-.069*squat-.055*land+.026*bounce,
          blush:.734,head:.125*squat-.102*jump+.124*land,bend:.22*squat-.059*knee+.194*land,
          close:.717*squat+.971*land,flank:.031*side*jump,soften:.062*knee-.071*land});
        both(.951+.215*spread,1.621+1.331*spread,.196+.219*spread-.183*squat,.367,.853);
        palms(-1.516+2.691*spread,.211+.744*spread,.157*(1-spread),0,1.094);
        foot(hand,.486+.142*knee,.104+.296*knee,.333*knee);foot(inv,.49+.062*knee,.105+.231*knee,-.379*knee);
        toes(hand,.232+.543*jump,.84*knee,.199*knee);toes(inv,.231+.442*jump,-.717*knee,.135*knee);
      }break;
      case 'spin':{
        const turn=gate(.276,1.963,2.9,3.17),theta=side*TAU*turn;
        const launch=flick(.023,.242,.46),landing=flick(1.852,2.084,2.351);
        const out=gate(.101,.512,1.645,2.159),speed=sin(turn*PI),toe=gate(.083,.352,1.918,2.386);
        // The pivot is the planted foot, not the centre of the belly.
        const pivot=.486-.352*toe;
        set({smile:.285+.53*landing,open:.126+.101*speed,mouth:.244,bend:.107*launch-.052*speed+.097*landing,
          stretch:1-.054*launch+.022*speed-.039*landing,tilt:.077*e,turn:side*(.211*speed-.252*landing),
          gazeX:sw,close:.789*landing,tuck:.202*launch+.183*landing,glide:-pivot*side*sin(theta),
          slide:-side*pivot*(1-cos(theta)),flank:.058*side*speed});
        p.spin=theta;
        both(.914+.464*out,1.558+.556*out+.155*sw,.239,.147,0);
        palms(-1.785+1.866*out,.477*out,.226*(1-out));
        for(let h of p.hands)h[0]+=.14*sin(PI*w);
        foot(inv,pivot,.103,.019);toes(inv,.211+.426*speed,-.133*speed,.181*speed);
        foot(hand,.524+.071*out,.101+.317*toe,.119+.173*speed);toes(hand,.316,-.683*toe,.221*toe);
      }break;
      case 'long':{
        const startled=flick(.017,.273,.644),reb=gate(.13,.481,.992,1.711);
        const recoil=flick(1.111,1.39,1.763),limb=!s.portrait&&s.source==='gesture'&&['hand','foot'].includes(g.zone);
        set({smile:-.184*reb+.354*recoil,open:.117+.247*startled+.052*e,mouth:.231,
          pupil:1-.271*startled,head:-.055-.097*startled+.139*recoil,blush:.445,lean:-.061*side*reb,
          stretch:1+.04*reb+.016*e-.069*recoil,gazeX:side*1.013,gazeY:-.176,close:.866*recoil,
          tuck:.127*recoil,soften:-.033*recoil+.026*startled,lip:.012*side});
        if(!limb){
          arm(inv,1.107,2.009+.127*e,.381,.099,.421,w*reb);
          fingers(inv,.569+.417*sw,.765,.069,0,1.077,0,w*reb);
          toes(inv,.172+.62*startled,.434*reb,-.107*reb);
        }
      }break;
      case 'float':{
        const raised=gate(.092,.472,1.753,2.186),dangle=gate(.132,.661,1.583,2.096);
        const wing=sin(13.236*f-.713),squat=flick(2.058,2.291,2.494),bob=flick(2.301,2.472,2.622);
        set({smile:.145-.37*dangle+.411*bob,open:.134+(.178+.101*e)*raised,
          mouth:.297,pupil:1-.26*raised,lift:(.543+.073*sway)*raised+.049*bob,
          stretch:1+.084*raised-.064*squat,tilt:.064*sway,lean:.084*sw*raised,tuck:.341*squat,
          gazeX:side*sw,gazeY:-.932*dangle,close:.967*squat,flank:.068*wing*dangle,soften:-.061*squat,
          bend:.118*dangle+.204*squat});
        for(let i=0;i<2;i++){
          const d=i*2-1,paddle=sin(14.014*f+.34*d)*d*dangle;
          arm(i,1.041+.261*paddle,1.958+1.021*raised-.492*paddle,.34+.195*paddle,.432,.319,w*raised);
          fingers(i,1.471-.822*paddle,.831,.022,0,1.082,0,w*raised);
          foot(i,.486+.105*dangle,.101+(.218+.182*d*wing)*raised,.394*d*wing*raised);
          toes(i,.681*raised,.641*d*wing*raised,-.097*d*paddle);
        }
      }break;
      case 'sit':{
        const sit=gate(.042,.418,2.265,2.913),impact=flick(.325,.451,.677),bounce=flick(.436,.671,.834);
        const fidget=flick(.994,1.28,1.54)+flick(1.612,1.885,2.147),rise=flick(2.324,2.577,2.927);
        const support=gate(.296,.44,2.393,2.668);
        set({tuck:1.013+.027*impact-.018*bounce,spin:-.24*side,bend:-.126+.281*rise+.081*impact,
          head:.123-.091*bounce,smile:-.311+.384*fidget,pupil:.941,stretch:.997-.074*impact+.027*bounce,
          slide:.105*side,lean:.052*side*fidget,close:.971*impact+.683*rise,open:.223*impact,
          gazeX:-.835*fidget*side,soften:-.068*impact+.029*bounce,flank:-.059*side*fidget},w*sit);
        for(let i=0;i<2;i++){
          const twitch=i===hand?fidget:0;
          foot(i,.627,.122+.056*twitch,1.137-.08*rise,w*sit);
          toes(i,.285+.434*impact,.263*twitch,-.179+.114*twitch,w*sit);p.sole[i]=(.71+.261*twitch)*w*sit;
          arm(i,.888,.391+.136*rise,.014,.188,-.664,w*sit);
          fingers(i,-1.39,.378,.036,0,1.033,0,w*sit);p.groundPalm[i]=support*w;
        }
      }break;
      case 'crawl':{
        const down=gate(.039,.587,3.237,4.061),run=gate(.472,.767,2.991,3.411),step=(f-.731)*8.932;
        const stride=sin(step)*run,swing=cos(step)*run,look=gate(2.694,3.091,3.387,3.705);
        const advance=a(.529,3.127),press=gate(.399,.593,3.336,3.748);
        set({spin:-.551*side,head:-.754-.137*look,bend:1.038+.052*abs(swing)-.123*look,
          lean:.034*stride,tuck:.663+.035*abs(swing),stretch:.977,smile:-.109+.458*look,
          slide:side*(.327-.607*advance),glide:-.349+.725*advance,turn:(.56*look+.069*stride)*side,
          open:.041+.092*abs(stride),swing:.068*stride,flank:.053*swing,
          gazeX:.941*look*side,gazeY:.17,close:.95*flick(1.378,1.477,1.606)},w*down);
        for(let i=0;i<2;i++){
          const d=i*2-1,lift=max(0,d*swing),back=max(0,-d*swing);
          arm(i,.748-.043*d*stride,.542+.225*lift,1.127+.273*d*stride-.308*lift,.217,-1.647,w*down);
          fingers(i,-1.274,.489,0,0,1.041,0,w*down);
          p.groundPalm[i]=w*press;
          p.palmLift[i]=.231*lift*w;
          foot(i,.619,.108+.237*back,-.374-.314*d*stride,w*down);
          toes(i,.235+.522*lift,-.317*back,.26*back,w*down);
        }
      }break;
      case 'bedphone':{
        // r27. Settle on one hip, scroll twice, release the phone with one
        // hand. The free palm catches the stomach. The other catches the phone.
        const sink=flick(.027,.288,.833)+flick(4.68,5.086,5.584);
        const rest=gate(.119,.752,4.672,5.444),down=gate(.448,1.127,4.519,5.127);
        const skim=flick(.636,.934,1.178)+flick(1.113,1.467,1.731);
        const tap=flick(1.644,1.781,2.016),tell=flick(1.792,2.071,2.432);
        const burst=gate(2.035,2.486,3.959,4.452),fit=sin((f-1.942)*6.614);
        const gasp=flick(2.01,2.374,2.819)+.923*flick(3.058,3.327,3.69)+.479*flick(3.905,4.111,4.561);
        const save=flick(3.408,3.685,4.139),look=gate(.076,.463,2.043,2.487)+gate(3.822,4.215,4.714,5.01);
        const rattle=sin(f*17.3)*burst,b=sin(f*7.746-.228);
        set({spin:-1.064*side*rest,lie:.61*rest+.362*down+.101*gasp-.049*fit*burst,
          roll:(-.063*down-.117*save+.033*burst*b)*side,tuck:.529*sink+.139*rest,
          tilt:(.045*skim-.057*tap+.097*save)*side,bend:.11*sink+.145*look-.094*gasp,
          head:.276*look+.036*skim-.052*tell+.219*burst-.064*gasp+.243*save,turn:side*(.233*look+.32*burst),
          twist:side*(.242*down+.062*fit*burst+.075*burst),gazeX:side*(.319*look-.237*skim+.304*save),gazeY:-.991*look+.169*skim,
          pupil:1+.241*tell-.141*tap+.151*save,squint:.273*look-.295*tell,
          close:.124*skim+(.979+.03*rattle)*burst-.613*save+.426*sink,
          smile:.008+.253*skim+.987*burst+.438*save+.22*(1-look),
          open:.023+.257*tell+burst*(.697+.118*rattle+.138*gasp)-.154*save,mouth:.411+.277*burst,
          grin:.98*burst,blush:.229*burst,jaw:.037*burst+.009*rattle,tear:.177*burst,
          stretch:1-.056*sink+.016*rattle,flank:side*.049*burst*fit,soften:-.017*rattle+.036*sink,
          slide:side*.081*rest,glide:-.041*rest,breath:.031*skim+.021*rattle});
        const x=.12+.247*burst+.283*save,y=2.047+.413*look+.169*tell+.092*fit*burst-.184*save,z=1.131-.118*look+.157*tell+.088*rattle+.148*save;
        arm(hand,x+.16,y-.06,z+.019,.315,.519);fingers(hand,1.886-.314*save,.139,.372);
        const loose=gate(1.677,2.285,4.493,4.955);
        arm(inv,.118,.98*y-.102,z-.086,.268,.272);
        arm(inv,.261+.026*rattle,1.838+.037*rattle,.939-.069*fit,.149,.059,w*loose);
        fingers(inv,lerp(1.574,3.14+.085*fit,loose),.249,.42-.26*loose,loose<.57?1:0);
        for(let i=0;i<2;i++){
          const d=i===hand?1:-1,o=.5+.5*d*b;
          foot(i,.381+.13*o,.21+.164*o+.361*burst*o+.061*rest,.221+.154*o+.332*burst*o+.109*save,w*rest);
          p.sole[i]=w*rest*(.178+.401*burst*o);
          toes(i,.144+.411*gasp,.347*o*burst-.182*skim,-.138,w*rest);
        }
        p.swipe=gate(.423,.579,1.892,2.157);
        p.scroll=a(.624,.987)+a(1.147,1.494);
        p.press=gate(.548,.63,.884,1.072)+gate(1.086,1.15,1.358,1.543)+gate(1.656,1.753,1.825,1.952);
        prop('phone',x*side,y,z,1.112*a(.019,.317)*a(4.965,4.515),-.227+.046*skim+.149*burst*fit-.517*save,
          side*(-.138-.148*tap+.154*rattle+.464*save));
      }break;
      case 'footlaugh':{
        // r46. The raised foot appears to tell the joke. Look at the toes,
        // let them answer, then fold over and kick the other leg in laughter.
        const sink=flick(.031,.457,.831)+flick(4.468,4.761,5.011);
        const rest=gate(.159,.875,4.166,4.977),high=gate(.524,1.316,3.758,4.439);
        const deck=gate(.947,1.575,2.106,2.633),inspect=gate(.641,.998,2.147,2.597);
        const point=flick(.691,1.244,1.619)+.717*flick(1.575,1.788,2.197);
        const wig=sin((f-1.224)*14.416),b=.5+.5*sin((f-2.227)*7.487);
        const flare=flick(1.677,2.033,2.443),laugh=gate(2.019,2.473,3.939,4.355);
        const wobble=sin(17.25*f)*laugh,throwHead=flick(2.119,2.574,3.037)+.89*flick(3.197,3.52,3.984);
        const toeTap=flick(1.254,1.414,1.557)+.981*flick(1.554,1.724,1.877)+.71*flick(1.829,1.963,2.085);
        set({spin:-side*(.659*rest+.204*deck),lie:.651*rest+.184*high+.117*throwHead,
          turn:side*(.239*high-.037*throwHead),head:.403*inspect-.076*flare+.176*laugh-.085*throwHead,
          roll:side*(-.134*rest+.124*laugh*b),twist:side*(.186*high+.064*wobble+.039*laugh),tilt:side*(.081*inspect-.116*flare),
          bend:.134*inspect+.123*sink-.178*throwHead,lean:-side*.048*rest,slide:.068*rest*side,
          smile:.027+.276*toeTap+.938*laugh,open:.02+.227*flare+.082*toeTap+.646*laugh+.142*wobble+.152*throwHead,
          mouth:.276+.181*flare+.405*laugh,grin:laugh,blush:.31*laugh,close:.215*sink+.066*toeTap+laugh,
          gazeX:side*(.72*high-.229*deck),gazeY:-.831*inspect+.519*flare,pupil:1+.135*flare-.043*toeTap,
          squint:.357*inspect-.306*flare,jaw:.035*laugh,tear:.131*laugh,tuck:.612*sink+.107*rest,
          stretch:1-.064*sink+.019*wobble,breath:.03*flare-.017*wobble,flank:.036*side*wobble,soften:.047*laugh*b});
        foot(hand,.384+.108*deck+.041*wig*inspect,.942+.462*inspect+.191*wobble,1.675+.209*deck+.128*wobble-.052*throwHead,w*high);
        p.sole[hand]=w*high*(.382+.396*deck+.139*toeTap+.059*wig-.148*laugh);
        p.boot[hand]=1+w*high*(.348+.334*deck);
        toes(hand,.139+.784*toeTap,.658*toeTap-.317*inspect,-.376+.142*toeTap,w*high);
        foot(inv,.469-.125*high,.19+.431*laugh*b+.104*inspect,.334+.292*laugh*b+.198*inspect-.093*high,w*rest);
        toes(inv,.07+.472*throwHead,.419*laugh*b,.093*rest,w*rest);
        arm(hand,.34+.212*point,1.741-.479*point+.041*wobble,.9+.462*point,.222+.181*point,.19);
        fingers(hand,3.189+1.069*point,.156,.391,point>.39?1:0);
        arm(inv,.389+.252*flare,1.836+.081*wobble+.248*flare,.903+.115*flare,.209,-.044);
        fingers(inv,3.12-.48*flare,.154+.51*flare,.17);
      }break;
      case 'readpalm':{
        // r16. Turn a closed fist over, open it, and lean in.
        const feel=gate(.087,.438,2.861,3.35),raise=gate(.352,.94,2.658,3.198);
        const open=gate(.938,1.427,2.213,2.632),study=gate(1.291,1.772,2.115,2.476);
        const check=flick(1.476,1.678,1.892)+.738*flick(1.914,2.089,2.314);
        const amaze=flick(2.158,2.413,2.759),look=flick(2.526,2.84,3.158);
        const glance=sin((f-1.262)*5.811)*study,close=flick(.168,.259,.326)+flick(2.536,2.624,2.745);
        set({head:.237*raise+.274*study-.132*amaze,turn:side*(.324*raise-.165*study-.289*look),
          spin:-side*(.11*raise+.188*study),tilt:side*(.062*study-.158*amaze+.093*look),
          gazeX:side*(.986*feel-.317*raise-.18*study+.144*glance-.643*look),
          gazeY:-.872*feel+.261*raise-.142*study+.71*look,smile:.062+.469*look+.26*open,
          open:.012+.086*study+.292*amaze,mouth:.266+.112*open,close,
          pupil:1-.107*study+.201*amaze,squint:.24*study+.18*check-.173*amaze,brow:.227*amaze,
          bend:.126*raise+.126*study-.192*amaze,lean:.042*side*raise,tuck:.043*study,soften:-.037*study,
          breath:.033*amaze,stretch:1-.032*study+.028*amaze,flank:side*.032*study});
        arm(hand,.624-.265*raise-.092*study+.04*glance,1.84+.692*raise+.13*study-.12*amaze,
          1.004+.064*raise+.188*study+.09*amaze,.253+.138*raise,.19);
        fingers(hand,1.72+.649*open-.257*glance,.079+.758*open-.193*check,.953-.866*open+.238*check,0,1+.227*open);
        p.palmPitch[hand]=w*(-.44*raise+.651*study+.117*check);
        p.palmYaw[hand]=w*(.413*raise-.471*open+.189*glance);
        arm(inv,.707-.243*raise+.091*look,1.517+.17*study-.078*look,.628+.187*raise,.108,.041);
        fingers(inv,3.924-.479*raise,.131,.283);
        foot(inv,.481,.108+.196*amaze,-.091-.133*amaze);
        toes(inv,.152*study,.452*amaze,.092*amaze);
      }break;
      case 'shrug':{
        // r78. A flat stare, lopsided shrug, double take, then a longer
        // second shrug. The belly and wrists trail the shoulders.
        const first=gate(.298,.617,1.344,1.754),second=gate(1.711,2.068,2.525,3.025);
        const ask=first+second,pop=flick(.331,.542,.74)+flick(1.749,1.986,2.186);
        const dip=flick(.096,.257,.481)+flick(1.332,1.624,1.855)+flick(2.647,2.951,3.218);
        const tilt=gate(.692,1.04,1.39,1.731)-gate(1.846,2.101,2.588,2.903);
        const rise=gate(.521,.927,1.183,1.615)+gate(1.943,2.194,2.482,2.887);
        const blink=flick(1.497,1.592,1.718)+flick(2.895,3.001,3.12);
        set({close:blink,head:.106*dip-.173*pop-.084*rise,tilt:side*.269*tilt,
          turn:side*(-.144*first+.163*second),spin:side*.099*tilt,lean:side*.056*tilt,
          gazeX:side*(-.62*first+.651*second+.318*tilt),gazeY:-.17*dip+.268*rise,
          pupil:1+.103*pop-.061*dip,smile:-.128-.086*rise,open:.021+.147*pop+.086*second,
          mouth:.36-.114*pop,brow:.237*ask,cheek:.092*rise,tuck:.196*dip,
          bend:.142*dip-.039*rise,stretch:1-.092*dip+.073*pop,breath:.041*rise,flank:.049*side*tilt,
          soften:.046*pop-.054*dip,swing:-side*.101*tilt});
        for(let j=0;j<2;j++){
          const d=j===hand?1:-1,m=.066*d;
          const lift=gate(.336+m,.689+m,1.414-m,1.799-m)+gate(1.719-m,2.131-m,2.657+m,3.068+m);
          const lag=gate(.437+m,.806+m,1.363-m,1.734-m)+gate(1.841-m,2.24-m,2.542+m,2.965+m);
          arm(j,.827+.484*lift+.073*second,1.381+.737*lift+.157*d*tilt+.139*pop,
            .346+.423*lift+.134*rise,.186-.471*lift,.19);
          fingers(j,-1.592+1.841*lag+.171*d*tilt,.068+.63*lag,.296-.219*lift,0,.978+.109*rise);
          p.palmPitch[j]=-w*(.304*lag-.147*rise);p.palmYaw[j]=w*(.131-.175*lag);
          toes(j,.27*pop,.31*dip,.071*d*tilt);
        }
      }break;
      case 'squeeze':{
        // r76. Both ends fold in first. A slow roll, peeking out, a quick
        // rebound, then a second tiny hop as the feet settle.
        const fold=gate(.043,.697,2.266,2.595);
        const close=gate(.236,.862,2.247,2.559),curl=gate(.509,.965,2.039,2.49);
        const roll=gate(.683,1.317,1.526,2.031)-.64*gate(1.661,1.913,2.023,2.303);
        const peak=gate(1.289,1.758,1.956,2.117),wind=flick(1.977,2.261,2.542),release=flick(2.289,2.61,2.92);
        const jump=flick(2.439,2.802,3.188),impact=flick(3.049,3.241,3.479),echo=flick(3.347,3.528,3.736);
        const peek=gate(1.11,1.371,1.974,2.186),crush=.983*close+.168*wind+.42*impact;
        set({stretch:1-.295*crush+.129*release+.044*echo,width:1+.169*crush-.097*release,
          tuck:.423*fold+.411*impact,breath:.043*crush,flank:side*(.151*roll-.061*release),
          soften:.059*roll-.093*crush+.08*jump,bend:.163*fold-.203*release+.141*impact,
          lean:.123*side*roll,tilt:-.168*side*roll,turn:side*(.381*roll-.176*peak),spin:-side*.293*roll,roll:side*.084*roll,
          smile:-.188*close+.941*jump,close:clamp(close-.809*peek+.958*impact),wink:side*.321*peek,
          gazeX:side*(-.778*roll+.366*jump),gazeY:-.187*fold+.564*peek,pupil:1+.163*peak-.098*wind,
          open:.066+.181*fold+.48*release+.322*jump,mouth:.354-.147*wind+.223*jump,
          pout:.448*crush,cheek:.256*fold,blush:.312*close,tongue:.497*release,
          lift:.486*jump+.079*echo,grin:.832*jump,slide:side*.122*roll});
        for(let j=0;j<2;j++){
          const d=j===hand?1:-1;
          arm(j,.539-.213*curl+.575*jump,1.883+.494*curl+.31*d*roll+.944*jump,
            .888+.131*curl-.53*jump,.215+.316*curl,.24);
          fingers(j,3.61-.967*curl-2.647*jump,.167+.662*jump,.217+.492*curl,0,1-.176*fold);
          foot(j,.493+.16*close+.144*jump,.116+.19*curl+.336*jump,.041+.482*curl-.112*d*jump);
          toes(j,.713*jump,.389*fold,-.082*curl);
        }
      }break;
      case 'doze':{
        // r40. A vibrating handset, a start, a single tap, then turn over
        // and use the other hand for a pillow.
        const flat=gate(.084,.487,.867,1.252)+gate(2.313,2.953,4.326,4.927);
        const lie=gate(.077,.364,.76,1.252)+gate(2.124,2.787,4.267,4.804);
        const sit=gate(.81,1.193,2.371,2.972),ring=gate(.421,.583,1.545,1.826);
        const jolt=flick(.757,1.168,1.456),raise=flick(.981,1.286,1.725),tap=flick(1.424,1.713,1.924);
        const fade=gate(1.722,2.217,4.27,4.753),cp=gate(2.812,3.159,4.057,4.391);
        const shake=sin(55.22*f)*ring,breath=.5+.5*sin((f-3.024)*5.112);
        set({roll:side*(1.388*flat+.087*lie-.083*jolt),lie:.114*lie+.14*sit,
          spin:side*(-.202*lie+.119*raise),tuck:.639*sit+.125*sin(PI*fade),
          gazeX:side*(.77*sit-.373*raise),gazeY:-.784*sit+.549*jolt,turn:side*(.268*sit-.091*jolt),
          close:clamp(lie+fade+.84*tap-1.08*jolt),pupil:1+.184*jolt,squint:.312*sit-.644*jolt,
          smile:-.113*sit+.428*cp,open:.074+.239*raise+.173*jolt+.039*breath,
          mouth:.284+.144*raise,pout:.246*tap,head:-.145*jolt+.207*tap,
          tilt:side*(-.057*flat+.069*tap),soften:.033*breath-.039*tap,breath:.047*cp*breath,
          stretch:1+.056*jolt-.076*tap,flank:.033*side*cp,lean:-.074*lie*side+.081*side*tap});
        const x=.612-.279*sit+.029*shake,y=2.086+.389*raise-.314*tap+.016*shake,z=.957+.134*sit;
        arm(hand,x+.144,y-.062,z+.026,.214,.529);fingers(hand,1.829,.189,.422);
        arm(inv,.493,3.071-.184*sit,.193,.322-.822*flat,.611);
        const push=gate(1.093,1.321,1.869,2.402);
        arm(inv,.177,y-.056,z-.118,.119,.18,w*push);
        fingers(inv,2.221-.138*push,.172,.373+.12*push,push>.61?1:0,1.052);
        p.palmYaw[inv]=.986*w*(1-push);
        p.swipe=gate(1.232,1.538,1.796,1.913);p.scroll=.248;p.press=gate(1.554,1.694,1.764,1.894);
        const device=a(0,.218)*a(2.52,2.221);
        p.alarmClock={d:side,f};
        p.objectHold=smooth(.785,1.207,f)*smooth(2.104,1.829,f);
        prop('phone',side*x,y,z,device,-.147+.271*raise-.261*tap,side*(.124+.083*shake-.149*raise));
        arm(hand,.312,1.741+.03*breath,.889,.168,-.109,w*fade);
        const asleep=gate(.014,.353,.812,1.124);
        arm(hand,.361,1.89+.03*breath,.888,.148,-.088,w*asleep);
        fingers(hand,lerp(1.829,3.223,fade+asleep),.142,.422-.215*(fade+asleep));
        // Find the strap with the back hand, hook two fingertips, then
        // pull it past the eyes before that palm slips under the cheek.
        const draw=gate(1.853,2.238,2.556,2.869),strap=gate(2.24,2.566,4.469,4.744);
        arm(inv,.377+.039*strap,3.359-.138*strap,.422+.072*strap,.117-.095*strap,.348,w*draw);
        p.aim[inv]=lerp(p.aim[inv],2.862+.432*strap,draw);
        p.palmYaw[inv]=lerp(p.palmYaw[inv],.357+.174*strap,draw);
        p.palmPitch[inv]=lerp(p.palmPitch[inv],-.087,draw);
        p.fist[inv]=lerp(p.fist[inv],.145+.228*strap,draw);
        const cheeky=gate(1.179,1.384,1.858,2.151);
        p.smile+=w*.844*cheeky;p.grin+=w*.622*cheeky;
        p.open+=w*cheeky*(.506+.074*sin(f*21.184));p.mouth+=w*.33*cheeky;
        p.close=lerp(p.close,1,.931*cheeky*w);p.head-=.102*cheeky*w;
        foot(inv,.431-.167*sit,.164+.096*lie,.333*lie+.862*sit);
        foot(hand,.146+.617*sit,.277+.034*jolt,.446+.511*sit);
        toes(hand,.147,.311*jolt,-.239);toes(inv,.026,.151*tap,-.181);
      }break;
      case 'snooze':{
        const lie=gate(.442,1.349,4.211,5.033),shoulder=gate(.196,.913,4.297,4.857);
        const sit=flick(.011,.52,1.092)+flick(4.321,4.877,5.219);
        const snore=.5+.5*sin((f-1.968)*3.665),wake=flick(3.936,4.286,4.808);
        const twitch=flick(2.893,3.049,3.222)+.57*flick(3.188,3.299,3.42);
        set({close:a(.227,.733)-.717*wake,smile:.125+.249*snore,open:.023+.046*snore,
          mouth:.183,head:.054-.11*wake,breath:.034*snore,tuck:.622*sit,
          roll:1.532*side*lie,spin:-.213*side*lie,lie:.128*lie,tilt:-.087*side*lie,
          lean:-.071*side*lie,bend:.197*sit+.061*lie,stretch:1-.042*sit,
          turn:.119*side*wake,flank:.033*lie*side,soften:.026*snore});
        arm(inv,.524+.146*sit,3.081-.106*sit,.178,.432-1.273*lie,.61,w*shoulder);
        fingers(inv,2.109,.147,.363,0,1.033,0,w*shoulder);p.palmYaw[inv]=.958*w*shoulder;
        arm(hand,.312+.469*sit,1.714+.024*snore,.829-.119*sit,.152,-.118);
        foot(inv,.491,.151+.081*lie,.271*lie,w*shoulder);
        foot(hand,-.071,.35+.078*twitch,.612-.116*twitch,w*shoulder);
        toes(hand,.186,.53*twitch,-.212,w*shoulder);toes(inv,.081,-.11,-.213,w*shoulder);
      }break;
      case 'nap':{
        const yawn=gate(.415,.976,1.997,2.807),reach=gate(.308,.744,2.327,2.966);
        const nod=flick(2.539,2.968,3.349)+.739*flick(3.317,3.539,3.84);
        const asleep=gate(2.779,3.043,3.932,4.526),startle=flick(3.897,4.129,4.397);
        set({smile:.103+.23*asleep,open:.021+(.661+.059*sw)*yawn+.091*startle,
          mouth:.216+.245*yawn,close:a(.038,.68)-.983*startle,blush:.354,tilt:(.086+.125*asleep)*side,
          bend:.067-.222*yawn+.151*nod+.139*asleep-.121*startle,lean:(.029+.081*asleep)*side,
          stretch:.989+.073*yawn-.07*nod+.036*startle,head:.116-.186*yawn+.173*nod-.193*startle,
          tuck:.13*asleep,soften:.047*yawn-.027*nod,jaw:.038*yawn});
        arm(hand,.111,2.889+.029*sw,.578,.228,.301,w*reach);
        fingers(hand,2.714,.21,.061,0,1.064,0,w*reach);
        arm(inv,.844,1.388+.029*sw,.293,.107,-.22,w*asleep);fingers(inv,-1.774,.066,.33,0,.958,0,w*asleep);
        toes(inv,.168,.42*startle,.083*startle);
      }break;
      case 'back':{
        const turn=gate(.08,.792,1.607,2.368),look=gate(.345,.723,1.682,2.128);
        const step=flick(.159,.375,.715)+flick(1.652,1.971,2.293),wave=gate(.684,1.012,1.589,1.936);
        const flicker=sin(12.417*f)*wave,halt=flick(.635,.835,1.013);
        set({smile:.153+.493*look,open:.029+.141*halt,turn:side*(1.026*look-.14*step),spin:side*1.517*turn,
          tilt:.074*sw,squint:.29*look,gazeX:1.063*side*look,lean:.047*side*turn,stretch:1+.024*step,
          close:.927*flick(1.277,1.366,1.485),bend:.081*step,flank:-.048*side*halt});
        arm(hand,.859+.069*flicker,1.33+1.362*wave,.17+.223*wave,.329,1.183);
        fingers(hand,-1.648+3.143*wave+.312*flicker,.16+.48*wave,.322*(1-wave));
        arm(inv,.871,1.391,.144,.084,-.084);fingers(inv,-1.711,.07,.291);
        foot(hand,.516,.102+.328*step,.061-.363*turn);toes(hand,.127+.531*step,-.473*step,.137*turn);
      }break;
      case 'sip':
      case 'gulp':{
        const big=id==='gulp',lift=gate(.087,.809,big?3.113:2.96,big?3.794:3.66);
        const sip=gate(.728,.939,big?2.814:2.738,big?3.111:2.898);
        const times=big?[.912,1.485,2.059,2.639]:[.941,1.488,2.208,2.617];
        let draw=0,swallow=0,full=1;
        for(const t of times){
          draw+=flick(t-.129,t+.018,t+.227);
          const b=a(t+.012,t+.317);
          if(b>0&&b<1)swallow=b;
          full-=.229*a(t-.081,t+.132);
        }
        const gulp=sin(PI*swallow),exhale=flick(3.038,3.369,3.858);
        const angle=big?-.128-.51*lift-1.144*sip-.076*draw:-.168-.357*lift-.03*gulp;
        const reach=big?.592:.745;
        const y=lerp(1.716,3.129-reach*cos(angle),lift),z=lerp(1.144,.525-reach*sin(angle),lift);
        const suck=sip*(.038+.048*draw),satisfied=a(3.219,3.814);
        set({smile:.107+.714*satisfied,open:.013+suck+.148*exhale,mouth:.305-.138*lift,
          close:clamp((big?.639:.347)*sip+.368*gulp+.907*exhale),pout:.368*lift,
          spin:big?-.801*lift*side:0,bend:(big?-.143:-.071)*sip+.084*exhale,
          head:(big?-.11:.024)*sip-.063*draw+.049*gulp,stretch:1+.024*gulp-.035*exhale,
          cheek:suck*1.362+.052*draw,gazeY:-.723*lift,gazeX:.327*side*satisfied,
          jaw:.021*gulp,soften:.033*gulp-.014*draw,flank:.014*sw*sip,blush:.472*satisfied,
          tuck:.089*exhale,tilt:side*(.078*exhale-.027*sip)});
        both(big?.211:.195,y+.025,z+.074,.341,.379);palms(2.854,.047,.294+.14*draw);
        prop(big?'bottle':'tea',0,y,z,smooth(.02,.33,f)*a(s.duration-.23,s.duration-.807),angle);
        p.contact=lift;p.liquid=full;p.swallow=swallow;
        toes(hand,.278,.164*exhale,-.069*lift);
      }break;
      case 'phone':{
        const look=gate(.036,.518,2.369,2.845),breakdown=gate(1.856,2.627,4.133,4.88);
        const read=flick(.573,.894,1.153)+flick(1.148,1.334,1.692),tap=flick(1.544,1.682,1.841);
        const reaction=flick(1.644,1.946,2.319),swing=sin(5.61*f),lift=flick(2.381,2.745,3.124)+.812*flick(3.476,3.729,4.146);
        set({head:.218*look-.049*read,bend:.083*look-.118*reaction,gazeY:-.931*look+.341*read,
          gazeX:side*(.379-.279*read),squint:.385*look-.374*reaction,smile:-.128+.456*a(1.086,1.56),
          tilt:side*(.087*read-.102*tap),pupil:1+.244*reaction,open:.198*reaction,stretch:1+.022*tap-.046*reaction});
        tickle(.613*swing,.884,breakdown);
        set({flank:-.048*side*swing*breakdown,soften:.04*pulse*breakdown,lean:-.086*side*lift,
          jaw:.039*breakdown,turn:side*(.068*look+.147*breakdown*swing)});
        const x=.115+.427*breakdown,y=2.09+.413*look+.119*e*breakdown+.061*tap,z=1.102-.179*look+.032*tap;
        arm(hand,x+.158,y-.041,z-.013,.35,.585);fingers(hand,1.929,.19,.32);
        arm(inv,.121,y-.156,z+.034,.243,.16,w*(1-breakdown));fingers(inv,2.148,.145,.737,1,1,0,w*(1-breakdown));
        foot(hand,.486,.101+.396*lift,.443*lift);toes(hand,.25+.494*lift,.588*lift,.134*lift);
        // Two fast scrolls and a tap, then let go with the free hand to laugh.
        p.swipe=gate(.31,.513,1.875,2.161);
        p.scroll=a(.522,.924)+a(1.07,1.375);
        p.press=gate(.49,.571,.785,.992)+gate(1.067,1.154,1.309,1.425)+gate(1.552,1.673,1.722,1.84);
        prop('phone',x*side,y,z,a(.008,.321)*a(4.918,4.341),-.184+.029*read,side*(-.104+.26*breakdown*e-.09*tap));
      }break;
      case 'rose':{
        const offer=gate(.404,1.297,2.739,3.416),arc=flick(.422,.938,1.358)+flick(2.737,3.053,3.424);
        const look=flick(.057,.385,.895)+flick(2.529,2.863,3.317),wink=flick(1.659,1.979,2.31);
        const step=flick(.446,.73,1.119),shy=gate(2.457,2.932,3.306,3.781);
        const x=.857-.248*offer+.141*arc,y=1.813+.524*offer+.081*arc,z=.142+1.249*offer;
        set({smile:.72+.139*wink,blush:.497+.429*offer,turn:side*(.107+.314*look-.381*shy),
          tilt:side*(-.079-.084*wink+.069*shy),head:.06+.122*look,close:.093+.887*shy,wink:side*wink,
          bend:.167*offer+.071*shy,gazeX:side*(.934*look-.953*shy),gazeY:-.477*look,
          lip:.022*side*wink,tuck:.083*shy,lean:.055*offer*side,open:.093*wink});
        arm(hand,x,y,z,.263,.424);fingers(hand,1.793,.046,.989,0,1.145);
        p.palmYaw[hand]=-.487*w;
        arm(inv,.399,1.91,.862,.191,-.329);
        arm(inv,.277,2.919,.522,.277,.36,w*shy);fingers(inv,2.617,.113,.067,0,1.02,0,w*shy);
        foot(hand,.517,.101+.186*step,.269*offer);toes(hand,.135+.155*step,.371*step,.124*offer);
        prop('rose',x*side,y,z+.07,a(.091,.634)*a(3.913,3.428),-.094-.119*offer,-side*(.136+.082*sw-.19*arc));
      }break;
      case 'slice':
      case 'cold':{
        const ice=id==='cold',first=gate(.308,1.021,1.348,1.686),second=ice?0:gate(1.678,2.014,2.264,2.62);
        const bite=first+second,shut=a(1.171,1.396),snap=a(2.073,2.338);
        const chew=gate(1.251,1.606,ice?2.921:3.103,3.422),munch=.5+.5*sin((f-1.239)*17.171);
        const swallow=ice?0:a(2.719,3.119),throat=sin(PI*swallow),peek=flick(1.295,1.639,2.021);
        let x=lerp(.526,.07,bite),y=lerp(2.047,ice?2.887:2.846,bite),z=lerp(1.024,.617,bite);
        set({smile:.618+.27*throat,open:.038+(.347+.046*e)*(first*(1-shut)+second*(1-snap))+.053*munch*chew,
          mouth:.414,close:(ice?.114:.867)*chew*(1-.839*peek),blush:.704,bend:.097*bite-.082*chew,
          tilt:.041*sway*side,head:.109*bite-.142*throat,stretch:.991+.024*chew*pulse,
          cheek:.173*chew*(.692+.302*munch)*(1-.571*second),gazeY:-.861*(bite+.891*peek),
          gazeX:.927*side*peek,flank:.027*side*chew*e,soften:.042*throat,jaw:.014*chew*munch});
        arm(hand,x+.066,y-.213,z-.048,.257,.139);fingers(hand,1.941,.047,.593);
        if(ice){
          const cold=gate(1.528,1.866,2.794,3.211),shiver=sin(39.711*f+.418);
          set({smile:-.621,open:.178+.054*pulse,mouth:.222,lean:.013*shiver,
            shiver:.036*shiver,tilt:.025*e,close:.021,pupil:.547,tuck:.12+.045*e,blush:.133},w*cold);
          arm(inv,.421,3.091+.031*e,.267,.269,1.277,w*cold);fingers(inv,2.048,.28,.116,0,1.052,0,w*cold);
          // The wood stays in the hand after the coat is gone.
          const away=a(1.381,2.156),discard=a(2.277,2.961);
          p.bite=shut;p.contact=gate(.308,1.021,1.436,1.928);
          x+=.207*discard;y=lerp(y,1.956,away)-.63*discard;z=lerp(z,.976,away)-.474*discard;
          arm(hand,x+.047,y-.322,z-.038,.264,.31);fingers(hand,1.866,.028,.768);
          prop('ice',x*side,y,z,a(.007,.293)*a(3.176,2.724),-.184-.316*away,side*(.164-.471*discard));
          toes(hand,.858*cold,.424*shiver*cold,.063*cold);
        }else{
          // Take the tip first. The crust keeps its width as the cut travels down the slice.
          p.bite=.466*shut+.534*snap;p.contact=bite;p.swallow=swallow;
          prop('pizza',x*side,y,z,a(.007,.293)*a(2.399,2.198),-.229-.263*second,side*(.267-.109*second));
          const pat=flick(2.62,2.902,3.149)+.775*flick(3.111,3.328,3.517);
          arm(inv,.251,1.859,.923+.116*pat,.21,.046,w*chew);
          arm(hand,.263,1.743,.912,.224,.137,w*a(2.352,2.642));
        }
      }break;
      case 'love':{
        const beat=flick(.633,.831,1.048)+.819*flick(1.028,1.18,1.473)+flick(1.684,1.904,2.203)+.747*flick(2.183,2.379,2.627);
        const hold=gate(.081,.514,2.631,2.987),offer=gate(.633,1.421,2.072,2.612),hush=flick(2.296,2.652,2.947);
        set({smile:.938,close:.128+.762*hush+.352*beat,tilt:.114*sw,blush:.931,bend:.177*offer+.093*hush,
          head:-.067+.117*hush,stretch:1+.023*beat,tuck:.11*hush,flank:.051*sw,
          gazeY:-.591+.567*offer,lip:.019*side*offer,open:.079*beat});
        both(.252,2.141+.052*beat,.946+.42*offer,.181,.476,w*hold);palms(2.217,.272,.154,0,1.018,0,w*hold);
        p.palmYaw[0]=p.palmYaw[1]=1.012*hold*w;
        prop('love',0,2.315+.056*beat+.071*offer,1.072+.449*offer,(.904+.155*beat+.056*offer)*a(.174,.664)*a(2.914,2.556),.021,.036*sw);
      }break;
      case 'smile':{
        const smile=gate(.176,.562,1.344,1.846),tilt=flick(.224,.732,1.484),wink=flick(.806,1.057,1.246);
        set({smile:.224+.764*smile,open:.013+.14*smile+.031*e*smile,blush:.734*smile,mouth:.459,
          tilt:-.164*side*tilt,lean:-.043*side*tilt,stretch:1+.031*tilt,close:.92*a(.438,.047),
          grin:.232*smile,wink:side*wink,head:.071*a(.662,.13)-.033*smile,lip:.021*side*wink,
          gazeX:-.79*side*a(.671,.174),gazeY:.119*smile,turn:.083*tilt*side});
        both(.351,1.824+.037*tilt,.901,.174,-.073);
      }break;
    }
    // The same amplitude curve is used in WebAudio, the silent export, and a live reaction.
    const voice=cues[id];
    if(voice){
      const [clip,start,,length,rate]=voice;
      const last=start+length/rate;
      const level=cueLevel(id,f),on=smooth(start-.054,start+.02,f)*smooth(last+.084,last-.068,f)*w;
      if(clip==='laugh'){
        const energy=smooth(.01,.816,level);
        p.open*=lerp(1,.612+.469*energy,on);
        p.tuck+=.019*energy*on;p.stretch+=.016*energy*on;p.head-=.032*energy*on;
        p.blush+=.106*energy*on;
      }else{
        const act=clip==='andi',shape=smooth(.061,.813,level);
        p.open=lerp(p.open,.012+shape*(act?.454:.317),on);
        p.mouth=lerp(p.mouth,(act?.284:.315)+shape*(act?.168:.098),on);
        p.tilt+=side*.034*shape*on;p.head-=.079*shape*on;p.stretch+=.028*shape*on;
      }
    }
    // A dragged snack is the real scene object, not a floating icon. Tracking
    // and reaching begin before release. Its final location is the first pose
    // of the hand-off, so a left-handed feed stays on the left.
    const drag=s.grab?.tracking?s.grab:null;
    if(drag){
      const a=drag.approach,l=drag.lean,give=drag.into,hl=drag.hand==='both';
      const i=s.side<0?0:1;
      set({lean:.078*l*a,turn:.174*l*a,bend:.081*a,head:.041*a-.105*give,
        smile:.427+.334*a,open:(drag.serve?.226:.039)*give,mouth:.429,
        pupil:1+.082*a,gazeX:drag.aimX,gazeY:drag.aimY,blush:.072+.227*give},1);
      arm(i,.711,2.065+.381*a,.638+.268*a,.211,.461,a);
      fingers(i,1.609+.167*l,.172,.311,0,1.078,0,a);
      if(hl){arm(1-i,.59,2.076+.37*a,.844,.171,.11,a);fingers(1-i,1.744,.321,.294,0,1.038,0,a)}
      p.prop=drag.model;p.propSize=.869+.124*a;
      p.propX=s.side*.421;p.propY=2.227;p.propZ=1.123;p.propRoll=-.083*l;
      p.propTip=-.087-.091*give;
      p.objectAnchor=drag.point;p.objectHold=a;p.objectFollow=1;
    }else if(!s.portrait&&s.handoff?.serial===s.serial&&s.handoff.model===p.prop&&f<.436){
      const b=smooth(.436,.009,f);
      p.objectAnchor=s.handoff.point;p.objectFollow=b;p.objectHold=1;
      p.propSize=lerp(p.propSize,s.handoff.size,b);
    }
    if(g.strength>.01){
      const limb=['foot','hand'].includes(g.zone);
      p.lean+=(limb?.019:.063)*g.dx;
      p.tilt-=.029*g.dx;
      p.bend+=.022*g.dz;
      if(!limb){p.stretch+=clamp(g.dy*.054,-.052,.053)-g.squeeze*.037;p.lift+=max(0,g.dy-.53)*.144;}
      if(g.mode==='pet'&&g.zone==='head')p.stretch-=.023*g.strength;
      if(g.touch&&!s.portrait&&!s.quiet&&!g.dual){
        const press=g.strength*smooth(0,.116,g.hold);
        const brisk=g.touch.speed*exp(-8.7*(t-g.touch.last));
        const head=g.zone==='head'||g.zone==='cheek'||g.zone==='chin';
        const fond=press*(.217+.538*brisk+.245*smooth(0,.531,g.hold));
        p.blush+=.15*fond;
        if(head){
          p.squint+=.174*fond*(1-p.squint);
          p.close+=.417*fond*(1-p.close)*(1-p.open*.732);
          p.cheek+=.114*fond;
          p.lean+=.009*g.side*fond;
        }else{
          p.breath-=.012*press*(1-brisk*.484);
          p.splay[0]+=.138*fond;p.splay[1]+=.138*fond;
          p.brow+=.094*press*(1-.829*brisk);
        }
      }
    }
    expression(p,t,f,id,w,side,s.quiet);
    footing(p,id,f,side);
    if(!id&&s.rest){
      const stand=smooth(0,1,s.rest);
      for(let i=0;i<2;i++){
        p.toeTurn[i]-=.286*stand;
        p.feet[i][0]+=.008*stand;p.feet[i][2]-=.004*stand;
      }
    }
    // Keep the pose and view under the finger instead of recalling a neutral arm.
    if(id==='long'&&g.pin&&!s.portrait&&!g.dual&&(g.active||g.strength>.001)){
      const keep=g.active?1:g.strength*g.strength,pose=g.pin.pose;
      for(const k of ['bend','lean','turn','spin','stretch','width','lift','tilt','slide','glide','swing','tuck','lie','roll','twist','head','breath','shiver','flank','soften','jaw','cheek']){
        const v=['spin','lie','roll','twist'].includes(k)?pose[k]-TAU*round(pose[k]/TAU):pose[k];
        p[k]=lerp(p[k],v+(k==='head'?.04*p.grin:0),keep);
      }
      if(g.pin.skin&&g.y>2.71&&g.z>.176&&abs(g.x)<.31){
        for(const k of ['open','grin','smile','lip','pout','tongueX','tongue']){
          p[k]=lerp(p[k],pose[k],keep);
        }
        p.mouth=lerp(p.mouth,pose.mouth/(.33+.008*p.grin),keep);
      }
      for(let i=0;i<2;i++){
        for(const k of ['elbow','curl','aim','manual','fan','fist','palm','sign','reach','palmPitch','palmYaw','sole','toeTurn','boot','splay','flex','groundPalm','palmLift']){
          p[k][i]=lerp(p[k][i],pose[k][i],keep);
        }
        for(const k of ['hands','feet'])mixpoint(p[k][i],...pose[k][i],keep);
      }
    }
    p.mouth=p.mouth*(.33+.008*p.grin);p.head-=.04*p.grin;
    // Practical gags follow the articulated pose, including held poses in a saved take.
    Pond.wardrobe?.(s,p,side);
    partner(s,p,side);
    // Blend the pose, not the clip clock. A second gesture can interrupt any move.
    if(!s.portrait&&s.blend&&f<.54){
      const from=s.blend,held=!!(id==='long'&&g.pin&&(g.active||g.strength>.001));
      const span=held?.153:recovery(from,id);
      if(f>=span)return p;
      const a=smooth(0,span,f),change=key=>key==='spin'||key==='lie'||key==='roll'||key==='twist';
      const interpolate=(obj,base,field='')=>{
        for(const key in obj)if(key==='objectAnchor'||key==='objectFollow'||key==='objectHold')continue;else if(typeof obj[key]==='number'){
          let before=base[key];
          if(field==='sign'){
            if(a<.561)obj[key]=before;
            continue;
          }
          if(change(key)||field==='aim'||field==='palmYaw'||field==='palmPitch')before-=TAU*round((before-obj[key])/TAU);
          obj[key]=lerp(before,obj[key],a);
        }
        else if(Array.isArray(obj[key]))interpolate(obj[key],base[key],key);
      };
      const rescue=from.prop==='melon'&&id==='savefruit';
      const departing=from.prop&&!rescue&&from.propSize>.017&&!held&&!s.grab?.tracking&&s.handoff?.serial!==s.serial;
      const fresh=departing&&p.prop?{size:p.propSize,kind:p.prop,x:p.propX,y:p.propY,z:p.propZ,tip:p.propTip,roll:p.propRoll}:null;
      interpolate(p,from);
      if(from.partner&&p.partner){
        interpolate(p.partner.pose,from.partner.pose);
        p.partner.scale=lerp(from.partner.scale,p.partner.scale,a);
        p.partner.vis=lerp(from.partner.vis,p.partner.vis,a);
      }else if(from.partner&&!p.partner){
        const exit=smooth(min(span,.263),.018,f),scale=from.partner.scale*exit;
        if(scale>.004)p.partner={...from.partner,vis:from.partner.vis*exit,scale};
      }
      if(from.wear&&from.wear.mix>.002&&from.wear.tag!==p.wear?.tag){
        const release=from.wear.tag==='squeeze'?.355:.201;
        const q=from.wear.mix*(1-smooth(.021,min(release,span),f));
        if(q>.002)p.wear={...from.wear,leaving:true,mix:q};
      }
      if(departing&&f<.157){
        // Let the prop leave the fingers over the first part of the
        // recovery, rather than dropping it on the interrupting frame.
        p.prop=from.prop;
        p.alarmClock=from.alarmClock;
        for(const key of ['propTip','propRoll','bite','liquid','contact','drop','smash','objectAnchor','objectFollow'])if(key in from)p[key]=from[key];
        p.propX=from.propX*(1-.082*a);
        p.propY=from.propY-.168*a;
        p.propZ=from.propZ;
        p.propSize=from.propSize*(1-smooth(.031,.157,f));
        p.objectHold=(from.objectHold??1)*(1-smooth(.013,.156,f));
        if(p.prop==='phone')p.objectHold*=1-smooth(1.89,2.421,from.clipAge||0);
      }else if(fresh){
        p.prop=fresh.kind;p.propSize=fresh.size*smooth(.157,min(.307,span),f);
        p.propX=fresh.x;p.propY=fresh.y;p.propZ=fresh.z;p.propTip=fresh.tip;p.propRoll=fresh.roll;
      }
    }
    return p;
  }
  // The eyes find the beat a little before the wrists do. Keep the gaze
  // irregular (fixate, glance, settle) instead of adding a constant jitter.
  function expression(p,clock,age,id,weight,side,quiet){
    const at=id?age:clock, kick=quiet?.22:1;
    const action=id?weight:1;
    const phase=at*(id?1.127:.594)+(id?0:.441);
    const hit=(c,d)=>smooth(c,c+.058,phase)*smooth(c+d+.123,c+d,phase);
    const check=hit(.201,.212)-.832*hit(.97,.174)+.509*hit(1.734,.27)-.642*hit(3.012,.307)+.433*hit(3.54,.219);
    const rethink=hit(.583,.115)+.719*hit(2.287,.167);
    const presence=action*kick*(1-smooth(.19,.92,p.close));
    const intent=clamp(1-abs(p.gazeX)*.802);
    p.gazeX+=presence*intent*(side*.157*check+.114*clamp(p.turn,-1,1));
    p.gazeY+=presence*(.069*rethink-.038*abs(check))*(1-clamp(abs(p.gazeY)));
    p.pupil*=1+presence*(.031*sin(clock*1.903)-.078*abs(check)+.049*rethink);
    p.brow+=presence*(.026*check-.053*rethink);
    const tension=clamp(.98*p.grin+.23*max(p.smile-.42,0));
    if(!p.prop){
      p.lip+=action*kick*side*(.0083*check+.0048*tension*sin(at*12.163));
      const full=tension*smooth(.58,.962,p.open);
      p.open*=1-.106*full;
      p.mouth*=1+.057*full;
      p.cheek+=.0093*tension*(.69+.31*sin(at*13.329));
    }
    // Keep a plump, curved profile when air is trapped behind the lips.
    // An unclamped balloon deforms the eye sockets and breaks the jawline.
    p.cheek=p.cheek/(1+4.786*max(0,p.cheek-.028));
    const seal=v=>v+smooth(.316,.728,v)*(1-v);
    p.wink=Math.sign(p.wink)*seal(abs(p.wink));
    p.close=seal(p.close);
  }
  // Long recoveries need enough time for the head to travel from the floor
  // back to the midline. Small face gestures retain their immediate onset.
  function recovery(prev,id){
    const radial=v=>abs(v-TAU*round(v/TAU));
    const turn=max(radial(prev.lie),radial(prev.roll),radial(prev.spin)*.69,radial(prev.twist)*.43);
    const travel=max(abs(prev.slide),abs(prev.glide),abs(prev.lift),abs(prev.bend)*.862);
    const hand=max(...prev.hands.map(([x,y,z])=>hypot(x-.321,y-1.78,z-.91)));
    const leg=max(...prev.feet.map(([x,y,z])=>hypot(x-.487,y-.1,z+.087)));
    const broad=max(.096*turn,.097*travel,.039*hand,.081*leg);
    // A curled-up body has further to travel inside the fabric than
    // the underlying bones. Let the roll uncurl before the next beat.
    const release=prev.wear?.tag==='squeeze'?.158*prev.wear.mix:0;
    return min(.539,.173+release+max(broad,prev.prop?.102:0,id==='alarm'?.116:0));
  }
  Object.assign(Pond,{state,reactions,cues,cueLevel,food,modes,homeView:home,newPose,animate,camera,followLens});
})();
