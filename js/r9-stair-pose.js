import {flights,run,steps,rest,stairY,inclineLength} from '../data/r9-concourse.js?v=r9-5';

// Use centres of the same treads that the stair mesh draws. Continue the
// cadence through each flat landing. This also works in reverse.
const contacts=[-.15];
for(let flight=0;flight<flights;flight++){
  const start=flight*(run+rest);
  for(let j=0;j<steps;j++)contacts.push(start+(j+.5)*run/steps);
  if(flight<flights-1)for(let j=0;j<4;j++)contacts.push(start+run+(j+.5)*rest/4);
}
contacts.push(inclineLength+.15);
export function stairPose(s){
  const i=contacts.findIndex(t=>t>=s);
  if(i<1)return {h:stairY(s)};
  const a=contacts[i-1],b=contacts[i],f=(s-a)/(b-a);
  const h=stairY(a)*(1-f)+stairY(b)*f;
  const k=f<.5?i-1:i,plant=contacts[k];
  const liftFrom=contacts[Math.max(0,k-1)],reach=contacts[Math.min(k+1,contacts.length-1)];
  const u=Math.max(0,Math.min(1,(s-plant)/(b-a)+.5));
  const swing=liftFrom+(reach-liftFrom)*u*u*(3-2*u);
  const swingH=stairY(liftFrom)+(stairY(reach)-stairY(liftFrom))*u+.155*Math.sin(Math.PI*u);
  return {h,plant,foot(side,moving){
    const fixed=!moving||(side===1)===(k%2===1);
    // Bias towards the nosing so the heel clears the uphill riser.
    return fixed ? {s:plant-.026,h:stairY(plant)} : {s:swing-.026,h:Math.max(stairY(swing),swingH)};
  }};
}
