import {zhongshanPoint} from '../data/shihjia-zhongshan-walk.js';

// The public stop is on the east side of Zhongshan, before the LRT crossing.
// July 2026: WKP-wRf2jQNa3_BomynJqA, dYUunP0VEAA9_w0JYKN6tQ,
// aG6muL6mOVIWxzql1kHLcQ. Plan positions follow the NLSC PHOTO2 image.
const bayEnds=[205.8,224.1,242.4];

export function stationStopGround(axis,quad,strip){
  // The hardstand at the stop replaces the grass setback north of the stop.
  // The existing municipal sidewalk, curb and guideroute retain their levels.
  quad(axis(207,-6.7),axis(207,1.35),axis(253,-6.7),axis(253,1.35),.063,'slabs');
  for(const r of [1.85,4.92]){
    strip([axis(bayEnds[0],r),axis(bayEnds.at(-1),r)],.12,'line',.069);
  }
  for(const s of bayEnds)strip([axis(s,1.85),axis(s,4.92)],.12,'line',.069);
}

function bayLetters(axis,group){
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=640;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e2e1d6';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 108px "Microsoft JhengHei",sans-serif';
  [...'區靠停車公'].forEach((letter,i)=>ctx.fillText(letter,64,128*i+64,116));
  const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
  material.addEventListener('dispose',()=>tex.dispose());
  const origin=axis(0,0),north=axis(-1,0),up=new THREE.Vector3(0,1,0);
  const along=new THREE.Vector3(north[0]-origin[0],0,north[1]-origin[1]);
  const right=new THREE.Vector3().crossVectors(along,up);
  const rotation=new THREE.Matrix4().makeBasis(right,along,up);
  for(let i=1;i<bayEnds.length;i++){
    const p=axis((bayEnds[i]+bayEnds[i-1])/2,3.39);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.7,13.1),material);
    mesh.position.set(p[0],.077,p[1]);mesh.setRotationFromMatrix(rotation);
    mesh.name='中山三路公車停靠區標字';group(...p).add(mesh);
  }
}

function busShelter(axis,panel){
  const part=(a,b,r,y,h,depth,color)=>panel(axis(a,r),axis(b,r),y,h,depth,color);
  const pale=0xbfc5c1,steel=0x667372;
  part(223.3,227.65,.41,2.61,.14,2.06,pale);
  part(223.3,227.65,1.38,2.55,.10,.08,0x77807f);
  // Posts and information case sit at the kerb side of the through sidewalk.
  for(const s of [223.55,227.43])part(s-.065,s+.065,-.30,1.31,2.51,.13,pale);
  part(223.7,227.27,-.27,1.36,1.51,.13,steel);
  part(223.79,227.19,-.27,1.36,1.31,.145,0x75918c);
  part(224.93,226.79,.48,.50,.10,.42,0x969e99);
  for(const s of [225,226.7])part(s-.055,s+.055,.48,.28,.39,.37,pale);
}

// Long flat roofs run perpendicular to the curb. Fronts, rear limits and
// gaps come from the orthophoto. Storey and window dimensions are estimates
// from the public road; only the exterior that helps identify the stop is drawn.
const streetBlocks=[
  [195.4,204.9,-10.2,-66.0],[210.8,220.2,-10.5,-66.3],
  [226.0,235.5,-10.3,-66.1],[241.7,251.0,-10.4,-65.7],
  [258.2,267.8,-10.4,-66.0]
];

function stationFrontage(axis,panel){
  for(const [a,b,front,rear] of streetBlocks){
    const mid=(a+b)/2,w=b-a,top=16.3,body=0xaaa9a1;
    panel(axis(mid,front),axis(mid,rear),top/2,top,w,body);
    panel(axis(mid,front+.10),axis(mid,rear-.10),top+.14,.28,w+.24,0x999b96);
    for(let level=0;level<5;level++){
      const sill=1.82+3.13*level;
      panel(axis(mid-.64,front+.035),axis(mid+.64,front+.035),sill,.56,.09,0x858983);
      panel(axis(mid-.51,front+.091),axis(mid+.51,front+.091),sill,.37,.035,0x545d5e);
      // Recessed window bands, visible obliquely through the gaps on both sides.
      for(const side of [a-.035,b+.035]){
        for(let r=front-1.25;r-2>rear;r-=4.45){
          panel(axis(side,r),axis(side,r-2.65),sill,1.05,.085,0x66716f);
        }
      }
    }
    for(const side of [a-.07,b+.07]){
      panel(axis(side,front-3.25),axis(side,front-4.20),top/2,top,.13,0xa95240);
    }
  }
}

export function kaixuanRoadside(axis,{nearby,key,panel,group}){
  if(!nearby.has(key(...axis(226,0))))return;
  busShelter(axis,panel);
  bayLetters(axis,group);
  stationFrontage(axis,panel);
}

// Public road views of the southern lawn in June 2026 show clipped planting
// in the raised island between the slow and main lanes, not on the footway.
// 6CUWjjkZoMdn0J7SunpTAg through fwD3woRjCbp1K8Xa59lrMw and farther south.
export function southernMedianDetails({key,nearby,panel}){
  const median=s=>-11.04-.0081*(s-210);
  for(let a=585;a<847;a+=10){
    const b=Math.min(a+9.94,847);
    if(!nearby.has(key(...zhongshanPoint((a+b)/2,median(a)))))continue;
    for(const offset of [-1.32,1.32]){
      panel(zhongshanPoint(a,median(a)+offset),zhongshanPoint(b,median(b)+offset),
        .35,.48,1.0,offset>0?0x6f852b:0x657b32);
    }
    panel(zhongshanPoint(a,median(a)),zhongshanPoint(b,median(b)),.30,.39,1.73,0x647846);
  }
  // At the north end of this lawn four gray cabinets stand in a single short
  // row inside the curb. The walking center at this chainage is -2.7 m.
  const r=-4.17;
  panel(zhongshanPoint(585.0,r),zhongshanPoint(589.35,r),.18,.23,.81,0xb0ab96);
  const cabinets=[[585.16,585.84,1.13],[585.95,587.05,1.35],[587.18,587.94,.98],[588.05,589.13,.78]];
  for(const [a,b,h] of cabinets){
    panel(zhongshanPoint(a,r),zhongshanPoint(b,r),.28+h/2,h,.61,0x969c98);
    panel(zhongshanPoint(a-.03,r),zhongshanPoint(b+.03,r),.28+h+.025,.05,.68,0xa8aca6);
  }
}
