import streets from '../data/route-streets.js';
import river from '../data/preview-river.js';
import survey from '../data/preview-landmarks.js';

// This curved walk over the outlet is an adjacent landmark. It is not
// either western bridge, nor the steps at the end of the runner's plaza.
export const isEastSpan=line=>line.length===7&&line[0][0]===1471.5&&line[0][1]===-4711.2&&line.at(-1)[0]===1514.6;
const span=survey.roads.find(([,line])=>isEastSpan(line))[1];

// East-lake head, above the lower waterside path. This is a visual
// interpolation between model datums, not a surveyed gradient. It does
// not add a traversable shortcut to the shore or an accessible route.
export const eastRise=1.88;
export const eastLevel=x=>eastRise*Math.max(0,Math.min(1,(x-1424)/36));
export const eastSurface=([x])=>.082+eastLevel(x)*(1+.05/eastRise);
// Waypoints shared by the upper walk, the descending pavement and the
// ground contact profile. Split at both ends of the hillside.
export const eastReturn=[[1469.2,-4713.8],[1465.3,-4706.6],[1460,-4710.772],
  [1449.8,-4718.8],[1441.5,-4720.4],[1432.1,-4718.3],[1424,-4712.956],[1422.4,-4711.9]];

export function eastLake({P,tree,panel,beam,slab}){
  tongmengShore({panel,slab});
  const chalk=0xe9e8dd,stone=0xafa99b,top=eastSurface([1460]);
  // A solid stem is visible from both directions and can shorten the
  // chase camera's boom. Avoid facing the broad tree sprite into the lens.
  function treeWell(x,z,k,ground,width=.99){
    const top=[x+.14,z-.12];
    beam(P([x,z],ground),P(top,ground+3.29),.122,0x6e5d4d);
    for(const d of [-1,1])beam(P(top,ground+1.86),P([x+.69*d,z+.45*d],ground+3.21),.081,0x735e4e);
    tree(x,z,k,width,ground+2.32,.5,true);
  }
  const edge=river.outer[0],from=edge.findIndex(([x,z])=>x===1426&&z===-4761);
  if(from<0)return;
  // Independent guard runs. No link across the river mouth. The south
  // handrail follows the outside of the planted lower walk under the bridge.
  const mix=(a,b,t)=>a.map((n,i)=>n+t*(b[i]-n));
  const fence=(line,base,side)=>{
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      const rim=(f,y)=>P(mix(a,b,f),base+y).add(new THREE.Vector3(dz,0,-dx).multiplyScalar(y*.18*side/length));
      for(const y of [.25,.43,.60,.77,.94,1.13])beam(rim(0,y),rim(1,y),y>1?.058:.024,chalk);
      const n=Math.ceil(length/2.12);
      for(let k=0;k<n;k++)beam(rim(k/n,0),rim(k/n,1.14),.053,chalk);
      panel(a,b,base+.075,.15,.22,stone);
    }
  };
  fence(edge.slice(from+1,from+13),.06,1);
  fence(edge.slice(from+18,from+26),.06,1);

  // Fill behind the high landing, turning down towards the road. Mesh
  // edges stop short of the separate waterside path.
  const fields=[
    [[1424,-4724],[1447,-4734],[1460,-4736],[1460,-4700.6],[1443,-4708],[1424,-4705]],
    [[1460,-4736],[1470.5,-4727.5],[1476.3,-4711.5],[1466.8,-4702],[1460,-4700.6]]
  ];
  for(const ring of fields){
    slab([...ring,ring[0]],.047,0x606e43,p=>eastLevel(p[0]));
    for(let i=1;i<=ring.length;i++){
      const a=ring[i-1],b=ring[i%ring.length];
      if(a[0]===1460&&b[0]===1460)continue;
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.24);
      for(let k=0;k<n;k++){
        const p=mix(a,b,k/n),q=mix(a,b,(k+1)/n),h=eastLevel((p[0]+q[0])/2)+.05;
        panel(p,q,h/2,h,.43,k%3===1?0x857c70:0x948977);
      }
    }
  }
  // 2025-11, looking south. Curved cheek & stone seat on the right.
  const curve=[[1463.9,-4719.4],[1464.6,-4717.7],[1464.9,-4715.9],[1464.5,-4714.8],
    [1463.4,-4714.24],[1462.32,-4714.42]];
  for(let i=1;i<curve.length;i++){
    const a=curve[i-1],b=curve[i],h=1.58-i*.21;
    panel(a,b,top+h/2,h,.32,0x87837b);
    panel(a,b,top+h-.14,.079,.341,0x494947);
    panel([a[0]+.21,a[1]+.19],[b[0]+.21,b[1]+.19],top+.36,.18,.73,0xb1ac9b);
  }
  const bed=[[1462.2,-4719],[1465.3,-4717.9],[1466.85,-4714.56],[1465.88,-4713.19],[1462.2,-4713.5],[1462.2,-4719]];
  slab(bed,top+.021,0x95835b);
  for(let j=1;j<bed.length;j++)panel(bed[j-1],bed[j],top+.034,.061,.104,stone);
  treeWell(1465.82,-4714.13,.89,top+.02);
  for(const [x,z] of [[1466.24,-4714.87],[1453,-4708.1]]){
    beam(P([x,z],top),P([x,z],top+3.48),.081,chalk);
    panel([x-.2,z],[x+.93,z],top+3.49,.09,.61,0xc5c5b7);
  }
  // The hedge folds around the outside of the return bend, then stops
  // at the foot of the steps. The inside curve is open.
  const planting=[[1425,-4709.6],[1429.3,-4712.95],[1434.5,-4715.84],[1440.2,-4716.8],
    [1445.1,-4716.36],[1449.6,-4714.84],[1454.2,-4711.4],[1459.4,-4707.1],[1460.1,-4703.2]];
  for(let j=1;j<planting.length;j++){
    const a=planting[j-1],b=planting[j];
    for(let n=0;n<5;n++){
      const u=mix(a,b,n/5),v=mix(a,b,(n+1)/5),h=eastSurface(mix(u,v,.5));
      panel(u,v,h+.16,.43,.73,n%2?0x4d692d:0x506b2d);
    }
  }
  for(const [x,z,k] of [[1428.7,-4711,1.1],[1437.6,-4714.2,.91],[1446.7,-4712.6,.86],
    [1456.8,-4706.3,.91],[1444.4,-4726.8,1.22]])treeWell(x,z,k,eastLevel(x));
  // The south stair turns down to the low waterside walk. It does
  // not coincide with the entry to the eastbound span.
  const toe=[1462.64,-4695.94],head=[1463.94,-4701.75];
  const tread=(t,d)=>{const [x,z]=mix(head,toe,t);return [x+d,z+.224*d];};
  for(let i=0;i<14;i++){
    const t=(i+.5)/14,h=top-(top-.074)*(i+1)/14;
    panel(tread(t,-2.81),tread(t,2.81),h/2,h,.432,0xaba69b);
  }
  for(const d of [-2.72,0,2.72]){
    const a=tread(0,d),b=tread(1,d);
    beam(P(a,top),P(a,top+.92),.047,chalk);
    beam(P(a,top+.92),P(b,1.02),.047,chalk);
    beam(P(b,.08),P(b,1.02),.047,chalk);
  }
  // Seven points in the existing survey, with separate upper and lower
  // paths. Only the horizontal trace is mapped. The camber is approximate.
  const rim=(i,d)=>{
    const [x,z]=span[i],a=span[Math.max(0,i-1)],b=span[Math.min(i+1,span.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],k=d/Math.hypot(dx,dz);
    return [x+dz*k,z-dx*k];
  };
  const deck=i=>top+1.24*Math.sin(i*Math.PI/(span.length-1));
  for(let i=1;i<span.length;i++){
    const j=i-1,a=rim(j,-2.05),b=rim(j,2.05),c=rim(i,2.05),d=rim(i,-2.05);
    const y=p=>deck(p===a||p===b?j:i);
    slab([a,b,c,d,a],0,0x686963,y);
    slab([a,b,c,d,a],-.5,0x77766f,y);
    for(const s of [-1,1]){
      const at=(k,o,h)=>P(rim(k,s*o),deck(k)+h);
      beam(at(j,1.96,-.27),at(i,1.96,-.27),.29,stone);
      for(let k=0;k<6;k++){
        const h=.2+k*.181,rail=t=>at(t,1.83+.23*h,h);
        beam(rail(j),rail(i),k===5?.057:.027,chalk);
      }
      for(let u=0;u<4;u++){
        const post=(o,h)=>at(j,o,h).lerp(at(i,o,h),u/4);
        beam(post(1.83,0),post(2.08,1.12),.058,chalk);
      }
    }
  }
  panel(rim(0,-2.05),rim(0,2.05),top/2,top,1.28,stone);
  panel(rim(6,-2.1),rim(6,2.1),top/2,top,1.97,stone);
  // Far approach, keeping the towpath below the span unobstructed.
  panel([1514.6,-4692.7],[1524.3,-4706],top/2,top,5.58,0x9d9787);
  panel([1514.6,-4692.7],[1510.7,-4685.9],top/2,top,5.58,0x9d9787);
  // Narrow crown at the inside bend. Keep the stem at the edge of
  // the landing, clear of the reverse view up the deck.
  treeWell(1456,-4725,1.16,.047+eastLevel(1456),.67);
  for(const [x,z,k] of [[1471.3,-4722.5,1.15],[1451,-4707,1.26],[1469.49,-4706.4,.84],
    [1440,-4729,1.14],[1433,-4710,1.12]]){
    treeWell(x,z,k,.047+eastLevel(x));
  }
  for(const [x,z,k] of [[1476,-4671,1.22],[1489,-4673,1.36],[1499,-4688,1.07],
    [1505,-4704,1.34],[1517,-4710,1.33],[1519,-4719,1.21],[1529,-4727,1.13],
    [1548,-4736,1.44],[1559,-4741,1.28],[1570,-4743,1.22],[1520,-4695,1.32],
    [1471,-4660,1.27],[1451,-4675,1.24],[1440,-4671,1.22],[1434,-4657,1.09],
    [1481,-4796,1.05],[1512,-4794,1.07],[1530,-4792,1.02],[1555,-4791,.98]])tree(x,z,k,1.22);
}

// Seen behind the red-and-grey landing. Keep the two surveyed ground
// storey footprints and the lane between them. Height and bay spacing
// are visual estimates from Tongmeng 1st Road, January 2026.
function tongmengShore({panel,slab}){
  for(const [base,ring] of streets.buildings){
    const housing=ring[0][0]===1461.3&&ring[0][1]===-4634.8;
    if(!housing&&!(ring[0][0]===1504.2&&ring[0][1]===-4644))continue;
    const roof=housing?38:32,wall=housing?0xb27c69:0xd2c3ad,glass=housing?0x4a5058:0x61777d;
    slab(ring,roof,wall);
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      const at=(t,d)=>[a[0]+t*dx+d*dz/len,a[1]+t*dz-d*dx/len];
      panel(a,b,(base+roof)/2,roof-base,.41,wall);
      if(len<4)continue;
      const front=dx>4&&Math.abs(dz)<3;
      const bay=Math.max(1,Math.round(len/(front?3.45:5.2)));
      for(let j=0;j<bay;j++){
        const row=(y,h,d,c,o,u)=>panel(at((j+o)/bay,d),at((j+1-o)/bay,d),y,h,u,c);
        if(front){
          row(5.09,9.8,.31,housing?0x6d5552:0x847e77,0,.34);
          row(2.23,3.89,.52,0x333f43,.12,.16);
          row(4.11,.69,.71,housing?(j===0&&i===1?0x9f4839:0x41635a):0x999281,.01,.55);
          row(6.01,1.66,.54,glass,.05,.14);
          if(housing)row(8.74,1.5,.54,glass,.05,.14);
        }
        for(let y=11.25;y<roof-.6;y+=housing?3.09:3.54){
          row(y,1.71,.25,glass,front?(housing?.115:.025):.35,.11);
          if(front){
            const balcony=housing&&j%3!==0;
            row(y-.82,balcony?.59:.16,balcony?.64:.34,balcony?0x805958:0xc1ac95,.025,balcony?.94:.39);
            row(y+.24,.096,.34,0x9a938a,.072,.13);
          }
        }
      }
      if(front&&!housing){
        for(const t of [.06,.21,.79,.94])panel(at(t-.028,.54),at(t+.028,.54),roof*.5,roof,1.21,0xd7d0c1);
        panel(at(.17,.87),at(.83,.87),8.26,3.65,1.14,0x99938c);
        panel(at(.16,1),at(.84,1),10.13,.3,1.48,0xd4c3a7);
      }
    }
  }
}
