import {cheekPairs} from './lake-parapets.js';
import {heartBridgeLevel} from './heart-bridge.js?v=eastarch21';
import {eastLake} from './east-lake.js?v=bridgeview21';

// Bo'ai Road, not the long crossing over the lake. The white portal is
// on the eastern curve. Look underneath from the two lower walks: there
// are concrete heads on the west, not a second copy of the cable portal.
export function archFrame(line,{P,group,beam,panel,tree,slab}){
  eastLake({P,tree,panel,beam,slab});
  const at=(i,d=0)=>{
    const p=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
    const x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z);
    return [p[0]+d*z/length,p[1]-d*x/length];
  };
  const h=i=>.132+heartBridgeLevel(Math.max(1,i),i?1:0);
  const arch=(i,s,y)=>P(at(i,s),h(i)+y);
  const cheeks=cheekPairs({group,origin:line.at(-1),name:'西湖跨路橋・漸升石牆'});
  const stone=0xbdb9ad,ivory=0xe8e8de,cable=0x3d484e;
  const pos=[],rgb=[];
  const face=(a,b,c,d,colour)=>{
    const color=new THREE.Color(colour).convertSRGBToLinear();
    for(const v of [a,b,c,a,c,d]){pos.push(v.x,v.y,v.z);rgb.push(color.r,color.g,color.b);}
  };
  // Closed box girders. Mitred soffit and fascia use the exact same
  // corner tangents and station heights as the walking surface.
  for(let i=1;i<line.length;i++){
    const j=i-1;
    if(i<=2||j>=17){
      for(const sign of [-1,1]){
        face(arch(j,sign*1.53,-.89),arch(i,sign*1.53,-.89),
          P(at(i,sign*1.53),.02),P(at(j,sign*1.53),.02),0x98978d);
      }
    }
    for(const sign of [-1,1]){
      const s=sign*2.25,t=sign*1.61;
      face(arch(j,s,0),arch(i,s,0),arch(i,s,-.28),arch(j,s,-.28),ivory);
      face(arch(j,s,-.28),arch(i,s,-.28),arch(i,t,-.28),arch(j,t,-.28),stone);
      face(arch(j,t,-.28),arch(i,t,-.28),arch(i,t,-.99),arch(j,t,-.99),0xd6d1c4);
      beam(arch(j,s,-.23),arch(i,s,-.23),.054,0x9c9b94);
      if(i===line.length-1){
        // At the plaza the coping climbs from pavement level. The metal
        // rail takes over only at the far end of the masonry.
        const atWall=(t,w,dy)=>arch(j,w,dy).lerp(arch(i,w,dy),t);
        cheeks.wall(atWall,sign,[
          [0,1.94,1.07,.32,-.26,stone,0xd8d6ca],
          [.57,1.93,1.04,.33,-.26,0xb8b8af,0xd8d6ca],
          [.81,1.93,.68,.34,-.28,stone,0xd8d6ca],
          [1,1.96,.115,.30,-.29,stone,0xd8d6ca]
        ]);
        for(const [a,b] of [[0,.57],[.57,.81],[.81,1]]){
          const ys=t=>t<.6?.81:t<.9?.46:-.1;
          beam(atWall(a,1.922*sign,ys(a)),atWall(b,1.922*sign,ys(b)),.032,0x555750);
        }
      }else{
        // Slender white infill bars follow the outward kink of the posts.
        for(const y of [.24,.49,.72,.97,1.08]){
          const offset=sign*(1.96+(y-.13)*.19);
          beam(arch(j,offset,y-.132),arch(i,offset,y-.132),.018,0xe4e7e1);
        }
        beam(arch(i,sign*1.95,.02),arch(i,sign*2.22,.87),.066,ivory);
        beam(arch(i,sign*2.22,.87),arch(i,sign*2.12,1.08),.06,ivory);
      }
      beam(arch(i,s,-.21),arch(i,t,-.72),.089,stone);
    }
    face(arch(j,-1.61,-.99),arch(i,-1.61,-.99),arch(i,1.61,-.99),arch(j,1.61,-.99),stone);
    if(i<line.length-1){
      beam(arch(i,-2.12,-.23),arch(i,2.12,-.23),.088,stone);
    }
    // The overhead view from the bridge shows a charcoal walk with
    // narrow sweeping pale bands, also visible towards the east.
    if(i<line.length-4){
      for(const sign of [-1,1]){
        const knot=k=>arch(k,sign*.51*Math.sin((k+1)*1.6),.01);
        beam(knot(j),knot(i),.042,sign===1?0xc2d4d2:0xe0ddd2);
      }
    }
  }
  cheeks.finish();
  for(const i of [14,17,2]){
    const a=at(i,-.91),b=at(i,.91),head=h(i)-1.09;
    panel(a,b,head/2,head,1.19,0xa49e8e);
    panel(at(i,-1.91),at(i,1.91),head-.22,.65,1.62,stone);
    panel(at(i,-1.48),at(i,1.48),head+.031,.14,1.25,0x464845);
  }
  // Two square, splayed legs, a single high tie and cable anchor shoes.
  const block=(lo,hi,a,b,colour)=>{
    const ring=(p,w)=>[[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>p.clone().add(new THREE.Vector3(x,0,z)));
    const l=ring(lo,a),u=ring(hi,b);
    for(let i=0;i<4;i++)face(l[i],l[(i+1)%4],u[(i+1)%4],u[i],colour);
    face(...u,colour);
  };
  const top=17.8,leg=(s,y)=>P(at(5,s*(2.94+y*.139)),y);
  for(const s of [-1,1]){
    block(leg(s,.02),leg(s,1.91),1.02,.8,0x77736b);
    block(leg(s,1.91),leg(s,top),.61,.25,ivory);
    for(const i of [1,10]){
      const end=arch(i,s*2.53,-.35);
      beam(arch(i,s*1.36,-.73),end,.195,stone);
      beam(end,leg(s,top-.57),.052,cable);
      beam(end,leg(s,top-.57).lerp(end,.95),.114,0x808887);
      beam(leg(s,top-.62),arch(i===1?2:9,s*2.39,-.29),.033,0x51575a);
    }
  }
  panel(at(5,-4.74),at(5,4.74),13.27,.78,.67,ivory);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  const structure=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  structure.name='東西湖跨路橋・東塔與箱梁';
  group(...line[5]).add(structure);

  // South end of the road bridge, below the high crossing. Cabinet,
  // red-banded posts and a small kerb-side signal, not a closed fence.
  const post=(q,y,r,c)=>beam(P(q,.085),P(q,y),r,c);
  for(const q of [[1421.93,-4758],[1421.84,-4756.18]]){
    post(q,.78,.155,0x767573);
    beam(P(q,.57),P(q,.69),.163,0xb64336);
  }
  panel([1428.95,-4756.48],[1430.31,-4756.48],1.03,1.96,.93,0x688676);
  for(let i=0;i<6;i++)panel([1428.94+i*.23,-4757.04],[1428.94+i*.23,-4755.99],.88,1.62,.039,0xaab2ab);
  for(const p of [[1420.9,-4754],[1429.05,-4755.59]]){
    post(p,3.92,.077,0x657269);
    panel([p[0]-.19,p[1]],[p[0]+.19,p[1]],3.29,1.04,.34,0x313d3d);
    for(let j=0;j<8;j++)beam(P(p,.18+j*.21),P(p,.27+j*.21),.084,0xe5b852);
  }
  for(const [x,z,k,w] of [
    [1374.5,-4761.1,1.36,1.15],[1364,-4754.3,1.32,.73],[1377.9,-4746,1.04,1.13],
    [1365,-4736,1.32,1.31],[1355,-4759.1,.98,1.22],[1380,-4735.8,1.17,1.23],
    [1428.64,-4741.3,1.21,1.12],[1420.09,-4733,1.2,1.13],
    [1437,-4736.4,1.33,1.01],[1442,-4749.3,1.11,.94],[1457,-4740,1.14,1.38]
  ])tree(x,z,k,w);
  // The cabinet-side tree grows north of the deck. A full-height rotating
  // trunk here used to intersect the east curve in the reverse chase view.
  const fork=P([1427.85,-4755.38],2.54);
  beam(P([1427.91,-4755.22],.04),fork,.152,0x665f4e);
  for(const [dx,dz,h] of [[-.72,-.37,4.04],[.61,-.42,4.23],[.38,.48,3.86]]){
    beam(fork,P([1427.85+dx,-4755.38+dz],h),.086,0x655c4c);
  }
  tree(1427.85,-4755.85,1.15,.68,3.14,.5,true);
  // Barrier-free width is not inferred here. Curb planting and the
  // bike docks along the inner edge stop before the park junction.
  const edge=z=>[1419.38-(z+4712)*.049,z];
  for(const [a,b] of [[-4750,-4727],[-4720,-4698]]){
    panel(edge(a),edge(b),.126,.174,1.04,0xa39d8a);
    for(let q=a;q<b-1;q+=1.6)panel(edge(q),edge(Math.min(b,q+1.57)),.32,.37,.93,q%3?0x586338:0x696f38);
    panel([edge(a)[0]-.62,a],[edge(b)[0]-.62,b],.072,.016,.15,0xb46158);
  }
  for(const z of [-4747,-4735,-4718,-4708,-4700])tree(...edge(z),1.1,.95,.17);
  for(let j=0;j<11;j++){
    const z=-4733.5+j*1.17,x=1426.18-j*.061;
    post([x,z],.84,.086,0x99958c);
    panel([x-.11,z],[x+.11,z],.83,.13,.144,0x626767);
  }
  for(const z of [-4738.2,-4709.1]){
    const x=edge(z)[0]-1.04;
    panel([x,z],[x,z+.8],.065,.033,.49,0x535957);
    for(let i=1;i<8;i++)panel([x-.24,z+i*.1],[x+.24,z+i*.1],.085,.012,.03,0xaaa69b);
  }
  // Along the eastern showroom frontage. Keep the existing wall, sign and
  // building. Narrow planted strip stops before the service driveway.
  const shop=(t,d=0)=>[1420.4+t*.1+d,-4917+t];
  for(const y of [.54,3.62,5.03])panel(shop(37,-1.14),shop(71.4,-1.14),y,.052,.096,0xbcc2c1);
  for(let s=37;s<71;s+=2.2)panel(shop(s,-1.14),shop(s+.063,-1.14),2.76,5.09,.12,ivory);
  panel(shop(71.4,-1.19),shop(71.4,7),5.66,.34,1.05,ivory);
  for(const s of [37,71.4]){
    panel(shop(s,-1.12),shop(s,1.9),2.7,5.27,.14,0x4a5a5f);
    for(let j=0;j<=2;j++)post(shop(s,-1.17+j*1.44),5.36,.055,ivory);
  }
  const northVerge=z=>[1411.07+(z+4904)*.098,z];
  for(const [a,b] of [[-4898,-4881],[-4877,-4861],[-4858,-4844]]){
    panel(northVerge(a),northVerge(b),.14,.21,1.09,0xb1aea4);
    panel(northVerge(a+.18),northVerge(b-.18),.48,.49,.94,0x76893c);
    for(const d of [3,11])tree(...northVerge(a+d),.99+d*.023,1.14,.15);
  }
  panel([1420,-4837.55],[1420.84,-4837.55],.72,1.31,.57,0x427865);
  panel([1420,-4837.55],[1420.84,-4837.55],1.42,.11,.67,0x626f65);
  for(const [x,z] of [[1420.78,-4763.3],[1389.7,-4748.4],[1420.48,-4743.3]]){
    post([x,z],7.4,.093,0xb9bcb7);
    const s=x<1400?1:-1;
    beam(P([x,z],6.4),P([x+s*1.64,z],7.18),.066,ivory);
    panel([x+s*1.62,z],[x+s*2.41,z],7.21,.15,.37,0xc6c7bf);
  }
}
