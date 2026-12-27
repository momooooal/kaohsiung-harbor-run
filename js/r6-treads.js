// Re-register the old public-walk landings between the current B1 (-7)
// and each street sill (+.2). Distances are estimates in the local model.
// At exit 3 the camera passes five flights (00:18–00:58) after climbing
// the entrance steps. The moving stair beside them does not level out.
import {stairProfile} from '../data/r6-public-walk.js';

function profile(n){
  const treads=n===3?5:4,head=.2+treads*.11,porch=treads*.32;
  const knots=[{s:0,y:.2},{s:porch,y:head,steps:treads},{s:porch+1.56,y:head}];
  if(n===3){
    for(let i=1;i<=5;i++){
      const s=knots[2].s+i*3.50+(i-1)*1.3975,y=head-(head+7)*i/5;
      knots.push({s,y,steps:11});
      if(i<5)knots.push({s:s+1.3975,y});
    }
  }else{
    const prior=stairProfile(n);
    for(const k of prior.slice(3))knots.push({
      s:knots[2].s+(k.s-prior[2].s)*(26.25-knots[2].s)/(prior.at(-1).s-prior[2].s),
      y:head+(k.y-prior[2].y)*(7+head)/(prior[2].y-prior.at(-1).y),steps:k.steps
    });
  }
  return knots;
}
export const kaixuanFlights={1:profile(1),3:profile(3)};
export function kaixuanStairY(n,u){
  const knots=kaixuanFlights[n],s=Math.min(1,Math.max(0,1-u))*26.25;
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1],b=knots[i];
    if(s<=b.s)return a.y+(s-a.s)*(b.y-a.y)/(b.s-a.s);
  }
  return -7;
}
