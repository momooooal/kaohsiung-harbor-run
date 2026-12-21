import streets from '../data/route-streets.js';
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);

// West lake, promenade looking south and back towards Boai. Keep mapped
// 9.45 m podiums. These upper silhouettes are estimates, not floor surveys.
export function lakeRelief({panel,beam,P,slab,tree}){
  const elevations=new Map([
    ['1341.5,-4558.6',[60,0xd9d7cc,0x496775,0x9b5548,4]],
    ['1255.2,-4589.8',[47,0xb7b4a7,0x4e5355,0x8a5749,3.25]],
    ['1165.8,-4618.4',[31,0xb28a76,0x555f62,0x985c49,3.45]]
  ]);
  for(const [h,ring] of streets.buildings){
    const cfg=elevations.get(ring[0].join());
    if(!cfg||h!==9.45)continue;
    const [height,frame,glass,accent,floor]=cfg;
    slab(ring,height,frame);
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const band=(p,q,w,color)=>panel(p,q,(height+h)/2,height-h,w,color);
      band(a,b,.21,len<3?accent:frame);
      if(len<5)continue;
      for(let y=h+floor*.52;y<height-.86;y+=floor)
        panel(a,b,y,floor*.60,.29,glass);
      const n=Math.ceil(len/3.6);
      for(let k=0;k<n;k++){
        const t=k/n,end=t+(k%4===0?.36:.11)/n;
        band(mix(a,b,t),mix(a,b,end),.55,k===0?accent:frame);
      }
      panel(a,b,height-.34,.72,.74,frame);
    }
  }

  // Bell shades on splayed white supports below the lookout. Rounded hedge
  // sits alongside the stair, not across the continuation on the low bank.
  const lamp=([x,z],y)=>{
    for(const sign of [-1,1]){
      beam(P([x+sign*.27,z],y),P([x+sign*.052,z],y+2.72),.043,0xc5c8c0);
      beam(P([x+sign*.052,z],y+2.72),P([x+sign*.47,z],y+3.34),.039,0xe4e2d7);
    }
    for(let i=0;i<4;i++)beam(P([x,z],y+3+i*.091),P([x,z],y+3.1+i*.091),.18+.102*i,0xf4f1e8);
  };
  lamp([1326.5,-4743.3],.25);lamp([1319.7,-4728.7],.16);
  lamp([1323.2,-4719.8],.08);lamp([1192.4,-4685.7],.18);
  for(const [x,z,s,h=0] of [
    // Grassy bank beyond the girder and the narrow verge before it.
    [1376.9,-4740.8,.92],[1361,-4756,1.35,.25],
    [1354,-4754.3,1.01,.7],[1344,-4753,1.24,.58],[1336,-4745,1.51,.26],
    [1330,-4746,1.2,.38],[1325,-4738,1.06],[1326,-4725,1.61],[1326,-4718,1.27],
    [1324,-4713,.91],[1349.14,-4705.05,1.08,.26],[1356.6,-4718.9,1.13,.23],
    [1238,-4655,1.21],[1225,-4651,1.72],[1219,-4658,1.69],[1212,-4662,1.59],
    [1202,-4667,1.83],[1193,-4672,1.66],[1187,-4677,1.29],[1189,-4688,1.12],
    [1181,-4675,1.56],[1169,-4671,1.77],[1161,-4678,1.55],[1155,-4675,1.78],
    [1167,-4694,1.31],[1183,-4692,1.64],[1168,-4728,1.32],[1149,-4718,1.24]
  ])tree(x,z,s,1.29,h);
  tree(1367,-4755.9,1.07,.73);
  const hedge=(a,b,base=.05)=>{
    panel(a,b,base+.18,.36,.75,0x928b7c);
    panel(a,b,base+.38,.10,.81,0xc2bdad);
    panel(a,b,base+.61,.40,.7,0x506332);
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.05);
    for(let k=0;k<n;k++)tree(...mix(a,b,(k+.5)/n),.18,1.38,base+.47,.5,true);
  };
  for(const [a,b] of [[[1323,-4730.6],[1325.2,-4726.8]],[[1325.2,-4726.8],[1326.1,-4722.1]],
    [[1326.1,-4722.1],[1325.6,-4716.9]],[[1330,-4746.3],[1336.6,-4751.3]],
    [[1183,-4680.9],[1186.8,-4681.8]],[[1186.8,-4681.8],[1194,-4678.9]],
    [[1170,-4676.4],[1164,-4672.2]],[[1154,-4727],[1142,-4719.1]]])hedge(a,b);
  // Southern ramp to Longxin. The edge rails stop before the bridge
  // throat and before the timber crossing. No new link to the north bank.
  const path=[[1187.1,-4684.9],[1204.9,-4676.9],[1222.9,-4667.5],[1237.7,-4660.5]];
  for(const side of [-1,1]){
    let previous;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=Math.ceil(l/2.1);
      for(let j=0;j<=n;j++){
        const [x,z]=mix(a,b,j/n),p=[x+1.91*side*dz/l,z-1.91*side*dx/l];
        if(j)beam(P(p,.05),P(p,1.12),.053,0xbfc5bb);
        if(previous)for(const h of [.22,.39,.56,.73,.90,1.10])beam(P(previous,h),P(p,h),h===1.10?.056:.026,0xd4dad2);
        previous=p;
      }
    }
  }
  panel([1163.8,-4670.3],[1165.1,-4671.2],.78,1.5,.74,0x506f56);
  panel([1163.7,-4670.2],[1165.2,-4671.3],1.54,.09,.82,0x829488);
  for(const [x,z,d] of [[1164,-4682.1,1],[1179.8,-4685.9,-1],[1186.6,-4665,-1]]){
    beam(P([x,z]),P([x,z],5.88),.088,0xa7afad);
    beam(P([x,z],5.88),P([x+d*.54,z],6.4),.084,0xc7ccc5);
    panel([x+d*.54,z],[x+d*1.84,z],6.4,.15,.29,0xd8d8cd);
  }
}
