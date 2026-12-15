'use strict';
(()=>{
  const {sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round,TAU,clamp,lerp,smooth}=Pond;
  // Single indexed draw, with parametric skin, rigid eye cups and soft-body handles.
  const vert=`
    attribute vec3 aPos, aNorm, aLocal; attribute float aMat;
    uniform vec3 uRight, uUp, uFront;
    uniform vec4 uScreen;
    uniform vec2 uLens;
    varying vec3 vN,vP,vQ; varying float vM;
    void main(){
      vec3 p = aPos - vec3(0.0,uLens.x,0.0);
      vec3 eye = vec3(dot(uRight,p),dot(uUp,p),dot(uFront,p));
      float w=1.0-eye.z/uLens.y;
      gl_Position=vec4(eye.xy*uScreen.xy+uScreen.zw*w,-eye.z*.057,w);
      vN=aNorm; vP=aPos; vQ=aLocal; vM=aMat;
    }`;
  const frag=`
    precision highp float;
    varying vec3 vN,vP,vQ; varying float vM;
    uniform vec3 uFront,uRight,uUp;
    uniform vec4 uFace, uMood, uLook, uBlink, uGlow;
    uniform vec3 uLH,uRH,uLF,uRF,uLE,uRE,uLB,uRB,uLW,uRW;
    uniform float uNight,uClock,uLift;
    float sat(float n){return clamp(n,0.,1.);}
    float sq(float x){return x*x;}
    float line(float x, float s){float d=max(fwidth(x)*.6,.0012);return 1.-smoothstep(s-d,s+d,x);}
    float oval(vec2 q,vec2 xy,vec2 ab){return line(length((q-xy)/ab),1.);}
    float dotAt(vec2 q,float x,float y,float r){return oval(q,vec2(x,y),vec2(r));}
    float ao(vec3 p, vec3 center, float r, float k){return 1.-k*(1.-smoothstep(r,r+.34,distance(p,center)));}
    float brush(vec3 p,vec3 a,vec3 b,float ra,float rb){
      vec3 dir=b-a;
      float along=sat(dot(p-a,dir)/max(.001,dot(dir,dir)));
      float d=distance(p,mix(a,b,along));
      return 1.-smoothstep(-.019,.11,d-mix(ra,rb,along));
    }
    float armContact(vec3 p,vec3 elbow, vec3 wrist,vec3 hand){
      // Two articulated shadow lobes; the wider one follows the elbow.
      p+=vec3(0.,.033,.025);
      return 1.-.145*max(brush(p,elbow,wrist,.152,.172),brush(p,wrist,hand,.172,.122));
    }
    float grain(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
    const vec3 gold=vec3(1.,.748,.135);
    void main(){
      float m=floor(vM+.5);
      vec3 n=normalize(vN), v=normalize(uFront-vP*.058);
      float f=dot(n,v);

      bool skinMaterial=m<16.||m==31.; vec3 sun=skinMaterial?normalize(vec3(.863,.507,-.579)):normalize(vec3(-.58,.81,.57));
      vec3 nightSun=normalize(vec3(.58,.55,.47));
      vec3 L=mix(sun,nightSun,uNight);
      vec3 H=normalize(L+v);
      float diff=dot(n,L), hl=max(0.,dot(n,H)), fres=pow(1.-sat(dot(n,v)),3.);
      vec3 col=gold;
      float spec=.095,rough=32.,occ=1.,rim=.108,unlit=0.;
      vec3 q=vQ;
      vec2 xy=vec2(abs(q.x),q.y);
      if(m==1.){
        // Single continuous pear shape; the pale belly fades into lemon-gold skin.
        float bibHeight=q.y-2.024;
        float radius=.758-.202*bibHeight;
        float hx=abs(q.x)/radius,hy=abs(bibHeight)/.547;
        float bib=pow(hx,2.07)+pow(hy,1.938-.51*bibHeight);
        float pale=(1.-smoothstep(.953,1.029,bib))*smoothstep(.02,.206,q.z);
        float glow=smoothstep(.92,3.01,q.y);
        col=mix(vec3(.953,.708,.286),vec3(.997,.84,.384),glow);
        col=mix(col,mix(vec3(.88,.745,.48),vec3(.967,.897,.696),glow),pale);
        if(q.z>.142&&q.y>2.756){
          float blush=1.-smoothstep(.32,1.16,length((xy-vec2(.239,3.105))/vec2(.086,.048)));
          col=mix(col,vec3(.973,.474,.296),blush*(.055+.278*smoothstep(.42,.99,uMood.y))*(1.-uGlow.x));
          // Tight lip corners, very small at rest, opening down into a dark laugh.
          float mw=uFace.x,open=max(0.,uFace.y),smile=uFace.z,pout=uFace.w;
          float ht=.0046+.209*open;
          float dy=(q.y-3.109+.115*open)/ht;
          float mx=q.x/(mw*(1.+.165*open*clamp(dy,-1.,1.))),a=abs(mx),mx1=min(1.,a),x2=mx1*mx1;
          float sweep=smile*(.028+.04*open);
          float cy=3.109+sweep*(x2-.335)-.115*open+.012*pout*cos(mx1*4.)+uLook.w*clamp(mx,-1.,1.);
          float my=(q.y-cy)/ht;
          float dist=length(vec2(mx,my));
          float lipRd=.005+.0026*open;
          float slit=length(vec2(max(0.,abs(q.x)-mw),q.y-cy));
          float skinShade=exp(-sq(slit/(.031+.042*open)))*.124;
          col*=1.-(1.-smoothstep(.783,1.097,a))*skinShade;
          float outer=line(abs(dist-1.069),.059)*smoothstep(.265,.57,open);
          col*=1.-.141*outer*(.4+.6*sat(my));
          col+=vec3(.049,.036,.015)*outer*(1.-sat(my+.84));
          col*=1.-.087*exp(-sq((a-1.013)*13.)-sq(my*2.9))*smoothstep(.017,.518,open);
          float border=max(line(dist,1.008),line(slit,lipRd))*(1.-(1.-smoothstep(.027,.16,open))*smoothstep(.712,1.026,a));
          float mouth=line(dist,.97),chin=smoothstep(.14,.36,open);
          float edge=abs(fract(mx*3.17)-.5);
          float toothLo=.579+.202*x2+.051*pow(sat(edge*2.),3.);
          float tooth=smoothstep(toothLo-.038,toothLo+.045,my)*smoothstep(.14,.49,open);
          float bottom=(1.-smoothstep(-.619,-.424,my))*(1.-smoothstep(.484,.733,a))*
            line(abs(dist-.824-.031*edge),.07-.031*edge)*chin;
          vec3 inner=mix(vec3(.057,.026,.033),vec3(.199,.075,.06),sat(.45-.56*my));
          inner*=1.-.34*smoothstep(.54,1.,dist);
          float tongue=oval(vec2(mx,my),vec2(-.042,-.918),vec2(.66,.328));
          inner=mix(inner,vec3(.48,.214,.175),tongue);
          inner+=vec3(.068,.042,.047)*(1.-smoothstep(.023,.105,abs(mx+.204)))*tongue;
          float shading=1.-.24*smoothstep(.37,1.,a)-.293*smoothstep(.71,1.02,my)-.1*pow(edge*2.,6.);
          inner=mix(inner,vec3(1.,.98,.923)*shading,tooth);
          inner=mix(inner,vec3(.967,.917,.842)*(.91+.09*edge),bottom*.99);
          col=mix(col,mix(vec3(.207,.103,.087),vec3(.188,.072,.048),chin),border);
          col=mix(col,inner,mouth*smoothstep(.024,.083,open));
          unlit=border*.76;
          float sock=length(vec3(xy-vec2(.204,3.312),q.z-.352));
          occ*=1.-.146*(1.-smoothstep(.083,.126,sock))*(1.-.9*uGlow.y);
          occ*=1.-.049*exp(-sq((q.y-2.995)*11.))*(1.-smoothstep(.083,.3,xy.x));
        }
        occ*=ao(vP,uLH,.059,.085)*ao(vP,uRH,.059,.085);
        occ*=armContact(vP,uLE,uLW,uLH)*armContact(vP,uRE,uRW,uRH);
        // A contact crease exists only under the tucked arm, vanishing
        // as soon as the elbow lifts away from the body.
        float inside=q.x<0.?uGlow.z:uGlow.w;
        vec3 rimA=q.x<0.?uLB:uRB,rimB=q.x<0.?uLE:uRE,span=rimB-rimA;
        float along=sat(dot(vP-rimA,span)/max(.001,dot(span,span)));
        float gap=max(.0,distance(vP,mix(rimA,rimB,along))-.221);
        float crook=inside*smoothstep(.057,.265,q.z)*smoothstep(2.083,2.177,xy.y)*(1.-smoothstep(2.392,2.595,xy.y));
        col.gb*=1.-vec2(.082,.251)*crook*exp(-sq(gap*13.));
        occ*=1.-crook*(.413*exp(-sq(gap*182.))+.14*exp(-sq(gap*26.))+.062*exp(-sq(gap*7.)));
        occ*=1.-.084*exp(-sq((xy.x-.631)*7.)-sq((xy.y-2.289)*5.))*(1.-smoothstep(.20,.62,abs(q.z)));
        occ*=.91+.09*smoothstep(.925,1.43,q.y);
        occ*=1.-.071*exp(-sq((abs(q.x)-.674)*12.)-sq((q.y-2.02)*1.96)-sq((q.z+.038)*2.4));
        spec=.028;rough=18.;rim=.101;
      }else if(m==2.||m==3.){
        float side=m==2.?-1.:1.;
        float closed=side<0.?uBlink.x:uBlink.y;
        float squint=uMood.x,brow=uMood.w,grinning=uGlow.x;
        float arc=mix(-.034+.156*q.x*q.x,.166-.473*q.x*q.x,grinning)+brow*.24*q.x*side;
        float top=mix(1.073-1.053*squint-.092*q.x*q.x*squint+.129*brow*q.x*side,arc,closed);
        float bot=mix(-1.01+.113*squint,arc,closed);
        float aperture=min(top-q.y,q.y-bot);
        float show=smoothstep(-.04,.04,aperture)*smoothstep(.077,.281,q.z)*(1.-smoothstep(.89,.981,closed));
        vec2 iris=(q.xy-vec2(uLook.x*.126-.042*side,uLook.y*.212-.039))/vec2(.967,.966);
        float rr=length(iris);
        float rad=atan(iris.y,iris.x);
        float streak=.5+.26*sin(37.*rad+rr*3.1)+.15*cos(15.*rad+rr*6.)+.089*sin(53.*rad+rr*2.1);
        vec3 green=mix(vec3(.284,.553,.315),vec3(.804,.841,.651),sat(.498+.054*streak-.685*iris.y));
        green=mix(green,vec3(1.,.98,.804),smoothstep(.843,.993,rr)*.823);
        green=mix(green,vec3(.146,.303,.142),.132*(1.-smoothstep(.457,.719,rr)));
        vec3 pupil=mix(vec3(.016,.022,.016),vec3(.003,.003,.002),smoothstep(-.68,.39,iris.y));
        float pd=length((iris-vec2(.37*uLook.x-.075*side,0.))*vec2(1.086,.976));
        vec3 optic=mix(green,pupil,line(pd,.571*uLook.z));
        float shine=dotAt(iris,-.227,.299,.067)+dotAt(iris,-.089,.18,.027);
        float glaze=.167*exp(-sq((iris.y-.687-.192*iris.x)*4.683))*(1.-smoothstep(.341,.82,abs(iris.x)));
        optic=mix(optic,vec3(1.,.995,.947),sat(shine)*.068+.564*glaze);
        optic*=1.-.074*smoothstep(.837,1.,rr);
        optic+=vec3(.19,.147,.088)*exp(-sq((iris.x-.49)*3.849)-sq((iris.y-.593)*10.2));
        vec3 sclera=mix(vec3(1.,.905,.63),optic,line(rr,1.007));
        sclera*=1.-.146*(1.-smoothstep(.0,.24,aperture));
        vec3 lidColor=vec3(1.,.838,.358);
        lidColor*=.963+.037*smoothstep(.0,.31,abs(q.y-arc));
        float lid=line(length(vec2(max(0.,abs(q.x)-.812),q.y-arc)),(.109+.08*grinning)*(1.-.72*smoothstep(.36,.93,abs(q.x))))*smoothstep(.47,.87,closed)*smoothstep(.015,.42,q.z);
        float crease=line(abs(q.y-arc-.161+.049*q.x*q.x),.04)*(1.-smoothstep(.409,.872,abs(q.x)))*closed;
        col=mix(lidColor*(1.-.109*crease),sclera,show);
        col+=vec3(.052,.047,.021)*exp(-sq((q.y-arc+.193)*13.))*closed;
        float trim=line(abs(q.y-top),.053)*smoothstep(.38,.56,q.z)*smoothstep(.21,.57,squint);
        col=mix(col,vec3(.118,.038,.014),sat(lid+trim));unlit=show*.761+lid*.673;
        spec=mix(.029,.032,show);rough=29.;rim=.025;occ*=.942+.058*sat(q.z+.176);
      }else if(m==5.||m==6.||m==7.||m==14.||m==15.||m==31.){
        vec3 cocoa=mix(vec3(.294,.192,.037),vec3(.591,.454,.211),sat(n.y*.343+.616));
        col=cocoa;
        if(m==15.||m==31.){
          float sole=1.-smoothstep(-.746,-.089,q.y),heel=1.-smoothstep(.033,.37,q.z);
          float pad=smoothstep(.317,.511,q.z)+.8*(1.-smoothstep(.04,.16,abs(q.z+.024)));
          float toeGap=abs(abs(q.x)-.333333);
          float crease=smoothstep(.338,.469,q.z)*(1.-smoothstep(.534,.61,q.z));
          vec3 top=mix(vec3(.553,.427,.188),vec3(.738,.448,.126),.791*heel);
          vec3 bottom=mix(vec3(.324,.228,.113),vec3(.589,.432,.237),pad);
          col=mix(top,bottom,sole);
          occ*=1.-crease*(.839*exp(-sq(toeGap*34.))+.113*exp(-sq(toeGap*12.)));
          occ*=1.-.098*smoothstep(.77,.99,abs(q.x))*(1.-crease);
          col*=1.-.09*exp(-sq((q.z-.352)*66.))*sole;
        }
        if(m==7.||m==14.){
          float stem=m==7.?1.-smoothstep(.786,1.043,q.y):1.-smoothstep(.482,.862,q.y)*.29;
          vec3 skin=m==7.?mix(vec3(1.,.843,.354),vec3(.977,.752,.241),smoothstep(.0,.67,q.y)):mix(vec3(.961,.737,.26),vec3(.793,.447,.104),smoothstep(.28,.94,q.y));
          float blend=sat(q.x)*(1.-smoothstep(.29,.37,q.y));
          vec3 jointSkin=mix(vec3(.953,.708,.286),vec3(.997,.84,.384),smoothstep(.92,3.01,q.z));
          skin=mix(skin,jointSkin,blend);
          col=mix(cocoa,skin,stem);
          if(m==7.)col*=1.-.087*smoothstep(.398,.817,q.y)*(1.-smoothstep(-.62,.399,n.y));
          occ=.945+.055*smoothstep(.011,.36,q.y);
          if(m==14.)occ*=.819+.181*smoothstep(.047,.389,q.y);
          float bodyAO=m==7.?1.-.068*exp(-sq((q.z-2.289)*5.)):.91+.09*smoothstep(.925,1.43,q.z);
          occ=mix(occ,bodyAO,blend); if(m==14.){
            col*=mix(vec3(.827,.734,.639),vec3(1.),max(blend,max(smoothstep(.477,.664,q.y),smoothstep(-.442,.056,vP.x))));
            col=mix(col,vec3(.691,.438,.132),smoothstep(.374,.646,q.y));
          }
        }
        spec=.038;rough=21.;rim=.053;
        occ*=.765+.235*smoothstep(.036,.18,vP.y-uLift);
        if(m==5.||m==6.){
          occ*=.984+.016*smoothstep(-.11,.117,q.z);
          col=mix(cocoa,vec3(.977,.752,.241),1.-smoothstep(.786,1.043,1.+q.z));
          if(m==6.){
            float fold=.03*exp(-sq((q.y-.332)*37.))+.023*exp(-sq((q.y-.56)*49.))+.151*smoothstep(.51,.973,-n.y);
            occ*=.973+.027*smoothstep(.018,.494,q.y)-fold*smoothstep(.213,.838,abs(q.x));
            occ*=1.-.763*smoothstep(.554,.907,q.x)*smoothstep(.112,.407,q.y)*(1.-smoothstep(.651,.862,q.y));
            col+=vec3(.04,.034,.021)*smoothstep(.671,.889,q.y);
            spec=.021;
          }
        }
      }else if(m==16.){ 
        col=mix(vec3(.64,.158,.124),vec3(.969,.437,.425),sat(.38*q.y+.286*q.z+.34));occ*=1.-.156*exp(-sq(q.x*7.))*smoothstep(.02,.65,q.z);spec=.132;
      }else if(m==17.){col=vec3(1.,.988,.958);rough=29.;spec=.18;}
      else if(m==18.){col=vec3(.219,.109,.084);rough=22.;spec=.123;}
      else if(m==19.){col=vec3(.948,.731,.525);rough=12.;spec=.075;}
      else if(m==20.){col=mix(vec3(.65,.042,.117),vec3(.974,.121,.252),sat(q.y*.42+.53));rough=15.;spec=.068;}
      else if(m==21.){col=vec3(.213,.48,.239);spec=.036;}
      else if(m==22.){col=vec3(.159,.173,.196);rough=12.;spec=.078;}
      else if(m==23.){col=vec3(.087,.187,.281);rough=47.;spec=.382;rim=.243;}
      else if(m==24.){col=mix(vec3(.275,.617,.827),vec3(.865,.973,1.),sat(.264+n.y*.291+fres));rough=25.;spec=.276;}
      else if(m==25.){col=vec3(.868,.462,.176);spec=.04;}
      else if(m==26.){col=vec3(.977,.683,.242);spec=.043;}
      else if(m==27.){col=vec3(.863,.655,.412);}
      else if(m==28.){col=vec3(.649,.894,.909);rough=19.;spec=.179;}
      else if(m==29.){col=mix(vec3(.91,.111,.211),vec3(1.,.294,.341),sat(.529+.42*n.y));spec=.143;rim=.122;}
      else if(m==30.){col=vec3(.812,.781,.726);spec=.145;}
      else if(m==32.){
        float pearl=smoothstep(-.66,.63,q.y);
        col=mix(vec3(.424,.779,.914),vec3(.832,.935,.988),sat(pearl*.59+fres*.866));
        col=mix(col,vec3(1.),dotAt(q.xy,-.265,-.036,.226)*.81);
        unlit=.468;spec=.512;rough=31.;rim=.152;
      }
      float luminosity=smoothstep(-.83,.77,diff+.11*n.y); vec3 fill=skinMaterial?mix(vec3(.886,.797,.717),vec3(1.008,1.014,1.051),luminosity):mix(vec3(.754,.663,.65),vec3(.98,.98,.966),luminosity);
      vec3 sky=vec3(.023,.028,.038)*sat(n.y*.66+.27);
      vec3 bounce=vec3(.047,.039,.017)*sat(-n.y);
      vec3 matte=col*fill+sky*col+bounce;
      matte=mix(matte,col,sat(unlit));
      vec3 night=mix(vec3(.396,.424,.671),vec3(.952,.935,.919),smoothstep(-1.,.97,diff));
      night*=col; night+=vec3(.23,.158,.064)*sat(.72*n.z-.43*n.y);
      vec3 color=mix(matte,night,uNight)*occ;
      color+=spec*pow(hl,rough)*vec3(1.,.98,.852)*occ;
      color+=rim*fres*vec3(.935,.979,.867)*(.15+.85*sat(.4+n.y))*(1.-.64*unlit);
      color+=vec3(.013,.012,.01)*(grain(gl_FragCoord.xy)-.5);
      gl_FragColor=vec4(color,1.);
    }`;

  // y, half-width, half-depth and axis. The forehead flows into the neck;
  // from the side the chest sits behind the chin and the belly projects forward.
  const silhouette=[
    [.958,.004,.004,.076],[.977,.16,.157,.078],[1.021,.302,.294,.079],
    [1.075,.462,.454,.083],[1.158,.586,.539,.094],[1.298,.73,.71,.095],
    [1.461,.805,.792,.096],[1.644,.839,.834,.094],[1.824,.836,.83,.089],
    [2.015,.798,.764,.079],[2.185,.735,.704,.046],[2.321,.682,.636,.014],
    [2.445,.645,.562,-.009],[2.553,.597,.503,-.039],[2.647,.548,.456,-.065],
    [2.748,.501,.431,-.085],[2.846,.47,.41,-.106],[2.932,.43,.396,-.081],
    [2.998,.406,.394,-.05],[3.061,.386,.413,.002],[3.106,.38,.416,.043],
    [3.161,.366,.414,.059],[3.223,.347,.391,.062],[3.292,.337,.367,.075],
    [3.356,.317,.335,.084],[3.41,.289,.301,.088],[3.461,.249,.247,.09],
    [3.501,.188,.177,.095],[3.526,.116,.103,.096],[3.539,.004,.004,.097]
  ];
  function profile(t,j){
    const pos=t*(silhouette.length-1),i=Math.floor(pos),a=pos-i;
    const get=q=>silhouette[clamp(q,0,silhouette.length-1)][j];
    const p=get(i-1),b=get(i),c=get(i+1),d=get(i+2);
    const cat=b+.5*a*((c-p)+a*((2*p-5*b+4*c-d)+a*(3*b-3*c+d-p)));
    const q=1-a,aa=a*a,bb=q*q;
    const soft=(q*bb*p+(4-6*aa+3*a*aa)*b+(4-6*bb+3*q*bb)*c+a*aa*d)/6;
    const blend=smooth(0,.07,t)*smooth(1,.948,t)*(.783-.441*smooth(.524,.672,t));
    return lerp(cat,soft,blend);
  }
  const curve=(a,b,c,t)=>a*(1-t)*(1-t)+2*b*t*(1-t)+c*t*t;
  const length=(x,y,z)=>sqrt(x*x+y*y+z*z)||1;
  const rings={},faceRings={};
  function faceBand(n){
    if(faceRings[n])return faceRings[n];
    const a=[];
    for(let u=0;u<=n;u++){
      const t=u/n*TAU-.269*sin(u/n*TAU);
      a.push([sin(t),cos(t)]);
    }
    return faceRings[n]=a;
  }
  function circle(i,n){
    let k=rings[n];if(!k){k=rings[n]=[];for(let j=0;j<=n;j++)k.push([sin(j/n*TAU),cos(j/n*TAU)])}return k[i];
  }
  const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
  const diff=(a,b)=>add(a,b,-1);
  const times=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const tween=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];
  const unit=a=>times(a,1/length(...a));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const axes=(o,x,y,z)=>({o,x,y,z,
    vec:(a,b,c)=>[a*x[0]+b*y[0]+c*z[0],a*x[1]+b*y[1]+c*z[1],a*x[2]+b*y[2]+c*z[2]],
    at:(a,b,c)=>[o[0]+a*x[0]+b*y[0]+c*z[0],o[1]+a*x[1]+b*y[1]+c*z[1],o[2]+a*x[2]+b*y[2]+c*z[2]]
  });
  function frontAt(x,y){
    for(let i=1;i<silhouette.length;i++){
      let b=silhouette[i],a=silhouette[i-1];
      if(y>b[0])continue;
      let u=clamp((y-a[0])/(b[0]-a[0])),w=lerp(a[1],b[1],u),d=lerp(a[2],b[2],u),o=lerp(a[3],b[3],u);
      return o+d*sqrt(max(0,1-(x/w)**2));
    }
    return 0;
  }
  // Heel, arch, metatarsal pad, toe tips: one continuous closed skin.
  // The dorsal cap is folded back into the sole at the distal edge.
  const shoeFoot=[
    [-.137,0,0,-.026],[-.131,.041,.029,-.03],[-.101,.084,.06,-.026],
    [-.055,.101,.086,-.004],[-.011,.112,.112,.021],[.039,.121,.117,.026],
    [.093,.132,.097,.016],[.165,.148,.084,.009],[.237,.171,.086,.001],
    [.308,.188,.089,-.001],[.36,.197,.09,-.003],[.395,.205,.09,-.004],
    [.431,.209,.089,-.005],[.47,.213,.088,-.006],[.516,.214,.083,-.011],
    [.557,.214,.072,-.016],[.582,.212,.055,-.023],[.601,.21,.031,-.03],
    [.608,.21,0,-.031]];
  // Cache authoring-space samples, not posed vertices. In each unheld ring the
  // spine transform is affine in (x,z), even for a simultaneous roll and bow.
  // A screen-space grip switches back to the exact non-linear displacement.
  const bases=new Map(), soles=new Map();
  function skinBasis(n){
    if(bases.has(n))return bases.get(n);
    const band=faceBand(n),samples=new Float32Array((n+1)*(n+1)*6);
    for(let j=0,at=0;j<=n;j++){
      const r=profile(j/n,1),y=profile(j/n,0),depth=profile(j/n,2),axis=profile(j/n,3),blend=smooth(2.588,2.88,y);
      for(let i=0;i<=n;i++){
        let [s,c]=circle(i,n);
        if(blend>0){
          s=lerp(s,band[i][0],blend);c=lerp(c,band[i][1],blend);
          const inv=1/sqrt(s*s+c*c);s*=inv;c*=inv;
        }
        const x=r*s,a=abs(x);
        let z=c*depth+axis,cupBias=0,chin=0;
        if(c>0&&y>2.64){
          const ex=(a-.204)/.101,ey=(y-3.313)/.103,cup=ex*ex+ey*ey;
          const ridge=exp(-((cup-1.04)**2)*1.746),seat=exp(-cup*.85);
          z+=(.006*ridge-.026*seat+.026*exp(-((y-3.106)**2)*354.-24.*x*x))*c;
          cupBias=(.022*seat-.013*ridge)*c;
          chin=exp(-((y-2.809)**2)*66-12.*x*x)*c;
        }
        samples[at++]=x;samples[at++]=y;samples[at++]=z;samples[at++]=c;
        samples[at++]=cupBias;samples[at++]=chin;
      }
    }
    bases.set(n,samples);return samples;
  }
  function shoeBasis(shape,m){
    if(soles.has(m))return soles.get(m);
    const arr=[];
    for(let row=0;row<=m;row++){
      const r=row*(shape.length-1)/m,a=Math.floor(r),b=min(shape.length-1,a+1),f=r-a;
      const segment=j=>{
        const q=shape[max(0,a-1)][j],w=shape[a][j],e=shape[b][j],t=shape[min(shape.length-1,b+1)][j];
        return w+.5*f*((e-q)+f*((2*q-5*w+4*e-t)+f*(3*w-3*e+t-q)));
      };
      const z=segment(0);
      arr.push([z,segment(1),segment(2),segment(3),smooth(.466,.607,z)]);
    }
    soles.set(m,arr);return arr;
  }
  class Stage{
    constructor(target){
      this.target=target;
      this.sides=[];this.sections=[];this.total=0;this.index=0;
      this.data=new Float32Array(63000*10);
      this.idx=new Uint16Array(330000);
      this.screen=new Float32Array(63000*3);
      this.topology=[];this.gl=null;
      this.start();
    }
    start(){
      const canvas=this.target, options={alpha:true,antialias:true,depth:true,stencil:false,desynchronized:false,preserveDrawingBuffer:false,powerPreference:'low-power'};
      let gl=canvas.getContext('webgl2',options),modern=!!gl;
      if(!gl)gl=canvas.getContext('webgl',options);
      if(!gl){this.gl=null;return}
      if(!modern&&!gl.getExtension('OES_standard_derivatives'))return;
      const cs=(type,src)=>{
        if(modern){
          src='#version 300 es\n'+src.replaceAll('attribute ','in ').replaceAll('varying ',type===gl.VERTEX_SHADER?'out ':'in ').replace('precision highp float;','precision highp float;\nout vec4 result;').replaceAll('gl_FragColor','result');
        }else if(type===gl.FRAGMENT_SHADER){
          src='#extension GL_OES_standard_derivatives : enable\n'+src;
          if(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision===0)src=src.replace('precision highp','precision mediump');
        }
        const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
        return shader;
      };
      try{
        const pr=gl.createProgram();
        gl.attachShader(pr,cs(gl.VERTEX_SHADER,vert));gl.attachShader(pr,cs(gl.FRAGMENT_SHADER,frag));gl.linkProgram(pr);
        if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
        gl.useProgram(pr);
        const uniforms={};
        for(const name of ['Right','Up','Front','Screen','Lens','Face','Mood','Look','Blink','Glow','LH','RH','LF','RF','LE','RE','LB','RB','LW','RW','Night','Clock','Lift'])uniforms[name]=gl.getUniformLocation(pr,'u'+name);
        this.uniforms=uniforms;
        const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,this.data.byteLength,gl.DYNAMIC_DRAW);
        for(const [key,k,start] of [['Pos',3,0],['Norm',3,3],['Local',3,6],['Mat',1,9]]){
          let loc=gl.getAttribLocation(pr,'a'+key);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,k,gl.FLOAT,false,40,start*4);
        }
        const ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.idx.byteLength,gl.STATIC_DRAW);
        this.topology=[];gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);this.gl=gl;
      }catch(error){this.failure=error.message;console.warn('3D surface:',error.message);this.gl=null}
    }
    vertex(x,y,z,a,b,c){
      const d=this.data,o=this.total*10;this.total++;
      d[o]=x;d[o+1]=y;d[o+2]=z;d[o+6]=a;d[o+7]=b;d[o+8]=c;d[o+9]=this.mat;
    }
    grid(mat,n,m,fn,zone='',side=0,seam=true,reverse=false){
      const start=this.total,offset=this.index,W=n+1,d=this.data,idx=this.idx;
      this.mat=mat;
      const top=this.topology[this.sections.length];
      const recalc= !top || top[0]!==start || top[1]!==offset || top[2]!==n || top[3]!==m;
      if(recalc){this.topology[this.sections.length]=[start,offset,n,m];this.dirty=true}
      for(let y=0;y<=m;y++){
        const v=y/m;
        for(let x=0;x<=n;x++){
          const uv=circle(x,n);
          fn(x/n,v,uv[0],uv[1]);
          if(x===n||y===m)continue;
          const i=start+y*W+x;
          if(recalc){
            let o=this.index;
            idx[o]=i;idx[o+1]=i+1;idx[o+2]=i+W;idx[o+3]=i+1;idx[o+4]=i+W+1;idx[o+5]=i+W;
          }
          this.index+=6;
        }
      }
      for(let y=0;y<=m;y++)for(let x=0;x<=n;x++){
        const i=(start+y*W+x)*10;
        const l=x===0?(seam?i+10*(n-1):i):i-10, r=x===n?(seam?i-10*(n-1):i):i+10;
        const bot=y===0?i:i-10*W, up=y===m?i:i+10*W;
        const ax=d[r]-d[l],ay=d[r+1]-d[l+1],az=d[r+2]-d[l+2];
        const bx=d[up]-d[bot],by=d[up+1]-d[bot+1],bz=d[up+2]-d[bot+2];
        const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
        const q=(reverse?-1:1)/length(nx,ny,nz);
        d[i+3]=nx*q;d[i+4]=ny*q;d[i+5]=nz*q;
      }
      this.sections.push({mat,zone,side,start,offset,end:this.index});
    }
    // Semi-rigid spine transform with one shared soft-surface displacement field.
    warp(x,y,z,grip=true,follow=grip?1:0){
      const p=this.pose,g=this.g;
      const torso=smooth(.45,2.73,y),neck=follow*smooth(2.238,2.948,y);
      let dx=x,dy=y,dz=z+.241*smooth(2.328,3.26,y);
      if(grip&&g.strength>.001&&g.zone!=='hand'&&g.zone!=='foot'){
        let px=g.dual?abs(g.x)*(x<0?-1:1):g.x;
        let q=(x-px)*(x-px)+(y-g.y)*(y-g.y)+(z-g.z)*(z-g.z);
        const influence=exp(-q*(g.mode==='pinch'?4.4:2.23))*g.strength;
        dx+=influence*((g.dual?g.dx*(x<0?-1:1)*g.side:g.dx)-.37*(x-px)*g.squeeze);
        dy+=influence*(g.dy+.17*(y-g.y)*g.squeeze);
        dz+=influence*(g.dz+.27*g.squeeze*clamp(g.z,-1,1));
      }
      const wide=p.width+(1-p.stretch)*.46+p.breath*(1-neck*.67);
      const cheek=neck*p.cheek*exp(-((y-3.091)**2)*48);
      dx*=wide*(1+1.54*cheek);dz*=wide+.021*(1-neck)+cheek*.41;
      dy=.11+(dy-.11)*p.stretch;
      const ang=neck*p.turn, a=cos(ang),b=sin(ang);
      let rx=dx*a+dz*b, rz=dz*a-dx*b;
      const fl=p.bend*torso,co=cos(fl),si=sin(fl);
      let ry=1.347+(dy-1.347)*co-rz*si;
      rz=(dy-1.347)*si+rz*co;
      const hat=p.head*neck,hc=cos(hat),hs=sin(hat);
      const py=1.347+1.258*co,pz=1.258*si;
      const ny=py+(ry-py)*hc-(rz-pz)*hs;
      rz=pz+(ry-py)*hs+(rz-pz)*hc;ry=ny;
      // Transfer the tilt through the knees instead of picking a planted foot
      // off the floor. A lifted foot is still driven by the leg’s own pose.
      const plantar=this.mat===14||this.mat===15||this.mat===31;
      const bank=-p.lean*(plantar?smooth(.206,.987,y):1)-.457*p.tilt*neck,k=cos(bank),j=sin(bank);
      const hip=p.swing?smooth(.144,1.68,y)*smooth(3.369,1.908,y)*p.swing:0;
      const flesh=(p.flank||p.soften)?smooth(.945,1.784,y)*smooth(2.86,2.008,y):0;
      // A roll across the floor turns around the spine before the whole body reclines.
      let X=rx*k-(ry-.52)*j+p.shiver*torso+hip+flesh*p.flank;
      if(this.ts){const q=X*this.tc+rz*this.ts;rz=rz*this.tc-X*this.ts;X=q}
      const joint=this.mat===7||this.mat===5||this.mat===6?2.019:1.119;
      const Y=rx*j+(ry-.52)*k+.52-(plantar?0:p.tuck*smooth(.136,joint,y))+flesh*p.soften;
      const ry1=1.775+(Y-1.775)*this.lc+rz*this.ls,rz1=rz*this.lc-(Y-1.775)*this.ls;
      const x1=X*this.rc-(ry1-1.775)*this.rs;
      this.Y=(ry1-1.775)*this.rc+X*this.rs+1.775+p.lift;
      this.X=x1*this.sc+rz1*this.ss+p.slide;
      this.Z=rz1*this.sc-x1*this.ss+p.glide;
      if(plantar&&this.legDrag){
        const weight=this.mat===14?this.plantAmount:1,k=weight*this.legDrag;
        const knee=weight*(1-weight)*1.65*clamp(g.dy,0,.92)*this.legDrag;
        this.X+=g.dx*k+knee*this.ss;
        this.Y+=g.dy*k;this.Z+=g.dz*k+knee*this.sc;
      }
    }
    joint(x,y,z,touch=true){const old=this.mat;if(touch)this.mat=1;this.warp(x,y,z,touch);this.mat=old;return [this.X,this.Y,this.Z]}
    point(x,y,z,a,b,c,touch=true){
      this.warp(x,y,z,touch);this.vertex(this.X,this.Y,this.Z,a,b,c);
    }
    ball(mat,o,r,zone='',side=0,basis=null,n=19,m=13,deform=true){
      const a=o[0],b=o[1],c=o[2];
      this.grid(mat,n,m,(u,v,s,l)=>{
        const h=(v-.5)*(PI-.0008),k=cos(h),x=s*k,y=sin(h),z=l*k;
        const tx=x*r[0],ty=y*r[1],tz=z*r[2];
        let xx=a+tx,yy=b+ty,zz=c+tz;
        if(basis){xx=a+tx*basis[0]+ty*basis[3]+tz*basis[6];yy=b+tx*basis[1]+ty*basis[4]+tz*basis[7];zz=c+tx*basis[2]+ty*basis[5]+tz*basis[8]}
        if(!deform)this.vertex(xx,yy,zz,x,y,z);
        else this.point(xx,yy,zz,x,y,z,zone!=='hand'&&zone!=='foot');
      },zone,side);
    }
    // Rounded Catmull–Rom limbs with a transported local frame for changing directions.
    limb(mat,dots,zone,side,N=14,M=20,world=false,palm=null){
      let r=0,tx=0,ty=0,tz=0,nx=0,ny=0,nz=0,bx=0,by=0,bz=0,cx=0,cy=0,cz=0;
      const point=(t,j)=>{
        const val=t*(dots.length-1),i=Math.floor(val),a=val-i;
        const get=ix=>dots[clamp(ix,0,dots.length-1)][j];
        const p=get(i-1),b=get(i),c=get(i+1),d=get(i+2);
        return b+.5*a*((c-p)+a*((2*p-5*b+4*c-d)+a*(3*b-3*c+d-p)));
      };
      this.grid(mat,N,M,(u,v,s,l)=>{
        const t=palm?v*(dots.length-1)/9:v;
        if(u===0){
          if(mat===14&&this.legDrag)this.plantAmount=smooth(.146,.955,v);
          cx=point(v,0);cy=point(v,1);cz=point(v,2);r=point(v,3);
          const a=max(0,v-.003),b=min(1,v+.003);
          tx=point(b,0)-point(a,0);ty=point(b,1)-point(a,1);tz=point(b,2)-point(a,2);
          let inv=1/length(tx,ty,tz);tx*=inv;ty*=inv;tz*=inv;
          if(v===0){nx=abs(tx)<.8?1:0;ny=nx?0:1;nz=0}
          const d=nx*tx+ny*ty+nz*tz;
          nx-=d*tx;ny-=d*ty;nz-=d*tz;
          inv=1/length(nx,ny,nz);nx*=inv;ny*=inv;nz*=inv;
          bx=ny*tz-nz*ty;by=nz*tx-nx*tz;bz=nx*ty-ny*tx;
        }
        let X=nx*s+bx*l,Y=ny*s+by*l,Z=nz*s+bz*l;
        if(palm&&t>.699){
          const dir=palm.outside;
          const fade=(palm.ratio-1)*smooth(.699,1.028,t);
          const dot=fade*(X*dir[0]+Y*dir[1]+Z*dir[2]);
          X+=dir[0]*dot;Y+=dir[1]*dot;Z+=dir[2]*dot;
        }
        const x=cx+r*X,y=cy+r*Y,z=cz+r*Z;
        if(world)this.vertex(x,y,z,s,t,l);else this.point(x,y,z,s,v,l,mat===16);
      },zone,side);
      if(mat===6){
        // Seal the fingertip at the shared pole and orient its normal
        // along the final segment, including curled and pointing hands.
        for(let q=(this.total-N-1)*10;q<this.total*10;q+=10){
          this.data[q+3]=tx;this.data[q+4]=ty;this.data[q+5]=tz;
        }
      }
    }
    // The bases of the digits take on the tangent and coloration of
    // the palm. Shade only surfaces that face the neighboring digit.
    palmJoin(begin,o,a,b,c,r,side,finger,size){
      const d=this.data;
      for(let j=begin*10;j<this.total*10;j+=10){
        const t=d[j+7];
        const x=d[j]-o[0],y=d[j+1]-o[1],z=d[j+2]-o[2];
        const u=(x*a[0]+y*a[1]+z*a[2])/r[0],v=(x*b[0]+y*b[1]+z*b[2])/r[1],w=(x*c[0]+y*c[1]+z*c[2])/r[2];
        const ax=d[j+3],ay=d[j+4],az=d[j+5];
        const inward=(ax*a[0]+ay*a[1]+az*a[2])*side;
        d[j+6]=finger?max(0,-finger*inward):abs(inward);
        d[j+8]=v*r[1]/size;
        const q=u*u+v*v+w*w;if(q>2.37||t>.632)continue;
        const U=u/r[0],V=v/r[1],W=w/r[2];
        const X=U*a[0]+V*b[0]+W*c[0],Y=U*a[1]+V*b[1]+W*c[1],Z=U*a[2]+V*b[2]+W*c[2],k=1/length(X,Y,Z);
        const f=(X*ax+Y*ay+Z*az)*k;
        const m=smooth(2.36,1.003,q)*smooth(-.613,.091,f)*smooth(.616,.303,t);
        const nx=lerp(ax,X*k,m),ny=lerp(ay,Y*k,m),nz=lerp(az,Z*k,m),iv=1/length(nx,ny,nz);
        d[j+3]=nx*iv;d[j+4]=ny*iv;d[j+5]=nz*iv;
      }
    }
    // Share the *posed skin normal* across the root of each limb. The nearby
    // rings follow the body through a bow/roll. Neighboring samples supply
    // the search seed, so the cost stays local even as the skin subdivides.
    joinSkin(side,n,m,arm,start=this.total-(n+1)*(m+1)){
      const d=this.data,N=this.skinSteps,W=(N+1)*10,begin=start*10;
      const lo=round(N*(arm?.31:.038)),hi=round(N*(arm?.64:.208)),lim=arm?.474:.413;
      let a=round(N*(side<0?.75:.25)),b=round(N*(arm?.409:.139));
      for(let row=0;row<=m*lim;row++){
        const weight=smooth(lim,arm?.23:.187,row/m);
        for(let col=0;col<=n;col++){
          const idx=begin+10*(row*(n+1)+col),x=d[idx],y=d[idx+1],z=d[idx+2];
          const off=10*a+b*W,px=x-d[off],py=y-d[off+1],pz=z-d[off+2];
          let best=px*px+py*py+pz*pz;
          for(let step=best>.21?4:best>.026?2:1;step>=1;step>>=1)for(let hop=0;hop<5;hop++){
            const u=a,v=b;
            for(let j=v-step;j<=v+step;j+=step){
              if(j<lo||j>hi)continue;
              for(let i=u-step;i<=u+step;i+=step){
                if(i<=1||i>=N-1||i===u&&j===v)continue;
                const k=j*W+10*i;
                const r=x-d[k],g=y-d[k+1],h=z-d[k+2],dist=r*r+g*g+h*h;
                if(dist<best){best=dist;a=i;b=j}
              }
            }
            if(u===a&&v===b)break;
          }
          d[idx+6]=0;
          if(best>.025)continue;
          const hit=b*W+a*10;
          let nx=0,ny=0,nz=0;
          for(let q=hit-W;q<=hit+W;q+=W)for(let k=q-10;k<=q+10;k+=10){
            const r=x-d[k],g=y-d[k+1],h=z-d[k+2];
            const w=1/(.0007+r*r+g*g+h*h);
            nx+=w*d[k+3];ny+=w*d[k+4];nz+=w*d[k+5];
          }
          const r=1/length(nx,ny,nz);nx*=r;ny*=r;nz*=r;
          const ax=d[idx+3],ay=d[idx+4],az=d[idx+5],cosine=ax*nx+ay*ny+az*nz;
          const dist=(x-d[hit])*nx+(y-d[hit+1])*ny+(z-d[hit+2])*nz;
          const blend=weight*smooth(.135,.006,dist)*smooth(.025,.012,best)*smooth(arm?-.736:-.921,arm?.068:-.129,cosine);
          const vx=lerp(ax,nx,blend),vy=lerp(ay,ny,blend),vz=lerp(az,nz,blend),k=1/length(vx,vy,vz);
          d[idx+3]=vx*k;d[idx+4]=vy*k;d[idx+5]=vz*k;
          d[idx+6]=blend;d[idx+8]=d[hit+7];
        }
      }
    }
    // Cross the shin and instep only within the narrow band where both
    // skins meet. All distances use the current pose, including a foot tug.
    ankleJoin(leg,rows,base,n,m,table){
      const d=this.data, W=(n+1)*10, stride=W*(m+1), H=n/2;
      const ring=(leg+round(rows*.623)*25)*10,end=base*10;
      const entries=(end-ring)*.4;
      if(!this.ankleScratch||this.ankleScratch.length<entries)this.ankleScratch=new Float32Array(entries);
      const A=this.ankleScratch;
      const fade=.0032;
      A.fill(0);
      for(let strip=0;strip<3;strip++){
        for(let r=2;r<=m&&table[r][0]<.152;r++){
          const off=end+strip*stride+r*W;
          for(let v=off+H*10;v<off+n*10;v+=10){
            const x=d[v],y=d[v+1],z=d[v+2],nx=d[v+3],ny=d[v+4],nz=d[v+5];
            let sx=0,sy=0,sz=0,w=0,near=fade;
            for(let u=ring,k=0;u<end;u+=10,k+=4){
              const dx=d[u]-x,dy=d[u+1]-y,dz=d[u+2]-z,r2=dx*dx+dy*dy+dz*dz;
              if(r2>=fade)continue;
              let a=d[u+3],b=d[u+4],c=d[u+5],f=nx*a+ny*b+nz*c;
              if(f<-.768)continue;
              let q=(fade-r2)*min(1,4*(f+.768))/(.00011+r2);
              w+=q;sx+=q*a;sy+=q*b;sz+=q*c;near=min(near,r2);
              A[k]+=nx*q;A[k+1]+=ny*q;A[k+2]+=nz*q;A[k+3]+=q;
            }
            if(w>0){
              const f=.529*smooth(fade,.00028,near),inv=f/length(sx,sy,sz);
              d[v+3]=nx*(1-f)+sx*inv;d[v+4]=ny*(1-f)+sy*inv;d[v+5]=nz*(1-f)+sz*inv;
            }
          }
        }
      }
      for(let u=ring,k=0;u<end;u+=10,k+=4){
        if(A[k+3]<.01)continue;
        const w=.492*smooth(.21,19,A[k+3]),f=w/length(A[k],A[k+1],A[k+2]);
        for(let t=0;t<3;t++)d[u+t+3]=d[u+t+3]*(1-w)+f*A[k+t];
      }
    }
    // Triads are measured on the posed spine. The jaw, cup and fingers therefore
    // share the very same mouth contact, including through turns and deep bows.
    frame(x,y,z,follow=0){
      const anchor=(a,b,c)=>{
        const old=this.mat;this.mat=1;
        this.warp(x+a,y+b,z+c,false,follow);this.mat=old;
        return [this.X,this.Y,this.Z]
      };
      const o=anchor(0,0,0),right=unit(diff(anchor(.021,0,0),o));
      const f=unit(cross(right,diff(anchor(0,.021,0),o))),up=unit(cross(f,right));
      return axes(o,right,up,f);
    }
    objectFrame(p,j){
      const F=this.frame(p.propX,p.propY,p.propZ,0);
      const aim=this.frame(0,3.111-.115*p.open,.487,1);
      const contact=p.contact,tip={tea:.742,bottle:.591,pizza:.319-.534*p.bite,ice:max(-.122,.313-.5*p.bite),shrimp:.253}[p.prop]||0;
      const C=cos(p.propTip),S=sin(p.propTip),A=cos(p.propRoll),B=sin(p.propRoll);
      const right=unit(tween(F.x,aim.x,contact)),forward=unit(cross(right,tween(F.y,aim.y,contact))),up=cross(forward,right);
      const U=add(times(up,A),right,-B),X=add(times(right,A),up,B);
      const Y=add(times(U,C),forward,S),Z=add(times(forward,C),U,-S);
      const base=tween(F.o,add(j.mouth,Y,-tip*p.propSize),contact);
      const center=p.objectAnchor?tween(base,p.objectAnchor,p.objectFollow):base;
      const obj=axes(center,X,Y,Z);j.prop=center;j.propTip=obj.at(0,tip*p.propSize,0);
      this.item=obj;
    }
    upperLimb(i,d,p,s,j){
      const g=this.g,h=p.hands[i].slice(),curl=p.curl[i];
      const drag=d===g.side&&g.zone==='hand'?g.strength**2:0;
      let x=h[0]*d,y=h[1],z=h[2];
      // Interpolating from the back to the front cuts a chord through the
      // belly. Slide the wrist around that horizontal slice of the skin.
      const size=p.palm[i];
      if(y>1.012&&y<3.417&&abs(x)<.955&&z<1.001){
        let j=1;while(silhouette[j][0]<y)j++;
        const a=silhouette[j-1],b=silhouette[j],t=(y-a[0])/(b[0]-a[0]);
        const margin=.076*size,rx=lerp(a[1],b[1],t)+margin,rz=lerp(a[2],b[2],t)+margin;
        const o=lerp(a[3],b[3],t),r=hypot(x/rx,(z-o)/rz);
        if(r<1){
          const wt=smooth(1.012,1.238,y)*smooth(3.417,3.235,y),scale=lerp(1,1/max(.001,r),wt);
          x*=scale;z=o+(z-o)*scale;
        }
      }
      const mag=abs(x),manual=p.manual[i];
      const over=smooth(.88,.43,mag)*smooth(.39,.689,z);
      const head=smooth(2.56,2.932,y)*smooth(.927,.464,mag)*smooth(1.013,.614,z);
      const snug=smooth(1.337,1.639,y)*smooth(2.37,2.04,y)*smooth(.795,.41,mag)*smooth(.66,.838,z)*(1-smooth(.946,1.119,z))*(1-.905*manual);
      const curlUp=.174*p.grin;
      z=lerp(z,frontAt(x,y)+.062*size,snug);
      const frame=this.frame(x,y,z,head);
      let center=frame.o;
      const F=this.item,grasp=smooth(.12,.8,p.propSize)*(p.objectHold??1);
      const active=i===(s.side<0?0:1);
      if(F&&grasp>.001){
        let target, held=grasp;
        const grip=(a,b,c)=>F.at(a*p.propSize,b*p.propSize,c*p.propSize);
        switch(p.prop){
          case 'tea': case 'bottle':
            target=grip((p.prop==='tea'?.189:.212)*d,.003,.124);break;
          case 'shrimp': if(active)target=grip(d*.026,-.157,.018);break;
          case 'ice': if(active)target=grip(d*.042,-.292,.04);break;
          case 'pizza': if(active)target=grip(d*.046,-.249,.081);break;
          case 'rose': if(active)target=grip(0,.001,.015);break;
          case 'phone':
            if(active)target=grip(.16*d,-.061,.019);
            else{target=grip(d*(.193+.045*p.swipe),-.154+.082*sin(p.scroll*PI),-.116);
              held*=1-smooth(1.89,2.421,s.age)}
            break;
          case 'love':target=grip(.249*d,-.159,-.022);break;
        }
        if(target)center=tween(center,target,held);
      }
      if(drag){
        if(g.pin&&s.motion==='long'&&!s.portrait)center=tween(center,g.pin.joint,g.active?1:drag);
        center=add(center,[g.dx,g.dy,g.dz],drag);
      }
      const val=lerp(-1.46,1.297,smooth(1.76,2.644,y))+curl*.119;
      let ax=lerp(cos(val),-1,over),ay=lerp(sin(val),-.21+curl*.128-curlUp,over);
      // Blend the angle on its shortest arc; a folded wrist crossing the
      // vertical must never divide by a vanishing direction vector.
      const base=Math.atan2(ay,ax),delta=p.aim[i]-base;
      const theta=base+Math.atan2(sin(delta),cos(delta))*manual;
      ax=cos(theta);ay=sin(theta);
      const norm=length(ax,ay,0);ax=ax*d/norm;ay/=norm;
      const pad=p.palmYaw[i];
      const pitch=snug*(.247+.293*mag)+p.palmPitch[i];
      let axis=unit(frame.vec(ax*cos(pitch),ay*cos(pitch),sin(pitch)));
      let lateral=unit(frame.vec(ay,-ax,0));
      if(p.groundPalm[i]>.001&&!drag){
        const press=p.groundPalm[i],turn=p.spin+.45*d;
        axis=unit(tween(axis,[sin(turn),-.175,cos(turn)],press));
        lateral=unit(tween(lateral,[-cos(turn),0,sin(turn)],press));
        lateral=unit(cross(axis,cross(lateral,axis)));
        center=[center[0],lerp(center[1],this.ground+.066*size+(p.palmLift?.[i]||0),press),center[2]];
      }
      const ortho=cross(lateral,axis);
      const basis=add(times(lateral,cos(pad)),ortho,sin(pad)*d);
      const outside=cross(basis,axis);
      const wrist=add(add(center,axis,-.092*size),outside,-.029*size);

      // Soft control points through the shoulder and elbow, recomputed from
      // both endpoints. Never transform the fingers twice through the neck.
      const shoulder=this.frame(d*.563,2.432,-.056,0);
      const lift=smooth(2.081,3.264,y),raised=smooth(2.58,3.237,y);
      const low=smooth(1.896,1.431,y)*smooth(.257,.717,mag);
      const span=clamp((mag-.781)*1.336);
      const ex=.815+p.elbow[i]*.38-.134*over+.092*low+.074*span;
      const ey=lerp(2.485,y,.548)-.16+.083*over-.088*raised+.117*low;
      const ez=lerp(-.021,z,.511)+.094*over+.148*head;
      const elbowRef=this.frame(ex*d,ey,ez).o;
      const elbow=add(elbowRef,diff(center,frame.o),.451);
      const sh=shoulder.at((-.057+.057*raised)*d,.073*lift-.018,0);
      const inSh=shoulder.at(-.241*d,.111+.029*raised,-.046);
      const outer=add(tween(sh,elbow,.476),shoulder.vec((.051+.095*low)*d,.019,-.012));
      const armEdge=add(tween(elbow,wrist,.475),shoulder.vec((.025+.036*over+.028*low)*d,-.014+.023*lift,.043*over));
      const before=tween(outer,elbow,.608),after=tween(elbow,armEdge,.427);
      const centerElbow=tween(elbow,tween(before,after,.5),.409);
      j['elbow'+i]=centerElbow;
      const chain=[
        [...inSh,.013],[...sh,.174],[...outer,.171],
        [...before,.164],[...centerElbow,.165],[...after,.163],
        [...armEdge,.152-.027*low],[...tween(armEdge,wrist,.651),.106+.014*size-.021*low],[...wrist,.085+.009*size],[...center,.043+.022*size]
      ];
      // In the portrait stance the far arm follows the outline of the pear.
      // Sink the shoulder into the flank, round the crook of the elbow, then
      // wrap the forearm forward to the already-solved palm contact.
      const cradle=snug*(1-drag)*smooth(1.61,1.82,y);
      if(i)this.foldRight=cradle;else this.foldLeft=cradle;
      if(cradle>.001){
        const guide=[
          [.357,2.679,-.043,.042],[.39,2.583,.04,.161],
          [.463,2.47,.097,.226],[.542,2.347,.156,.234],
          [.638,2.198,.246,.231],[.664,2.104,.391,.224],
          [.589,2.048,.555,.195],[.487,1.991,.719,.151]
        ];
        const drift=diff(wrist,this.frame(.469*d,1.943,.861).o);
        for(let k=0;k<guide.length;k++){
          const [px,py,pz,r]=guide[k],v=this.frame(px*d,py,pz).o;
          const w=smooth(.18,1,k/8);
          for(let j=0;j<3;j++)chain[k][j]=lerp(chain[k][j],v[j]+drift[j]*w,cradle);
          chain[k][3]=lerp(chain[k][3],r,cradle);
        }
        j['elbow'+i]=chain[4].slice(0,3);
      }
      // When the arm hangs free its outside contour continues the line of
      // the neck. Bending and grabbing blend back to the articulated elbow.
      const hang=low*smooth(.49,.11,z)*smooth(1.23,.91,mag)*smooth(-.525,-.131,z)*(1-drag*smooth(.081,.579,hypot(g.dx,g.dy,g.dz)));
      if(hang>.002){
        const a=this.frame(d*.271,2.698,-.061).o;
        const b=this.frame(d*.82,2.523,-.146).o;
        const c=this.frame(d*1.019,1.912,.177).o;
        const t=[0,.156,.305,.433,.531,.628,.773,.917,1],r=[.08,.14,.167,.168,.162,.152,.125,.103,.081];
        for(let k=0;k<t.length;k++){
          const u=t[k],v=1-u;
          for(let n=0;n<3;n++){
            const pos=v*v*v*a[n]+3*u*v*v*b[n]+3*u*u*v*c[n]+u*u*u*wrist[n];
            chain[k][n]=lerp(chain[k][n],pos,hang);
          }
          chain[k][3]=lerp(chain[k][3],r[k],hang);
        }
        j['elbow'+i]=chain[4].slice(0,3);
      }
      j['bicep'+i]=chain[2].slice(0,3);
      const clench=p.fist[i],fan=p.fan[i],sign=p.sign[i],toward=p.reach[i];
      const radii=[(.106+.022*clench+.006*fan)*size,(.138+.002*clench)*size,(.076+.024*clench)*size];
      // Continue the forearm through a gently oval wrist and across the
      // knuckles. No ball attached at the wrist, and no material cut.
      const knuckle=(u,h,r)=>[...add(add(center,axis,u*size),outside,h*size),r*radii[0]];
      chain[7][3]=lerp(chain[7][3],.128*size,.418);
      // Sweep the elbow into the palm along one tangent. A folded
      // forearm must not turn back on itself at the cuff.
      if(cradle>.001){
        const v0=chain[4],v1=add(v0,frame.vec(.095*d,-.148,.338));
        const v2=add(center,axis,-.236*size);
        for(let k=5;k<=7;k++){
          const t=(k-4)*.2,u=1-t;
          for(let a=0;a<3;a++){
            const v=v0[a]*u*u*u+3*t*u*u*v1[a]+3*t*t*u*v2[a]+t*t*t*center[a];
            chain[k][a]=lerp(chain[k][a],v,cradle);
          }
          chain[k][3]=lerp(chain[k][3],[.21,.177,.139][k-5],cradle);
        }
      }
      if(cradle>.001){
        // Use a round inside bend, not an overlapping elbow cap.
        const turn=chain.slice(2,7).map(q=>q.slice(0,3));
        for(let n=1;n<4;n++)for(let k=0;k<3;k++){
          const dx=(turn[n-1][k]+turn[n+1][k])*.5-turn[n][k];
          chain[n+2][k]+=dx*cradle*(n===2?.235:.184);
        }
        j['elbow'+i]=chain[4].slice(0,3);
      }
      chain[8]=knuckle(-.111,-.003,1.027);
      chain[9]=knuckle(0,0,1.05);
      chain.push(knuckle(.076,.004,.982),knuckle(.112,.003,.696),knuckle(.137,-.003,.006));
      j['wrist'+i]=chain[6].slice(0,3);
      const shoulderBase=this.total,N=this.dense?44:24,M=this.dense?84:48;
      this.limb(7,chain,'hand',d,N,M,true,{outside,ratio:radii[2]/radii[0]});
      this.joinSkin(d,N,M*.75,true,shoulderBase);
      const fingerPoint=(u,v,h,r)=>[...add(add(add(center,axis,u*size),basis,v*size*d),outside,h*size),r*size];
      for(let k=-1;k<=1;k++){
        const show=smooth(.152,.857,manual);
        const spread=sign===2&&k!==-1?show:0;
        const extended=sign===1&&k===1?show:spread;
        const clenched=(1-extended)*clench;
        const ln=lerp(k===0?.212:k===1?.196:.177,.331,extended);
        const offset=k*.069;
        const fanAngle=lerp(fan*k*.396,k===1?.403:-.339,spread);
        const a=cos(fanAngle)*(1-.619*toward),v=sin(fanAngle),dz=ln*toward*.97;
        const qz=.019+over*.014-.06*snug;
        const finger=[
          fingerPoint(.014,offset*.762,0,.039),
          fingerPoint(lerp(ln*.42*a,.073,clenched),offset+.274*ln*v,.019+.356*dz+.021*clenched,.044+.005*clenched),
          fingerPoint(lerp(ln*.773*a,.09,clenched),offset*1.049+.616*ln*v,.024-.029*snug+.73*dz+.062*clenched,.039+.008*clenched),
          fingerPoint(lerp(ln*a,.044,clenched),offset*1.072+.839*ln*v,qz+dz+.08*clenched,.031+.006*clenched),
          fingerPoint(lerp((ln+.014)*a,.026,clenched),offset*1.075+.896*ln*v,qz-.009+dz+.081*clenched,.021+.003*clenched),
          fingerPoint(lerp((ln+.021)*a,.014,clenched),offset*1.077+.917*ln*v,qz-.013+dz+.081*clenched,0)
        ];
        if(F&&p.prop==='phone'&&!active&&k===1&&p.swipe>.001){
          const scroll=sin((p.scroll-.292)*PI);
          const point=F.at(.042*d,-.037+.102*scroll,-.061-.061*(1-p.press));
          // The touchscreen faces the frog, away from the cameras on the case.
          for(let h=1;h<finger.length;h++){
            let reach=[0,.252,.491,.736,.906,1][h];
            const joint=tween(finger[0],point,reach);
            for(let r=0;r<3;r++)finger[h][r]=lerp(finger[h][r],joint[r]-.024*sin(PI*reach)*F.z[r],p.swipe);
          }
          j.screenFinger=finger[finger.length-1].slice(0,3);
          j.screenButton=point;
        }
        const fingerBase=this.total;
        this.limb(6,finger,'hand',d,this.dense?20:14,this.dense?25:19,true);
        this.palmJoin(fingerBase,center,basis,axis,outside,radii,d,k,size);
        if(k===0)j['tip'+i]=finger[finger.length-1].slice(0,3);
      }
      const thumbBase=this.total;
      const thumb=sign===3?smooth(.11,.873,manual):0;
      this.limb(6,[
        fingerPoint(-.031,.051,-.012,.053),fingerPoint(-.004,.09,.007,.053),
        fingerPoint(lerp(.061,.108,thumb),.135+lerp(fan*.032,.004,thumb),.032-.021*snug,.045),
        fingerPoint(lerp(.089,.225,thumb),.145+lerp(fan*.034,.001,thumb)-clench*.041,.039+clench*.056-.042*snug,.034),
        fingerPoint(lerp(.105,.239,thumb),.149+lerp(fan*.039,.005,thumb)-clench*.056,.036+clench*.059-.052*snug,.021),
        fingerPoint(lerp(.114,.246,thumb),.149+lerp(fan*.04,.005,thumb)-clench*.061,.033+clench*.061-.057*snug,0)
      ],'hand',d,this.dense?20:14,this.dense?24:18,true);
      this.palmJoin(thumbBase,center,basis,axis,outside,radii,d,1,size);
      j['hand'+i]=center;
    }
    prop(p){
      const size=p.propSize;
      if(!p.prop||size<.018)return;
      const put=(x,y,z,lx,ly,lz)=>{
        const v=this.item.at(size*x,size*y,size*z);this.vertex(v[0],v[1],v[2],lx,ly,lz)
      };
      const signed=(x,p)=>Math.sign(x)*pow(abs(x),p);
      const orb=(m,x,y,z,rx,ry,rz,angle=0,hard=1,n=19,h=13)=>{
        const c=cos(angle),s=sin(angle);
        this.grid(m,n,h,(u,v,sn,cs)=>{
          const a=(v-.5)*(PI-.0002),b=cos(a),l=signed(sn*b,hard),k=signed(sin(a),hard),w=signed(cs*b,hard);
          put(x+l*c*rx-k*s*ry,y+l*s*rx+k*c*ry,z+w*rz,l,k,w);
        },'prop',1)
      };
      const ring=(m,Y0,Y1,R0,R1,x=0,z=0,edge=.006)=>{
        const mri=.5*(Y0+Y1);edge=min(edge,.368*(Y1-Y0),.61*min(R0,R1));
        const profile=[[.001,Y0],[R0-edge,Y0],[R0,Y0+edge],[R1,Y1-edge],[R1-edge,Y1],[.001,Y1]];
        this.grid(m,30,5,(u,v,s,c)=>{
          let [r,y]=profile[round(v*5)];put(x+s*r,y,z+c*r,s,y-mri,c);
        },'prop',1)
      };
      if(p.prop==='tea'){
        const level=lerp(-.171,.198,p.liquid),radius=.169+.039*p.liquid;
        // Taper the shell and foam together, so the last sip remains visible
        // above the pearls. The end of the straw uses the same lip anchor.
        ring(17,-.247,.225,.153,.199);
        ring(19,-.231,level,.159,radius);
        ring(27,level-.012,level+.006,radius+.001,radius+.003);
        ring(17,level+.003,level+.015,radius+.003,radius+.001);
        ring(17,.208,.253,.222,.222);ring(19,.239,.252,.223,.222);
        ring(17,.247,.28,.195,.136);ring(18,.253,.746,.025,.024);
        ring(27,.271,.292,.043,.036);
        for(let i=0;i<16;i++){
          const a=i*TAU/16,r=.145-(i%2)*.001;
          orb(18,r*sin(a),-.197+.047*(i%2)+.007*cos(i*2.4),r*cos(a),.031,.03,.031,0,1,11,7);
        }
      }else if(p.prop==='bottle'){
        ring(24,-.37,.238,.207,.209);ring(24,.232,.414,.21,.087);
        ring(17,-.135,.072,.213,.214);ring(23,-.111,-.077,.216,.216);
        ring(17,.405,.597,.084,.084);ring(24,.538,.589,.09,.09);
        for(let y of [-.313,-.258,-.204,.134,.187])ring(24,y-.013,y+.013,.22,.22);
      }else if(p.prop==='phone'){
        orb(22,0,0,.0,.173,.322,.039,0,.193,32,26);
        orb(30,0,0,.029,.167,.317,.017,0,.164,32,26);
        orb(23,0,0,-.034,.159,.305,.013,0,.167,24,22);
        orb(17,0,-.278,-.047,.058,.004,.002,0,.39,12,8);
        const pos=.085*sin((p.scroll-.292)*PI)-.036;
        orb(24,0,pos,-.047,.138,.096,.004,0,.21,22,12);
        orb(17,0,pos,-.051,.045,.045,.003,0,1,16,10);
        orb(23,0,.274,-.048,.027,.007,.004,0,.74,12,8);
        orb(22,-.079,.218,.044,.078,.078,.018,0,.427,20,16);
        for(const [x,y] of [[-.108,.252],[-.053,.211],[-.103,.185]]){
          orb(23,x,y,.062,.027,.027,.009,0,1,14,9);
          orb(17,x+.004,y+.009,.071,.006,.005,.002,0,1,8,6);
        }
      }else if(p.prop==='rose'){
        ring(21,-.361,.567,.019,.016);
        orb(21,.117,.235,.0,.161,.056,.041,.58);
        orb(21,-.088,.304,.0,.143,.053,.038,-.667);
        for(let i=0;i<13;i++){
          const a=i*2.42,r=.142-.009*i;
          orb(20,sin(a)*r,.587+i*.009,cos(a)*r,.102,r+.027,.075,sin(a)*-.539,.899,15,12);
        }
        orb(20,-.023,.727,.017,.061,.057,.06);
      }else if(p.prop==='pizza'){
        const pizza=(m,z,h,dy)=>this.grid(m,22,12,(u,v,s,c)=>{
          const q=lerp(.874*p.bite,1,v),rim=smooth(.0,.052,v)*smooth(1,.923,v);
          const y=.319-.61*q+.042*sin(3.48*s)**2*p.bite*(1-v);
          put(s*(.022+q*.258)*(.004+.996*rim),y+dy,z+c*h*rim,s,q,c);
        },'prop',1,true,true);
        pizza(25,0,.046,-.008);pizza(26,.034,.062,.009);
        orb(25,0,-.284,.032,.309,.058,.083,0,.786);
        for(const [x,y]of [[.006,.097],[-.091,-.154],[.114,-.111]]){
          const left=smooth(-.057,.073,.319-.534*p.bite-y);
          if(left>.012){
            orb(20,x,y,.082,.061*left,.062*left,.015*left);
            orb(25,x+.004,y,.097,.017*left,.014*left,.003*left,0,1,10,6);
          }
        }
        for(const [x,y,a]of [[-.037,-.032,.802],[.025,-.162,-.201],[.112,-.221,.371]]){
          const left=smooth(-.039,.041,.319-.534*p.bite-y);
          if(left>.012)orb(21,x,y,.094,.011*left,.029*left,.004*left,a,.795,12,8);
        }
      }else if(p.prop==='ice'){
        orb(27,0,-.312,0,.042,.185,.025,0,.459);
        const h=1-p.bite;
        if(h>.012){
          const w=.168*smooth(.0,.181,h);
          orb(28,0,-.184+.25*h,0,w,.25*h,.072,0,.433);
          for(let k of [-1,1])orb(17,k*w*.304,-.184+.271*h,.071,w*.113,.144*h,.011,0,.582);
        }
      }else if(p.prop==='shrimp'){
        // Curved body, pale belly, tail fan and a tiny chilli.
        for(let i=0;i<8;i++){
          const t=i/7,a=1.186-3.78*t,r=.097-.041*t;
          const x=.168*cos(a)-.024,y=.166*sin(a);
          orb(i%2?25:20,x,y,0,r*1.02,.092-.029*t,r,a,.811,18,13);
          orb(19,x-.024*cos(a),y-.026*sin(a),.041,r*.81,r*.768,.052,a,.867,14,9);
        }
        for(let d of [-1,1])orb(20,-.167,-.064+d*.049,.014,.043,.088,.026,-.456*d-.471,.573);
        orb(18,.08,.174,.09,.018,.019,.013,0,1);
        orb(17,.085,.182,.101,.005,.005,.004,0,1);
        orb(20,-.068,.058,.034,.072,.027,.021,.64,.676);
        orb(21,-.137,.029,.033,.039,.012,.012,.279,.746);
      }else if(p.prop==='love'){
        for(let k of [-1,1])orb(29,k*.09,0,0,.167,.281,.195,-k*.565,.896,24,17);
      }
    }
    generate(s,p,clear=false){
      const g=s.grip;
      this.g=g;this.pose=p;
      if((s.portrait||s.source==='album')&&s.motion==='long'&&g.strength<.054&&p.weight>.001){
        const side=s.side;
        this.g={zone:'cheek',mode:'stretch',side,x:.297*side,y:3.105,z:.338,strength:p.weight,dx:side*(.59-.27*cos(s.age*6.04)),dy:.132*sin(s.age*7.2),dz:.039,squeeze:0};
      }
      this.total=0;this.index=0;this.dirty=false;this.sections.length=0;
      const j=s.joints={},ref=s.projected={};
      this.tc=cos(p.twist);this.ts=sin(p.twist);this.sc=cos(p.spin);this.ss=sin(p.spin);this.lc=cos(p.lie);this.ls=sin(p.lie);this.rc=cos(p.roll);this.rs=sin(p.roll);
      const dense=this.dense=!s.reduced&&!p.partner&&!this.partnerMesh;
      const lean=this.skinSteps=s.reduced?76:dense?128:98,base=skinBasis(lean);
      let index=0,ox,oy,oz,ix,iy,iz,kx,ky,kz;
      const grip=this.g.strength>.001&&this.g.zone!=='hand'&&this.g.zone!=='foot';
      const h=.006+.212*max(0,p.open);
      this.grid(1,lean,lean,u=>{
        const x=base[index++],y=base[index++],rest=base[index++],c=base[index++];
        let z=rest+base[index++]*p.close+base[index++]*(.098*p.grin+p.jaw);
        if(c>0&&p.swallow&&y>2.142&&y<3.095){
          const wave=(y-2.939+.571*p.swallow)*10.8;
          z+=.068*sin(PI*p.swallow)*exp(-wave*wave-14*x*x)*c;
        }
        if(c>0&&y>2.64&&y<3.384){
          const dy=(y-3.109+.115*p.open)/h;
          const m=x/(p.mouth*(1.+.165*p.open*clamp(dy,-1,1))),m2=min(1,m*m);
          const my=(y-3.109-p.smile*(.028+.04*p.open)*(m2-.335)+.115*p.open-.012*p.pout*cos(4*m)-p.lip*clamp(m,-1,1))/h;
          const md=m*m+my*my;
          if(md<3.5){
            z+=(.008+.009*p.grin)*exp(-((md-1)**2)*1.66)*c;
            z-=.083*max(.036,p.open)*smooth(1.285,.097,md)*c;
          }
        }
        if(grip)this.point(x,y,z,x,y,z);
        else{
          if(!u){
            this.warp(0,y,0);ox=this.X;oy=this.Y;oz=this.Z;
            this.warp(1,y,0);ix=this.X-ox;iy=this.Y-oy;iz=this.Z-oz;
            this.warp(0,y,1);kx=this.X-ox;ky=this.Y-oy;kz=this.Z-oz;
          }
          this.vertex(ox+x*ix+z*kx,oy+x*iy+z*ky,oz+x*iz+z*kz,x,y,z);
        }
      },'skin');
      j.head=this.joint(0,3.501,.257);j.top=this.joint(0,3.539,.127);
      j.nose=this.joint(0,3.211,.46);const lip=3.109-.115*p.open;j.mouth=this.joint(0,lip,frontAt(0,lip)+.014);j.belly=this.joint(0,2.139,.749);
      j.sit=this.joint(0,1.007,.005);j.eye=this.joint(0,3.312,.385);
      this.item=null;
      if(p.prop&&p.propSize>.017)this.objectFrame(p,j);
      for(let i=0;i<2;i++){
        const d=i*2-1;
        const co=cos(.521),si=sin(.521)*d;
        const closed=max(p.close,p.wink*d);
        // Each eye is a shallow set-in globe. Closed lids widen into a graphic crescent.
        const eyecenter=[d*.203,3.309+.011*d,.339-.006*closed];
        this.ball(i?3:2,eyecenter,[.113+.009*closed,.1-.026*closed,.051-.022*closed],'eye',d,[co,0,-si,0,1,0,si,0,co],dense?52:30,dense?36:22);
        j['eye'+i]=this.joint(d*.204,3.312,.403);
        // A bead swells at the lid before sliding over the cheek. It lives
        // in the depth pass, so wiping fingers really occlude the water.
        if(p.tear>.011){
          const t=(s.age*1.917+i*.439)%1,birth=.109+.891*smooth(0,.26,t);
          const strength=p.tear*birth*smooth(1,.762,t);
          if(strength>.002){
            const dy=t*t*(.417+.188*strength),x=d*(.214+.058*t),y=3.221-dy;
            const z=frontAt(x,y)+.011+.042*smooth(.152,0,dy)+.02*strength;
            const r=.054*sqrt(strength);
            this.grid(32,14,13,(u,v,ss,cc)=>{
              const ring=sqrt(max(.0001,4.*v*(1-v)))*(1.27-.811*v);
              this.point(x+ss*ring*r,y+(v-.39)*r*(2.22+1.09*t),z+cc*ring*r*.77,ss*ring,v*2-1,cc*ring);
            });
          }
        }
        const foot=p.feet[i].slice();foot[0]*=d;
        // Weight the tug along the posed leg, not its local axis. A foot
        // pointed at the viewer or raised in a dance follows the same cursor.
        this.legDrag=d===g.side&&g.zone==='foot'&&g.strength>.001?g.strength*g.strength:0;
        const [fx,fy,fz]=foot,legHold=p.tuck,hipY=1.182-legHold;
        const kneeX=lerp(.407*d,fx,.305)+d*legHold*.345,
              kneeY=lerp(hipY,fy,.358)+legHold*.196+.092*smooth(.12,.865,fz),
              kneeZ=lerp(.209,fz,.521)+legHold*.518+.039;
        const legStart=this.total,legSeg=dense?50:30;
        this.limb(14,[
          [d*.354,hipY+.237,.02,.162],
          [d*.381,hipY+.062,.062,.244],
          [lerp(d*.404,kneeX,.536),lerp(hipY,kneeY,.461),lerp(.132,kneeZ,.563),.253],
          [kneeX,kneeY,kneeZ,.231],
          [lerp(kneeX,fx,.251),lerp(kneeY,fy,.277),lerp(kneeZ,fz,.247)-.006,.188],
          [lerp(kneeX,fx,.54),lerp(kneeY,fy,.576),lerp(kneeZ,fz,.56)-.006,.122],
          [lerp(kneeX,fx,.788),lerp(kneeY,fy,.733),lerp(kneeZ,fz,.774)-.003,.084],
          [lerp(kneeX,fx,.947),lerp(kneeY,fy,.813),lerp(kneeZ,fz,.928),.064],
          [lerp(kneeX,fx,.986),lerp(kneeY,fy,.876),lerp(kneeZ,fz,.986)+.007,.071],
          [fx,lerp(kneeY,fy,.942),fz+.017,.097],
          [fx,fy-.011,fz,.061]
        ],'foot',d,24,legSeg);
        this.joinSkin(d,24,legSeg,false);
        const angle=.682-.261*max(0,fz)-p.sole[i]*.356+p.toeTurn[i],ca=cos(angle),sa=sin(angle)*d;
        const pitch=p.sole[i]+smooth(.15,1.172,fz)*.212;
        const soleFrame=axes(foot,[ca,0,-sa],[-sa*sin(pitch),cos(pitch),-ca*sin(pitch)],[sa*cos(pitch),sin(pitch),ca*cos(pitch)]);
        const scale=p.boot[i],toeSpread=p.splay[i],step=p.flex[i],arch=1+.109*smooth(1.56,3.111,scale);
        // Each third of the heel starts as a common arch and splits
        // into its own rounded digit. The two interior walls close under
        // the web, so there is no flat cap spanning the toe gaps.
        const n=dense?26:16,m=dense?42:28,h=n/2,table=shoeBasis(shoeFoot,m);
        const a=soleFrame.x,b=soleFrame.y,c=soleFrame.z;
        const base=this.total;
        let width,height,lane,at,spread,row;
        for(let k=-1;k<=1;k++){
          row=0;
          this.grid(15,n,m,(u,v)=>{
            if(u===0)[lane,width,height,at,spread]=table[row++];
            const index=round(u*n)%n,lower=index<h;
            const t=(lower?index:n-1-index)/(h-1),s=(t-.5)*PI;
            const across=sin(s),crossing=cos(s),x0=(2*k+across)/3;
            const web=smooth(.265,.465,lane);
            const end=smooth(.51,.608,lane),tip=sqrt(max(0,1-end*end));
            const root=smooth(.466,.553,lane)*(.98+toeSpread*.96);
            const x=(2*k*(1+.118*root)+across*tip)*width*arch/3;
            const z=(lane-(.026*abs(k)+.009*k*d)*spread)*(1-.151*max(0,p.sole[i]));
            const side=k===0?1:k===d?.93:.963;
            const dome=lerp(sqrt(max(0,1-x0*x0)),crossing*side,web);
            const pad=lower?dome*(1.31-.31*dome):-dome;
            const y=at-height*pad+step*spread*(.089-.021*abs(k))-.004*spread*k*d;
            this.point(fx+(a[0]*x+b[0]*y+c[0]*z)*scale,fy+(a[1]*x+b[1]*y+c[1]*z)*scale,
              fz+(a[2]*x+b[2]*y+c[2]*z)*scale,x0,-pad,lane,false);
          },'foot',d);
        }
        // Adjacent dorsal/sole strips share their tangent through the arch.
        const data=this.data,stride=n+1,span=stride*(m+1);
        for(let k=0;k<2;k++)for(let r=0;r<=m;r++){
          const mix=smooth(.448,.324,table[r][0]);
          if(!mix)break;
          const origin=base+span*k+r*stride;
          for(let face=0;face<2;face++){
            const A=(origin+(face?h:h-1))*10,B=(origin+span+(face?n-1:0))*10;
            const j=face?-10:10;
            const dx=data[B+j]-data[A-j],dy=data[B+j+1]-data[A-j+1],dz=data[B+j+2]-data[A-j+2];
            const q=A+(r? -stride*10:0),l=A+stride*10;
            const ux=data[l]-data[q],uy=data[l+1]-data[q+1],uz=data[l+2]-data[q+2];
            const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;
            const inv=(face?-1:1)/length(vx,vy,vz);
            for(let off of [A,B]){
              data[off+3]=lerp(data[off+3],vx*inv,mix);
              data[off+4]=lerp(data[off+4],vy*inv,mix);
              data[off+5]=lerp(data[off+5],vz*inv,mix);
            }
            if(!face)data.copyWithin(B+n*10+3,B+3,B+6);
          }
        }
        this.ankleJoin(legStart,legSeg,base,n,m,table);
        j['foot'+i]=this.joint(...soleFrame.at(0,.014,.15*scale),false);
        this.legDrag=0;
      }
      // Resolve planted palms against the body and feet in their current
      // pose, before the final support calculation. A palm doesn't lift the feet.
      if(p.groundPalm[0]>.001||p.groundPalm[1]>.001){
        this.ground=Infinity;
        for(let t=1;t<this.total*10;t+=10)this.ground=min(this.ground,this.data[t]);
      }
      for(let i=0;i<2;i++){
        const start=this.total;
        this.upperLimb(i,2*i-1,p,s,j);
        // The soft edge of the palm flattens across the point of impact.
        if(p.groundPalm[i]>.002){
          const y=this.ground;
          for(let v=start*10+1;v<this.total*10;v+=10){
            const gap=this.data[v]-y;
            if(gap<.021)this.data[v]=y+.021*exp((gap-.021)/.021);
          }
        }
      }
      this.prop(p);
      if(p.tongue>.004){
        const v=p.tongue,bend=p.tongueX;
        // Flat tongue with a soft centre groove and a rolling, rounded end.
        // Its root follows lip height as the jaw opens and closes.
        this.grid(16,21,22,(u,t,ss,cc)=>{
          const round=sqrt(max(.00025,1-pow(t,7)));
          const reach=.105*t+.18*t*v;
          const x=bend*(.3*t+.7*t*t)+ss*round*(.058+.037*v)*(.694+.357*sin(2.17*t));
          const y=3.092-.088*p.open+(.024-.108*v)*t+.022*sin(t*PI)
            -.034*cc*round*(1.07-.34*t)-.006*max(0,-cc)*exp(-ss*ss*45);
          this.point(x,y,.431+reach,ss,t,-cc,true);
        },'tongue',1);
      }
      // Fit each stance to the floor. This keeps the loaded foot planted even as
      // the hips dip, and transfers the weight to the back for the full body roll.
      let bottom=Infinity;
      for(let i=1;i<this.total*10;i+=10)bottom=min(bottom,this.data[i]);
      let adjust=p.lift+.012-bottom;
      if(s.motion==='long'&&g.pin&&!s.portrait&&g.strength>.001){
        adjust=lerp(adjust,max(adjust,g.pin.ground),g.active?1:g.strength*g.strength);
      }
      for(let i=1;i<this.total*10;i+=10)this.data[i]+=adjust;
      for(const key in j){j[key][1]+=adjust;ref[key]=s.camera.project(j[key])}
      s.groundY=adjust;s.bodyPose=p;
      j.chin=this.joint(0,2.913,.411);j.chin[1]+=adjust;ref.chin=s.camera.project(j.chin);
      j.chest=this.joint(0,2.431,.589);j.chest[1]+=adjust;ref.chest=s.camera.project(j.chest);
      j.gut=this.joint(0,1.476,.832);j.gut[1]+=adjust;ref.gut=s.camera.project(j.gut);

    }
    draw(s,p,clear=false,tile=null){
      this.generate(s,p,clear);
      const gl=this.gl;
      if(!gl||gl.isContextLost()){Pond.drawFlat?.(this,s,p,clear);return}
      const c=s.camera,u=this.uniforms,j=s.joints;
      if(tile){
        const bottom=this.target.height-tile.y-tile.sz;
        gl.viewport(tile.x,bottom,tile.sz,tile.sz);
        gl.enable(gl.SCISSOR_TEST);gl.scissor(tile.x,bottom,tile.sz,tile.sz);
      }else{gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,this.target.width,this.target.height)}
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data.subarray(0,this.total*10));
      if(this.dirty)gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,this.idx.subarray(0,this.index));
      gl.uniform3fv(u.Right,c.right);gl.uniform3fv(u.Up,c.up);gl.uniform3fv(u.Front,c.forward);
      gl.uniform4f(u.Screen,2*c.unit/s.w,2*c.unit/s.h,2*c.cx/s.w-1,1-2*c.cy/s.h);
      gl.uniform2f(u.Lens,c.aim,c.depth);
      gl.uniform4f(u.Face,p.mouth,p.open,p.smile,p.pout);gl.uniform4f(u.Mood,p.squint,p.blush,p.tear,p.brow);
      gl.uniform4f(u.Look,p.gazeX,p.gazeY,p.pupil,p.lip);
      gl.uniform4f(u.Blink,max(p.close,-p.wink),max(p.close,p.wink),p.wink,p.grin);
      gl.uniform4f(u.Glow,p.grin,p.close,this.foldLeft,this.foldRight);
      gl.uniform1f(u.Night,s.night?1:0);gl.uniform1f(u.Lift,p.lift);gl.uniform1f(u.Clock,s.t);
      gl.uniform3fv(u.LW,j.wrist0);gl.uniform3fv(u.RW,j.wrist1);
      gl.uniform3fv(u.LB,j.bicep0);gl.uniform3fv(u.RB,j.bicep1);
      gl.uniform3fv(u.LE,j.elbow0);gl.uniform3fv(u.RE,j.elbow1);gl.uniform3fv(u.LH,j.hand0);gl.uniform3fv(u.RH,j.hand1);gl.uniform3fv(u.LF,j.foot0);gl.uniform3fv(u.RF,j.foot1);
      gl.drawElements(gl.TRIANGLES,this.index,gl.UNSIGNED_SHORT,0);
    }
    pick(s,x,y,skipProp=false){
      // Exact screen-triangle hit and perspective-correct barycentric rest-space handle.
      const {camera:c}=s,d=this.data,h=this.screen,idx=this.idx;
      const a=c.right,b=c.up,f=c.forward;
      for(let i=0;i<this.total;i++){
        const j=i*10,xx=d[j],yy=d[j+1]-c.aim,zz=d[j+2],v=i*3;
        const z=xx*f[0]+yy*f[1]+zz*f[2],r=c.depth/(c.depth-z);
        h[v]=c.cx+(xx*a[0]+yy*a[1]+zz*a[2])*r*c.unit;
        h[v+1]=c.cy-(xx*b[0]+yy*b[1]+zz*b[2])*r*c.unit;
        h[v+2]=r;
      }
      let zBest=0,best=null;
      for(const section of this.sections){
        if(!section.zone||(skipProp&&section.zone==='prop'))continue;
        for(let k=section.offset;k<section.end;k+=3){
          let A=idx[k]*3,B=idx[k+1]*3,C=idx[k+2]*3;
          let u=h[B]-h[A],v=h[B+1]-h[A+1],q=h[C]-h[A],w=h[C+1]-h[A+1],r=x-h[A],e=y-h[A+1];
          let det=u*w-v*q;if(abs(det)<.00001)continue;
          let b=(r*w-e*q)/det;if(b<0||b>1)continue;
          let c=(e*u-r*v)/det;if(c<0||b+c>1)continue;
          let a=1-b-c;
          a*=h[A+2];b*=h[B+2];c*=h[C+2];let z=a+b+c;if(z<zBest)continue;
          zBest=z;
          const from=j=>(a*d[idx[k]*10+j]+b*d[idx[k+1]*10+j]+c*d[idx[k+2]*10+j])/z;
          let lx=from(6),ly=from(7),lz=from(8),zone=section.zone,side=section.side||(lx<0?-1:1);
          if(zone==='skin'){
            const q=s.bodyPose,insideMouth=lz>.184&&abs(lx)<max(.124,q.mouth*1.038)&&abs(ly-3.109+.115*q.open)<.052+.201*q.open;
            zone=lz<-.298?'back':insideMouth?'mouth':ly>3.357?'head':ly>3.027?(abs(lx)<.129?(ly>3.165?'nose':'mouth'):'cheek'):ly>2.698?'chin':ly>2.35?'chest':ly<1.636?'gut':'belly';
          }else if(zone==='eye'){
            let lin=lx;lx=.204*side+.093*lin+.032*side*lz;ly=3.312+.1*ly;lz=.355-.063*side*lin+.048*lz;
          }
          best={zone,side,x:lx,y:ly,z:lz,d:s.camera.depth*(1-1/z)};
        }
      }
      return best;
    }
  }
  Pond.Stage=Stage;
})();
