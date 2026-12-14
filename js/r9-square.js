import {b1,plazaY,platformDrop,rise,inclineLength} from '../data/r9-concourse.js?v=r9-5';
import {upperEdge,lowerEdge,stepRun,stepCount} from '../data/r9-park-walk.js?v=r9-5';

// Both sides of the portal share these steps and rails. The flags, light
// towers and seasonal installation in the second clip aren't fixed objects.
export function upperSquare({box,beam,sign,poster,texture}){
  const grey=0xbab7ae,steel=0xa9b4b9,low=plazaY-b1;
  const centre=(upperEdge+inclineLength)/2,depth=upperEdge-inclineLength;
  box(0,centre,rise-.41,20.8,depth,.82,grey);
  for(let x=-10.2;x<=10.2;x+=.9)box(x,centre,rise+.001,.012,depth,.004,0x8b8a86);
  for(let s=inclineLength+.85;s<upperEdge;s+=.85)box(0,s,rise+.001,20.8,.012,.004,0x8b8a86);
  for(let i=1;i<stepCount;i++){
    const h=rise-platformDrop*i/stepCount,s=upperEdge+(i-.5)*stepRun;
    box(0,s,(h+low)/2-.045,16,stepRun,h-low+.09,grey);
    for(const t of [.052,.087,.122])box(0,s+stepRun/2-t,h+.002,16,.013,.005,0x56564f);
  }
  const foot=lowerEdge-stepRun;
  for(const [s,h] of [[upperEdge-.35,rise],[foot+.37,low]]){
    box(0,s,h+.004,15.95,.55,.008,0xbdb49d);
    for(let i=-91;i<=91;i++)for(let j=-2;j<=2;j++)
      box(i*.086,s+j*.091,h+.011,.042,.042,.012,0xa39d8b);
  }
  // A twin handrail and a glass cheek flank the right of the filmed flight.
  for(const x of [-8,-4.9,0,5.82,8]){
    const a=upperEdge-.17,b=foot+.14;
    for(const s of [a,b])beam([x,s,s===a?rise:low],[x,s,(s===a?rise:low)+.99],.045,steel);
    for(const h of [.68,.98]){
      beam([x,a-.55,rise+h],[x,a,rise+h],.041,steel);
      beam([x,a,rise+h],[x,b,low+h],.041,steel);
      beam([x,b,low+h],[x,b+.49,low+h],.041,steel);
    }
    const start=Math.abs(x)===8?inclineLength+.45:upperEdge-1.32;
    box(x,(start+upperEdge)/2,rise+.51,.061,upperEdge-start,1.02,0x9bc3c9,'glass',true);
    for(const h of [.14,1.04])beam([x,start,rise+h],[x,upperEdge,rise+h],.04,steel);
    for(const s of [start,upperEdge-.09])box(x,s,rise+.52,.047,.06,1.04,steel,'metal');
    box(x,(a+b)/2,low+.56,.055,b-a,1.12,0x9bc3c9,'glass',true);
    beam([x,a,rise+.11],[x,b,low+.13],.029,steel);
  }
  const x=7.36,s=foot+1.63;
  box(x,s,low+1.86,.73,.56,3.72,0xf5f4eb,'stone',true);
  box(x,s,low+4,.95,.75,.61,0x185086);
  const board=texture('R9 monolith',168,860,(c,w,h)=>{
    c.fillStyle='#e9e9df';c.fillRect(0,0,w,h);
    c.fillStyle='#be2d45';c.beginPath();c.arc(84,82,62,0,Math.PI*2);c.fill();
    c.textAlign='center';c.fillStyle='white';c.font='bold 53px sans-serif';c.fillText('R9',84,102);
    c.fillStyle='#282e36';c.font='bold 73px sans-serif';
    [...'捷運車站'].forEach((a,i)=>c.fillText(a,84,254+i*88));
    c.font='42px sans-serif';[...'中央公園'].forEach((a,i)=>c.fillText(a,84,638+i*57));
  });
  for(const f of [-1,1]){
    poster(x,s+f*.289,low+1.86,.704,3.66,board,f>0?Math.PI:0);
    sign(x,s+f*.38,low+4,.91,.54,'捷運','MRT',f>0?Math.PI:0,'#1d5397','white');
  }
}
