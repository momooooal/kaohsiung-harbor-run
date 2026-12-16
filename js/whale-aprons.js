import {edgeTools} from './library-turn.js';
import blocks from '../data/walking-blocks.js';
import {coralBank} from '../data/exhibition-quay.js';

// The same local frame as the waterside path. x along the shore from
// Pier 16, r positive towards Haibian Rd. Dimensions are visual estimates.
// 2026-02 CIABIhBTFnyAsNv9l96xhscSThAe to CIABIhDzzM2hv5yfEFzNr3Eg6JAM.
// The 2026-03 panoramas on this side have a displaced camera position;
// use them to check the order of features, not to move the shoreline.
const sea=(d,r)=>[79.4+d*.45065+r*.8927,-397.7-d*.8927+r*.45065];
const yellow=0xe3ac41,silver=0xc8cccc,stone=0xc0bfb4,white=0xe2e4df;
const parkingRows=[22,38.6,55.2,71.8,88.4,105,121.6];
export function whaleCourtGround(quad){
  const zone=(a,b,r,t,h,m)=>quad(sea(a,r),sea(a,t),sea(b,r),sea(b,t),h,m);
  zone(-3,145,5.35,57,.071,'road');
  zone(-3,8,1.3,9.7,.11,'slabs');
  zone(9,144,8.32,8.72,.095,'gravel');
  for(const s of parkingRows){
    const end=s<48?47:54;
    zone(s-5.4,s+5.4,15,end,.092,'grassBlock');
    zone(s-.47,s+.47,15,end,.098,'grass');
    for(let r=15;r<end;r+=2.63){
      zone(s+.57,s+5.4,r,r+.109,.103,'line');
      zone(s-5.4,s-.57,r,r+.109,.103,'line');
    }
  }
  for(const [a,b,r] of [[148,169,22],[169,196,12],[197,220,19],[220,252,10],
    [252,298,17],[298,344,10],[344,389,16],[389,441,17],[441,452,10]]){
    zone(a,b,5.26,r,.102,'slabs');
    for(let s=a;s<b-.1;s+=2.4)zone(s,s+.036,5.26,r,.104,'gravel');
  }
  // Pale hex pavers replace the transverse deck at the basin corner.
  // Keep the water cutout. The broad court runs UNDER the coral canopy.
  const [west,corner,turn,inside,notch,bend,end]=coralBank;
  const pave=(a,b,c,d)=>quad(a,b,c,d,.112,'quayHex');
  // From the last transverse board, trace the rail all the way around
  // the notch. A strip along the walking line left triangular holes.
  // Match the skewed end of the boardwalk, including its landward corner.
  pave(end,[310,-798.8],bend,[310,notch[1]]);
  pave(notch,[310,notch[1]],inside,[310,inside[1]]);
  pave(inside,[310,inside[1]],[263,-926],[310,-926]);
  pave(turn,[180,-926],inside,[263,-926]);
  pave(corner,[135,-926],turn,[180,-926]);
  pave(west,[112,-926],corner,[135,-926]);
  pave([112,-926],[263,-926],[143,-968],[248,-968]);
  pave([143,-968],[248,-968],[176,-1017],[226,-1017]);
}

function bikeLoops({beam,P},s,r,count){
  // Short runs of paired red hoops on the plaza, clear of the boardwalk.
  for(let j=0;j<count;j++){
    const d=s+j*.93;
    for(const dr of [-.21,.21]){
      const pt=t=>P(sea(d+.303*Math.sin(t),r+dr),.64-.421*Math.cos(t));
      for(let k=0;k<10;k++)beam(pt(k*Math.PI*.2),pt((k+1)*Math.PI*.2),.027,0xa72636);
      beam(P(sea(d,r+dr),.1),pt(0),.034,0x822533);
    }
    beam(P(sea(d,r-.34),.14),P(sea(d,r+.34),.14),.036,0x343b3e);
  }
}
function whaleFront(kit){
  const {panel,P,beam,tree}=kit,{face,post,grate,bed}=edgeTools(kit);
  const detail=face(sea);
  // A separate low yellow kerb and flexible poles separate the parking
  // aisle from the chain walk. Gaps at the first and last ends remain.
  for(let s=14;s<140;s+=1.96){
    const p=sea(s,5.61);
    post(p,.99,.049,yellow);post(p,.22,.128,0xc48e37);
    for(const top of [.71,.92])post(p,top,.052,white,top-.087);
    detail(s+.52,s+1.42,5.61,.171,.12,.16,yellow);
  }
  for(const s of parkingRows)for(let r=18;r<(s<48?48:55);r+=8.05)
    tree(...sea(s,r),.66+.083*Math.sin(r+s),1.21);
  for(const side of [-1,1]){
    const s=side===1?34:122;
    detail(s-1,s+1,13,1.25,2.32,1.31,0x7fabb5);
    detail(s-1.17,s+1.17,13,2.44,.127,1.63,0xd9e2df);
    for(const off of [-.85,.85])post(sea(s+off,12.32),2.42,.079,silver);
    for(const y of [.45,1.63,1.97])detail(s-.88,s+.88,12.3,y,.055,.065,white);
  }
  // The plaza just before Hall 06 and the land between Halls 04–02.
  // CIABIhC7aUgQc-V3bf-9H9Z4UyjA, CIABIhBcRKdCQBFUAq8VEvi8ucP3.
  bikeLoops(kit,156,7.74,11);
  bikeLoops(kit,301,5.43,7);
  for(const [s,r] of [[151,10.1],[160,10],[168,10],[153,16],[162,16],[169,17],
    [201,11],[211,12.5],[219,11.6],[221,17.7],[246,9],[253,10],[263,12],
    [291,7.7],[297,14.4],[304,10.7],[334,8.1],[341,11],[348,9.1],
    [371,7.5],[379,9.6],[388,11.2],[397,10.4],[422,10.7],[432,9]]){
    grate(sea,s,r,1.47);
    for(const k of [-1,1])beam(P(sea(s+k*.75,r+.3),.15),P(sea(s,r),2.3),.037,0x976b46);
  }
  for(const s of [156,301,375]){
    post(sea(s,12.9),5.83,.081,silver);
    post(sea(s,12.9),5.87,.148,white,4.86);
  }
  bed(sea,369,388,15.32,1.8,.6);
  // The two curtain-wall towers face the quay behind the halls.
  // Follow the actual seaward faces, including their different rotations.
  for(const [h,ring] of blocks.buildings){
    const [p,q]=ring;
    if(h!==108||!((p[0]===296&&p[1]===-634)||(p[0]===331&&p[1]===-707)))continue;
    const at=(k,y)=>[p[0]+(q[0]-p[0])*k-y*.89,p[1]+(q[1]-p[1])*k-y*.45];
    panel(at(0,.19),at(1,.19),h*.52,h*.954,.29,0x365b74);
    for(let i=0;i<=15;i++)panel(at(i/15-.002,.4),at(i/15+.002,.4),h*.52,h*.954,.15,0x637d8e);
    for(let i=1;i<33;i++)panel(at(0,.43),at(1,.43),4+i*3.1,.21,.14,0x2d4350);
  }
}

function coralCourt(kit){
  const {panel,beam,P,tree}=kit;
  const {face,post,bed}=edgeTools(kit);
  // CIABIhBxkmvwM415Q_MNQjv0_94P (2026-02). The glass railing on
  // the straight basin edge turns to the low chained posts to the west.
  const row=(x,r)=>[x,-899-.107*(x-186)+r];
  const f=face(row);
  for(let y=0;y<4;y++){
    const a=278+y*3.3,b=290+y*2.35;
    const pos=(s,t)=>[s,-880+t+y*6];
    bed(pos,a,b,0,2.15,.49);
    tree(...pos(a+1.4,.1),.82,1.1);
    tree(...pos(b-1.7,-.17),.87,1.11);
  }
  for(const [s,r] of [[278,-888],[289,-828],[299,-815],[297,-843],[267,-904],
      [150,-904],[139,-915],[137,-945],[151,-949],[151,-967],[160,-974]]){
    panel([s-.96,r],[s+.96,r],.129,.045,1.92,0x838360);
    tree(s,r,.86,1.01,.12);
    for(const t of [-1,1])beam(P([s+t*.88,r],.13),P([s,r],2.37),.034,0x897356);
  }
  // Westbound, January 2025: CIHM0ogKEICAgMCA9L3dBA / 9L3d-AE.
  // The raised terrace is behind the walking line, not a step across it.
  for(const [a,b] of [[170.1,177.8],[182.8,200.4],[212,234]]){
    f(a,b,-.13,.38,.53,1.88,stone);
    bed(row,a,b,.09,1.66,.86);
    f(a,b,1,.39,.57,.16,white);
  }
  for(const [a,b] of [[178,182.5],[200.6,211.7]]){
    for(let n=0;n<4;n++)f(a,b,1.6-n*.39,.187+.148*n,.15,.401,n%2?0xb7b5aa:0xa2a19c);
    f(a,b,-1.33,.69,.096,2.6,stone);
    for(const s of [a+.12,b-.12]){
      post(row(s,1.87),1.23,.036,white,.14);
      post(row(s,.12),1.77,.036,white,.59);
      beam(P(row(s,1.88),1.23),P(row(s,.12),1.77),.037,white);
    }
  }
  // White canopy forks at the outside curb of the dark curtain wall.
  for(const s of [180,205,228]){
    const root=row(s,-1.52);
    post(root,4.35,.19,white,.61);
    for(const dir of [-1,1]){
      beam(P(root,4.27),P(row(s+dir*3.75,-.07),7.74),.12,white);
      beam(P(row(s+dir*1.87,-.8),6.01),P(row(s+dir*1.33,-2.33),7.74),.081,white);
    }
  }
  // Low planted islands beside the west entrance, not the access across it.
  const side=(d,r)=>[153+.185*d+r,-937-d];
  bed(side,-8,9,1,1.95,.57);
  bed(side,10,13,1.45,1.82,.57);
}
export function whaleAprons(kit){
  const {key,nearby}=kit;
  if(nearby.has(key(162,-580))||nearby.has(key(81,-399)))whaleFront(kit);
  if(nearby.has(key(186,-952)))coralCourt(kit);
}
