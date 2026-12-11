// Local east/south metres. Longitudinal distance increases from the gym
// toward the intersection, lateral distance increases toward the shopfront.
// The clip ends beyond the turnaround and before the intersecting road.
const x=1294,z=-278.8;
const length=Math.hypot(.37,.929),dx=.37/length,dz=.929/length;
const local=([e,s])=>[(e-x)*dx+(s-z)*dz,(e-x)*dz-(s-z)*dx];
const at=(d,n)=>[x+d*dx+n*dz,z+d*dz-n*dx];
const cameraAxis=d=>-8.9-.032*d;
const curb=d=>cameraAxis(d)+2.15;
const median=d=>cameraAxis(d)-2.58;
const beds=[[-8,24],[26,65],[67,75.5]];

export const isGymMedianRow=([e,s])=>Math.abs(e-1310.9)<.55&&Math.abs(s+201)<.55;
export function gymMedianTree(row,p){
  if(!isGymMedianRow(row))return p;
  const [d,n]=local(p);
  const blend=Math.max(0,Math.min(1,(d+20)/12));
  return d>77?p:at(d,n+(median(d)-n)*blend);
}

export function gymMedianHedge(panel){
  for(const [from,to] of beds){
    panel(at(from,median(from)),at(to,median(to)),.18,.25,.86,0xa8a498);
    panel(at(from+.18,median(from)),at(to-.18,median(to)),.36,.37,.72,0x6c8553);
  }
}

export function gymApproachGround(line,width,strip,quad){
  if(line[0][0]!==1328.7||line[0][1]!==-132.1||line.at(-1)[0]!==1260.4)return false;
  const fitted=[],widths=[];
  function road(d,n){
    const blend=Math.max(0,Math.min(1,(d+20)/12,(96-d)/12));
    fitted.push(at(d,n+(cameraAxis(d)-n)*blend));
    widths.push(width+(4.30-width)*blend);
  }
  const cuts=[-20,-8,84,96];
  for(let i=0;i<line.length;i++){
    const [d,n]=local(line[i]);
    if(i){
      const [prev,s]=local(line[i-1]);
      for(const cut of cuts.filter(c=>(c-prev)*(c-d)<0).sort((a,b)=>(a-b)*Math.sign(d-prev))){
        road(cut,s+(n-s)*(cut-prev)/(d-prev));
      }
    }
    road(d,n);
  }
  strip(fitted,widths,'road',.050);
  for(const [from,to,material] of [[-8,34,'brick'],[34,39,'slabs'],[39,59,'brick'],[59,84,'slabs']]){
    // The red-brick sidewalk widens into the grey hardstand in front of
    // the corner building. Keep the end of the marked crossing open.
    quad(at(from,curb(from)),at(from,-.40),at(to,curb(to)),at(to,-.40),.069,material);
    quad(at(from,curb(from)-.12),at(from,curb(from)),at(to,curb(to)-.12),at(to,curb(to)),.074,'slabs');
  }
  // Root beds follow the surveyed row between traffic streams, outside
  // both the access lane and the sidewalk. Stop short of the crossing.
  for(const [from,to] of beds){
    quad(at(from,median(from)-.43),at(from,median(from)+.43),at(to,median(to)-.43),at(to,median(to)+.43),.068,'grass');
  }
  return true;
}
