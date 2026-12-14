// West sidewalk from the SW corner of Siwei 4th Rd to Xingzhong 2nd.
// Google Street View, June 2026, looking west and following Zhongshan south:
// 9mjK_nL4Zco_xOtbEQ70ng → 1pt7Qu9rM69tYETFTJo1mw → Zw-TcQ7bL_xzLeoUWhQmeg
// → Rhc6CBCfEKS0pFp-5gfvOA → Zk7ImJSpXEqqrqWICbjZKw → nmfpMbx5HfBQUsKzHmIGSw
// → FDSMpcIaS_ez9RsRxb4WKQ → 8Pad7hHJVaKelGpy9HGvfw → z1dwpRWRGO5zXrIgE7e_Wg
// → IUoXzvjBSzxXfvRgnhCCeg → HomJNgofoeGQrDxD99Udpg → gf9rYRfCjDmV0nP9w8eX9Q
// → P8VG6_PZG5CGwF0XzAPdVg. Aug 2024 XvZVk7zyWYlcXWBTb_nY1A shows the
// near kerb and principal door. Do not infer parking rights from parked cars.
// s follows the mapped walk, d points toward the road. Dimensions approximate.
const length=Math.hypot(47.2,123.7),dx=47.2/length,dz=123.7/length;
const at=(s,d)=>[1362.3+dx*s+dz*d,-735.8+dz*s-dx*d];
const edge=s=>2.74+.0109*s;
const trunks=[[8,2.18,.95],[15.2,2.06,.83],[24.8,2.29,1.04],[33.7,2.32,.95],
 [42.6,2.4,.98],[52.3,2.51,.9],[61.2,2.55,.91],[69.7,2.76,.87],
 [78.2,2.7,1.02],[86.7,2.98,.9],[107.5,3.27,1.37],[119,3.43,1.15]];
const corners=[[-6.5,.73],[-4.91,1.48],[-3.24,1.95],[134.6,3.77],[136.47,2.86]];
const lamps=[[12.8,2.42],[59,2.78],[109.65,3.41]];
const cast=row=>at(row[0],row[1]);
const stopEnds=[98.8,104.35];
const planters=[[3.68,10.35,2.16],[121.12,129.05,3.08]];
export const westBlockFurniture=[...trunks,...corners,...lamps,
 ...planters.flatMap(([s,t,d])=>[[s,d],[t,d]]),
 ...stopEnds.flatMap(s=>[[s,1.98],[s,3.64]])].map(cast);
// Keep the walking nodes on the pavement. Only paint the crossing between
// the kerbs. Complete the asphalt between the split OSM carriageway strips.
export const xingzhongRoad=[
  [at(0,edge(0)),at(137.5,edge(137.5)),at(137.5,33),at(0,35)],
  [at(137.5,-14),at(154.1,-14),at(154.1,43),at(137.5,43)],
  [at(154.1,4.1),at(258,0),at(258,27.9),at(154.1,32.6)]
];
export function xingzhongPaint(line){
  const [[x,z],b,c]=line;
  if(x===1408.9&&z===-608.1)return [at(137.8,-1.92),b,at(153.9,-.46)];
  if(x===1446.2&&z===-620.4)return [line[0],b,at(153.9,37.14)];
  if(x===1409.5&&z===-612.1)return [at(132.36,4.45),b,c,at(133.94,32.8)];
  if(x===1419.2&&z===-587.3)return [at(159.14,4.1),b,c,at(160.92,32.08)];
  return line;
}
export function westBlockGround({strip,quad},halfWidth){
  const half=s=>halfWidth(at(s,0),[1357.5,-744.1],2.6)/2;
  // This is outside the existing through strip, which narrows from 5.4 to 2.6 m.
  for(const [s,t] of [[0,14],[14,20],[20,25],[25,30],[30,54],[54,98],[98,132]]){
    const inner=s<98?-5.98:-3.5;
    quad(at(s,-half(s)),at(s,inner),at(t,-half(t)),at(t,inner),.064,'zhongshanPavers');
    quad(at(s,half(s)),at(s,edge(s)),at(t,half(t)),at(t,edge(t)),.064,'slabs');
  }
  // Waiting aprons on both sides of the side street. Meet the avenue
  // footway and the transverse zebra without extending the paint inland.
  quad(at(132,-3.5),at(132,edge(132)),at(137.5,-3.5),at(137.5,edge(137.5)),.062,'slabs');
  quad(at(154.1,-3.5),at(154.1,4.1),at(161,-3.5),at(161,3.83),.062,'slabs');
  // The open lot between the two halls has a narrow vehicular mouth.
  quad(at(54.2,-5.99),at(54.2,-31),at(97.85,-5.99),at(97.85,-31),.055,'road');
  for(const [s,t] of [[3.1,87.2],[96.7,131.1]]){
    strip([at(s,edge(s)),at(t,edge(t))],.19,'slabs',.074);
    strip([at(s,edge(s)+.14),at(t,edge(t)+.14)],.065,'parkCurbRed',.063);
  }
  for(const [s,d] of trunks){
    quad(at(s-.75,d-.56),at(s-.75,d+.56),at(s+.75,d-.56),at(s+.75,d+.56),.077,'grass');
  }
  // Hatched centre divider, ending before both pedestrian crossings.
  for(let n=6;n<128;n+=2.9){
    const s=n+1.58;
    strip([at(n,15.6-n*.004),at(s,18.72-s*.004)],.23,'yellow',.061);
  }
  for(const d of [15.6,18.72])strip([at(5.7,d),at(129,d-.52)],.145,'yellow',.061);
  for(const s of [39.5,72,90,124.9]){
    strip([at(s,5.1),at(s+.55,5.1)],.34,'slabs',.065);
    for(let i=0;i<5;i++)strip([at(s+.07+i*.1,4.96),at(s+.07+i*.1,5.24)],.038,'road',.069);
  }
}

export function westernArcades({nearby,key,group,panel,beam,tree,P}){
  if(!nearby.has(key(...at(65,0))))return;
  function line(a,b,d,y,h,w,c){panel(at(a,d),at(b,d),y,h,w,c);}
  function pole(s,d,a,b,r,c){beam(P(at(s,d),a),P(at(s,d),b),r,c);}
  function text(s,d,y,w,h,label,background,ink){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=background;ctx.fillRect(0,0,768,96);
    ctx.font='bold 70px "Microsoft JhengHei",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
    ctx.fillText(label,384,51,748);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshBasicMaterial({map});
    mat.addEventListener('dispose',()=>map.dispose());
    const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
    const p=at(s,d);face.position.set(p[0],y,p[1]);face.rotation.y=Math.atan2(dz,-dx);
    face.name=label;group(...p).add(face);
  }
  // Signs anchor to the two existing shells. No duplicate building skins.
  text(3,-5.33,4.31,13.8,1.39,'金  芭  黎  舞  廳','#ebe7df','#383b40');
  text(32.1,-5.52,9.69,31,1.52,'K T V      金 芭 黎 舞 廳       K T V','#dcded9','#924e45');
  line(126,137,-3.77,13.58,1.98,.22,0x555749);
  text(131.5,-3.61,13.58,10.92,1.84,'皇 家 貴 賓','#555749','#e6ceb1');
  for(const [s,d,k] of trunks){
    const [x,z]=at(s,d);
    pole(s,d,.08,2.14*k,.118*k,0x635440);tree(x,z,k*.89,1.1);
    if(s>=24&&s<=87)for(const q of [-.48,.48])
      beam(P(at(s+q,d),.08),P(at(s+q*.33,d),1.64),.039,0x866a49);
  }
  for(const [s,d] of corners){
    pole(s,d,.065,.64,.154,0xa7a597);
    pole(s,d,.48,.56,.158,0xc15b45);
  }
  for(const [s,d] of lamps){
    pole(s,d,.08,6.75,.092,0xb4babc);
    beam(P(at(s,d),6.64),P(at(s,d+1.74),7.35),.065,0xa1abab);
    beam(P(at(s,d+1.74),7.35),P(at(s,d+2.72),7.37),.126,0xa0a6a7);
  }
  for(const [s,t,d] of planters){
    line(s,t,d,.52,.78,1.05,0x996654);
    line(s+.05,t-.05,d-.54,.52,.66,.044,0x7d8783);
    line(s+.1,t-.1,d,1.07,.40,.96,0x597340);
    for(let a=s;a<t;a+=1.09)line(a,a+.082,d-.58,.52,.78,.043,0x794737);
  }
  // Partial screening on the northern boundary. Preserve the opening
  // before the corner arcade, and keep the bus furniture off that drive.
  line(54.2,80.3,-6.38,1.74,3.30,.17,0xe0ded6);
  line(54.2,80.3,-6.28,.41,.69,.052,0x858682);
  for(let s=54.49;s<80;s+=1.74)line(s,s+.043,-6.286,2.13,2.50,.049,0xbdbeb8);
  line(54.3,97.9,-30.8,1.03,1.88,.28,0x9c9e96);
  line(98.5,104.65,2.81,2.76,.16,2.25,0xd9e0de);
  line(98.5,104.65,1.73,2.64,.21,.104,0x85938e);
  for(const s of stopEnds){
    for(const d of [1.98,3.64])pole(s,d,.08,2.77,.074,0xc5c6bc);
    panel(at(s,2.01),at(s,3.6),1.45,2,.09,0xb8c9c8);
    panel(at(s,2.03),at(s,3.57),2.27,.25,.102,0x738981);
  }
  line(99.3,103.7,2.21,.55,.135,.47,0x9f6955);
  for(const s of [99.6,103.45])pole(s,2.2,.08,.5,.056,0x737d7a);
}
