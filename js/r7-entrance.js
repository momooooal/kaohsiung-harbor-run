import {world,local,floor,footing,angle,stairs,top,base,lip,stairX,upX,comb,lower,liftY,pitch} from '../data/r7-concourse.js';
import {stationModel} from './r9-model.js?v=stream7';

const steel=0xbfc7ce,brass=0xe7b747,metal='metal';
export function align(model){
  const origin=world(0,0);
  model.group.name='R7 獅甲站';
  model.group.position.set(origin.x,0,origin.z);
  model.group.rotation.y=angle;
}

// Fixed stairs descend on the right. The left belt runs only outwards.
// Both use the cut-out, canopy, glazing and fascia of the street model.
// Follow the actual four flights and their three landings when entering.
// Select the moving belt at B1 for ascent. Hold the lane while reversing
// mid-flight, and switch across the flat platforms only.
export function shihjiaStairPose(e,u){
  const [x0,s0]=local(e.a),[x1,s1]=local(e.b),s=s0+(s1-s0)*u;
  const f=Math.max(0,Math.min(1,(s-base-.45)/(s0-base-.45)));
  const g=Math.max(0,Math.min(1,(lip-s)/(lip-s1)));
  const lane=e.ascending?upX:stairX;
  const stair=footing(s,top),h=e.ascending?liftY(s):stair.h;
  const scale=(e.b.y-e.a.y)/(top-floor);
  const p=world(lane+(x0-lane)*f+(x1-lane)*g,s,e.a.y+(h-floor)*scale);
  if(!e.ascending&&stair.foot){
    p.s=-s;p.stair={h:h*scale,foot(side,moving){
      const t=stair.foot(side,moving);
      return {s:-t.s,h:t.h*scale};
    }};
  }
  return p;
}

// Street → four shallow granite treads → the upper platform.
// Both e.a and e.b are sampled at their own survey-side anchors.
export function shihjiaApronPose(e,u){
  const [x0,s0]=local(e.a),[x1,s1]=local(e.b);
  const s=s0+(s1-s0)*u;
  return world(x0+(x1-x0)*u,s,footing(s,e.b.y).h);
}

export function entrance(scene,linked=false){
  const model=stationModel(scene,true);
  align(model);
  const {box,beam}=model;
  for(const {s,a,b,y} of stairs){
    const outside=s<lip,x=outside?0:stairX,w=outside?5.2:1.67;
    box(x,s,y-.102,w,b-a,.204,outside?0xc3b8a6:0xb39884);
    if(linked&&!outside){
      for(let k=0;k<3;k++)box(x,a+.044+k*.014,y+.004,w,.007,.008,0x866f64);
      box(x,s,y+.002,.006,b-a,.005,0x9b8173);
      if(b-a>.35)for(const ds of [-.038,0,.038])
        box(x,b-.22+ds,y+.005,w,.022,.009,0xc4a765);
      continue;
    }
    box(x,a+.029,y+.003,w,.05,.006,outside?0x9f9889:0x725e53);
    if(b-a>.35){
      const line=outside?b-.35:b-.18,width=outside?.49:.084;
      box(stairX,line,y+.005,1.64,width,.01,0xdcb455);
      for(let i=0;i<18;i++)box(stairX+(i-8.5)*.086,line,y+.012,.028,width-.01,.012,0xf1ce74);
    }
  }
  for(const x of [-2.12,2.12]){
    for(const s of [-7.15,-5.88])beam([x,s,.02],[x,s,s<-7?.85:1.18],.036,steel);
    beam([x,-7.38,.8],[x,-5.69,1.24],.04,steel);
    beam([x,-7.38,.54],[x,-5.69,.98],.034,steel);
  }
  const tilt=Math.atan2(liftY(lower)-top,lower-comb);
  function panel(x,a,b,h1,h2,w,height,color,type,clearance=false){
    const mid=(a+b)/2;
    box(x,mid,(h1+h2)/2,w,Math.hypot(b-a,h2-h1),height,color,type,false,Math.atan2(h2-h1,b-a));
    if(clearance)for(let s=a+.125;s<b;s+=.25){
      const y=h1+(h2-h1)*(s-a)/(b-a);
      // Narrow vertical bounds follow the incline rather than its entire AABB.
      box(x,s,y,w,.25,.025,color,type,true);
    }
  }
  box(upX,(lip+comb)/2,top-.05,1.46,comb-lip+.02,.10,steel,'metal');
  for(const x of [-1.51,-.15]){
    for(const [a,b] of [[lip,comb],[comb,lower],[lower,base]]){
      const y=liftY(a),z=liftY(b);
      panel(x,a,b,y+.36,z+.36,.13,.93,0x9ea5a5,'metal');
      const hand=linked?1.19:.85;
      panel(x,a,b,y+hand,z+hand,.13,.1,0x202329,'stone',true);
      if(linked)panel(x,a,b,y+.96,z+.96,.122,.403,0x9ca4aa,metal);
      panel(x,a,b,y+.12,z+.12,.15,.07,0x777c84,'metal');
    }
    for(const s of [lip,base]){
      box(x,s,liftY(s)+.4,.15,.14,.83,0x424344,'metal',true);
      box(x,s-.075,liftY(s)+.55,.09,.01,.09,0xe14530,'glow');
    }
  }
  panel(upX,comb,lower,top-.29,liftY(lower)-.29,1.25,.35,0x343338);
  box(upX,(lower+base)/2,liftY(lower)-.07,1.33,base-lower,.14,steel,'metal');
  // The film shows continuous rails at two heights. Straight runs
  // meet horizontal pairs at every landing instead of following each riser.
  if(linked){
    const corners=stairs.filter(t=>t.b-t.a>.5).flatMap(({a,b,y})=>[[a,y],[b,y]]);
    corners.push([base,floor],[base+.37,floor]);
    for(let n=1;n<corners.length;n++){
      const [a,y]=corners[n-1],[b,z]=corners[n];
      const posts=Math.ceil((b-a)/1.28);
      for(const x of [.02,1.444]){
        for(const h of [.68,.96])beam([x,a,y+h],[x,b,z+h],h>.8?.036:.026,steel);
        for(let k=0;k<posts;k++){
          const u=a+(b-a)*k/posts,r=y+(z-y)*k/posts;
          beam([x,u,r-.145],[x,u,r+.955],.027,steel);
          beam([x,u,r-.026],[x,u,r+.022],.052,steel);
        }
        if(n===1||n===corners.length-1){
          const [u,r]=n===1?[a,y]:[b,z];
          beam([x,u,r+.68],[x,u,r+.96],.028,steel);
        }
      }
      panel(-.038,a,b,y+.226,z+.226,.071,.76,0x998376,metal);
      panel(-.038,a,b,y+.634,z+.634,.073,.04,steel,metal);
    }
  }else for(const x of [-.02,1.45]){
    let prev=[x,lip-.48,top+.89];
    for(let i=4;i<stairs.length;i++){
      const {s,y,a,b}=stairs[i],here=[x,s,y+.89];
      beam(prev,here,.032,steel);
      if(i%4===0||b-a>.5)beam([x,s,y-.04],here,.028,steel);
      prev=here;
    }
    beam(prev,[x,base+.38,prev[2]],.032,steel);
  }
  for(const x of [-1.65,1.65]){
    for(let a=lip;a<base;a+=1.22){
      const b=Math.min(a+1.22,base),s=(a+b)/2,y=liftY(s);
      const ceiling=Math.min(.63,y+3.95);
      box(x,s,(y-1+ceiling)/2,.16,b-a,ceiling-y+1,0xc9c9c3,'stone',true);
      box(x*.95,a,y+.93,.014,.018,2.96,0x919393);
    }
  }
  if(linked){
    // 49c766b6 00:00–00:30 and cbd4eccf 01:04–01:37. The belt
    // is enclosed by brushed stainless side panels all the way up.
    // Low brushed reveal and high stainless cladding on the incline.
    // Do not close the gap at the lower comb or alter the boarding lane.
    for(const x of [-1.51,-.15]){
      const rim=x<-.8?x+.059:x-.059;
      const shades=[0xc7cdd2,0xb3b8bd,0x9da3a9,0xa4a9ac,0xb3bbc2,0xc6cfd3,0x9ca3ac];
      for(let k=0;k<shades.length;k++){
        const h=.242+k*.137;
        panel(rim,comb,lower,top+h,floor+h,.019,.119,shades[k],metal);
      }
      for(const h of [.18,1.111])panel(rim,comb,lower,top+h,floor+h,.049,.052,0xe5edf1,metal);
    }
    for(const x of [-1.54,-.12]){
      panel(x,comb,lower,top+.73,floor+.73,.06,.035,steel,metal);
      panel(x,comb,lower,top+.51,floor+.51,.055,.03,0x869498,metal);
      for(let n=0;n<14;n++){
        const s=comb+(lower-comb)*n/14;
        box(x,s,liftY(s)+.46,.138,.01,.70,0x8a9395,metal);
      }
    }
    for(const x of [-1.55,1.55]){
      for(let a=lip;a<base;a+=1.22){
        const b=Math.min(a+1.22,base),s=(a+b)/2;
        for(const dy of [.09,.16])box(x,s,liftY(s)+dy,.04,b-a,.03,0x626669,metal,false,tilt);
      }
      for(let s=lip;s<5.5;s+=1.25){
        box(x,s,1.31,.07,.075,1.54,steel,metal);
        box(x,s+.59,1.31,.035,1.17,1.42,0x749994,'glass');
      }
      box(x,.32,2.07,.102,10.88,.098,steel,metal);
    }
    // Recessed transition at the lower comb.
    for(const x of [-1.52,-.15]){
      box(x,base+.075,floor+.47,.136,.018,.37,0xe7b747);
      box(x,base+.085,floor+.48,.085,.018,.15,0x313b45);
    }
  }
  // Opaque back of the green glass above the throat and slatted light strips.
  box(0,5.62,1.25,3.85,.08,1.64,0x68918c,'glass');
  box(0,5.69,-.18,3.8,.15,1.59,0xc2c4bc);
  box(0,5.61,-.53,3.38,.054,.045,0x818682);
  for(const x of [-1.4,-.7,0,.7,1.4])box(x,5.58,1.08,.033,.036,.98,steel,metal);
  for(let s=5.63;s<base;s+=.6){
    const y=liftY(s)+3.47;
    box(0,s,y,3.22,.70,.14,0xbebfc0,'stone',false,tilt);
    box(0,s-.29,y+.046,3.2,.014,.09,0x7a848a,'metal',false,tilt);
    if(Math.round((s-5.63)/.6)%4===0){
      box(0,s,y-.092,1.25,.36,.039,0x696d77,'metal',false,tilt);
      for(const a of [-.084,.084])box(0,s+a,y-.12-a*.52,1.12,.096,.037,0xfffcf4,'glow',false,tilt);
    }
  }
  for(const x of [-1.13,1.13])for(let s=-5;s<2;s+=2.2)
    beam([x,s,2.77-s*.155],[x,s,2.8-s*.155],.106,0xfffff0,'glow');
  box(0,-2.4,2.38,1.4,.12,.23,0x202326);
  for(const side of [1,-1])model.sign(0,-2.4-.07*side,2.38,1.29,.18,'R7　獅甲站','',side===1?0:Math.PI,'#201f1f','#f55241');
  model.finish();

  const count=Math.ceil((lower-comb+1.53)/pitch);
  const step=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial(),count*(linked?6:5));
  if(linked){
    // CBD4ECCF 01:14–01:21. Ridges follow the moving tread and its riser.
    step.material.map=model.texture('R7 tread grooves',512,8,(c,w,h)=>{
      c.fillStyle='#87888a';c.fillRect(0,0,w,h);
      c.fillStyle='#fdfdfb';
      for(let i=0;i<128;i++)c.fillRect(i*4,0,1.73,h);
    });
  }
  step.frustumCulled=false;step.layers.set(1);model.group.add(step);
  const item=new THREE.Object3D();
  const stride=linked?6:5;
  for(let i=0;i<count;i++)for(let j=0;j<stride;j++)
    step.setColorAt(i*stride+j,new THREE.Color([linked?0x76777b:0x37383c,brass,brass,brass,linked?0x696972:0x212426,brass][j]).convertSRGBToLinear());
  function animate(progress){
    const mod=(pitch-progress%pitch)%pitch;
    step.instanceMatrix.needsUpdate=true;
    for(let i=0;i<count;i++){
      const s=comb-.76+i*pitch+mod,h=liftY(s);
      const set=(j,x,y,z,w,v,d)=>{
        item.position.set(x,y,-z);item.scale.set(w,v,d);item.updateMatrix();step.setMatrixAt(i*stride+j,item.matrix);
      };
      set(0,upX,h-.134,s,1.17,.268,pitch);
      set(1,upX,h+.003,s-.16,1.17,.006,.024);
      set(2,upX-.566,h+.003,s,.029,.006,pitch);
      set(3,upX+.566,h+.003,s,.029,.006,pitch);
      set(4,upX,h-.103,s+.19,1.08,.19,.005);
      if(linked)set(5,upX,h+.004,s,.024,.007,pitch);
    }
  }
  animate(0);
  return {model,animate};
}
