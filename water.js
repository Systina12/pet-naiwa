'use strict';
(()=>{
  const {clamp,max,min,abs,sqrt}=Pond;
  const paper=dark=>dark?'#262527':'#f9f9f8';
  function pond(ctx,w,h,dark){ctx.fillStyle=paper(dark);ctx.fillRect(0,0,w,h)}
  function oval(ctx,x,y,w,h,color){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
  }

  // Measure the actual deformed soles, palms and body where they approach
  // the ground. Each patch carries its two horizontal moments and tilt.
  // This works identically as an ankle turns, a webbed foot curls over, or
  // the whole character falls on its side. No extra WebGL pass or texture.
  function contactShade(s,stage){
    if(stage.hasPartner){
      const guest={reduced:s.reduced,shade:s.partnerShade};
      s.partnerShade=contactPatches(guest,stage.partnerStage);
      return contactPatches(s,stage.principal);
    }
    s.partnerShade=null;return contactPatches(s,stage);
  }
  function contactPatches(s,stage){
    const a=stage.data,parts=stage.sections,sh=s.shade||(s.shade=new Float64Array(25*7));
    sh.fill(0);
    for(let j=0;j<25;j++)sh[7*j+6]=9;
    const add=(at,x,y,z,w)=>{
      sh[at]+=w;sh[at+1]+=w*x;sh[at+2]+=w*z;sh[at+3]+=w*x*x;
      sh[at+4]+=w*x*z;sh[at+5]+=w*z*z;sh[at+6]=min(sh[at+6],y);
    };
    let toe=10;
    for(let j=0;j<parts.length;j++){
      const {zone,mat,side,start}=parts[j],last=(parts[j+1]?.start||stage.total)*10;
      let group,step=5,limit=.38;
      const right=side===1?1:0;
      if(zone==='skin'){group=1;step=s.reduced?8:16;limit=.56}
      else if(zone==='belly'&&(mat===27||mat===1)){group=1;step=7;limit=.42}
      else if(zone==='foot'){
        if(mat===31){group=toe++;limit=.24}
        else if(mat===15){group=2+right;limit=.65}
        else{group=4+right;step=9;limit=.31}
      }else if(zone==='hand'){
        if(mat===7){group=6+right;step=8}
        else if(mat===5){group=8+right}
        else{group=16+right;limit=.217}
      }else if(zone==='prop'){group=18;step=8;limit=.202}
      else if(zone==='head'&&(mat===1||mat===28)){group=19;step=4;limit=.281}
      else if(zone==='cloth'){group=20;step=3;limit=.236}
      else continue;
      for(let i=start*10;i<last;i+=step*10){
        const y=a[i+1];
        if(!j)add(0,a[i],y,a[i+2],1/(.72+y*y));
        if(y<limit){
          const w=(limit-y)/limit;
          if(group===20){
            // Interpolating the contact patches prevents an animated seam
            // from changing its shadow abruptly as it slips over a knee.
            const t=clamp(2+a[i]*1.609,0,3.9999),k=t|0,b=t-k;
            add(7*(group+k),a[i],y,a[i+2],w*w*(1-b));
            add(7*(group+k+1),a[i],y,a[i+2],w*w*b);
          }else add(7*group,a[i],y,a[i+2],w*w);
        }
      }
    }
    return sh;
  }
  function surface(s,ctx,stage){
    const cam=s.camera,q=s.unit,sh=stage?contactShade(s,stage):s.shade;
    ctx.clearRect(0,0,s.w,s.h);
    if(!sh)return;
    if(s.partnerShade)inkShadow(s,ctx,cam,q,s.partnerShade);
    inkShadow(s,ctx,cam,q,sh);
  }
  function inkShadow(s,ctx,cam,q,sh){
    const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,s.night?'rgba(4,2,1,.77)':'rgba(64,43,25,.418)');
    shadow.addColorStop(.41,s.night?'rgba(4,2,1,.374)':'rgba(64,43,25,.191)');
    shadow.addColorStop(.744,s.night?'rgba(4,2,1,.114)':'rgba(64,43,25,.052)');
    shadow.addColorStop(1,'rgba(57,36,20,0)');
    const u=cam.right,v=cam.up,z=cam.forward,yaw=abs(z[1]);
    for(let j=0;j<25;j++){
      const k=7*j,w=sh[k],h=sh[k+6];
      if(w<.005)continue;
      const x=sh[k+1]/w,t=sh[k+2]/w;
      const xx=max(0,sh[k+3]/w-x*x),xz=sh[k+4]/w-x*t,zz=max(0,sh[k+5]/w-t*t);
      const sole=j===2||j===3,small=j>9,bulk=j===1,legs=j===4||j===5;
      const b=j>=19?.107:j===18?.066:j===0?.341:bulk?.136:sole?.086:small?.034:legs?.112:.064;
      const height=j===0?max(0,h-.899):h;
      const strength=j>=20?.316*min(1,w*.256):j===19?.523:j===18?.451:j===0?.348:sole?.761:small?.378:legs?.242:bulk?.654:.61;
      const alpha=strength/(1+height*height*(small?142:bulk?21:sole?19:j===0?1.305:52));
      if(alpha<.01)continue;
      const pt=cam.project(x+(j===0?.113:.04*height),.007,t-(j===0?.057:.036*height));
      const ax=(pt.x-cam.cx)/(q*cam.depth),ay=(pt.y-cam.cy)/(q*cam.depth);
      const a=u[0]+z[0]*ax,c=u[2]+z[2]*ax,d=-v[0]+z[0]*ay,e=-v[2]+z[2]*ay;
      const blur=b+height*(j===0?.213:.281);
      const ux=blur*blur,uy=(blur*(.224+.862*yaw)+.016)**2;
      const q2=j===0?3.948:small?5.326:6.975;
      const A=q2*(a*a*xx+2*a*c*xz+c*c*zz)+ux;
      const B=q2*(a*d*xx+(a*e+d*c)*xz+c*e*zz);
      const C=q2*(d*d*xx+2*d*e*xz+e*e*zz)+uy;
      const xx1=sqrt(A),yx1=B/xx1,yy1=sqrt(max(.000099,C-yx1*yx1)),scale=q*pt.r;
      ctx.save();ctx.transform(scale*xx1,scale*yx1,0,scale*yy1,pt.x,pt.y);
      ctx.fillStyle=shadow;ctx.globalAlpha=alpha;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
  }
  Object.assign(Pond,{pond,paper,oval,surface,contactShade});
})();
