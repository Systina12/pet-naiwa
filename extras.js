'use strict';
// Little practical gags, built after the pose settles so they can follow a
// tugged foot or a crooked head. No pictures or simulation service required.
(()=>{
  const {min,max,abs,sin,cos,smooth,lerp,TAU,PI}=Pond;
  const vec=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function basis(o,x,y,z){
    const R=[...x,...y,...z];
    const at=(i,j,k)=>[o[0]+x[0]*i+y[0]*j+z[0]*k,o[1]+x[1]*i+y[1]*j+z[1]*k,o[2]+x[2]*i+y[2]*j+z[2]*k];
    return {at,R,x,y,z};
  }
  // The fit belongs to the skeleton, the fabric is generated in its deformed
  // frame. Keep that distinction so a capture, a thumbnail and a cut from a
  // previous gesture all use the same articulation.
  Pond.wardrobe=(s,p,d)=>{
    const f=s.age,tag=s.motion;
    let mix=0;
    if(tag==='footlaugh'){
      mix=smooth(.74,1.317,f)*smooth(4.268,3.766,f);
      const foot=d<0?0:1;
      if(mix>.001)p.boot[foot]=lerp(p.boot[foot],.213-.089*mix,smooth(.024,.415,mix));
    }else if(tag==='squeeze'){
      const a=smooth(.155,.774,f)*smooth(2.558,2.072,f);
      const twist=smooth(.663,1.571,f)-.811*smooth(1.652,2.074,f);
      mix=smooth(.417,.94,f)*smooth(2.465,2.103,f);
      if(a>.001){
        const mod={lie:-1.454,head:-1.333,spin:d*(-.657+.236*twist),turn:d*.025,tilt:.006,
          bend:.04,roll:d*.049*twist,stretch:.906,width:.691,lean:0,tuck:.043,
          slide:d*(.245-.493*twist),cheek:.089,soften:.029,flank:0,glide:.012};
        for(let k in mod)p[k]=lerp(p[k],mod[k],a);
      }
    }else if(tag==='doze'){
      mix=smooth(.095,.412,f)*smooth(1.172,.811,f)+smooth(1.93,2.225,f)*smooth(4.859,4.367,f);
    }
    else if(tag==='bedphone')mix=smooth(.266,.961,f)*smooth(5.346,4.641,f);
    else if(tag==='sill')mix=smooth(.092,.493,f)*smooth(4.273,3.713,f);
    else if(tag==='catchrain'||tag==='rainlaugh')mix=smooth(.076,.499,f)*smooth(tag==='catchrain'?4.211:3.922,3.348,f);
    else if(tag==='angel')mix=smooth(.126,.625,f)*smooth(4.192,3.727,f);
    else if(tag==='spotlight')mix=smooth(.285,.658,f)*smooth(4.584,4.122,f);
    else if(tag==='frock')mix=smooth(.047,.413,f)*smooth(4.719,4.293,f);
    else if(tag==='pleats')mix=smooth(.081,.478,f)*smooth(4.827,4.451,f);
    else if(tag==='sweater')mix=smooth(.081,.454,f)*smooth(5.417,5.023,f);
    else if(tag==='jacket')mix=smooth(.044,.325,f)*smooth(4.545,4.276,f);
    else if(tag==='flop')mix=smooth(.128,.487,f)*smooth(4.54,4.023,f);
    if(mix>.002)p.wear={tag,f,d,mix};
  };
  // Secondary skin. The face has four low-amplitude shape keys rather
  // than a single "puff" transform: lift under the lower eyelid, fold
  // beside the lip, mass under the jaw and a small asymmetric brow pad.
  // Cache weights on the neutral surface. No per-frame geometry allocation.
  const contourMaps=new Map();
  function contourMap(a,n){
    if(contourMaps.has(n))return contourMaps.get(n);
    const count=(n+1)**2,fields=new Float32Array(count*5);
    const mound=x=>x<1?(1-x)**3:0;
    const at=(x,y,h,k,w,v)=>mound(((x-h)/w)**2+((y-k)/v)**2);
    for(let i=0;i<count;i++){
      const j=i*10,k=i*5,x=abs(a[j+6]),y=a[j+7],z=a[j+8];
      const flank=smooth(.294,.651,x),back=smooth(-.087,-.47,z);
      const lower=smooth(1.016,1.425,y)*smooth(2.131,1.537,y);
      const broad=.009*lower*flank+.009*back*smooth(2.687,1.797,y)*smooth(1.004,1.341,y);
      const hood=.003*flank*mound(((y-2.419)/.303)**2);
      const front=smooth(.074,.277,z);
      fields[k]=broad+hood+.011*front*at(x,y,.272,3.069,.279,.168);
      fields[k+1]=front*(.041*at(x,y,.289,3.096,.194,.144)-.017*at(x,y,.243,3.054,.072,.102));
      fields[k+2]=front*(.02*at(x,y,.205,3.171,.191,.083)+.011*at(x,y,.089,2.831,.238,.111));
      fields[k+3]=front*(.041*at(x,y,.296,3.051,.168,.209)+.018*at(x,y,.044,3.058,.153,.126));
      fields[k+4]=front*.017*at(x,y,.141,3.411,.186,.095);
    }
    contourMaps.set(n,fields);return fields;
  }
  function softShape(o,s,p){
    const a=o.data,n=o.skinSteps,w=(n+1)*10,f=contourMap(a,n);
    const end=(n+1)*w,joy=min(1,p.grin*.91+max(0,p.smile)*.28),full=min(1,p.pout+.116*p.swallow);
    const tension=max(0,p.squint)*.59+max(0,p.close)*.41;
    const open=min(1,.8*p.open+.23*tension);
    const speech=smooth(.144,.577,p.open),height=.0046+.209*p.open;
    const jawAxis=speech>0?o.frame(0,3.106,.44,1).z:null;
    const chuckle=p.grin*(.061*sin(15.16*s.age-1.873)-.31*p.soften);
    const sq=x=>x*x;
    for(let j=w,k=5*(n+1);j<end-w;j+=10,k+=5){
      const right=a[j+6]>0?1:-1;
      let d=f[k]+joy*f[k+1]+open*f[k+2]+full*f[k+3]+(max(0,-p.brow)+.31*max(0,right*p.wink))*f[k+4];
      d+=chuckle*f[k+1];
      const y=a[j+7];
      if(speech>0&&y>2.742&&y<3.279&&a[j+8]>.163){
        const x=a[j+6],v=(y-3.109+.115*p.open)/height;
        const u=x/(p.mouth*(1+.165*p.open*max(-1,min(1,v))));
        const side=max(-1,min(1,u)),r=side*side;
        const cy=3.109+p.smile*(.028+.04*p.open)*(r-.335)-.115*p.open+.012*p.pout*cos(side*4)+p.lip*side;
        const t=(y-cy)/height,h=u*u+t*t;
        if(h<2.19){
          // Round lower lip, soft smile creases, narrow recessed corners.
          // Use the actual speaking mouth, including the skew in a laugh.
          const shelf=max(0,1-sq((h-1.17)*2.031)),cup=max(0,1-h);
          const pinch=max(0,1-sq((abs(u)-1.001)*4.57)-sq(t*2.559));
          d+=speech*((.006-.003*max(-1,min(1,t)))*sq(shelf)-.009*sq(cup)-.009*p.grin*sq(pinch));
          // The row of teeth sits forward of the mouth cavity. Retain
          // that little ledge when the character bows past the viewer.
          const arch=.054*speech*smooth(-.173,.677,t)*smooth(1.182,.128,h);
          a[j]+=arch*jawAxis[0];a[j+1]+=arch*jawAxis[1];a[j+2]+=arch*jawAxis[2];
        }
      }
      if(!d)continue;
      d*=smooth(.012,.099,a[j+1]-p.lift);
      a[j]+=a[j+3]*d;a[j+1]+=a[j+4]*d;a[j+2]+=a[j+5]*d;
    }
    // Refit the normal to the new tangent pair. The second, wider
    // vertical sample removes stepped bands on the back of the neck
    // without softening the detailed sockets and mouth.
    for(let j=w;j<end-w;j+=w){
      const hi=j+w-10,extra=j>1.5*w&&j<end-2*w;
      for(let k=j;k<=hi;k+=10){
        const l=k===j?hi-10:k-10,r=k===hi?j+10:k+10;
        const ax=a[r]-a[l],ay=a[r+1]-a[l+1],az=a[r+2]-a[l+2];
        const u=k+w,v=k-w;
        let bx=a[u]-a[v],by=a[u+1]-a[v+1],bz=a[u+2]-a[v+2];
        if(extra&&a[k+7]>2.11){
          const wt=.553*smooth(.36,-.208,a[k+8]);
          bx+=wt*(a[u+w]-a[v-w]);by+=wt*(a[u+w+1]-a[v-w+1]);bz+=wt*(a[u+w+2]-a[v-w+2]);
        }
        const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
        const q=1/Math.sqrt(x*x+y*y+z*z+1e-14);
        a[k+3]=q*x;a[k+4]=q*y;a[k+5]=q*z;
      }
    }
  }
  // Run the droplet along a meridian of the posed face. A straight
  // vertical line would sink into the cheek, or cross an open mouth.
  function followTears(o,s,p){
    if(p.tear<=.011)return;
    const a=o.data,N=o.skinSteps,w=10*(N+1),segments=o.sections;
    for(let part=1;part<segments.length;part++){
      const q=segments[part],eye=segments[part-1];
      if(q.mat!==32||!(eye.mat===2||eye.mat===3))continue;
      const side=eye.mat===2?-1:1,t=(s.age*1.917+(side===1?.439:0))%1;
      const intensity=p.tear*(.109+.891*smooth(0,.26,t))*smooth(1,.762,t);
      const down=t*t*(.417+.188*intensity),y=3.221-down,reach=smooth(.014,.161,down);
      const turn=.142+reach*(.046+.039*p.grin)+.014*t;
      const u=N*(side===1?turn:1-turn),i=Math.floor(u),f=u-i;
      let j=Math.floor(.413*N);
      while(a[(j+1)*w+7]<y)j++;
      const v=(y-a[j*w+7])/(a[(j+1)*w+7]-a[j*w+7]),k=j*w+10*i;
      const left=d=>lerp(a[k+d],a[k+w+d],v);
      const sample=d=>lerp(left(d),left(d+10),f);
      const unit=v=>{const q=1/Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]+1e-10);return v.map(x=>x*q)};
      const normal=unit([sample(3),sample(4),sample(5)]);
      const vertical=unit(cross(normal,[left(10)-left(0),left(11)-left(1),left(12)-left(2)]));
      const horizontal=cross(vertical,normal);
      const radius=.054*Math.sqrt(intensity);
      const lift=radius*.431+.022*smooth(.054,.002,down)*smooth(.281,.05,p.close);
      const C=[sample(0),sample(1),sample(2)].map((r,d)=>r+lift*normal[d]);
      for(let h=q.start*10,end=segments[part+1].start*10;h<end;h+=10){
        const x=a[h+6],v=a[h+7],z=a[h+8],l=1.11+.545*t;
        const weight=1/Math.sqrt(x*x+z*z*1.68+v*v/(l*l)+1e-9);
        for(let dim=0;dim<3;dim++){
          const R=horizontal[dim],U=vertical[dim],Z=normal[dim];
          a[h+dim]=C[dim]+radius*(x*R+(v+.22)*l*U+.77*z*Z);
          a[h+3+dim]=weight*(x*R+v/l*U+z*Z/.77);
        }
      }
    }
  }
  class DressedStage extends Pond.Stage{
    pair(s,p,clear){
      this.hasPartner=false;
      const extra=p.partner;
      if(!extra||extra.scale<=.003)return;
      if(!this.partnerStage)this.partnerStage=new Pond.Stage({getContext:()=>null});
      const stage=this.partnerStage,pose=extra.pose;stage.partnerMesh=true;
      const state={...s,side:extra.side,portrait:true,reduced:s.reduced,grip:{active:false,strength:0},
        framePose:null,shade:null,grab:null,blend:null};
      stage.generate(state,pose,clear);
      softShape(stage,state,pose);
      this.cushions.call(stage,state,pose);
      followTears(stage,state,pose);
      const base=this.total,start=this.index,Q=extra.scale,data=stage.data;
      const shift=extra.side*(1.018-Q)*.961;
      if(base+stage.total>this.data.length/10||start+stage.index>this.idx.length)return;
      for(let i=0;i<stage.total*10;i+=10){
        data[i]=pose.slide+(data[i]-pose.slide)*Q+shift;
        data[i+1]=data[i+1]*Q+.231*sin(PI*extra.vis);
        data[i+2]=data[i+2]*Q;
      }
      const j=state.joints;
      for(const name of ['elbow0','elbow1','hand0','hand1','bicep0','bicep1','wrist0','wrist1']){
        const a=j[name];
        a[0]=pose.slide+(a[0]-pose.slide)*Q+shift;
        a[1]=a[1]*Q+.231*sin(PI*extra.vis);a[2]*=Q;
      }
      this.partnerJoints=j;
      this.data.set(data.subarray(0,stage.total*10),10*base);
      for(let i=0;i<stage.index;i++)this.idx[start+i]=stage.idx[i]+base;
      this.index+=stage.index;this.total+=stage.total;
      this.principal={data:this.data,sections:this.sections.slice(),total:base};
      for(const part of stage.sections){
        this.sections.push({...part,zone:'prop',side:extra.side,start:base+part.start,
          offset:start+part.offset,end:start+part.end});
      }
      this.topology.length=this.principal.sections.length;
      this.hasPartner=true;
      this.dirty=true;
    }
    generate(s,p,clear=false){
      super.generate(s,p,clear);
      Pond.followLens(s);
      softShape(this,s,p);
      this.cushions(s,p);
      this.dimple(s,p);
      followTears(this,s,p);
      this.pair(s,p,clear);
      if(p.alarmClock&&p.prop==='phone'&&this.item&&!p.objectAnchor)this.nightstand(s,p);
      if(p.prop==='tea'||p.prop==='bottle'||s.motion==='slice'||s.motion==='spicy'||s.motion==='cold')this.tasting(s,p);
      if(p.prop==='melon'&&this.item&&p.propSize>.019)this.melon(s,p);
      if(s.motion==='rain')this.scatter(s,p.tear,s.age,s.side);
      const item=p.wear;
      if(!item?.mix)return;
      const {tag,f,d,mix}=item;
      if(tag==='squeeze')this.dough(s,p,mix,f,d);
      if(tag==='footlaugh'){this.lap(s,mix,f,d);this.guest(s,mix,f,d)}
      if(tag==='doze'){
        this.eyeMask(s,mix*smooth(1.966,2.263,f),f,d);
        this.pillow(s,mix*(smooth(1.19,.797,f)+smooth(2.343,2.79,f)),f,d);
      }
      if(tag==='bedphone')this.blanket(s,mix,f,d);
      if(tag==='sill')this.sill(s,mix,f,d,false);
      if(tag==='catchrain')this.sill(s,mix*smooth(.123,.525,f)*smooth(4.065,3.359,f),f,-d,true);
      if(tag==='catchrain'||tag==='rainlaugh')this.shower(s,mix,f,d,tag==='rainlaugh');
      if(tag==='angel')this.wings(s,mix,f,d);
      if(tag==='spotlight')this.shades(s,mix,f,d);
      if(tag==='pleats'||tag==='frock')this.skirt(s,mix,f,d,tag==='frock');
      if(tag==='sweater'||tag==='jacket')this.tailoring(s,p,mix,f,d,tag==='jacket');
      if(tag==='flop')this.cocoaEars(s,mix,f,d);
    }
    // A cloth-like thumbprint under each touching palm. Use posed positions
    // (not a particular reaction name), so contact fades continuously on the
    // way into and out of a hug. The derivative turns normals into the dimple.
    // Re-sample the deformed surface as a finger slides over it. Record
    // only a tiny skin-space pose, not the device / pointer coordinates.
    underFinger(s,pt){
      const c=s.camera,a=c.right,b=c.up,w=c.forward,A=this.skinSteps+1,k=this.data;
      const r2=(.119*c.unit)**2;
      let X=0,Y=0,Z=0,total=0;
      for(let n=0;n<A*A;n++){
        const j=10*n,x=k[j],y=k[j+1]-c.aim,z=k[j+2];
        const align=k[j+3]*w[0]+k[j+4]*w[1]+k[j+5]*w[2];
        if(align<.071)continue;
        const u=c.unit/(1-(x*w[0]+y*w[1]+z*w[2])/c.depth);
        const dy=c.cy-(x*b[0]+y*b[1]+z*b[2])*u-pt.y;
        if(dy*dy>=r2)continue;
        const dx=c.cx+(x*a[0]+z*a[2])*u-pt.x;
        const q=1-(dx*dx+dy*dy)/r2;
        if(q<=0)continue;
        const f=q*q*min(1,2.371*align);
        X+=k[j+6]*f;Y+=k[j+7]*f;Z+=k[j+8]*f;total+=f;
      }
      if(total<.003)return;
      const take=!pt.anchor?1:1-Math.exp(-max(.004,s.t-pt.applied)*62);
      const p=pt.anchor||[0,0,0];
      pt.anchor=[lerp(p[0],X/total,take),lerp(p[1],Y/total,take),lerp(p[2],Z/total,take)];
      pt.applied=s.t;
      pt.amount=min(1,total*1.917);
    }
    dimple(s,p){
      if(!s.framePose){
        const g=s.grip,pt=g.touch;
        if(s.portrait||s.quiet||!pt||g.dual)return;
        const h=pt.release===null?0:s.t-pt.release;
        if(h>=.392||h<0)return;
        if(g.active)this.underFinger(s,pt);
        if(!pt.anchor)return;
        const [u,v,w]=pt.anchor,neck=smooth(2.374,2.872,v);
        const brisk=pt.speed*Math.exp(-8.7*(s.t-pt.last));
        const spring=Math.exp(-9.14*h)*cos(27.83*h)*smooth(.392,.313,h);
        const fun=g.mode==='tickle'?.71+.19*sin(38*s.t):1;
        const force=pt.force*smooth(0,.116,g.hold)*pt.amount*(1-.281*brisk);
        const alpha=smooth(.106,.013,pt.release===null?s.t-pt.applied:pt.release-pt.applied);
        p.dent={u,v,w,depth:lerp(.055,.026,neck)*force*spring*fun*alpha,
          radius:lerp(.26,.16,neck)+h*.311+.015*brisk};
      }
      if(!p.dent||abs(p.dent.depth)<.0004)return;
      const {u,v,w,radius,depth}=p.dent;
      const k=this.data,end=(this.skinSteps+1)**2*10;
      const center=this.joint(u,v,w);center[1]+=s.groundY;
      const inv=1/(radius*radius);
      for(let j=0;j<end;j+=10){
        const dx=k[j]-center[0],dy=k[j+1]-center[1],dz=k[j+2]-center[2];
        const q=1-(dx*dx+dy*dy+dz*dz)*inv;
        if(q<=0)continue;
        const px=abs(k[j+6]),py=k[j+7],pz=k[j+8];
        const face=smooth(2.769,2.937,py)*smooth(3.503,3.347,py)*smooth(.093,.269,pz)*smooth(.404,.214,px);
        const nx=k[j+3],ny=k[j+4],nz=k[j+5],r=dx*nx+dy*ny+dz*nz;
        const amp=depth*(1-face)*q*q,rate=6*amp*inv;
        k[j]-=nx*amp*q;k[j+1]-=ny*amp*q;k[j+2]-=nz*amp*q;
        const x=nx-rate*(dx-r*nx),y=ny-rate*(dy-r*ny),z=nz-rate*(dz-r*nz);
        const scale=1/Math.sqrt(x*x+y*y+z*z+1e-12);
        k[j+3]=x*scale;k[j+4]=y*scale;k[j+5]=z*scale;
      }
    }
    cushions(s,p){
      const k=this.data,end=(this.skinSteps+1)**2*10;
      const free=1-smooth(.06,.61,s.grip.pin?s.grip.strength:0);
      if(!free)return;
      for(let i=0;i<2;i++){
        const [hx,hy,hz]=i?s.joints.hand1:s.joints.hand0;
        const size=min(1.17,p.palm[i]),radius=.208*size,inv=1/(radius*radius);
        const strength=free*size*(.017+.007*p.fist[i]+.003*p.grin);
        for(let j=0;j<end;j+=10){
          const dx=k[j]-hx,dy=k[j+1]-hy,dz=k[j+2]-hz;
          const q=1-(dx*dx+dy*dy+dz*dz)*inv;
          if(q<=0)continue;
          const px=abs(k[j+6]),py=k[j+7],pz=k[j+8];
          const face=smooth(2.876,3.024,py)*smooth(3.552,3.443,py)*smooth(.18,.338,pz)*smooth(.361,.175,px);
          const nx=k[j+3],ny=k[j+4],nz=k[j+5],r=dx*nx+dy*ny+dz*nz;
          const amp=strength*(1-face)*smooth(.037,-.036,r)*q*q;
          const depth=amp*q,rate=6*amp*inv;
          k[j]-=nx*depth;k[j+1]-=ny*depth;k[j+2]-=nz*depth;
          const x=nx-rate*(dx-r*nx),y=ny-rate*(dy-r*ny),z=nz-rate*(dz-r*nz);
          const scale=1/Math.sqrt(x*x+y*y+z*z+1e-12);
          k[j+3]=x*scale;k[j+4]=y*scale;k[j+5]=z*scale;
        }
      }
    }
    // A settled skeleton-space basis. The surface has already been adjusted
    // for the current floor; these clips don't require another draw pass.
    fit(s,x,y,z,head=0){
      const a=this.frame(x,y,z,head);a.o[1]+=s.groundY;
      return basis(a.o,a.x,a.y,a.z);
    }
    // Sample the already deformed skin. As the cheeks stretch or the
    // shoulders twist the rivulets stay attached, even in a saved replay.
    tasting(s,p){
      const f=s.age,tag=s.motion,d=s.side||1,m=s.joints.mouth;
      const bead=(mat,xyz,r,h=1,side=d,zone='')=>{
        if(r>.002)this.ball(mat,xyz,[r,r*h,r*.898],zone,side,null,8,6,false);
      };
      const item=this.item,w=p.propSize;
      if(p.prop==='tea'&&item&&w>.019){
        const F=basis(s.joints.prop,item.x,item.y,item.z);
        // A visible pearl swells the straw just before each swallow.
        for(let i=0;i<2;i++){
          const t=p.swallow*1.39-i*.316;
          if(t<=0||t>=1)continue;
          const jiggle=sin(PI*t);
          const h=w*(.292+.414*t);
          bead(18,F.at(0,h,0),w*(.021+.021*jiggle),1.214,d,'prop');
          bead(27,F.at(w*.016,h+w*.021,w*.025),w*.009*jiggle,.856,d,'prop');
        }
        for(let i=0;i<9;i++){
          const a=i*.698,h=p.liquid*.369-.171+.027+.009*sin(f*6.36+2*i);
          const r=.149+.042*p.liquid;
          bead(i%3===0?27:17,F.at(w*r*sin(a),h*w,w*r*cos(a)),.015*w,.617,d,'prop');
        }
      }
      if(p.prop==='bottle'&&item&&w>.019){
        const F=basis(s.joints.prop,item.x,item.y,item.z);
        for(let i=0;i<8;i++){
          const a=.7854*i,t=p.swallow*1.237-.041*i;
          if(t<=0||t>=1)continue;
          const r=.207+.011*sin(PI*t);
          bead(17,F.at(w*r*sin(a),(.205-.436*t)*w,w*r*cos(a)),.021*w*sin(PI*t),1.34,d,'prop');
        }
        const t=(f-2.888)/.716;
        if(t>0&&t<1&&tag==='gulp')for(let i=0;i<3;i++){
          const u=t-i*.106,h=.085+(i%2)*.064;
          if(u>0)bead(24,[m[0]+d*(.053+h*u),m[1]-.021-.431*u*u,m[2]+.097+.078*u],(.039-.006*i)*sin(PI*u),1.389);
        }
      }
      if(tag==='slice'){
        if(p.prop==='pizza'&&w>.019&&f>1.389&&f<1.921){
          const T=s.joints.propTip;
          for(let j=0;j<3;j++){
            const progress=(f-1.389)/(.367+.081*j);
            if(progress>=1)continue;
            const bow=.019+.206*progress,r=.011+.006*cos(j*3.142);
            const snap=smooth(.644,.935,progress);
            const chain=Array.from({length:9},(_,i)=>{
              const a=i/8,t=a+(1-a)*snap,belly=4*t*(1-t);
              const x=lerp(m[0],T[0],t)+d*((j-1)*.031+.023*belly);
              const y=lerp(m[1]-.014,T[1],t)-bow*belly;
              const z=lerp(m[2]+.037,T[2]+.076,t)+.017*j;
              return [x,y,z,w*r*(1-.51*belly)*smooth(1,.719,progress)];
            });
            if(chain[0][3]>.0018)this.limb(26,chain,'prop',d,8,16,true);
          }
        }
        for(let i=0;i<6;i++){
          const t=(f-(i<3?1.304:2.23)-.039*(i%3))/.39;
          if(t<0||t>1)continue;
          const a=sin(i*4.4-.1),r=(.028+.006*a)*sin(PI*t);
          bead(i%3===1?20:25,[m[0]+d*(.048+.21*t*a),m[1]-.036-.697*t*t+.083*t,m[2]+.093+.142*t],r,1.16);
        }
      }
      if(tag==='spicy'&&f>1.517&&f<4.185){
        for(let i=0;i<7;i++){
          const side=(i%2)*2-1,u=(f-[1.597,2.011,2.473,2.792,3.119,3.387,3.581][i])/.527;
          if(u<0||u>1)continue;
          const point=this.joint(.317*side,3.334,.219);
          const r=(.044+.012*cos(i))*sin(PI*u);
          bead(24,[point[0]+side*(.054+.296*u),point[1]+s.groundY+.523*u-1.102*u*u,
            point[2]+.071+(i%3)*.059*u],r,1.297);
        }
      }
      if(tag==='cold'&&f>1.439&&f<3.227){
        // Tiny crystals appear as the puff of cold air leaves the lips.
        for(let i=0;i<6;i++){
          const k=(f-(1.467+.277*i))/.379;
          if(k<0||k>=1)continue;
          const r=(.046+.013*cos(15.4*i))*sin(PI*k),a=i*2.37+1.72*k;
          const q=[m[0]+d*(.144+.251*k)*sin(1.47+i*4.32),m[1]-.032-.407*k+.074*cos(2.44*i),m[2]+.078+.242*k];
          const F=basis(q,[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1]);
          for(let j=0;j<2;j++)this.ball(28,q,[j?r:r*.161,j?r*.157:r*.862,r*.146],'',d,F.R,8,6,false);
        }
      }
    }
    melon(s,p){
      const w=p.propSize,d=s.side||1,t=p.drop||0,h=p.smash||0;
      const center=s.joints.prop,rip=smooth(.005,.134,h);
      const x=lerp(center[0],d*.156,t),y=lerp(center[1],.391,t*t),
        z=lerp(center[2],1.312,t)+.084*sin(PI*t);
      const m=1-rip;
      if(m>.009){
        const A=p.propRoll-.911*t*d-.293*d,B=.191+d*.148+1.231*t;
        const by=cos(B),bz=sin(B),ax=cos(A),ay=sin(A);
        const R=[ax,ay,0,-ay*by,ax*by,bz,ay*bz,-ax*bz,by];
        const r=m*w,squish=.999-.293*smooth(.901,1,t),rx=.396*r*(1.229-.229*squish),ry=.416*r*squish,rz=.389*r;
        const pt=(i,j,k)=>[x+i*R[0]+j*R[3]+k*R[6],y+i*R[1]+j*R[4]+k*R[7],z+i*R[2]+j*R[5]+k*R[8]];
        this.ball(21,[x,y,z],[rx,ry,rz],'prop',d,R,37,25,false);
        // Uneven, tapering meridians; their poles meet at the stem.
        for(let i=0;i<12;i++){
          const a=TAU*i/12,c=i%3===1?1:.57;
          this.grid(i%3===1?28:17,4,26,(u,v)=>{
            const b=PI*(.053+.891*v),sb=sin(b);
            const strip=a+.042*cos(b*6.1+a*3)+.014*sin(b*14.3)+
              (u-.5)*(.087+.031*sin(14.2*b+.93*i)+.024*sin(39.18*b))*c;
            const l=sin(strip)*sb,q=cos(strip)*sb,j=cos(b);
            this.vertex(...pt((rx+.0047*r)*l,(ry+.0047*r)*j,(rz+.0047*r)*q),l,j,q);
          },'prop',d,false,true);
        }
        this.ball(18,pt(0,ry,0),[.026*r,.025*r,.036*r],'prop',d,R,9,6,false);
        this.limb(21,[[0,ry-.01*r,0,.022*r],[.007*r,ry+.061*r,-.016*r,.02*r],[.056*r,ry+.091*r,-.04*r,.014*r],[.071*r,ry+.085*r,-.043*r,.003*r]]
          .map(([i,j,k,b])=>[...pt(i,j,k),b]),'prop',d,8,10,true);
        this.ball(21,pt(.046*r,ry+.046*r,.051*r),[.109*r,.015*r,.049*r],'prop',d,R,11,8,false);
      }
      if(rip<.006)return;
      // Each segment has its own spin, impact, second bounce and short skid.
      const slices=[[-.681,-.201,.647,.62,-.287,.011],[.719,-.209,.878,-.52,.196,.104],
         [-.121,.255,.976,.19,-.116,.173],[.53,.282,.712,1.287,-.148,.187],
         [-.779,.177,.581,-1.036,.161,.075]];
      for(let j=0;j<slices.length;j++){
        const [dx,dz,k,yaw,lift,lag]=slices[j];
        const size=k*rip*w,t=min(1,max(0,h/(.559+lag))),second=min(1,max(0,(h-.559-lag)/.203)),
          fall=4*t*(1-t),hop=4*second*(1-second),
          step=t*.831+.169*second,turn=yaw+fall*2.211*(j%2?-1:1)-.223*hop,
          co=cos(turn),si=sin(turn),a=lift+fall*(j%2?2.226:-1.483)+hop*.16,b=cos(a),c=sin(a);
        const mid=[x+dx*step,lerp(.261,.139*size+.019,t)+(.256+.122*(j%3))*fall+.074*hop,z+dz*step];
        const F=basis(mid,[co*b,c,-si*b],[-co*c,b,si*c],[si,0,co]);
        const P=(x,y,z)=>F.at(size*x,size*y,size*z);
        const V=(a,b,c,l=0,m=0,n=0)=>this.vertex(...P(a,b,c),l,m,n);
        for(const sign of [-1,1]){
          for(const [mat,r1,r2,n] of [[29,.002,.301,6],[17,.301,.325,2],[21,.325,.351,2]]){
            this.grid(mat,15,n,(u,v)=>{
              const a=(u-.5)*1.716,r=lerp(r1,r2,v),thick=.032+.144*r;
              V(sin(a)*r,.221-cos(a)*r,sign*thick,u,v,sign);
            },'prop',d,false,sign>0);
          }
          this.grid(29,2,7,(u,v)=>{
            const r=.351*v;V(.75655*sign*r,.221-.654*r,(u*2-1)*(.032+.144*r),u,v,sign);
          },'prop',d,false,sign<0);
        }
        this.grid(21,15,6,(u,v)=>{
          const a=1.716*(u-.5),r=.351+.011*sin(v*PI);V(sin(a)*r,.221-cos(a)*r,(v*2-1)*.0825,u,v,1);
        },'prop',d,false);
        for(let n=0;n<4;n++){
          const a=-.517+n*.319,r=n===1?.162:.242;
          this.ball(18,P(sin(a)*r,.214-cos(a)*r,.034+.144*r),[.012*size,.023*size,.006*size],'prop',d,F.R,7,5,false);
        }
      }
      for(let i=0;i<14;i++){
        const a=TAU*i/14+.213,t=min(1,h/(.546+.152*cos(2.067*i)));
        const r=w*(1-t*t)*(.021+.014*sin(i*2.713));
        if(r<.0008)continue;
        const reach=(.863+.301*sin(i*5.139))*t;
        this.ball(i%5===0?18:29,[x+sin(a)*reach,.185*(1-t)+(.34+.138*sin(i))*4*t*(1-t),z+.659*cos(a)*reach],
          [r,r*1.3,r],'',d,null,7,5,false);
      }
    }
    scatter(s,w,f,d){
      // The shine clings to the back of the hand until the wrist turns.
      // At that instant a pair of smaller beads split off.
      for(let i=0;i<2;i++){
        const side=2*i-1,right=side===d;
        const t=f-(right?1.665:2.614),h=s.joints['hand'+i];
        if(t<-.664||t>.414)continue;
        const touch=smooth(-.664,-.317,t)*smooth(.267,.016,t);
        if(touch>.006)this.ball(24,[h[0]+.069*side,h[1]+.063,h[2]+.074],
          [.048*w*touch,.031*w*touch,.039*w*touch],'hand',side,null,9,6,false);
        for(let k=0;k<3;k++){
          const u=(t-.032*k)/.349;
          if(u<=0||u>1)continue;
          const r=(.039-.005*k)*(1-u*u)*w;
          const arc=(.846-.234*k)*u*(1-u);
          this.ball(24,[h[0]+side*(.072+u*(.388+.131*k)),h[1]+.065+arc-.218*u*u,h[2]+.085+u*.064],
            [r*1.15,r*.989,r],'',side,null,8,6,false);
        }
      }
    }
    // A self-contained piece of railing, no scenery or screen overlay.
    // The elbow compresses the rounded rail; the base stays planted.
    sill(s,w,f,d,wet){
      if(w<.008)return;
      const el=s.joints[d>0?'elbow1':'elbow0'];
      const p=d*1.058,z=wet?-.057:.173;
      const cap=wet?1.989:2.012;
      const center=p+.66*w*(el[0]-p);
      const squeeze=min(.236,max(-.267,el[1]-.155-cap));
      const soft=n=>Math.sign(n)*Math.pow(abs(n),.526);
      const edge=(x,q)=>{
        const dx=x-el[0],dy=q-el[2];
        return w*(cap-.078+squeeze*(.74+.26*Math.exp(-9*(dx*dx+dy*dy))));
      };
      // Satin blue top with a narrow pale rim and recessed grooves.
      for(const [mat,b,rx,rz,h] of [[22,-.061,.197,.812,.053],[30,-.016,.201,.815,.046],[23,.022,.215,.818,.061]]){
        this.grid(mat,42,14,(u,v,sa,ca)=>{
          const r=soft(sin(PI*v)),x=center+w*rx*r*soft(sa),q=z+w*rz*r*soft(ca);
          this.vertex(x,max(.002,edge(x,q)+w*(b-h*soft(cos(PI*v)))),q,sa,v,ca);
        },'prop',d);
      }
      for(let k=-2;k<=2;k++){
        const rail=k%2===0,rad=rail?.038:.022;
        const x=center+d*.011,q=z+k*.322*w;
        const top=edge(center,q)-.062*w;
        this.limb(rail?23:30,[[x,.003,q,.004],[x,.041*w,q,rad],[x,.325*top,q,rad],
          [center,.681*top,q,rad],[center,top,q,rad],[center,top+.059*w,q,.004]].map(([a,b,c,r])=>[a,b,c,w*r]),'prop',d,9,11,true);
        if(rail){
          this.ball(22,[x,.025*w,q],[.086*w,.033*w,.091*w],'prop',d,null,11,7,false);
          this.ball(30,[center,top-.041*w,q],[.059*w,.064*w,.059*w],'prop',d,null,11,7,false);
        }
      }
    }
    shower(s,w,f,d,singing){
      const n=this.skinSteps,W=n+1,k=this.data;
      const skin=(a,b)=>{
        const x=(a<0?1+a:a)*n,y=b*n,i=x|0,j=y|0,h=x-i,v=y-j,at=(j*W+i)*10;
        const out=[];
        for(let m=at;m<at+3;m++)out.push(lerp(lerp(k[m],k[m+10],h),lerp(k[m+W*10],k[m+W*10+10],h),v));
        return out;
      };
      const rain=(pos,width,length,drift,zone='',side=0)=>{
        const sz=width*w;
        if(sz<.0013)return;
        const [x,y,z]=pos;
        this.grid(24,s.reduced?5:7,6,(u,t,sn,cs)=>{
          const k=Math.sqrt(max(.0007,t-t*t))*(2.461-.979*t);
          this.vertex(x+sn*k*sz+drift*length*t,y+length*(t-.391)*w,z+cs*sz*k,sn,t,cs);
        },zone,side);
      };
      const frac=t=>t-Math.floor(t);
      // A few short strokes behind the hands, not a screen-space overlay.
      const count=s.reduced?22:37;
      for(let i=0;i<count;i++){
        const seed=frac(i*.754877666+.187),r=frac(i*.56984029+.106);
        const t=f*(1.496+.46*seed)+r,pass=Math.floor(t),u=t-pass;
        const h=sin(i*12.392+pass*6.023),b=.054+.101*seed;
        const x=1.68*(seed-.5)*2+.096*h+.12*d*u;
        const y=.04+(3.852+.176*r)*(1-u);
        const z=-.33-.815*r+.117*h+(abs(x)>.981?.939:0);
        const size=smooth(.001,.081,u)*smooth(1,.91,u);
        rain([x,y,z],(.0091+.0042*r)*size,b+.057*size,-.048*d);
      }
      // Beads collecting at the crown, separating down the temples,
      // following the shoulders and sliding over the rounded belly.
      for(let i=0;i<14;i++){
        const side=i%2?1:-1,seed=frac(i*.6373+.175),top=i<6;
        const t=frac(.137+i*.397+f*(top?.611+.26*seed:.438+.13*seed));
        const angle=side*((top?.169:.048)+.108*seed+.013*sin(TAU*t+5*i));
        const row=top?.967-.468*t*t:.49-.318*t*t;
        const pt=skin(angle,row),height=(.037+.037*t)*(.803+.338*seed);
        const scale=smooth(.002,.133,t)*smooth(1,.836,t);
        rain(pt,(.019+.013*seed)*scale,height,.087*side);
      }
      // Every splash starts at the raised palm or top of the head, not
      // at a constant position in the viewport.
      const burst=(q,at,scale,who,arc)=>{
        const age=f-at;
        if(age<-.144||age>.312)return;
        const [x,y,z]=q;
        if(age<0){
          rain([x-.074*d*(-age),y+.106-age*6.86,z+.023],.037*scale,.124,.126*d,who?'hand':'head',who||0);
          return;
        }
        const t=age/.312,r=scale*(1-t*t);
        for(let j=0;j<5;j++){
          const a=1.2566*j+at,m=.263+.132*cos(4.75*a),v=.231+.129*sin(2.771*a);
          const ht=arc*v*t*3.921*(1-t)-t*t*.052;
          rain([x+m*t*cos(a),y+.085+ht,z+.021+m*t*sin(a)],.032*r,.064*r,.306*cos(a)*(1-2*t));
        }
      };
      if(singing){
        burst(s.joints.top,.778,.973,0,.886);
        burst(s.joints.hand0,1.511,.97,-1,1.127);
        burst(s.joints.hand1,2.084,.918,1,1.225);
        burst(s.joints.top,2.663,1.01,0,1.111);
        burst(s.joints.hand0,3.132,.98,-1,.86);
      }else{
        const palm=d>0?s.joints.hand1:s.joints.hand0;
        burst(s.joints.top,.497,.891,0,.711);
        burst(palm,1.31,1.33,d,1.123);
        burst(palm,2.106,1.16,d,1.03);
        burst(palm,2.692,1.03,d,1.026);
        burst(s.joints.top,3.454,.931,0,.662);
      }
    }
    wings(s,w,f,d){
      const bow=smooth(2.912,3.253,f)*smooth(3.653,3.293,f);
      const flare=smooth(.414,.964,f)*smooth(1.544,1.126,f)+.64*smooth(1.611,2,f)*smooth(2.46,2.125,f);
      for(const side of [-1,1]){
        const F=this.fit(s,.328*side,2.382,-.333),del=.065*side*d;
        // Leading edge and two overlapping rows. The outer primaries
        // turn later than the short inner coverts.
        const feather=(u,v,back,row,phase)=>{
          const fan=w*(.949+.132*flare),a=(f-del)*7.03-phase;
          const flap=sin(a),b=cos(a);
          const pitch=.103*flap+.197*flare-.119*bow;
          const span=(.306*u+.949*v)*(.869+.088*b),y=.853*u-.382*v+pitch*span;
          const z=-.28*u-.167*v+back+.364*flap*span;
          return F.at(side*fan*(span+.137*u),w*(y-.062*row),w*z);
        };
        const plume=(row,t)=>{
          const u=.203+.694*t,reach=(row?.361:.622)*(.95+.12*sin(PI*t));
          const vel=.211*t+.302*row,back=row?.087:-.022;
          this.grid(row===1?17:30,10,12,(v,b,sn,cs)=>{
            const a=b*reach,th=Math.sqrt(max(.00001,sin(PI*b)))*(1.07-.366*b);
            const q=u-.079*b*b+.163*sn*th;
            const point=feather(q,a+.139*t*t,back+.063*cs*th-.026*b*b,row,vel+.366*b);
            this.vertex(...point,sn,b,cs);
          },'prop',side,true,side>0);
        };
        const lead=[-.163,.04,.291,.562,.812,1.013].map((u,i)=>[...feather(u,.041,.018,0,.384*u),w*[.026,.144,.168,.194,.153,.067][i]]);
        this.limb(17,lead,'prop',side,16,24,true);
        this.ball(17,F.at(.186*w*side,.091*w,-.142*w),[.19*w,.178*w,.251*w],'prop',side,F.R,13,12,false);
        for(let j=0;j<6;j++)plume(0,j/5);
        for(let j=0;j<5;j++)plume(1,.014+.948*j/4);
      }
      const ring=this.fit(s,0,3.507,.091,.744),tip=sin((f-.298)*7.03),step=smooth(3.401,3.714,f)*smooth(3.985,3.733,f);
      const r=(.398+.017*tip)*Math.sqrt(w),h=.237+.04*tip-.168*step;
      const draw=(m,rad,gap,tube)=>{
        this.grid(m,46,8,(q,t,sn,cs)=>{
          const a=t*TAU,b=cos(a),x=(rad+tube*b)*sn,z=(rad+tube*b)*cs;
          const pos=ring.at(x+.019*d*tip,(h+gap)*w+tube*sin(a)-.091*z+d*(.053*tip+.148*step)*x,z);
          this.vertex(...pos,sn,sin(a),cs);
        },'prop');
      };
      draw(26,r,0,.018*w);draw(17,r+.004*w,.01,.009*w);
      const gleam=.046*w*(.47+.553*sin(14.06*f)**8);
      for(let i=0;i<2;i++)this.ball(17,ring.at(d*.778*r,h*w-.054*r+.046*tip*r,.63*r),
        [gleam*(i?.158:1),gleam*(i?1.339:.132),gleam*.173],'prop',d,ring.R,7,6,false);
    }
    shades(s,w,f,d){
      const drop=smooth(2.937,3.352,f)*smooth(3.943,3.753,f),lift=smooth(3.728,3.959,f)*smooth(4.197,3.959,f);
      const land=smooth(.648,.826,f)*smooth(1.074,.824,f),beat=sin((f-.817)*PI/.473);
      const tip=.054*land+.136*drop-.032*lift;
      const h=3.303-tip+.346*(1-w)+.008*beat;
      const F=this.fit(s,0,h,.052,1);
      const c=(x,y,z)=>F.at(w*x,w*(y+.032*d*x+.007*land),(.422+.064*drop)*w+z*w-.854*w*x*x-.231*y);
      for(let sign of [-1,1]){
        const panel=(m,rx,ry,offset)=>{
          this.grid(m,26,12,(u,v,sa,ca)=>{
            const a=(v-.5)*(PI-.0004),b=cos(a);
            const squish=x=>Math.sign(x)*abs(x)**.635;
            const lx=squish(sa*b),ly=squish(sin(a)),lz=squish(ca*b);
            const x=.201*sign+rx*lx,y=ry*ly+.022*sign*lx,z=offset+.021*lz;
            this.vertex(...c(x,y,z),lx,ly,lz);
          },'prop',sign);
        };
        panel(22,.179,.139,0);panel(23,.161,.12,.015);
        this.limb(22,[[.354,.072,0,.026],[.382,.066,-.094,.023],[.383,.043,-.234,.017],[.321,-.057,-.434,.015],[.289,-.089,-.485,.007]]
          .map(([x,y,z,r])=>[...c(x*sign,y,z),r*w]),'prop',sign,9,12,true);
        const shine=smooth(.793,.927,f)*smooth(1.119,.957,f)+.728*smooth(3.877,4.039,f)*smooth(4.288,4.083,f);
        this.ball(26,c(.341*sign,.062,.023),[.012*w,.007*w,.009*w],'prop',sign,F.R,8,6,false);
        if(shine>.002&&sign===d){
          const r=.116*w*shine;
          for(let i=0;i<2;i++)this.ball(17,c(.304*sign,.099,.048),[i?r*.11:r,i?r*1.314:r*.117,r*.12],'prop',sign,F.R,8,6,false);
        }
        const rim=(u,v)=>c((.098+u*.079)*sign,.044+u*.044-v*.029,.054);
        this.limb(24,[[...rim(0,0),.002*w],[...rim(.47,0),.008*w],[...rim(1,0),.002*w]],'prop',sign,6,7,true);
      }
      this.limb(22,[[-.077,.031,0,.017],[0,.071,.023,.018],[.077,.031,0,.017]].map(([x,y,z,r])=>[...c(x,y,z),r*w]),'prop',d,10,11,true);
    }
    // A flared party jacket and the red laughing sweater share a cut.
    // Follow the posed skin (also while held), not an independent shell.
    tailoring(s,p,w,f,d,suit){
      const data=this.data,N=this.skinSteps,S=(N+1)*10;
      const beat=(f-.331)*PI/.441, rhythm=sin(beat-.781)*d;
      const bounce=(suit?cos(beat*2-.818):sin(f*15.16-.529))*w;
      const front=u=>max(0,cos(TAU*u)), base=suit?1.291:.99;
      const fold=(u,y)=>(suit?.006:.008)*sin(26*y+1.32*sin(TAU*3*u))+.005*Math.cos(15*u*TAU-1.81*y)
        +.009*Math.cos(16.8*y-.482*bounce)*front(u);
      const row=y=>{
        let l=0,h=N;
        while(h-l>1){const j=(l+h)>>1;if(data[j*S+7]<y)l=j;else h=j}
        return l+max(0,min(1,(y-data[l*S+7])/(data[h*S+7]-data[l*S+7])));
      };
      // Tangent-space loft, three coordinates + local STP for touch zones.
      const pos=(u,y,b=0)=>{
        let col=(u-Math.floor(u))*N,ci=Math.floor(col),r=row(y),ri=Math.floor(r);
        let i=ri*S+ci*10,fx=col-ci,fy=r-ri;
        const off=(.036+fold(u,y)+b)*w-.238*(1-w);
        const q=j=>data[j]+off*data[j+3],a=(j,fun)=>lerp(
          lerp(fun(i+j),fun(i+j+10),fx),lerp(fun(i+j+S),fun(i+j+S+10),fx),fy);
        const g=j=>data[j];
        const pt=[a(0,q),a(1,q),a(2,q),a(6,g),y,a(8,g)];
        const drop=smooth(1.548,1.102,y)*w;
        if(drop>.001){
          const angle=u*TAU,r=.735+.022*drop+.009*sin(17*angle+.625*bounce)+fold(u,y)+b;
          const x=r*sin(angle),z=.108+(r-.094)*cos(angle);
          const seam=this.joint(x,y,z);seam[1]+=s.groundY;
          for(let i=0;i<3;i++)pt[i]=lerp(pt[i],seam[i],drop);
          pt[3]=lerp(pt[3],x,drop);pt[5]=lerp(pt[5],z,drop);
        }
        return pt;
      };
      const low=u=>base+(suit?.071:.021)*cos(TAU*u)+.018*sin(3*TAU*u+1.007*bounce);
      const high=u=>2.742-(suit?.182:.414)*front(u)**3;
      const dress=(mat,n,m,coord,zone='skin',side=0,loop=true,reverse=false)=>
        this.grid(mat,n,m,(u,t,sn,cs)=>this.vertex(...pos(...coord(u,t,sn,cs))),zone,side,loop,reverse);
      const fabric=suit?22:20;
      dress(fabric,90,36,(u,t)=>[u,lerp(low(u),high(u),t),0]);
      dress(fabric,96,4,(u,t)=>[u,low(u)+.084*t,.004+.014*sin(PI*t)+.005*sin(46*TAU*u)]);
      dress(suit?17:20,80,5,(u,t)=>[u,high(u)-.03+t*.075,.004+.011*sin(PI*t)-.023*t*t*t]);
      dress(fabric,80,4,(u,t)=>[u,low(u)+.022*t,-.07+.086*t]);
      for(const part of this.sections.filter(t=>t.mat===7&&t.zone==='hand')){
        const band=(mat,m,lo,hi,extra)=>{
          this.grid(mat,23,m,(u,v,sn,cs)=>{
            const r=lerp(lo,hi,v),l=Math.floor(r),t=r-l,i=part.start*10+l*240+10*Math.round(u*23);
            const off=(extra+.024+.006*Math.sin(1.119*r+.771*sn)+.009*Math.sin(PI*v))*w-.127*(1-w);
            const pt=j=>lerp(data[i+j]+off*data[i+j+3],data[i+240+j]+off*data[i+243+j],t);
            this.vertex(pt(0),pt(1),pt(2),lerp(data[i+6],data[i+246],t),lerp(data[i+7],data[i+247],t),lerp(data[i+8],data[i+248],t));
          },'hand',part.side);
        };
        const end=5.61+24.62*w;
        band(fabric,28,2.77,end,0);
        band(17,3,end-.19,end+1.02,.009);
        if(!suit){
          band(17,2,end-4.99,end-4.58,.011);
          band(21,3,end-4.29,end-2.07,.009);
          band(17,2,end-1.81,end-1.46,.011);
        }
      }
      if(suit){
        // Inset shirt, two pressed lapels with notch and the flat side
        // under the fold. The tie swings a beat behind his planted foot.
        dress(17,18,14,(u,t)=>[(u-.5)*(.143+.076*t),1.368+1.19*t,.022], 'skin',0,false);
        for(let x of [-1,1]){
          const lapel=(u,t)=>{
            let width=.027+.024*t+.031*smooth(.48,.78,t)-.019*smooth(.82,.845,t);
            return x*(.063+.027*t*t+u*width+.013*sin(PI*t))
          };
          dress(23,7,19,(u,t)=>[lapel(u,t),1.361+t*1.299-.047*u+.097*u*smooth(.83,.92,t),.019+.034*sin(u*PI)+.02*(1-u)],
            'prop',x,false,x<0);
          dress(17,6,5,(u,t)=>[x*(.006+.062*u+.019*t),2.31+.264*t+.045*u-.085*sin(PI*u),.064+.013*sin(PI*u)],'prop',x,false,x<0);
          const q=pos(.086*x,1.637,.067);
          this.ball(19,q,[.028*w,.031*w,.028*w],'prop',x,null,10,7,false)
        }
        const twist=rhythm*.021+.009*sin(f*11.25)*d,whip=smooth(3.743,4.018,f)*smooth(4.39,4.114,f);
        const tie=(u,t,b)=>[(.031+.013*cos(PI*t))*(u-.5)+twist*(1-t)**2+.045*d*whip*(1-t),
          1.547+.862*t+.096*abs(2*u-1)*(1-t)**4,.064+b+.025*sin(PI*u)+(.074+.042*bounce+.266*whip)*(1-t)**2];
        dress(18,10,16,(u,t)=>tie(u,t,0),'prop',d,false);
        for(let j=0;j<3;j++)dress(19,10,2,(u,t)=>tie(u,.212+j*.281+.027*t+.059*u,.006),'prop',d,false);
        dress(18,8,5,(u,t)=>[(u-.5)*(.025+.015*t),2.36+t*.156,.084+.023*sin(PI*u)],'prop',d,false);
        return;
      }
      // Fair-Isle stripes. A knitted motif goes all the way round,
      // including the back seen while turning or picking the frog up.
      for(const height of [.114,.684,.942]){
        dress(17,96,2,(u,t)=>[u,low(u)+height+t*.032,.015]);
        if(height!==.114)dress(17,128,2,(u,t)=>[u,low(u)+height-.079+.026*Math.asin(sin(TAU*16*u))+t*.026,.014]);
      }
      for(let j=0;j<11;j++){
        const c=j/11,l=low(c)+.035;
        dress(19,3,2,(u,t)=>[c+.011*(u-.5),l+.162+.101*t,.014],'skin',0,false);
        for(let k=0;k<2;k++)dress(21,7,5,(u,t)=>[c+(.067-.015*k)*(u-.5)*(1-.938*t),
          l+.216+.113*k+.215*t,.027+k*.009],'skin',0,false);
        const diamond=(u,t)=>[c+.0455+.0125*(.5-u)*(1-abs(2*t-1)),l+.289+.078*t,.021];
        dress(17,3,4,diamond,'skin',0,false,true);
      }
      for(let j=0;j<16;j++){
        const mid=j/16,top=2.143+.048*cos(j*PI);
        dress(17,5,4,(u,t)=>[mid+.023*(u-.5)*(1-.421*abs(2*t-1)),top+.027*(t-.5),.012],'skin',0,false);
        dress(17,3,5,(u,t)=>[mid+.006*(u-.5),top+.102*(t-.5),.013],'skin',0,false);
        for(let dx of [-1,1])dress(17,2,3,(u,t)=>[mid+.004*(u-.5)+.017*dx*(t-.5),top+.069*(t-.5),.015],'skin',0,false);
      }
      // Crooked cap. Tilt is integrated around the curl so the cloth
      // apex and pom-pom describe a single arc as the head bounces.
      const cap=this.fit(s,0,3.427,.068,1),lag=d*(.158*sin(6.112*f-.585)+.134*sin(15.16*f-1.368));
      const h=Math.sqrt(w),tipper=u=>d*(2.048*u**1.942)-lag*u;
      const spiral=u=>{
        const tilt=tipper(u),arc=.541*Math.sin(u*PI*.712);
        return [d*.548*u**2.184-.192*lag*u*u,.021+arc-.159*u**3,-.041-.067*u+.022*u*bounce,tilt]
      };
      this.grid(20,38,20,(u,t,sn,cs)=>{
        const [x,y,z,a]=spiral(t);
        const r=(.362+.012*sin(4*TAU*u+.515*t)+.013*cos(11*t+u*TAU))*(1-.951*t)**.91;
        this.vertex(...cap.at(h*(x+r*sn*cos(a)),h*(y-r*sn*sin(a)),h*(z+.902*r*cs)),sn,t,cs);
      },'prop',d);
      this.grid(17,58,10,(u,t,sn,cs)=>{
        const r=.347+.061*cos(TAU*t)+.005*sin(TAU*14*u);
        this.vertex(...cap.at(h*r*sn,h*(.014+.069*sin(TAU*t)-.031*d*sn),h*(.968*r*cs-.022)),sn,t,cs);
      },'prop',d);
      const [x,y,z]=spiral(1);
      this.ball(17,cap.at(h*x,h*(y-.016-.026*bounce),h*z),[h*.088,h*.105,h*.089],'prop',d,cap.R,15,10,false)
    }
    // Three independent gathered flounces. The lowest layer trails
    // a twirl, then dips back as the heels touch. These are closed folds
    // in model space, not a frill drawn over the front of a screenshot.
    frock(s,w,f,d){
      const t=(f-.41)*PI/.386,tilt=d*sin(t-.943),weight=cos(t*2+.319);
      const turn=sin(PI*smooth(1.742,2.812,f)),settle=smooth(2.431,2.736,f)*smooth(3.278,2.736,f);
      const Q=this.fit(s,0,1.924,.088),h=Math.sqrt(w);
      const basisAt=(a,b,c)=>Q.at(a*h,b*h,c*h);
      const wave=(u,v,a,b)=>{
        const theta=TAU*u,ripple=18*theta-.293*a-.676*d*turn-.48*v*tilt;
        const lift=.086*tilt*sin(theta)*a+.061*weight*v+.059*cos(3*theta+.477*tilt)*a;
        const flare=.032*sin(ripple)+.009*cos(2*ripple)+.023*v+.017*(1-cos(PI*v));
        const r=.818+(.279+.096*turn)*a+.064*v+flare*(.417+v)+b;
        const y=.008-1.194*a+(.114*turn-.025*settle)*a+.161*lift+.041*sin(theta)*tilt*a+.038*weight*a;
        const x=r*sin(theta),z=(r-.086)*cos(theta);
        const pt=basisAt(x,y,z),offset=pt[1]-Q.at(0,y*h,0)[1];
        const swing=.833*smooth(.067,.998,a);
        // Gravity keeps the lower ruffles down while the upper body
        // tilts. On a curtsey, gather rather than bury them at the toes.
        pt[1]-=swing*offset;
        const pad=max(0,.522-pt[1]),fold=pad*.26;
        pt[0]+=fold*sin(theta);pt[1]+=pad*pad*.891;pt[2]+=fold*cos(theta);
        this.vertex(...pt,x,y+1.918,z+.088);
      };
      for(let i=2;i>=0;i--){
        const part=(mat,lo,hi,n,off=0)=>this.grid(mat,90,n,(u,q)=>{
          const v=lerp(lo,hi,q),a=.013+i*.313+(1-v)*(i===2?.357:.388);
          wave(u,1-v,a,off);
        },'prop',d);
        part(17,0,1,8);
        part(20,.216,.421,3,.011);
        part(29,.422,.458,2,.009);
      }
      const waistband=(mat,lo,hi,r)=>this.grid(mat,78,3,(u,q,sn,cs)=>{
        const y=lerp(lo,hi,q),x=sn*r,z=cs*(r-.067);
        this.vertex(...basisAt(x,y,z),x,y+1.924,z+.088);
      },'prop',d);
      waistband(17,-.026,.139,.847);
      waistband(20,.005,.037,.856);
      const bow=(F,size,dots)=>{
        const r=size*h;
        for(const x of [-1,1]){
          const angle=.331*x+.061*tilt,c=cos(angle),sn=sin(angle);
          const axes=[...F.x.map((v,i)=>v*c+F.y[i]*sn),...F.y.map((v,i)=>v*c-F.x[i]*sn),...F.z];
          const at=(a,b,z)=>F.at(x*a*r,(b+.076*x*tilt)*r,z*r);
          this.ball(20,at(.665,.021,.048),[r*.757,r*.548,r*.254],'prop',x,axes,11,8,false);
          this.limb(20,[[.072,-.04,.042,.114],[.326,-.359,.182,.224],[.673,-.814,.391,.197],[.732+.18*x*tilt,-1.101,.418,.13]]
            .map(([u,y,z,b])=>[...at(u,y,z),b*r]),'prop',x,7,8,true);
          if(dots)for(let [u,v] of [[.571,.146],[1.014,-.096],[.444,-.162]]){
            this.ball(17,at(u,v,.277),[r*.096,r*.102,r*.058],'prop',x,axes,7,4,false)
          }
        }
        this.ball(29,F.at(0,0,.185*r),[r*.381,r*.377,r*.299],'prop',d,F.R,11,6,false)
      };
      const B=this.fit(s,0,1.968,.912);
      bow(B,.181,true);
      const back=basis(Q.at(0,h*.014,-.792*h),Q.x.map(x=>-x),Q.y,Q.z.map(x=>-x));
      bow(back,.187,false);
      for(let side of [-1,1]){
        // The tucked grosgrain rosettes flank the top skirt tier.
        const a=.796*side,at=Q.at(.751*h*side,-.316*h,.711*h);
        const r=basis(at,Q.x.map((v,i)=>v*cos(a)-Q.z[i]*sin(a)),Q.y,
          Q.x.map((v,i)=>v*sin(a)+Q.z[i]*cos(a)));
        for(let k of [-1,1])this.ball(20,r.at(k*.083*h,0,0),[.088*h,.057*h,.047*h],'prop',side,r.R,10,7,false);
        this.ball(20,r.at(0,0,.031*h),[.047*h,.043*h,.036*h],'prop',side,r.R,9,7,false)
      }
      // Bonnet: curved red velvet cap, ruffled trim fitted around the
      // forehead and a small asymmetric rosette on the side.
      const C=this.fit(s,0,3.431,.007,1);
      this.grid(20,40,10,(u,q,sn,cs)=>{
        const a=q*PI*.499,r=.403*cos(a);
        this.vertex(...C.at(h*sn*r,h*(.042+.19*sin(a)-.063*sn*d*cos(a)),h*cs*r),sn,q,cs);
      },'prop',d);
      this.grid(17,84,8,(u,q,sn,cs)=>{
        const puff=.024*cos(16*TAU*u)+.079,k=TAU*q,r=.388+puff*cos(k);
        this.vertex(...C.at(h*sn*r,h*(.031+puff*sin(k)-.057*sn*d+.003*weight),h*cs*r),sn,q,cs);
      },'prop',d);
      const R=basis(C.at(.244*h*d,.109*h,.337*h),C.x,C.y,C.z);
      bow(R,.127,false);
      for(let side of [-1,1]){
        // The short curls under the bonnet bounce after each footfall.
        for(let j=0;j<4;j++){
          const q=j/3,bob=tilt*q*.073;
          const u=h*((.315+.076*q)*side+bob),v=h*(.047-.294*q+.017*weight*q),z=h*(.144-.318*q);
          this.ball(18,C.at(u,v,z),[h*(.084+.023*q),h*.109,h*.112],'prop',side,C.R,10,7,false);
        }
      }
    }
    skirt(s,w,f,d,fancy=false){
      // The top and sleeves sample their moving seam rows, rather than
      // sitting on a second fixed pear that separates on the bow.
      const data=this.data,N=this.skinSteps,S=N+1;
      const beat=(f-.413)*PI/.418,pulse=smooth(.132,.554,f)*smooth(3.923,3.549,f);
      const sway=sin(beat-.768)*pulse*d,spin=cos(beat-.814)*pulse*d;
      const catchAir=smooth(3.494,3.786,f)*smooth(4.218,3.865,f);
      const band=(mat,n,m,start,lo,hi,offs,zone,side)=>{
        this.grid(mat,n,m,(u,v,sn,cs)=>{
          const t=lerp(lo,hi,v),r=Math.floor(t),x=t-r,i=(start+(n+1)*r+Math.round(u*n))*10;
          const h=i+(n+1)*10,a=typeof offs==='number'?offs:offs(u,v,sn,cs);
          const pt=j=>lerp(data[i+j]+a*data[i+j+3],data[h+j]+a*data[h+j+3],x);
          this.vertex(pt(0),pt(1),pt(2),lerp(data[i+6],data[h+6],x),
            lerp(data[i+7],data[h+7],x),lerp(data[i+8],data[h+8],x));
        },zone,side);
      };
      let top=1,belt=1;
      while(data[top*S*10+7]<2.779)top++;
      while(data[belt*S*10+7]<1.658)belt++;
      const opening=.51*(1-w);
      band(17,N,19,0,lerp(belt,top,opening),lerp(top,belt,opening),(u,v,sn,cs)=>
        -.064*(1-w)+w*(.029+.003*sin(24*TAU*u+v*3)+.006*cos(v*12+.32*sn)),'skin',0);
      band(30,N,3,0,lerp(top-1,belt,opening),lerp(top+.417,belt,opening),.046*w-.097*(1-w),'skin',0);
      for(const part of this.sections.filter(t=>t.mat===7&&t.zone==='hand')){
        const reach=fancy?4+8.921*w:6.391+24.386*w;
        band(17,23,fancy?13:27,part.start,3.147,reach,(u,v)=>
          (fancy?.058*w*sin(PI*v):0)+.018+.006*sin(v*36.21+.672*sin(TAU*u))-.15*(1-w),'hand',part.side);
        band(fancy?20:30,23,3,part.start,reach-.12,reach+.772,.024-.151*(1-w),'hand',part.side);
      }
      // Waistband → knife pleats → piped hem. The right and left panels
      // kick in turn; the back settles a fraction later than the front.
      const form=(u,v,sa,ca,edge)=>{
        const yaw=u*TAU,t=1-v,foot=max(0,sa*sway);
        const lip=.038*sin(yaw*3+f*5.389)+.097*foot+.084*catchAir;
        const width=.16+.044*Math.sin(f*5.3)+.087*catchAir;
        const theta=15*(yaw-.139*spin*t-.043*t*t*cos(yaw-.746));
        const fold=(.051*cos(theta)+.019*sin(2*theta))*(.226+.774*t);
        const flare=width*t+fold+.047*foot*t+edge;
        const x=sa*(.819+flare)+.091*spin*t*t;
        const y=1.656-.652*t+lip*t*t;
        const z=.091+ca*(.752+flare+.142*t*t);
        const at=this.joint(x*w,lerp(1.651,y,w),z*w);
        this.vertex(at[0],at[1]+s.groundY,at[2],x,y,z);
      };
      if(fancy)this.frock(s,w,f,d);
      else{
      this.grid(22,90,12,(u,v,sa,ca)=>form(u,v,sa,ca,0),'prop');
      this.grid(30,90,2,(u,v,sa,ca)=>form(u,.026+.036*v,sa,ca,.004),'prop');
      this.grid(22,90,5,(u,v,sa,ca)=>{
        const q=v*.109-.019,r=.843-.034*v;
        const x=sa*r,y=1.656+q,z=.101+ca*(.777-.012*v);
        const point=this.joint(x*w,lerp(1.656,y,w),z*w);
        this.vertex(point[0],point[1]+s.groundY,point[2],x,y,z);
      },'prop');
      }
      // A true knotted bow, with separate cloth tails following the turn.
      const F=this.fit(s,0,2.631,.473,.271),p=(x,y,z)=>F.at(x*w,y*w,z*w);
      const tilt=.21*spin+.076*sin(f*6.7);
      for(let sign of [-1,1]){
        const angle=.334*sign+tilt,co=cos(angle),sn=sin(angle);
        const rot=[...F.x.map((x,i)=>x*co+F.y[i]*sn),...F.y.map((x,i)=>x*co-F.x[i]*sn),...F.z];
        this.ball(20,p(sign*.124,.019+tilt*sign*.173,.015),[.124*w,.089*w,.05*w],'prop',sign,rot,13,9,false);
        this.limb(20,[[.01,-.003,.012,.018],[.063,-.091,.032,.043],
          [.112,-.161,.073,.044],[.143+.043*spin*sign,-.207,.123,.031]].map(([x,y,z,r])=>
          [...p(x*sign,y,z),r*w]),'prop',sign,8,9,true);
      }
      this.ball(29,p(0,0,.064),[.067*w,.066*w,.048*w],'prop',d,F.R,11,8,false);
    }
    cocoaEars(s,w,f,d){
      const puff=smooth(.518,.783,f)*smooth(4.094,3.618,f);
      const bounce=smooth(.252,.504,f)*smooth(.919,.585,f)+.65*smooth(3.815,4.125,f)*smooth(4.55,4.214,f);
      for(let side of [-1,1]){
        const F=this.fit(s,.174*side,3.413,.044,1),p=side*d;
        // Cross-sections travel along the spine of the ear. The root
        // sticks to the head; only the tip feels all of the rebound.
        const point=(t,sn,cs)=>{
          const lag=(f-.757)*7.964-.886*t-.374*p;
          const slap=sin(lag)*puff,flutter=cos(lag)*puff;
          const reach=.417+.027*bounce;
          const swell=(.65+.558*t)*Math.sqrt(max(.00001,1-(2*t-1)**4));
          const drop=.197+.112*flutter-.136*bounce;
          const dx=reach+.117*slap*t,dy=.416*cos(PI*t)-2*drop*t+.136*slap*t;
          const scale=.065*swell/Math.sqrt(dx*dx+dy*dy),roll=cs-.29*sn*sn;
          return F.at(side*w*(t*reach+.065*slap*t*t-scale*dy*roll),
            w*(.129*sin(PI*t)-drop*t*t+.144*slap*t*t-.087*sn*swell+scale*dx*roll),
            w*(.163*sn*swell-.019*t+.073*flutter*t+.064*cs*swell));
        };
        this.grid(5,22,19,(u,t,sn,cs)=>this.vertex(...point(t,sn,cs),sn,t,cs),'prop',side,true,side<0);
        this.limb(18,Array.from({length:13},(_,i)=>{
          const t=i/12;
          return [...point(t,.927,-.372),(.003+.014*sin(PI*t))*w];
        }),'prop',side,8,14,true);
      }
    }
    dough(s,p,w,f,d){
      const j=s.joints;
      const peek=smooth(1.064,1.366,f)*smooth(2.148,1.967,f);
      const twist=smooth(.586,1.429,f)-.653*smooth(1.574,1.978,f);
      const sp=cos(p.spin),ss=sin(p.spin);
      const B=basis([p.slide,.892+w*.012,p.glide],[sp,0,-ss],[0,1,0],[ss,0,sp]);
      const length=2.783;
      const o=B.at(0,0,0);
      const proj=x=>[x[0]*sp-x[2]*ss,x[1],x[2]*sp+x[0]*ss];
      const face=proj(vec(j.nose,o));
      const end=face[2]-.137-.111*peek;
      const center=end*.327;
      const radiusAt=(k,t)=>.893-.033*cos(8.18*k+.684*cos(t)+.36*f)-.008*cos(16.36*k+2.84*t);
      const blend=p.wear.leaving?smooth(0,1,w):smooth(.094,.771,w);
      // The dough catches each cross-section from the outside in. Nothing
      // escapes through the seam, but keep the eyes and mouth in front.
      if(blend>.001){
        const fit=(v,i)=>{
          const X=v[i]-o[0],Z=v[i+2]-o[2],z=Z*sp+X*ss;
          const neck=smooth(end-.946,end-.062,z)*blend;
          const x=X*sp-Z*ss-face[0]*neck,y=v[i+1]-o[1]-(face[1]+.045)*neck;
          const r=.814-.249*smooth(end-.758,end+.021,z),h=x*x+y*y;
          const scale=h<=r*r?1:1-blend+blend*r/Math.sqrt(h);
          const depth=z+max(0,end-length+.12-z)*blend;
          v[i]=o[0]+x*scale*sp+depth*ss;
          v[i+1]=o[1]+y*scale;
          v[i+2]=o[2]-x*scale*ss+depth*sp;
        };
        for(let i=0;i<this.total*10;i+=10)fit(this.data,i);
        for(const key in j){fit(j[key],0);s.projected[key]=s.camera.project(j[key])}
      }
      const point=(x,y,z)=>{
        const q=B.at(w*x,w*y,w*z+center*(1-w));
        q[1]=max(.013,q[1]);
        return q;
      };
      const offset=d*twist*3.28;
      this.grid(27,53,48,(u,t,sa,ca)=>{
        const A=TAU*u+offset,z=end-length+length*t;
        const R=radiusAt(z,A)-.069*(1-smooth(0,.037,t))-.044*smooth(.978,1,t);
        this.vertex(...point(R*sin(A),R*cos(A),z),u,t,1);
      },'belly',d,true,true);
      for(let e of [-1,1]){
        const k=e<0?end-length:end;
        this.grid(1,51,19,(u,t)=>{
          const a=TAU*u+offset;
          const R=lerp(radiusAt(k,a)-(e<0?.069:.044),e<0?.009:.337,t);
          const z=k+e*.055*sin(PI*t);
          this.vertex(...point(R*sin(a),R*cos(a),z),.291,1.942,.337);
        },'belly',d,true,e>0);
        const curl=[];
        for(let i=0;i<=79;i++){
          const t=i/79,angle=e*TAU*1.795*t+offset,r=.818-(e<0?.781:.475)*t;
          curl.push([...point(r*sin(angle),r*cos(angle),k+e*(.024+.038*sin(PI*t))),w*(.011+.012*sin(PI*t))]);
        }
        this.limb(27,curl,'belly',d,8,74,true);
      }
    }
    lap(s,w,f,side){
      const spread=w*smooth(.766,1.24,f)*smooth(4.076,3.689,f);
      if(spread<.015)return;
      // Locate the knee in the skin *after* its bend and grip. A raised
      // shin comes through a furrow in the quilt instead of through a box.
      const row=this.sections.findIndex(q=>q.mat===14&&q.side===side);
      const part=this.sections[row],n=this.topology[row][2],height=this.topology[row][3];
      const origin=[0,0,0],other=s.joints[side>0?'foot0':'foot1'];
      const i0=part.start+Math.round(height*.248)*(n+1);
      for(let k=0;k<n;k++)for(let c=0;c<3;c++)origin[c]+=this.data[(i0+k)*10+c]/n;
      const [cx,cy,cz]=origin;
      const drape=(u,t,trim)=>{
        const a=u*TAU,sx=sin(a),sz=cos(a);
        const fold=.035*cos(a*6+1.663*t+.157*f)+.014*cos(a*16+4.714*t-.177*f);
        const r=(.19+1.089*t+fold*(.34+t))*spread;
        let x=cx+r*sx-.418*t*side*spread,z=cz+.758*r*sz-.041*t;
        const R=Math.hypot(x,z),k=min(1,(1.777+.035*sin(12*a-2*t))/max(.01,R));
        x*=k;z*=k;
        const knee=cy+.043+.065*sz;
        let y=knee*(1-.923*smooth(.283,1,t))+.042*cos(7*a+4.111*t)+1.078*fold;
        const dx=x-other[0],dz=z-other[2];
        y=max(y,(other[1]+.386)*Math.exp(-1.693*(dx*dx+dz*dz))+fold);
        y*=1-smooth(.835,1,t);
        y=lerp(cy,.022+max(0,y)+trim,spread);
        return [x,y,z];
      };
      this.grid(1,63,27,(u,t)=>this.vertex(...drape(u,t,0),.12,2.18+.143*cos(9*TAU*u+3*t),.347),'cloth',side,true,true);
      this.grid(28,63,5,(u,t)=>this.vertex(...drape(u,.138+t*.091,.012+.022*sin(PI*t)),u,t,1),'cloth',side,true,true);
      this.grid(28,63,2,(u,t)=>this.vertex(...drape(u,.257+t*.013,.014),u,t,1),'cloth',side,true,true);
    }
    guest(s,w,f,d){
      const foot=d===1?1:0;
      if(w<.008)return;
      // The toes answer first. Their opening vowel, grin, nod and held
      // expression have their own timeline, independent of the main face.
      const beat=(a,b,c)=>smooth(a,b,f)*smooth(c,b,f);
      const talking=smooth(1.128,1.347,f)*smooth(2.334,2.067,f),laugh=smooth(2.035,2.438,f)*smooth(4.143,3.814,f);
      const jig=.86*beat(1.178,1.347,1.544)+.654*beat(1.517,1.674,1.821)+beat(1.794,1.951,2.226);
      const bob=sin(f*14.417)*talking+.638*sin(f*17.251)*laugh;
      const q=s.joints['foot'+foot],look=d*(.081+.302*talking-.123*laugh+.115*bob);
      const tilt=.103+.087*bob+.13*beat(1.87,2.119,2.288);
      const bank=d*(.154*beat(1.116,1.51,1.826)-.162*beat(1.74,1.992,2.327)+.105*bob);
      const across=[cos(look),0,-sin(look)],Z=[sin(look)*cos(tilt),sin(tilt),cos(look)*cos(tilt)],rise=cross(Z,across);
      const X=across.map((a,i)=>a*cos(bank)+rise[i]*sin(bank)),Y=cross(Z,X);
      const center=[q[0],q[1]+w*.193,q[2]+w*.052];
      const {at,R}=basis(center,X,Y,Z),r=.279*w,h=(.358+.024*bob+.014*jig)*w,b=.28*w;
      const bell=y=>1+.178*(1-smooth(-1,.57,y));
      this.grid(1,s.reduced?25:33,s.reduced?18:24,(u,v,mu,mv)=>{
        const a=(v-.5)*(PI-.001),x=cos(a)*mu,y=sin(a),z=cos(a)*mv;
        const [A,B,C]=at(r*x*bell(y),h*y,b*z);
        this.vertex(A,B,C,.451*x,3.326+.132*y,.107*z);
      },'foot',d);
      const point=(x,y,z)=>at(r*x,h*y,b*(Math.sqrt(max(.001,1-y*y-(x/bell(y))**2))+z));
      const blink=1-.912*beat(1.748,1.796,1.852)-.596*beat(3.768,3.814,3.905);
      for(let e of [-1,1]){
        const eye=point(e*.428,.368,-.01);
        this.ball(e<0?2:3,eye,[.061*w,.064*w*blink,.04*w],'foot',d,R,17,13,false);
      }
      const smirk=smooth(.993,1.37,f)*smooth(4.118,3.896,f);
      const open=.186*smirk+.721*jig+(.534+.15*bob)*laugh+.106*beat(2.008,2.296,2.603);
      const width=.273+.264*smirk+.064*open;
      const lip=(x,v,dz=0)=>{
        const y=-.033+(.068+.129*smirk)*x*x-.049*smirk+.016*open;
        const taper=Math.sqrt(max(.0001,1-x*x));
        return point(width*x,y+(.048+.516*open)*(.173-v)*taper,.013+dz);
      };
      this.grid(18,28,8,(u,v)=>this.vertex(...lip(2*u-1,v),u,v,1),'foot',d,false);
      const show=smooth(.079,.274,open);
      if(show>.006){
        this.grid(17,26,4,(u,v)=>{
          const x=.884*(2*u-1);
          this.vertex(...lip(x,.079+(.171+.021*cos(x*23.5))*show*v,.012),x,v,1);
        },'foot',d,false);
        this.grid(16,19,5,(u,v)=>{
          const x=u*2-1;
          this.vertex(...lip(.566*x,.937-.213*show*v*(1-x*x),.009),x,v,1);
        },'foot',d,false);
      }
    }
    nightstand(s,p){
      // The screen faces the viewer on the floor, turns as the hand picks
      // it up, and is put down intact before the hand reaches for the mask.
      const {d,f:a}=p.alarmClock,t=smooth(.774,1.222,a)*smooth(2.248,1.778,a);
      if(t>.9999)return;
      const F=this.item,start=s.joints.prop.slice(),ring=smooth(.415,.534,a)*smooth(1.036,.807,a);
      const base=[d*(-1.123+.018*ring*sin(55*a)),.196*p.propSize+.013,.582+.024*ring*sin(55*a)];
      const center=base.map((x,i)=>lerp(x,start[i],t));
      center[1]+=.109*sin(t*PI);center[2]+=.192*sin(t*PI);
      const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
      const y=unit([-d,0,0].map((v,i)=>lerp(v,F.y[i],t)));
      const h=[0,-.907*d,.421*d].map((v,i)=>lerp(v,F.x[i],t));
      h[2]+=.918*d*sin(t*PI);
      const z=unit(cross(h,y)),x=cross(y,z);
      const remap=(v,i,w)=>{
        const a=v[i]-w*start[0],b=v[i+1]-w*start[1],c=v[i+2]-w*start[2];
        const r=a*F.x[0]+b*F.x[1]+c*F.x[2],u=a*F.y[0]+b*F.y[1]+c*F.y[2],q=a*F.z[0]+b*F.z[1]+c*F.z[2];
        for(let k=0;k<3;k++)v[i+k]=center[k]*w+x[k]*r+y[k]*u+z[k]*q;
      };
      const parts=this.sections;
      for(let i=0;i<parts.length;i++){
        if(parts[i].zone!=='prop')continue;
        const end=parts[i+1]?.start??this.total;
        for(let k=parts[i].start;k<end;k++){
          remap(this.data,k*10,1);remap(this.data,k*10+3,0);
        }
      }
      const j=s.joints;
      for(const k of ['prop','propTip']){remap(j[k],0,1);s.projected[k]=s.camera.project(j[k])}
      const face=basis(center,x,y,z);
      const at=(a,b,c)=>face.at(a*p.propSize,b*p.propSize,c*p.propSize);
      const wave=ring*max(0,cos(a*24)),r=.072+.032*wave;
      if(a<1.252&&r>.001){
        const dots=[];
        for(let k=0;k<=22;k++)dots.push([...at(.03+r*cos(k*TAU/22),r*sin(k*TAU/22),-.055),p.propSize*.007]);
        this.limb(17,dots,'prop',d,6,28,true);
        this.limb(23,[[...at(.067,-.011,-.059),.006],[...at(.022,-.002,-.059),.01],[...at(.018,.043,-.059),.006]],'prop',d,7,10,true);
      }
    }
    pillow(s,w,f,side){
      if(w<.008)return;
      const head=this.joint(0,3.273,.088);
      const pressure=smooth(.81,.529,head[1]+s.groundY);
      const cx=max(-1.29,min(1.29,head[0]+.08*side)),cz=max(-.386,min(.313,head[2]+.061));
      const angle=.134*side,ca=cos(angle),sa=sin(angle);
      const lay=(x,y,z)=>[cx+w*(x*ca+z*sa),.012+w*y,cz+w*(z*ca-x*sa)];
      const soft=n=>Math.sign(n)*Math.pow(abs(n),.424);
      const cushion=(u,t,extra=0)=>{
        const a=(u-.5)*TAU,b=(t-.5)*PI;
        const x=soft(sin(a)*cos(b)),z=soft(cos(a)*cos(b)),h=soft(sin(b));
        const corner=(.959+.042*abs(x*z));
        const crumple=.017*cos(18.1*x+8.4*z+.1*f)*smooth(.54,.97,abs(z))+.009*sin(16*z+3.19*x);
        const dip=.113*Math.exp(-2.937*(x*x+z*z))*(.59+.41*pressure);
        const y=.14+.136*h+max(0,h)*(crumple-dip);
        return lay((.526*corner+extra)*x,max(.004,y),(.399*corner+extra)*z);
      };
      this.grid(1,47,19,(u,t)=>this.vertex(...cushion(u,t),.17,2.09+.048*cos(26*u),.3),'head',-side);
      this.grid(28,47,4,(u,t)=>this.vertex(...cushion(u,.497+.006*t,.007),u,t,1),'head',-side);
    }
    blanket(s,w,f,d){
      if(w<.007)return;
      const body=this.frame(0,1.706,0,0);
      const center=body.o.slice();center[1]+=s.groundY;
      const B=basis(center,body.x,body.y,body.z);
      const pos=([x,y,z],axis)=>x*axis[0]+y*axis[1]+z*axis[2];
      const legs=[s.joints.foot0,s.joints.foot1].map(q=>{
        const v=vec(q,center);return [pos(v,B.x),pos(v,B.y),pos(v,B.z)];
      });
      const cover=(u,v,lip)=>{
        const a=2*u-1,side=abs(a),x=a*w*(1.342+.081*sin(3.47*v)+.037*cos(17*v-1.3*a));
        const y=-2.223+2.354*w*v-.054*w*sin(4.614*a+f*.983)*v;
        const fold=.071*cos(16.04*a+1.827*v+f*.567)+.037*sin(28.96*a+f*.729-4.111*v);
        let z=w*(1.083-.229*side**2-.629*side**5-.124*(1-v)+fold);
        for(let k of legs){
          const dx=(x-k[0])/.576,dy=(y-k[1])/.821;
          z=max(z,(k[2]+.476)*w*Math.exp(-.663*(dx*dx+dy*dy)));
        }
        const A=B.at(x,y,z+lip*w);
        const edge=smooth(-.062,.393,v)*smooth(1.049,.613,side);
        A[1]=.026+max(0,A[1]-.026)*edge*w;
        const radius=Math.hypot(A[0],A[2]),sc=min(1,(1.77+.053*sin(8.31*a-6.422*v))/max(.001,radius));
        A[0]*=sc;A[2]*=sc;
        return A;
      };
      this.grid(1,54,34,(u,t)=>this.vertex(...cover(u,t,0),.28,1.984+.09*sin(21*u)*cos(4*t),.301),'cloth',d,false);
      this.grid(28,54,8,(u,t)=>this.vertex(...cover(u,.864+t*.131,.006+.025*sin(PI*t)),u,t,1),'cloth',d,false);
      for(const j of [.817,.843])this.grid(28,54,3,(u,t)=>this.vertex(...cover(u,j+.009*t,.007),u,t,1),'cloth',d,false);
    }
    pick(s,x,y,skipProp=false){
      const hit=super.pick(s,x,y,skipProp);
      if(hit?.zone!=='cloth')return hit;
      // The blanket follows the toes. Let a poke on the visible bulge
      // still catch the near foot instead of being swallowed as the belly.
      const {foot0:left,foot1:right}=s.projected;
      const dist=q=>Math.hypot(q.x-x,q.y-y)/q.r;
      const a=dist(left),b=dist(right);
      if(min(a,b)<.407*s.unit){
        hit.zone='foot';hit.side=a<b?-1:1;hit.d=(a<b?left:right).d;
      }else hit.zone='belly';
      return hit;
    }
    eyeMask(s,v,f,side){
      if(v<.004)return;
      const up=1-smooth(2.24,2.566,f)*smooth(4.744,4.469,f);
      const rise=3.287+.128*up;
      const rx=.366-.087*up,rz=.384-.068*up;
      const at=(x,y,z)=>{
        const r=this.joint(x,y,z);r[1]+=s.groundY;return r;
      };
      const dart=-side*.315*(1-v);
      const c=(x,y,z)=>{
        const px=x*v*(1-.157*up)+dart;
        const pleat=.006*sin(77*x+3.54*up)*smooth(.16,.37,abs(x));
        return at(px,rise+(y+pleat)*v-.042*up,rz+.141+v*z-1.406*px*px-.061*up-.288*y*v);
      };
      // Round the band along the same warp as the eyes and forehead.
      this.grid(22,44,8,(u,t,sa,ca)=>{
        const x=rx*sa,z=rz*ca+.068,y=.028*(2*t-1);
        this.vertex(...at(x*v+dart,rise+y*v,z*v+.223*(1-v)),x,y,z);
      },'head',side);
      this.grid(23,54,22,(u,t,sa,ca)=>{
        const a=(t-.5)*(PI-.001),x=.371*sa*cos(a),y=sin(a),m=smooth(.007,.165,abs(x));
        this.vertex(...c(x,(.109+.027*m)*y+.021*(1-m),.066*ca*cos(a)),sa,y,ca);
      },'head',side);
      for(let d of [-1,1]){
        const b=[];
        for(let n=0;n<=8;n++){
          const t=-1+n/4,x=d*.174+.076*t,y=-.004-.026*(1-t*t);
          b.push([...c(x,y,.069*Math.sqrt(1-(x/.371)**2)),.004+.006*v*(1-.37*t*t)]);
        }
        this.limb(28,b,'head',side,8,14,true);
      }
    }
  }
  Pond.DressedStage=DressedStage;
})();
