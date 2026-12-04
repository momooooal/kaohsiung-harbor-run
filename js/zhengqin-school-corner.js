import {zhongshanPoint as point} from '../data/shihjia-zhongshan-walk.js';

// Zhengqin meets Zhongshan at an oblique angle. The parking rows run inland,
// along Zhengqin. Place the permanent markings and kerb behind the sidewalk.
// PHOTO2 plan; June 2026: UEX_X8--FXlPC3OKTB0xKw, mttaqSWdjulYdcs93wpksA,
// sTro0U4cIuuAWmGAmakdsA. The observed scooter occupancy varies.
const park=(across,inland)=>point(151.4+across-.283*inland,4.65+inland);

export function zhengqinParkingGround(quad,strip){
  const patch=(a,b,c,d,h,mat)=>quad(park(a,c),park(b,c),park(a,d),park(b,d),h,mat);
  patch(0,16.9,0,28,.122,'road');
  const paint=(a,b,width,finish)=>strip([park(...a),park(...b)],width,finish,.139);
  // Three rows, separated by dark manoeuvring aisles. The rounded row ends
  // stop short of the public footway. No parked vehicles baked into the scene.
  for(const [left,right] of [[.5,2.55],[6.45,10.50],[14.48,16.53]]){
    patch(left,right,1.15,27.12,.13,'scooterBay');
    const mid=(left+right)/2;
    paint([left,1.33],[left,26.95],.065,'line');
    paint([right,1.33],[right,26.95],.065,'line');
    for(let d=1.4;d<27;d+=1.03){
      paint([left,d],[right,d],.055,'line');
    }
    if(right-left>3)paint([mid,1.33],[mid,26.95],.055,'line');
  }
  // June 2026 shows a tactile L at the public corner, on top of the paving.
  const pads=[[166.9,1.86],[169.85,2.14],[170.22,3.95],[171.62,4.19]];
  strip(pads.map(p=>point(...p)),.36,'cornerTactile',.124);
  for(const at of [pads[1],pads[2]])quad(point(at[0]-.23,at[1]-.23),point(at[0]-.23,at[1]+.23),
    point(at[0]+.23,at[1]-.23),point(at[0]+.23,at[1]+.23),.126,'cornerTactile');
}

export function zhengqinParkingEdge({panel,beam,P}){
  const sides=[[[0,0],[15.45,0]],[[15.45,0],[16.7,1.1]],[[16.7,1.1],[16.7,26.9]]];
  for(const [a,b] of sides){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.44);
    const at=t=>park(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]));
    for(let i=0;i<n;i++)panel(at(i/n),at((i+1)/n),.212,.18,.18,i%2?0x494844:0xe5aa40);
  }
  // Low, permanently fixed posts across part of the street-facing edge.
  for(const w of [1.15,3.25,5.35,7.45,9.55]){
    const p=park(w,-.14);
    beam(P(p,.12),P(p,.70),.091,0xaaa8a0);
    beam(P(p,.51),P(p,.59),.096,0xa45b4f);
  }
}
