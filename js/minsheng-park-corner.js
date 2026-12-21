// Minsheng 2nd Road / Zhonghua 3rd Road. June 2026 views from both
// streets. Retain the mapped chamfer and the actual open ground storey.
// Render dimensions and tones are approximate. No new entrance or stop.
export const minshengTowerKey='708,-1717';
const fromStreet=(s,r)=>[708+.9471*s+.3209*r,-1716.7-.3209*s+.9471*r];

export function minshengCornerTower(ring,{panel,beam,slab,P,tree,mix,group}){
  const clay=0xb78b77,trim=0xe4d7c5,smoke=0x39474e,glass=0x456670;
  const wall=(s,e,r,y,h,w,color)=>panel(fromStreet(s,r),fromStreet(e,r),y,h,w,color);
  const level=4.66,stride=3.24,floors=14,top=level+stride*floors;
  slab(ring,top,0x89837a);
  slab(ring,level,0xbab5a6);
  // Ground glazing sits behind the line of the tower above. It does not
  // extrude through the running line along the front edge of the footprint.
  wall(.12,18.86,3.26,2.34,4.61,.19,0x765e50);
  panel(fromStreet(18.87,3.26),fromStreet(21.4,6.2),2.34,4.61,.21,smoke);
  wall(1,6.65,3.08,1.73,3.28,.22,0x232628);
  wall(1,6.65,3.01,3.64,.5,.29,0x584b44);
  for(let i=0;i<9;i++)wall(1+i*.62,1.62+i*.62,2.82,1.1,.086,.092,i%2?0xba4938:0xf2eee5);
  wall(7.13,12.26,3.04,1.93,3.68,.24,0x393f3b);
  for(const d of [7.17,8.51,9.64,10.81,12.22])wall(d,d+.082,2.88,1.95,3.65,.12,0xbe9d64);
  for(const h of [.27,2.77,3.71])wall(7.14,12.22,2.88,h,.075,.12,0xc5a675);
  wall(1,12.81,1.85,3.97,.11,3.14,0xa0b6b0);
  for(let d=1;d<13;d+=1.46)wall(d,d+.066,1.85,3.87,.15,3.27,0x535d5b);
  for(let i=0;i<4;i++){
    const s=13.03+1.44*i;
    wall(s,s+1.38,3.05,1.9,3.66,.28,0x30363b);
    wall(s+.075,s+1.31,3,1.88,3.18,.24,0x738182);
    for(let j=1;j<8;j++)wall(s+j*.169,s+j*.169+.031,2.86,1.86,3.1,.034,0x8f958d);
  }
  wall(12.67,19.12,2.55,4.02,.98,1.21,0xe4dfd5);
  // North return of the 65 Zhonghua frontage, visible from Minsheng.
  const plate=document.createElement('canvas');
  plate.width=768;plate.height=96;
  const ink=plate.getContext('2d');
  ink.fillStyle='#e4dfd5';ink.fillRect(0,0,768,96);
  ink.fillStyle='#463f37';ink.font='42px sans-serif';
  ink.textAlign='center';ink.fillText('CECCOTTI COLLEZIONI',384,64);
  const map=new THREE.CanvasTexture(plate);map.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshBasicMaterial({map});
  mat.addEventListener('dispose',()=>map.dispose());
  const fascia=new THREE.Mesh(new THREE.PlaneGeometry(5.62,.71),mat);
  fascia.rotation.y=Math.atan2(-.3209,-.9471);
  const anchor=fromStreet(15.89,1.922);
  fascia.position.copy(P(anchor,4.01));
  group(...anchor).add(fascia);
  for(const [s,r] of [[.46,1.74],[6.84,2.94],[12.59,2.94],[19.31,2.94],[22.37,6.45]]){
    wall(s-.34,s+.34,r,level/2,level,.71,clay);
    wall(s-.36,s+.36,r,.56,1.02,.75,0x443d38);
  }
  for(const s of [7.13,8.18,9.23,10.28,11.33])wall(s,s+.39,1.48,.084,.012,2.68,0xdad8cf);
  // The return face has two stacks of recessed balconies, with
  // white bowed parapets and darker glazed panels above the lip.
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const at=(s,r=0)=>{
      const [x,z]=mix(a,b,s/l);
      return [x+r*(b[1]-a[1])/l,z-r*(b[0]-a[0])/l];
    };
    const band=(s,e,r,y,h,w,c)=>panel(at(s,r),at(e,r),y,h,w,c);
    const count=i===1?5:i===4?4:Math.max(1,Math.floor(l/3.8));
    const pitch=l/count;
    if(i>3){
      const recess=i===4?2.45:0;
      band(0,i===6?l-3.26:l,-recess,level/2,level,.3,smoke);
      if(i===4)for(let j=0;j<9;j++){
        const x=l*j/9;
        band(x+.15,x+l/9-.15,-2.22,1.94,3.67,.19,0x64787b);
        band(x,x+.17,-2.15,1.98,3.76,.18,0x343635);
        band(x,x+l/9,-2.1,.28,.33,.25,0x514f4b);
      }
      if(i===4)for(let j=0;j<=count;j++){
        const d=pitch*j;
        band(d-.34,d+.34,-.52,level/2,level,.8,clay);
        band(d-.36,d+.36,-.52,.62,1.17,.84,0x493e38);
        if(j<count)band(d,d+pitch,-.51,4.12,.92,1.16,trim);
      }
    }
    band(0,l,0,(top+level)/2,top-level,.33,clay);
    band(0,l,.15,top,.37,.74,trim);
    band(0,l,.24,top+.16,.13,1.01,smoke);
    for(let j=0;j<count;j++){
      const bow=i===4&&(j===1||j===2)||i===1&&(j===1||j===2);
      const s=pitch*j+.37,e=pitch*(j+1)-.31;
      if(i===1||i===4)band(s-.26,s-.07,.22,(top+level)/2,top-level+.85,.44,clay);
      for(let k=0;k<floors;k++){
        const y=level+k*stride;
        band(s,e,.18,y+1.62,1.87,.12,smoke);
        band(s+.08,e-.08,.23,y+1.61,1.67,.08,k%4===j?0x6b898b:glass);
        band((s+e)/2-.04,(s+e)/2+.04,.31,y+1.61,1.85,.085,smoke);
        if(!bow||k<2)continue;
        const edge=m=>at(s+(e-s)*m/4,.33+.61*Math.sin(m*Math.PI/4));
        for(let q=0;q<4;q++){
          const a=edge(q),b=edge(q+1);
          panel(a,b,y+.25,.57,.35,trim);
          panel(a,b,y+.84,.65,.12,0x49727f);
          panel(a,b,y+1.21,.086,.154,smoke);
        }
      }
    }
  }
  // Only the kerb side is planted. Keep the turn and the zebra clear.
  for(const [s,r] of [[2,-2.36],[14.08,-2.55],[19.4,-2.66]]){
    wall(s-.68,s+.68,r,.077,.038,1.27,0x514c3a);
    tree(...fromStreet(s,r),.92,1.03);
  }
  const p=fromStreet(18.34,-2.63);
  beam(P(p,.08),P(p,.85),.125,0xb43828);
  beam(P(p,.74),P(p,.87),.165,0xc94b31);
  beam(P(fromStreet(18.09,-2.63),.57),P(fromStreet(18.59,-2.63),.57),.085,0xb43828);
  const post=fromStreet(20.6,-2.16);
  beam(P(post,.08),P(post,3.07),.064,0x969da0);
  for(let i=0;i<10;i++)beam(P(post,.7+i*.12),P(post,.81+i*.12),.067,i%2?0x272c30:0xd8ac46);
  wall(20.45,20.75,-2.16,2.56,.83,.33,0x3a4747);
  // Stop at the tip of each planted island behind the crosswalk.
  for(const [a,b] of [[[743.2,-1715.7],[753.1,-1689.8]],[[763.5,-1722.7],[772.8,-1694.6]]]){
    panel(a,b,.20,.30,2.07,0xa49e90);
    panel(a,b,.47,.38,1.8,0x59783a);
    const p=mix(a,b,.08);
    beam(P(p,.18),P(p,6.62),.094,0xc4c7bd);
    for(const side of [1,-1]){
      const q=[p[0]+side*1.04,p[1]-side*.38],r=[p[0]+side*2.6,p[1]-side*.94];
      beam(P(p,5.33),P(q,6.24),.084,0xc6cbc6);
      beam(P(q,6.24),P(r,6.49),.073,0xc6cbc6);
      beam(P(r,6.43),P(r,6.51),.205,0xe4e5dd);
    }
  }
}
