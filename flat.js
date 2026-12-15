'use strict';
(()=>{
  // Portable shaded mesh for browsers without WebGL. Keep the actual mesh,
  // camera, tongue, accessories, appearance, joints and replay, not a sprite.
  const {min,max,abs,atan2,cos,sin,sqrt,round,exp,lerp,smooth,clamp}=Pond;
  const {ceil,floor}=Math;
  const sq=x=>x*x;
  const rgb=(r,g,b)=>(min(255,r)<<16)|(min(255,g)<<8)|min(255,b);
  const mix=(a,b,t)=>rgb(lerp(a>>16,b>>16,t),lerp((a>>8)&255,(b>>8)&255,t),lerp(a&255,b&255,t));
  const dim=(c,t)=>rgb((c>>16)*t,((c>>8)&255)*t,(c&255)*t);
  const props=[0xe25a60,0xfffcf5,0x391c16,0xf2ba85,0xe71d3d,0x377b3d,0x282c32,0x163048,0x79c5f6,0xdd762d,0xf9af3d,0xdca76b,0xa6e4e8,0xf63a4d,0xcfc7b9];
  // The rounded belly and arms have enough rings to shade at vertices.
  // The pupils, eyelids and lip line, however, move across the rings;
  // shade these in continuous surface coordinates, not at the vertices.
  function eye(side,x,y,z,p){
    let a=abs(x),closed=max(p.close,p.wink*side),g=p.grin,b=p.brow*x*side;
    let arc=lerp(-.034+.156*x*x,.166-.473*x*x,g)+.24*b;
    let top=lerp(1.073-1.053*p.squint-.092*x*x*p.squint+.129*b,arc,closed);
    let bot=lerp(-1.01+.113*p.squint,arc,closed),gap=min(top-y,y-bot);
    let show=smooth(-.04,.04,gap)*smooth(.077,.281,z)*(1-smooth(.89,.981,closed));
    let lid=smooth(.47,.87,closed)*smooth(.015,.42,z);
    let r=(.109+.08*g)*(1-.72*smooth(.36,.93,a));
    lid*=1-smooth(r-.023,r+.022,sqrt(sq(max(0,a-.812))+sq(y-arc)));
    lid+=smooth(.063,.023,abs(y-top))*smooth(.38,.56,z)*smooth(.21,.57,p.squint);
    let c=dim(0xffd65b,1-.11*smooth(.063,.027,abs(y-arc-.161+.049*x*x))*(1-smooth(.409,.872,a))*closed);
    if(show>.001){
      let u=(x-.126*p.gazeX+.042*side)/.967,v=(y-.212*p.gazeY+.039)/.966,rr=sqrt(u*u+v*v);
      let optic=0xffe7a1;
      if(rr<1.041){
        let angle=atan2(v,u),speck=.5+.26*sin(37*angle+3.1*rr)+.15*cos(15*angle+rr*6)+.089*sin(53*angle+2.1*rr);
        let iris=mix(0x488d50,0xcdd6a6,clamp(.498+.054*speck-.685*v));
        iris=mix(iris,0xfffacd,.823*smooth(.843,.993,rr));
        iris=mix(iris,0x254d24,.132*(1-smooth(.457,.719,rr)));
        let pupil=mix(0x040604,0x010101,smooth(-.68,.39,v)),radius=.571*p.pupil;
        let glass=mix(iris,pupil,smooth(radius+.027,radius-.027,sqrt(sq((u-.37*p.gazeX+.075*side)*1.086)+sq(v*.976))));
        let dots=smooth(.011,.0015,sq(u+.227)+sq(v-.299))+smooth(.003,.0001,sq(u+.089)+sq(v-.18));
        let glaze=.167*exp(-sq((v-.687-.192*u)*4.683))*smooth(.82,.341,abs(u));
        glass=mix(glass,0xfffef1,clamp(dots*.068+.564*glaze+.17*exp(-sq((u-.49)*3.849)-sq((v-.593)*10.2))));
        optic=mix(optic,dim(glass,1-.074*smooth(.837,1,rr)),smooth(1.036,.977,rr));
      }
      c=mix(c,dim(optic,.854+.146*smooth(0,.24,gap)),show);
    }
    return mix(c,0x1e0a04,clamp(lid));
  }
  function lip(x,y,p,base,aa){
    let a=abs(x),o=max(0,p.open),h=.0046+.209*o;
    const blush=sq((a-.239)/.086)+sq((y-3.105)/.048);
    if(blush<1.35)base=mix(base,0xf87a4b,smooth(1.16,.32,sqrt(blush))*(.055+.278*smooth(.42,.99,p.blush))*(1-p.grin));
    if(a>p.mouth*1.219+.019||abs(y-3.109+.115*o)>h+.11)return base;
    let u=x/(p.mouth*(1+.165*o*clamp((y-3.109+.115*o)/h,-1,1))),f=abs(u),uu=min(1,u*u);
    let cy=3.109+p.smile*(.028+.04*o)*(uu-.335)-.115*o+.012*p.pout*cos(4*min(1,f))+p.lip*clamp(u,-1,1);
    let v=(y-cy)/h,rr=sqrt(u*u+v*v),d=sqrt(sq(max(0,a-p.mouth))+sq(y-cy));
    if(d<.09&&f<1.098)base=dim(base,1-.124*exp(-sq(d/(.031+.042*o)))*smooth(1.097,.893,f));
    let edge=max(smooth(1.04,.972,rr),smooth(.005+.0026*o+aa,.005+.0026*o-aa,d));
    edge*=1-smooth(.712,1.026,f)*smooth(.16,.027,o);
    if(edge<.001)return base;
    let col=mix(0x351a16,0x30120c,smooth(.14,.36,o));
    if(o>.024&&rr<1.004){
      let line=abs(u*3.17-floor(u*3.17)-.5),rise=.579+.202*uu+.408*line*line*line;
      let upper=smooth(rise-.038,rise+.045,v)*smooth(.14,.49,o);
      let bottom=smooth(-.424,-.619,v)*smooth(.733,.484,f)*smooth(.085,.05,abs(rr-.824-.031*line))*smooth(.14,.36,o);
      let mouth=dim(mix(0x0f0708,0x33130f,clamp(.45-.56*v)),1-.34*smooth(.54,1,rr));
      if(sq((u+.042)/.66)+sq((v+.918)/.328)<1)mouth=0x7b372d;
      let light=1-.24*smooth(.37,1,f)-.293*smooth(.71,1.02,v)-.1*sq(8*line*line*line);
      mouth=mix(mouth,dim(0xfffaeb,light),upper);
      mouth=mix(mouth,dim(0xf7ead7,.91+.09*line),bottom);
      col=mix(col,mouth,smooth(1,.935,rr)*smooth(.024,.083,o));
    }
    return mix(base,col,edge);
  }
  function lobe(x,y,z,a,b,r,t){
    x-=a[0];y-=a[1];z-=a[2];
    let ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2];
    let k=clamp((x*ax+y*ay+z*az)/max(.001,ax*ax+ay*ay+az*az));
    let dr=sq(x-k*ax)+sq(y-k*ay)+sq(z-k*az);
    return dr>.12?0:smooth(.11,-.019,sqrt(dr)-lerp(r,t,k));
  }
  function shadow(x,y,z,e,w,h){
    const d=sq(x-h[0])+sq(y-h[1])+sq(z-h[2]);
    if(d>.902&&sq(x-w[0])+sq(y-w[1])+sq(z-w[2])>.696)return 1;
    const arm=max(lobe(x,y+.033,z+.025,e,w,.152,.172),lobe(x,y+.033,z+.025,w,h,.172,.122));
    return (d>.16?1:.915+.085*smooth(.059,.399,sqrt(d)))*(1-.145*arm);
  }
  function cream(x,y,z){
    if(z<=0||abs(y-2.024)>.571)return 0;
    let t=y-2.024,a=abs(x)/(.758-.202*t),b=abs(t)/.547;
    let edge=Math.pow(a,2.07)+Math.pow(b,1.938-.51*t);
    return smooth(1.024,.961,edge)*smooth(.02,.206,z);

  }
  function vertices(stage,s,p,ratio){
    const {camera:c,joints:main,night}=s,a=c.right,b=c.up,f=c.forward;
    const d=stage.data,r=stage.proj,coats=stage.cream;
    const lx=night?.626:-.505,ly=night?.593:.706,lz=night?.507:.497;
    let hx=f[0]+lx,hy=f[1]+ly,hz=f[2]+lz,H=1/sqrt(hx*hx+hy*hy+hz*hz+.0001);hx*=H;hy*=H;hz*=H;
    let hxSkin=f[0]+.747,hySkin=f[1]+.439,hzSkin=f[2]-.501,S=1/sqrt(hxSkin**2+hySkin**2+hzSkin**2+.0001);hxSkin*=S;hySkin*=S;hzSkin*=S; const firstGuest=stage.hasPartner?stage.principal.total:Infinity;
    for(let i=0;i<stage.total;i++){
      const u=i*10,k=i*6,X=d[u],Y=d[u+1]-c.aim,Z=d[u+2],v=X*f[0]+Y*f[1]+Z*f[2],mul=c.depth/(c.depth-v);
      r[k]=(c.cx+(X*a[0]+Y*a[1]+Z*a[2])*mul*c.unit)*ratio-.5;
      r[k+1]=(c.cy-(X*b[0]+Y*b[1]+Z*b[2])*mul*c.unit)*ratio-.5;r[k+2]=mul;
      let nx=d[u+3],ny=d[u+4],nz=d[u+5];
      let x=d[u+6],y=d[u+7],z=d[u+8],m=d[u+9];
      let h=clamp(nx*hx+ny*hy+nz*hz),spec=.038,edge=.053,ao=1,col;
      let rim=1-clamp(nx*f[0]+ny*f[1]+nz*f[2]);rim*=rim*rim;
      if(m===1){
        let glow=smooth(.92,3.01,y);
        col=mix(0xf3b549,0xfed662,glow);
        let ax=abs(x),pale=coats[i]=cream(x,y,z);
        if(pale>0)col=mix(col,mix(0xe0be7a,0xf7e5b1,glow),pale);
        if(y>2.756&&z>.142){
          let d2=sq(ax-.204)+sq(y-3.312)+sq(z-.352);
          if(d2<.021)ao*=1-.146*smooth(.126,.083,sqrt(d2))*(1-.9*p.close);
          if(y<3.195)ao*=1-.049*exp(-sq((y-2.995)*11))*smooth(.3,.083,ax);
        }
        const j=i<firstGuest?main:stage.partnerJoints;
        ao*=shadow(X,d[u+1],Z,j.elbow0,j.wrist0,j.hand0)*shadow(X,d[u+1],Z,j.elbow1,j.wrist1,j.hand1);
        if(ax>.22&&abs(z)<.664){
          const inside=x<0?stage.foldLeft:stage.foldRight;
          const shoulder=x<0?j.bicep0:j.bicep1,el=x<0?j.elbow0:j.elbow1;
          const vx=el[0]-shoulder[0],vy=el[1]-shoulder[1],vz=el[2]-shoulder[2];
          const rx=X-shoulder[0],ry=d[u+1]-shoulder[1],rz=Z-shoulder[2];
          const t=clamp((rx*vx+ry*vy+rz*vz)/max(.001,vx*vx+vy*vy+vz*vz));
          const gap=max(0,sqrt(sq(rx-t*vx)+sq(ry-t*vy)+sq(rz-t*vz))-.221);
          const crook=inside*smooth(.057,.265,z)*smooth(2.083,2.177,y)*smooth(2.595,2.392,y);
          ao*=1-crook*(.315*exp(-sq(gap*86))+.14*exp(-sq(gap*26))+.062*exp(-sq(gap*7)));
          ao*=1-.057*exp(-sq((ax-.631)*7)-sq((y-2.289)*5))*smooth(.62,.2,abs(z));
          ao*=1-.104*exp(-sq((ax-.674)*12)-sq((y-2.02)*1.96)-sq((z+.038)*2.4));
        }
        ao*=.91+.09*smooth(.925,1.43,y);
        spec=.028;edge=.101;
      }else if(m===2||m===3){
        col=0xffffff;edge=.026;spec=.032;
      }else if(m===5||m===6||m===7||m===14||m===15||m===31){
        col=mix(0x4b3109,0x977436,clamp(ny*.343+.616));
        if(m===7||m===14){
          let mixin=clamp(x)*(1-smooth(.29,.37,y));
          let skin=m===7?mix(0xffd75a,0xf9c03d,smooth(0,.67,y)):mix(0xf5bc42,0xca721b,smooth(.28,.94,y));
          skin=mix(skin,mix(0xf3b549,0xfed662,smooth(.92,3.01,z)),mixin);
          col=mix(skin,col,m===7?smooth(.786,1.043,y):.29*smooth(.482,.862,y));
          ao=.945+.055*smooth(.011,.36,y);
          if(m===14){ao*=.819+.181*smooth(.047,.389,y);col=mix(col,0xb06f22,smooth(.374,.646,y))}
          ao=lerp(ao,m===7?1-.124*exp(-sq((z-2.289)*5)):.91+.09*smooth(.925,1.43,z),mixin);
        }else if(m===15||m===31){
          let heel=smooth(.37,.033,z),sole=smooth(-.089,-.746,y),gap=abs(abs(x)-1/3);
          let pad=smooth(.317,.511,z)+.8*smooth(.16,.04,abs(z+.024)),crease=smooth(.338,.469,z)*(1-smooth(.534,.61,z));
          col=mix(mix(0x8d6d30,0xbc7220,.791*heel),mix(0x533a1d,0x966e3c,pad),sole);
          ao=1-crease*(.839*exp(-sq(gap*34))+.113*exp(-sq(gap*12)));
          ao*=1-.098*smooth(.77,.99,abs(x))*(1-crease);ao*=1-.09*exp(-sq((z-.352)*66))*sole;
        }else{
          ao*=.984+.016*smooth(-.11,.117,z);
          col=mix(col,0xf9c03d,smooth(1.08,.743,1+z));
          if(m===6){
            let fold=.03*exp(-sq((y-.332)*37))+.023*exp(-sq((y-.56)*49))+.151*smooth(.51,.973,-ny);
            ao*=.973+.027*smooth(.018,.494,y)-fold*smooth(.213,.838,abs(x));
            ao*=1-.763*smooth(.554,.907,x)*smooth(.112,.407,y)*(1-smooth(.651,.862,y));
            col=mix(col,0x967238,.23*smooth(.671,.889,y));spec=.021;
          }
        }
        ao*=.765+.235*smooth(.036,.18,d[u+1]-p.lift);
      }else{
        col=props[m-16]||0xffdf7b;spec=.103;
        if(m===32)col=mix(0x70c9ec,0xdcf6ff,smooth(-.66,.63,y));
        else if(m===16)col=mix(0xa32820,0xf76f6c,clamp(.38*y+.286*z+.34));
        else if(m===20)col=mix(0xa60b1e,0xf81f40,clamp(y*.42+.53));
        else if(m===23){spec=.382;edge=.243}
        else if(m===24){col=mix(0x469dd3,0xddf8ff,clamp(.264+ny*.291+rim));spec=.276}
        else if(m===29)col=mix(0xe81c36,0xff4b57,clamp(.529+.42*ny));
      }
      const skin=m<16||m===31;
      let nr=col>>16,ng=(col>>8)&255,nb=col&255,light=nx*lx+ny*ly+nz*lz;
      if(m===14){
        const fall=smooth(.056,-.442,X)*(1-clamp(x)*smooth(.37,.29,y));
        nr*=1-.176*fall;ng*=1-.338*fall;nb*=1-.652*fall;
      }
      let h2=h*h,h4=h2*h2,h8=h4*h4,gloss=h8*h8*spec*255*ao,border=edge*rim*255*(.15+.85*clamp(.4+ny));
      if(night){
        let t=smooth(-1,.97,light),bounce=clamp(.72*nz-.43*ny);
        nr=nr*(.396+.556*t)+58.65*bounce;ng=ng*(.424+.511*t)+40.3*bounce;nb=nb*(.671+.248*t)+16.32*bounce;
      }else{
        if(skin){
          light=nx*.747+ny*.439-nz*.501;
          h=clamp(nx*hxSkin+ny*hySkin+nz*hzSkin);
          h2=h*h;h4=h2*h2;h8=h4*h4;gloss=h8*h8*spec*255*ao;
        }
        let t=smooth(-.83,.77,light+.11*ny),sky=clamp(ny*.66+.27),bounce=clamp(-ny);
        if(skin){
          nr=nr*(.886+.122*t+.023*sky)+12*bounce;
          ng=ng*(.797+.217*t+.028*sky)+10*bounce;
          nb=nb*(.717+.334*t+.038*sky)+4.34*bounce;
        }else{
          nr=nr*(.754+.226*t+.023*sky)+12*bounce;
          ng=ng*(.663+.317*t+.028*sky)+10*bounce;
          nb=nb*(.65+.316*t+.038*sky)+4.34*bounce;
        }
      }
      r[k+3]=nr*ao+gloss+border*.935;
      r[k+4]=ng*ao+gloss*.98+border*.979;
      r[k+5]=nb*ao+gloss*.852+border*.867;
    }
  }
  // Resolve only the silhouette. Coverage follows the *depth mask*, so
  // tiny highlights, teeth, knuckles and eyelid lines keep their contrast.
  // Use a single row halo and borrow edge colour only from occupied pixels.
  function feather(z,A,w,h){
    for(let y=1;y<h-1;y++){
      const end=(y+1)*w-1;
      for(let i=y*w+1;i<end;i++){
        const c=!!z[i];
        if(c===!!z[i-1]&&c===!!z[i+1]&&c===!!z[i-w]&&c===!!z[i+w])continue;
        const left=+!!z[i-1],right=+!!z[i+1],up=+!!z[i-w],down=+!!z[i+w];
        const axial=left+right+up+down;
        const corner=+!!z[i-w-1]+!!z[i-w+1]+!!z[i+w-1]+!!z[i+w+1];
        const a=4*i;
        if(c){
          // A straight edge stays nearly solid. More softness where a
          // tangent changes direction, not across a whole coloured patch.
          const loss=(4-axial)*18+(4-corner)*8+(axial===2?21:0);
          A[a+3]=255-loss;
        }else{
          const n=i+(left?-1:right?1:up?-w:w),b=4*n;
          A[a]=A[b];A[a+1]=A[b+1];A[a+2]=A[b+2];
          A[a+3]=axial*18+corner*8+(axial===2?21:0);
        }
      }
    }
  }
  function drawFlat(stage,s,p,clear){
    let dst=stage.flat;
    if(!dst){
      dst=stage.flat=document.createElement('canvas');dst.id='software';dst.setAttribute('aria-hidden','true');
      stage.ctx=dst.getContext('2d',{willReadFrequently:true});
      stage.target.before(dst);
      stage.proj=new Float32Array(63000*6);stage.cream=new Float32Array(63000);
    }
    dst.hidden=false;
    // The large still is rendered from its vertices at export resolution,
    // even on a phone using a smaller interactive surface.
    const ratio=stage.forCapture?(s.w>768?1.27:1.22):
      min(1.568,1440/max(s.w,s.h),sqrt(1280000/(s.w*s.h)));
    const W=max(1,round(s.w*ratio)),H=max(1,round(s.h*ratio));
    if(dst.width!==W||dst.height!==H||!stage.img){
      dst.width=W;dst.height=H;stage.img=stage.ctx.createImageData(W,H);stage.z=new Float32Array(W*H);
    }
    const {data:d,idx,proj:r,z:depth,img,cream:coats}=stage,A=img.data;
    A.fill(0);depth.fill(0);
    vertices(stage,s,p,ratio);
    const aa=min(.013,.68/(s.camera.unit*ratio));
    for(let i=0;i<stage.index;i+=3){
      const ai=idx[i],bi=idx[i+1],ci=idx[i+2],a=ai*6,b=bi*6,c=ci*6;
      const ax=r[a],ay=r[a+1],bx=r[b],by=r[b+1],cx=r[c],cy=r[c+1];
      const minx=max(0,ceil(min(ax,bx,cx))),maxx=min(W-1,floor(max(ax,bx,cx)));
      const miny=max(0,ceil(min(ay,by,cy))),maxy=min(H-1,floor(max(ay,by,cy)));
      if(minx>maxx||miny>maxy)continue;
      const dx=bx-ax,dy=by-ay,ux=cx-ax,uy=cy-ay,den=dx*uy-dy*ux;
      if(abs(den)<.001)continue;
      const dq=uy/den,dt=-dy/den;
      const h=ai*10+6,k=bi*10+6,l=ci*10+6,m=d[h+3];
      const detail=m===1&&max(d[h+1],d[k+1],d[l+1])>2.756&&max(d[h+2],d[k+2],d[l+2])>.142;
      const eyes=m===2||m===3;
      const patch=m===1&&max(coats[ai],coats[bi],coats[ci])-min(coats[ai],coats[bi],coats[ci])>.018;
      for(let y=miny;y<=maxy;y++){
        let q=(minx-ax)*dq-(y-ay)*ux/den,t=(y-ay)*dx/den+(minx-ax)*dt;
        for(let x=minx,J=y*W+x;x<=maxx;x++,J++,q+=dq,t+=dt){
          if(q<-.0001||t<-.0001||q+t>1.0001)continue;
          let u=1-q-t,v=u*r[a+2]+q*r[b+2]+t*r[c+2];if(v<depth[J])continue;
          depth[J]=v;
          let R=u*r[a+3]+q*r[b+3]+t*r[c+3],G=u*r[a+4]+q*r[b+4]+t*r[c+4],B=u*r[a+5]+q*r[b+5]+t*r[c+5];
          if(detail||eyes||patch||m===32){
            let px=u*d[h]+q*d[k]+t*d[l],py=u*d[h+1]+q*d[k+1]+t*d[l+1],pz=u*d[h+2]+q*d[k+2]+t*d[l+2];
            if(patch){
              const adj=cream(px,py,pz)-(u*coats[ai]+q*coats[bi]+t*coats[ci]);
              R-=adj*(28-5*py);G+=adj*14;B+=adj*min(99,B*.915);
            }else if(eyes){
              let color=eye(m===2?-1:1,px,py,pz,p);
              let unlit=(1-max(p.close,p.wink*(m===2?-1:1)))*.76*smooth(.09,.32,pz);
              R=(color>>16)*lerp(R/255,1,unlit);G=((color>>8)&255)*lerp(G/255,1,unlit);B=(color&255)*lerp(B/255,1,unlit);
            }else if(detail&&pz>.142&&py>2.756){
              let color=lip(px,py,p,rgb(R,G,B),aa);
              R=color>>16;G=(color>>8)&255;B=color&255;
            }else if(m===32&&sq(px+.265)+sq(py+.036)<.051){R=237;G=253;B=255}
          }
          let o=J*4;A[o]=R;A[o+1]=G;A[o+2]=B;A[o+3]=255;
        }
      }
    }
    if(W>=190&&H>=190)feather(depth,A,W,H);
    stage.ctx.putImageData(img,0,0);
  }
  Pond.drawFlat=drawFlat;
})();
