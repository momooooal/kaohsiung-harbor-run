// Heart of Love River. Scene metres east / south. References: Kaohsiung
// Travel images 18372 (overhead, south up), 14101 (west-lake revetments),
// 18373 (bridge rail joints), 18370 (portal back towards Tongmeng) and
// 18375 (tile banding at the east pool). Heights and fixtures approximate.
// Read the same bank, bridge footprint and levels as the existing meshes.
// No new walking edges, POIs, or replacement structures.
import survey from '../data/preview-landmarks.js';
import river from '../data/preview-river.js';
import {westLakeWaterline} from './west-lake-lower-bank.js';
import {heartBridgeLevel} from './heart-bridge.js?v=eastarch21';

const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
const length=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const concrete=0xb2aea2, chalk=0xe3e5dc, paint=0xe5e2d8;
const verge=0x607438;

export function lakesDetail(kit){
  const {key,nearby}=kit;
  if(!nearby.has(key(1404,-4760)))return;
  xindeCorner(kit);
  boai(kit);
  skywalk(kit);
  westLake(kit);
  longxinBend(kit);
  eastLakeOutlet(kit);
  farBank(kit);
}

// Bridge lanes, then the three planted dividers south of the flyover.
// The mapped zebra crossings already have their own paint in street-ground.
function boai({panel,P,beam,tree,slab}){
  const [nw,ne,se,sw]=survey.features.boaiDeck.line;
  const deck=(t,v)=>mix(mix(nw,sw,t),mix(ne,se,t),v);
  const lane=(a,b,w,h=.109,c=paint)=>panel(a,b,h,.008,w,c);
  for(const f of [.135,.908])lane(deck(.074,f),deck(.987,f),.13);
  for(const t of [.27,.80])for(const f of [.819,.654]){
    lane(deck(t+.068,f),deck(t-.009,f),.17);
    for(const d of [-1,1])lane(deck(t+.017,f+d*.015),deck(t-.017,f),.16);
  }
  for(const f of [.445,.58])for(let i=0;i<5;i++){
    lane(deck(.04+i*.19,f),deck(.10+i*.19,f),.13);
  }
  for(const d of [-.003,.003])lane(deck(.062,.51+d),deck(1,.51+d),.117,.111,0xe0af53);
  // Recessed roadway drains and the slender edge under the coping.
  for(const s of [0,1]){
    const f=s?.914:.127;
    for(const t of [.14,.50,.9]){
      panel(deck(t,f),deck(t+.016,f),.105,.015,.31,0x454949);
      for(let j=0;j<7;j++){
        const u=t+.001+j*.0023;
        lane(deck(u,f-.0038),deck(u,f+.0038),.038,.118,0x8e8f85);
      }
    }
    panel(deck(.047,s),deck(1,s),1.19,.044,.177,0xa4a69f);
    panel(deck(.047,s),deck(1,s),.49,.071,.32,0xc8c6bb);
    for(let i=1;i<12;i++){
      const a=deck(i/12,s),b=deck(i/12+.005,s);
      panel(a,b,.889,.797,.271,0xe0dfd2);
      panel(a,b,1.303,.085,.316,0xdcd9ca);
    }
  }
  const at=(d,o=0)=>[1406.6-.0582*d+o,-4758+d];
  // The narrow strips outside the planted side verges are separate from
  // the tiled walking surfaces. Keep the portals under the arch clear.
  for(const s of [-1,1]){
    const edge=d=>at(d,s*(17.25-.011*d));
    slab([at(0,s*11),edge(0),edge(91),at(91,s*11),at(0,s*11)],.049,0x73726d);
    lane(at(4,5.68*s),at(91,5.68*s),.13,.069);
    lane(at(3,16.19*s),at(90,15.4*s),.13,.069);
    for(let d=6;d<84;d+=8)lane(at(d,9.32*s),at(d+3,9.32*s),.13,.068);
    lane(at(5,1.17*s),at(90,1.17*s),.105,.073,0xe4ab4f);
  }
  lane(at(87,-15.4),at(87,-1.24),.38,.073);
  for(const [start,end] of [[6,32],[33,58],[59,90]]){
    panel(at(start),at(end),.162,.206,1.94,concrete);
    panel(at(start+.14),at(end-.14),.256,.103,1.64,0x5a5744);
    for(let d=start+.28;d<end-.6;d+=1.76){
      const h=.28+.07*Math.cos(d);
      panel(at(d),at(Math.min(end-.2,d+1.73)),.3+h/2,h,1.5,d%3<1?0x6e823f:verge);
    }
  }
  for(const d of [13,23,38,51,63,74,85])tree(...at(d),.96+Math.cos(d)*.18,1.08,.27);
  for(const d of [17,46,80]){
    const p=at(d);
    beam(P(p,.26),P(p,9.92),.104,0x8d9491);
    for(const s of [-1,1]){
      beam(P(p,9.05),P(at(d,2.23*s),10.29),.055,0xb7bbb2);
      panel(at(d,2.16*s),at(d,3.13*s),10.27,.142,.373,0xd4d3c9);
    }
  }
  // Tongmeng junction seen from the turn on the west walk and from above.
  // Keep corners outside the through paths and painted crossing approaches.
  for(const [x,z,sign] of [[1386.22,-4668.8,1],[1416.7,-4668.3,-1]]){
    const q=(d,y,l=0)=>P([x+sign*d,z+l],y);
    beam(q(0,.09),q(0,6.18),.111,0x69716a);
    for(let i=0;i<5;i++)beam(q(0,.28+i*.28),q(0,.41+i*.28),.123,0xd7b642);
    beam(q(0,5.98),q(5.37,5.98),.088,0x737d76);
    beam(q(0,5),q(2.76,5.97),.048,0x84908a);
    panel([x+sign*4.04,z],[x+sign*5.38,z],5.73,.54,.28,0x33393a);
    for(const d of [4.28,4.71,5.14]){
      beam(q(d,5.73,-.133),q(d,5.73,-.205),.153,0x181e1e);
      beam(q(d,5.73,.133),q(d,5.73,.205),.153,0x181e1e);
    }
    panel([x-.17,z],[x+.17,z],2.93,.79,.41,0x39413d);
  }
  // North-west rooftop lantern above the tower's existing parapet.
  for(const [y,h,r,c] of [[78.67,1.94,3.11,0xdbc8af],[79.81,.42,3.23,0x887b6f],
    [80.39,.88,2.44,0x64817a],[81.13,.64,2.06,0x50766d],[81.74,.64,1.41,0x42675e]]){
    beam(P([1426,-4629],y-h/2),P([1426,-4629],y+h/2),r,c);
  }
}

// The two rails follow the raised deck, even where it crosses the lower
// walks on either side of the road. Never derive their levels from x/z.
function skywalk({P,beam}){
  const line=survey.features.heartWalk.line;
  const edge=(i,d,y)=>{
    const p=line[i],a=line[Math.max(i-1,0)],b=line[Math.min(i+1,line.length-1)],k=d/length(a,b);
    return P([p[0]+(b[1]-a[1])*k,p[1]-(b[0]-a[0])*k],
      .132+heartBridgeLevel(Math.max(1,i),i?1:0)+y);
  };
  // Twin stay sockets and the slim finials on the existing splayed
  // portal. The dark stays themselves belong to heart-arch-frame.
  const cap=(d,y)=>edge(5,d,0).setY(y);
  for(const side of [-1,1]){
    const leg=y=>side*(2.94+y*.139);
    beam(cap(leg(17.8),17.78),cap(leg(17.8),18.95),.033,0x8b9088);
    for(const y of [17.18,17.64]){
      const p=cap(leg(y),y),axis=edge(4,0,0).sub(edge(6,0,0)).setY(0).normalize();
      const bolt=d=>p.clone().addScaledVector(axis,d);
      beam(bolt(-.375),bolt(.375),.147,0x3d484c);
      for(const s of [-1,1])beam(bolt(s*.374),bolt(s*.429),.084,0xa7afa6);
    }
  }
  for(let i=1;i<line.length-1;i++){
    for(const side of [-1,1]){
      const u=(j,d,y)=>edge(j,d*side,y);
      beam(u(i-1,2.028,.042),u(i,2.028,.042),.043,0xbabdb6);
      beam(u(i-1,2.064,.581),u(i,2.064,.581),.015,0xc3cac6);
      beam(u(i-1,2.122,.884),u(i,2.122,.884),.016,0xc3cac6);
      // The individual rail spans use their own local normals in
      // route-landmarks. Join both ends at each bend rather than sliding
      // the deck or changing the runner's lateral offset.
      if(i<line.length-2){
        const [x,z]=line[i];
        for(const y of [.38,.61,.84,1.19]){
          const tip=direction=>{
            const [u,v]=line[i+direction];
            const d=side*direction*(1.96+(y-.13)*.19)/length(line[i],line[i+direction]);
            return P([x+(v-z)*d,z-(u-x)*d],heartBridgeLevel(i,1)+y);
          };
          beam(tip(-1),tip(1),y>1?.063:.031,chalk);
        }
      }
      // The mitre joint follows the outside of the white handrail.
      const crown=u(i,2.162,1.058);
      for(const j of [i-1,i+1]){
        beam(crown,crown.clone().lerp(u(j,2.162,1.058),.031),.074,0xc9c7bc);
      }
      beam(u(i,2.025,.09),u(i,2.244,.788),.047,chalk);
      beam(u(i,2.244,.788),u(i,2.098,.979),.048,chalk);
      beam(u(i,2.085,.984),u(i,2.217,.984),.045,0xabaeaa);
    }
  }
}

// Select sections of the actual shore. At a concave corner the inset must
// turn with the bank, not with a screen-space or runner-facing direction.
function bank(from,to){
  const edge=westLakeWaterline(river.outer[0]);
  const a=edge.findIndex(([x,z])=>x===from[0]&&z===from[1]);
  const b=edge.findIndex(([x,z],i)=>i>a&&x===to[0]&&z===to[1]);
  return a<0||b<0?[]:edge.slice(a,b+1);
}
function margins(line){
  return line.map((q,i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
    const l=length(a,b);
    return d=>[q[0]+d*(b[1]-a[1])/l,q[1]-d*(b[0]-a[0])/l];
  });
}

// Two ranks of low, rounded granite, speckled with darker stones at water
// level. One instanced batch per visible cell, no per-rock draw calls.
function revetment({key,nearby,group},line,opening){
  const rim=margins(line);
  const bins=new Map();
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i],n=Math.ceil(length(a(0),b(0))/.89);
    for(let j=0;j<n;j++)for(let row=0;row<2;row++){
      const wave=Math.sin(j*2.73+i*7.1+row);
      const d=.16+.67*row+.11*wave;
      const [x,z]=mix(a(d),b(d),(j+.34+row*.39)/n);
      const id=key(x,z);
      if(!nearby.has(id)||opening(x,z))continue;
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push([x,z,row,wave]);
    }
  }
  if(!bins.size)return;
  const shape=new THREE.IcosahedronGeometry(1,0);
  const rock=new THREE.MeshLambertMaterial({flatShading:true});
  const pose=new THREE.Object3D();
  let batches=bins.size;
  for(const rows of bins.values()){
    const stones=new THREE.InstancedMesh(shape,rock,rows.length);
    stones.name='西湖・沿水卵石護岸';
    // This Three.js revision tests untransformed instance geometry.
    // Visibility is already managed by the parent's metre-cell bounds.
    stones.frustumCulled=false;
    stones.addEventListener('dispose',()=>{
      if(--batches===0){shape.dispose();rock.dispose();}
    });
    rows.forEach(([x,z,row,w],i)=>{
      pose.position.set(x,.094-.134*row,z);
      pose.rotation.set(.36*w,i*1.61,.18*w);
      pose.scale.set(.62+.08*w,.46-.109*row+.056*w,.57-.063*w);
      pose.updateMatrix();
      stones.setMatrixAt(i,pose.matrix);
      stones.setColorAt(i,new THREE.Color([0x998f78,0x786e60,0xa49c88,0x8d8675,0x6d695d][i%5])
        .convertSRGBToLinear().multiplyScalar(1-.2*row));
    });
    group(rows[0][0],rows[0][1]).add(stones);
  }
}

function westLake(kit){
  const {P,panel,beam,tree}=kit;
  const shore=bank([1247,-4677],[1313.6,-4741.4]);
  // Leave both timber bridge landings and the existing lower arc clear.
  revetment(kit,shore,(x,z)=>x<1259||x>1321&&x<1336&&z< -4694);
  const rim=margins(bank([1263,-4662],[1360,-4673.1]));
  // The lower walk's guard already wraps the headland. Join its final
  // post from the south, staying shore-side of the curved outer path.
  rim.push(d=>[1364.04+(d+.77)*-.874,-4676.24+(d+.77)*-.486]);
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i];
    panel(a(-.77),b(-.77),.11,.19,.38,0xaca697);
    for(const h of [.26,.407,.556,.708,.856,1.075]){
      const d=-.77+.094*h;
      beam(P(a(d),h),P(b(d),h),h>1?.055:.019,0xe1e4df);
    }
    const n=Math.ceil(length(a(0),b(0))/1.93);
    for(let j=0;j<n;j++){
      const p=(d,h)=>P(mix(a(d),b(d),j/n),h);
      beam(p(-.77,.19),p(-.59,.9),.047,chalk);
      beam(p(-.59,.9),p(-.668,1.063),.049,chalk);
    }
    // Terrace paving behind the rail, following the curve of the lake.
    panel(a(-1.91),b(-1.91),.043,.035,1.98,0xc2bca9);
  }
  // Low stone seats and planted strips face the water. The openings
  // between them coincide with the two paths down from the west lawn.
  for(const line of [
    [[1302,-4640.7],[1313,-4642.66],[1323,-4644.84],[1330.3,-4646.28]],
    [[1336.6,-4647.57],[1344.1,-4650.6],[1352,-4654.25],[1360,-4659.2]],
    [[1370.6,-4662.8],[1374,-4668.8],[1376,-4675.1],[1377,-4682]]
  ]){
    const face=margins(line);
    for(let i=1;i<face.length;i++){
      const a=face[i-1],b=face[i];
      panel(a(0),b(0),.225,.406,.52,0x918a7e);
      panel(a(0),b(0),.472,.094,.655,0xc1bcab);
      panel(a(-.63),b(-.63),.201,.34,.73,0x606e39);
      for(let j=0;j<4;j++){
        panel(mix(a(-.61),b(-.61),j/4),mix(a(-.61),b(-.61),(j+.98)/4),.409,
          .205+.04*Math.cos(i+j),.669,[verge,0x75854a,0x6e7a3a][(i+j)%3]);
      }
    }
  }
  // Trees on the Tongmeng side of the outer promenade (not across the
  // opening to the park or on the lower parallel walk).
  for(const [x,z,k] of [[1253,-4646,1.27],[1263,-4638.4,1.06],[1272.8,-4634.24,.92],
    [1291.7,-4632.2,1.21],[1304.5,-4633.1,1.08],[1318.2,-4635.9,1.05],
    [1333.7,-4639.1,1.31],[1348.6,-4644.1,1.19],[1375.8,-4696.8,.88]]){
    beam(P([x,z],.07),P([x,z],3.38),.151,0x665747);
    for(const d of [-1,1])beam(P([x,z],2.32),P([x+1.03*d,z+.59*d],3.82),.071,0x73624e);
    tree(x,z,k,1.19,2.86,.5,true);
  }
  // Warm-clad residential skyline beyond the west lake. Add roof masses
  // to the existing blocks without repainting or shifting their façades.
  for(const [x,z,h,dx,dz] of [[1196,-4570,47,5.55,-1.85],[1228,-4580.7,47,5.55,-1.85],
    [1246,-4584,47,5.55,-1.85],[1348,-4578,60,8.23,.51]]){
    const a=[x,z],b=[x+dx,z+dz];
    panel(a,b,h+1.88,3.8,4.1,0xb8a18d);
    panel(a,b,h+3.96,.37,4.53,0xd2c2ae);
    for(let i=0;i<4;i++)panel(a,b,h+2.22+i*.361,.169,4.15,0x666666);
  }
}

// Curved spillway at the shallow end of the east pool, down below the
// upper landing. The existing span and the lower trail keep their levels.
function eastLakeOutlet({panel,beam,P}){
  // Pale pavers with a red inner band. Follow the existing lower rail
  // around the concave side; do not draw over the raised bridge or stair.
  const shore=margins(bank([1445,-4759],[1471,-4693]));
  for(let i=1;i<shore.length;i++){
    const a=shore[i-1],b=shore[i];
    panel(a(-.86),b(-.86),.048,.025,1.41,0xc4baa8);
    panel(a(-1.53),b(-1.53),.069,.012,.30,0xa96855);
    const n=Math.ceil(length(a(0),b(0))/3.52);
    for(let j=0;j<n;j++){
      const p=d=>mix(a(d),b(d),j/n);
      panel(p(-.15),p(-1.69),.068,.012,.115,0xa96855);
    }
  }
  // Pilaster returns and dark parapet line on the red stepped apartment
  // front behind the lake. Reuse the eaves of east-lake's 38 m shell.
  for(const [x,z,end] of [[1461.3,-4634.8,1468],[1470.6,-4637.8,1478.4],[1478.5,-4638.9,1493]]){
    const p=u=>[u,z-.49+.048*(u-x)];
    panel(p(x),p(end),38.16,.41,1.17,0x984e44);
    for(const u of [x+.17,end-.17])panel(p(u-.167),p(u+.167),23.91,28.54,.71,0xb16d59);
    panel(p(x),p(end),37.76,.23,1.36,0xd7b6a2);
  }
  const edge=margins(bank([1460,-4692],[1467,-4677]));
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i];
    panel(a(-.41),b(-.41),.192,.344,.82,0x907f6b);
    panel(a(-.41),b(-.41),.391,.077,.874,0xb6a798);
    if(i!==2)continue;
    // Lip and foot of the small overflow, separate from the river channel.
    for(let j=0;j<17;j++){
      const p=(d,h)=>P(mix(a(d),b(d),.26+j*.03),h);
      beam(p(.051,.392),p(.49,.058),.064,j%3?0xc4d8cd:0xe2e6df);
      beam(p(.48,.058),p(.76+.21*Math.sin(j*7),.025),.051,0xc1dbd2);
    }
  }
  const garden=[[1438,-4697],[1441.6,-4699.1],[1445.5,-4699.9],[1450.2,-4699.3],[1454.6,-4698]];
  const m=margins(garden);
  for(const d of [0,1.31,2.61]){
    for(let i=1;i<m.length;i++){
      const y=.167+d*.077;
      panel(m[i-1](d),m[i](d),y,2*y,.93,d===0?0x8f865e:0x707e4b);
      panel(m[i-1](d-.56),m[i](d-.56),y*.94,1.94*y,.27,concrete);
    }
  }
}

// Northern bank as seen from the west curve and the elevated crossing.
// Stop the low wall on either side of the road bridge opening.
function farBank({panel,tree}){
  for(const [from,to] of [[[1556,-4784],[1430,-4803]],[[1375,-4803],[1176,-4734]]]){
    const rim=margins(bank(from,to));
    for(let i=1;i<rim.length;i++){
      const a=rim[i-1],b=rim[i];
      panel(a(-.28),b(-.28),.186,.329,.55,0x8e897a);
      panel(a(-.28),b(-.28),.373,.057,.64,concrete);
      const n=Math.ceil(length(a(0),b(0))/12.6);
      for(let j=1;j<n;j++){
        const q=mix(a(-1.4),b(-1.4),j/n);
        panel(mix(a(-1.36),b(-1.36),(j-.44)/n),mix(a(-1.36),b(-1.36),(j+.43)/n),.42,.76,1.35,0x65764a);
        tree(...q,.42+.12*Math.sin(j),1.41,.029,.5,true);
      }
    }
  }
}

// Xinde looking west. Keep the existing white glass dealership and
// shutter bays. Attach the dark fascia to the two southern bays only.
function xindeCorner({panel,beam,P}){
  const at=(s,r=-3.57)=>[1380+s*.065+r,-4900+s];
  panel(at(74.9),at(82.9),4.46,1.65,.22,0x222a2d);
  for(const h of [3.68,5.25])panel(at(74.9,-3.45),at(82.9,-3.45),h,.06,.11,0x919588);
  for(const s of [75.25,77.46,79.71,82.56]){
    panel(at(s,-3.39),at(s,-2.85),5.27,.047,.059,0x505955);
    panel(at(s-.19,-2.88),at(s+.19,-2.88),5.16,.134,.213,0xdddccd);
  }
  // Two independently facing countdown housings, showing no invented
  // cycle or active walk permission. The crossing stripes already exist.
  for(const [x,z,s] of [[1387.36,-4829.91,1],[1428.48,-4827.96,-1]]){
    const post=[x,z];
    if(s===1){
      beam(P(post,.075),P(post,3.89),.093,0x727c75);
      for(let n=0;n<5;n++)beam(P(post,.27+n*.25),P(post,.389+n*.25),.097,0xdcb343);
    }
    const face=(u,v=0)=>[x+s*u,z+v];
    panel(face(.09),face(.36),2.87,.89,.486,0x555d5c);
    panel(face(.35),face(.39),2.87,.818,.423,0x202b2c);
    for(const h of [2.85,3.28])panel(face(.33),face(.55),h,.038,.493,0x414841);
    for(const v of [-.089,.089])for(const y of [2.54,2.64,2.74]){
      panel(face(.397,v-.049),face(.397,v+.049),y,.017,.013,0x584636);
    }
  }
}

// The short bend just east of Longxin. Place the coping beyond the
// existing handrail, with breaks at either end for the path junctions.
function longxinBend({panel,beam,P}){
  const line=[[1187.1,-4684.9],[1204.9,-4676.9],[1222.9,-4667.5],[1237.7,-4660.5]];
  const rim=margins(line);
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i];
    panel(a(2.35),b(2.35),.204,.337,.457,0x928e80);
    panel(a(2.35),b(2.35),.397,.073,.52,0xc6bdad);
    for(let j=0;j<5;j++){
      const p=t=>mix(a(2.8),b(2.8),t);
      panel(p(j/5),p((j+.97)/5),.388,.68+.107*Math.sin(i*7+j),.68,j%2?0x5e733b:0x546737);
    }
    const q=mix(a(2.35),b(2.35),.39);
    beam(P(q,.42),P(q,3.35),.062,0xdadace);
    beam(P(q,3.32),P(q,3.45),.234,0xe3dfd7);
    panel([q[0]-.47,q[1]],[q[0]+.47,q[1]],3.49,.078,.36,0xd9dace);
  }
}
