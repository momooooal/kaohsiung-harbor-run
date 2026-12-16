// Local x is right facing Exit 1, s increases towards the park. The mean
// axis of OSM ways 683356245/251 runs west and slightly north. Dimensions
// and relative levels are visual estimates, not an accessibility survey.
const foot=[1088.3,-1652.05],head=[1069.95,-1654.65];
export const r9Azimuth=Math.atan2(foot[0]-head[0],foot[1]-head[1]);
const east=Math.cos(r9Azimuth),north=Math.sin(r9Azimuth);
export const inclineLength=Math.hypot(head[0]-foot[0],head[1]-foot[1]);
// The upper landing is above the plaza. Keep B1 at its existing datum.
export const b1=-9.12;
export const plazaY=.094,platformDrop=.68,rise=plazaY+platformDrop-b1;
export const rightUp=4.38,stairCentre=6.77;
export const gateX=-7.6,gateS=-37;
export const pitch=.38;
export const lastFilmed=12.5; // mid-ascent reference only; not the measured camera location
export const landing=inclineLength+2.05;

export function r9World(x,s,h=0){
  return {x:foot[0]+east*x-north*s,y:b1+h,z:foot[1]-north*x-east*s};
}
export function r9Local([x,z]){
  return [(x-foot[0])*east-(z-foot[1])*north,-(x-foot[0])*north-(z-foot[1])*east];
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const treadY=s=>rise*clamp((s-.91)/(inclineLength-1.82),0,1);
export const flights=4,steps=14,rest=1.08;
export const run=(inclineLength-(flights-1)*rest)/flights;
export function stairY(s){
  const i=clamp(Math.floor(s/(run+rest)),0,flights-1);
  const step=clamp(Math.floor((s-i*(run+rest))*steps/run)+1,0,steps);
  return (i+step/steps)*rise/flights;
}

// Each point carries the usable half-width for lateral steering on the
// guided walk. The return from the shop looks back through the same opening.
export const toiletDoor=[-27.53,-28.71,.24];
export const hallPath=[
  [gateX,-45.4,1.18],[gateX,-39.6,.68],[gateX,-38.42,0],[gateX,-35.55,0],
  [gateX,-34.7,.54],[-8.1,-33.84,.76],[-9.2,-33.28,.88],
  [-11.55,-33.17,.63],[-14.8,-33.17,.61],[-18.9,-33.17,.72],
  [-24.9,-32.82,.76],[-26.34,-32.35,.52],[-27.03,-31.55,.47],
  [-27.48,-30.39,.43],[-27.53,-29.45,.32],toiletDoor,
  [-27.31,-29.66,.21],[-26.68,-30.38,.35],[-25.44,-30.83,.58],
  [-20.47,-31.2,.4],[-19.4,-30.94,.65],[-14.8,-31.08,.56],
  [-10.85,-31.08,.64],[-8.2,-30.3,.8],[-6.65,-29.05,.85],
  [-5.2,-26.3,1.1],[-3,-23,1.5],[-.9,-20.15,1.65],[1.75,-17,1.8]
];
// B1 and the street face of the glass lift both open toward Zhongshan.
export const liftTower={x:12.6,s:-20.35,door:1.72,lower:3.46,upper:3.83};
export const walkToLift=[
  [4.2,-17.64,.84],[6.85,-20.35,.78],[8.6,-22.54,.58],[10.32,-23.96,.42],
  [11.96,-24.29,.15],[12.6,-24.19,0],[liftTower.x,liftTower.s-liftTower.lower,0]
];
export const walkToRide=[[3.5,-13.1,1.6],[4.36,-8.5,1.22],[rightUp,-4,.96],[rightUp,-1.66,.28],[rightUp,-.55,0]];
export const downPath=[
  [rightUp,landing,0],[rightUp+.4,landing+.46,.16],[stairCentre-.5,landing+.46,.18],
  [stairCentre,landing,.18],[stairCentre,inclineLength,.35],[stairCentre,0,.35],
  [stairCentre,-1.27,.42],[stairCentre-.7,-2.2,.4],[rightUp,-3.21,0]
];

export function walkLine(vertices){
  const distances=[0];
  for(let i=1;i<vertices.length;i++){
    const [x,s]=vertices[i],prev=vertices[i-1];
    distances.push(distances[i-1]+Math.hypot(x-prev[0],s-prev[1]));
  }
  const length=distances.at(-1);
  function at(d,side=0){
    d=clamp(d,0,length);
    let i=1;
    while(i<vertices.length-1&&distances[i]<d)i++;
    const [x,s,w]=vertices[i-1],[xx,ss,ww]=vertices[i];
    const len=distances[i]-distances[i-1],u=(d-distances[i-1])/len;
    const dx=(xx-x)/len,ds=(ss-s)/len,width=w+(ww-w)*u;
    const t=clamp(side,-width,width);
    return {x:x+dx*len*u+ds*t,s:s+ds*len*u-dx*t,dx,ds,width,side:t};
  }
  return {at,length};
}
