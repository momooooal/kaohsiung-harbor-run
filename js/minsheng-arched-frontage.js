// The south local lane east of Chenggong 1st Rd Lane 343 is lined by a
// brick-edged forecourt followed by an ochre arcade. The street elevation
// and open shop bays are visible in the 2024-10 road panorama
// iRAR24KdzbSgUFPBEGmx6Q, heading 160°. The inset and eaves are estimates.
// Only the floors visible from the public way are represented. The outline
// follows the northern edge on the NLSC PHOTO2 orthophoto.
const a=[311.22,-1572.29],b=[346.25,-1584.90];
const length=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length;
const at=(n,inside)=>[a[0]+ux*n-uz*inside,a[1]+uz*n+ux*inside];

export function minshengArchedFrontage({nearby,key,panel,beam,P,slab}){
  if(!nearby.has(key(...a))&&!nearby.has(key(...b)))return;
  const bay=(s,t,inset,height,rise,width,colour)=>panel(at(s,inset),at(t,inset),height,rise,width,colour);
  const wall=(s,t,u,v,y,h,width,colour)=>panel(at(s,u),at(t,v),y,h,width,colour);
  const masonry=0xb4855c,stone=0xc19b72,shadow=0x56554e;
  // Distinct entrance arch and canopy bays. Keep the pavement continuous
  // in front of the column row and the covered space open behind it.
  slab([at(0,.02),at(length,.02),at(length,7),at(0,7),at(0,.02)],.073,0xb4ada0);
  bay(0,length,4.05,1.78,3.42,.26,0x786c59);
  const shopBays=[[.8,9.0],[10.1,17.7],[18.8,27.1],[28.0,length-.7]];
  for(const [s,t] of shopBays){
    bay(s,t,3.86,1.50,2.67,.07,shadow);
    for(const n of [s+.14,(s+t)*.5,t-.14])bay(n-.038,n+.038,3.80,1.50,2.70,.08,0x8b8981);
  }
  // The orthophoto edge is the projecting eave. In the oblique view the
  // column line sits behind it, not on the kerb or on the passing footway.
  const piers=1.68;
  for(const n of [.27,9.6,18.2,27.55,length-.3]){
    bay(n-.24,n+.24,piers,1.95,3.75,.67,masonry);
    bay(n-.32,n+.32,piers,.25,.36,.80,0x867760);
    bay(n-.36,n+.36,piers,3.83,.28,.86,stone);
  }
  // The arched portal is at the west end beside the open forecourt.
  const centre=4.92,radius=4.31,point=angle=>[centre+radius*Math.cos(angle),3.72+1.84*Math.sin(angle)];
  for(let j=0;j<18;j++){
    const left=point(Math.PI*j/18),right=point(Math.PI*(j+1)/18);
    beam(P(at(left[0],piers),left[1]),P(at(right[0],piers),right[1]),.205,stone);
  }
  for(const [s,t] of shopBays.slice(1)){
    bay(s-.19,t+.19,.20,3.40,.31,1.17,0x565b55);
    bay(s-.17,t+.17,-.40,3.23,.20,.095,0x424843);
  }
  bay(0,length,2.05,5.92,.23,4.35,stone);
  bay(0,length,2.27,7.26,2.52,.32,masonry);
  for(const [s,t] of shopBays){
    bay(s+.18,t-.18,2.08,7.37,1.85,.052,0x667270);
    for(let m=s+.26;m<t-.3;m+=1.66)bay(m,m+.065,2.04,7.37,1.87,.065,stone);
  }
  bay(0,length,2.22,8.62,.17,.66,stone);
  for(const n of [.12,9.60,18.20,27.55,length-.12])
    wall(n,n,.36,2.26,6.99,3.22,.48,masonry);
  // A lower red-brick boundary belongs to the separate paved lot to the
  // west. Its driveway remains open and does not lead into the shops.
  bay(-12.6,-2.3,1.50,.51,.85,.30,0xa36650);
  bay(-12.6,-2.3,1.5,.95,.08,.34,0xb38973);
  wall(-2.3,-2.3,1.50,5.8,.51,.85,.29,0x9b614e);
}
