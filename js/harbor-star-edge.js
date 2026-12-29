// Shared shore, platform and planting frames. The centre of a Google
// panorama on Haibian Road isn't the position of the port-side runner.
import {coralBank} from '../data/exhibition-quay.js';
const north=(s,r)=>[s,r-.36*s];
const wharf=(s,r)=>[685.6-.8944*s-.4472*r,-5.4-.4472*s+.8944*r];
const plots=[[1162,1198],[1208,1245],[1256,1280],[1129,1153]];
const lawn=[[889,-73],[877,-64],[851,-60],[817,-46],[802,-41],
  [769,-29],[751,-26],[729,-42],[708,-50],[789,12],[751,16],[724,10]];

export function starEdgeGround({quad,strip}){
  // Looking west from no.48: black road, drain at the scooter strip,
  // planting on the far side of the lane. Keep the three driveway cuts.
  for(const [a,b] of plots){
    const line=(s,t,r,w,h,type)=>quad(north(s,r),north(s,r+w),north(t,r),north(t,r+w),h,type);
    line(a,b,275.42,.34,.093,'quayApron');
    for(let x=a+.62;x<b-1;x+=6.45){
      line(x,x+.84,275.45,.26,.095,'road');
      for(let j=0;j<9;j++)line(x+.09*j,x+.09*j+.04,275.46,.24,.099,'slabs');
    }
  }
  // The open lawn remains a lawn. Exclude both the loop and the rail crossing.
  for(const [x,z] of lawn){
    const size=1.43;
    quad([x-size,z-size],[x+size,z-size],[x-size,z+size],[x+size,z+size],.076,'verge39');
  }
  for(const [a,b] of [[13,91],[95,137],[170,185],[191,219],[229,263],[271,300]]){
    const side=a<150?1.67:-1.69;
    strip([wharf(a,side),wharf(b,side)],.105,'slabs',.093);
    for(let i=a+1;i<b-1;i+=4.12)
      strip([wharf(i,-1.4),wharf(i,1.4)],.042,'quayApron',.095);
  }
}

export function starEdgeObjects({panel,tree,beam,P}){
  // June 2026, looking towards 48–64 Xinguang: recessed glazing
  // between light tile returns. No inferred lettering or doorway changes.
  for(const [i,[a,b]] of [[1162,1198],[1208,1224],[1224,1245]].entries()){
    const f=(s,t,r,h,v,w,c)=>panel(north(s,r),north(t,r),h,v,w,c);
    const tint=[0xab7967,0xc7b19a,0x996958][i];
    const span=(b-a)/Math.round((b-a)/4.2);
    for(let j=0;j<Math.round((b-a)/span);j++){
      const s=a+j*span,t=s+span;
      for(let n=0;n<4;n++){
        const y=6.1+n*3.19;
        f(s,t,266.78,y-.75,1.02,1.14,tint);
        f(s+.27,t-.27,266.97,y+.5,1.56,.45,(n+j)%3?0x536267:0x36494d);
        for(const u of [s+.26,t-.32,s+span*.45])f(u,u+.083,267.22,y+.5,1.65,.16,0xc4c4b8);
        f(s,t,266.91,y+1.56,.41,1.26,0xb08d7e);
        if((n*3+j)%5===2){
          f(s+.42,s+1.28,267.59,y-.36,.66,.53,0xc5c6c0);
          for(let k=0;k<5;k++)f(s+.49,s+1.19,267.88,y-.56+.1*k,.04,.043,0x707977);
        }
      }
      f(s+.14,t-.14,268.15,3.57,.21,2.84,0x757b7b);
      f(s+.14,t-.14,269.53,3.78,.42,.16,(j===4&&i===0)?0x98362b:0x565551);
    }
  }
  for(const [i,[x,z]] of lawn.entries()){
    const v=1+.17*Math.cos(i*1.75);
    tree(x,z,v,1.33,.04);
    beam(P([x,z],.07),P([x+.13,z-.16],2.46*v),.13,0x645641);
  }
  // Low planting seen on both sides of the approach. Stop before
  // every transverse opening instead of carrying a solid wall through.
  for(const [a,b,r] of [[17,54,2.02],[74,103,2.01],[119,137,2.08],
     [171,184,-2.33],[192,217,-2.28],[231,262,-2.21],[273,299,-2.27]]){
    for(let s=a;s<b-1;s+=1.48){
      const h=.46+.14*Math.sin(s*.37);
      panel(wharf(s,r),wharf(Math.min(b,s+1.55),r),.1+h*.5,h,.85,s%4>2?0x617c42:0x526a32);
      tree(...wharf(s,r),.17,.99,.29,.5,true);
    }
  }
  // White swan-neck stanchions on the stone coping, not on the runner
  // line. Use existing railing anchors and retain the notch and berth gaps.
  for(let k=1;k<=3;k++){
    const [x,z]=coralBank[k-1],[u,v]=coralBank[k],l=Math.hypot(u-x,v-z);
    const n=Math.ceil(l/2.4);
    for(let j=0;j<n;j++){
      const p=(d,h)=>P([x+(u-x)*j/n-(v-z)*d/l,z+(v-z)*j/n+(u-x)*d/l],h);
      beam(p(0,.21),p(0,.62),.071,0xeaece8);
      beam(p(0,.62),p(.085,.82),.071,0xe5e7e4);
      beam(p(.085,.82),p(.233,.89),.07,0xf3f3ef);
      beam(p(.233,.89),p(.26,.84),.069,0xd7dbdc);
    }
  }
}
