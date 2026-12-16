import {zhongshanPoint} from '../data/shihjia-zhongshan-walk.js';

// This former works building has a concrete upper gallery, an external stair
// facing the avenue and glazing along the park entrance. The adjoining two
// tile-roofed houses are separate buildings. November 2025 pedestrian views:
// p8qHz8Uic4j9-X34R0Qmjw and 8QHe6Yo7IfWQ5JDJh73ifw. The July 2026
// road panorama RruwE64Dkb9PoJnAWH4iig shows all three flights and the canopy.
export const parkGalleryKey='2006,738';

export function wangParkGallery({nearby,key,slab,panel,beam,P}){
  if(!nearby.has(key(...zhongshanPoint(271,14))))return;
  const footprint=[[260.1,33.6],[272.7,37.3],[281.4,7.7],[268.9,4.1],
    [266.6,11.8],[262.6,10.6],[260.1,19.2],[264,20.3],[260.1,33.6]].map(p=>zhongshanPoint(...p));
  // Local widths/depths follow the surveyed short and long walls. Zero depth
  // faces the sidewalk; the wide side setback is inside the park grounds.
  const pos=(w,d)=>zhongshanPoint(268.9+.961*w-.282*d,4.1+.277*w+.959*d);
  const wall=(w1,d1,w2,d2,y,h,t,c)=>panel(pos(w1,d1),pos(w2,d2),y,h,t,c);
  const pipe=(w1,d1,y1,w2,d2,y2,r,c)=>beam(P(pos(w1,d1),y1),P(pos(w2,d2),y2),r,c);
  const frame=0x777d7e,cement=0x96918a,steel=0x939ca1,glass=0x627e82;
  const storey=3.45,terrace=3*storey;
  slab(footprint,terrace,0xaaa9a3);
  for(let i=1;i<footprint.length;i++)
    panel(footprint[i-1],footprint[i],terrace-.12,.36,.23,0xa4a29a);
  // The front wall sits behind the open stair. The landing and parapet project
  // from it. Both keep their visible obstruction clear of the public pavement.
  wall(.2,1.65,12.8,1.65,terrace/2,terrace,.24,0x856e62);
  wall(.1,1.65,.1,8.0,terrace/2,terrace,.23,cement);
  wall(.1,16,.1,30.8,terrace/2,terrace,.23,cement);
  wall(.1,30.8,12.9,30.8,terrace/2,terrace,.23,cement);
  wall(12.9,1.65,12.9,30.8,terrace/2,terrace,.25,cement);
  for(const d of [8,16])wall(-4,d,.1,d,terrace/2,terrace,.21,cement);
  for(const [a,b] of [[2.1,4.3],[5.1,7.5],[8.4,10.6]]){
    wall(a,1.50,b,1.50,1.53,1.84,.08,0x614d42);
    wall(a+.1,1.43,b-.1,1.43,1.53,1.59,.045,glass);
    wall((a+b)/2,1.40,(a+b)/2,1.5,1.53,1.59,.045,frame);
  }
  for(let level=0;level<3;level++)for(let d=3.1;d<29;d+=3.8){
    const y=1.85+level*storey;
    wall(12.99,d,12.99,d+2.8,y,1.28,.09,glass);
    wall(13.05,d+1.4,13.05,d+1.44,y,1.28,.075,frame);
  }
  for(const d of [8.1,10.1,12.1,14.1]){
    wall(-4.0,d,-4.0,d+1.91,terrace/2,terrace,.13,glass);
    wall(-4.10,d,-4.10,d+.08,terrace/2,terrace,.08,frame);
  }
  for(let y=1.72;y<terrace;y+=1.72)wall(-4.1,8.12,-4.1,15.99,y,.072,.09,steel);
  for(const w of [.18,12.85])pipe(w,.23,.11,w,.23,terrace+.25,.13,steel);
  const stair=(w1,w2,h1,h2)=>{
    const n=Math.ceil((h2-h1)/.18);
    for(let i=0;i<n;i++){
      const w=w1+(i+.5)*(w2-w1)/n,y=h1+(i+1)*(h2-h1)/n;
      wall(w,.29,w,1.41,y-.1,.2,(w2-w1)/n+.014,0xacb2b4);
      pipe(w,.29,y,w,.29,y+.94,.023,steel);
    }
    pipe(w1,.29,h1+.95,w2,.29,h2+.95,.045,steel);
    pipe(w1,.29,h1-.05,w2,.29,h2-.05,.105,steel);
  };
  for(let i=0;i<3;i++){
    const base=.1+i*storey,half=base+storey/2,top=base+storey;
    stair(.8,5,base,half);
    wall(5,.86,6.25,.86,half-.1,.2,1.3,steel);
    pipe(5,.29,half+.95,6.25,.29,half+.95,.045,steel);
    stair(6.25,10.58,half,top);
    wall(10.58,.86,12.77,.86,top-.1,.2,1.3,steel);
    for(let w=10.68;w<12.76;w+=.27)pipe(w,.29,top,w,.29,top+.95,.024,steel);
    pipe(10.58,.29,top+.95,12.77,.29,top+.95,.045,steel);
    // At each storey the gallery continues around the corner facing the lawn.
    wall(13.37,2.05,13.37,30.6,top-.14,.25,1.0,0xbab7af);
    for(let d=2.2;d<=30.5;d+=.6)pipe(13.82,d,top,13.82,d,top+.96,.025,frame);
    pipe(13.82,2.05,top+.96,13.82,30.60,top+.96,.045,frame);
  }
  for(const w of [1.4,12.0])for(const d of [1.2,12,23])
    pipe(w,d,terrace,w,d,terrace+2.25,.11,frame);
  const canopy=[[.7,.25],[12.65,.25],[12.65,24],[.7,24],[.7,.25]].map(p=>pos(...p));
  slab(canopy,terrace+2.26,0x8b9595);
  for(let i=1;i<canopy.length;i++)panel(canopy[i-1],canopy[i],terrace+2.22,.19,.14,steel);
}
