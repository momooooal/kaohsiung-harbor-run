import {c9Point as at} from './c9-passenger-walk.js';

// Ground only; the white structure overhead carries the vehicle deck.
// Keep the hall doors closed at the end of the visit.
export function c9LobbyFront({slab,panel,beam,P,tree}){
  function patch(corners,y,color,profile){
    const ring=corners.map(p=>at(...p));slab([...ring,ring[0]],y,color,profile);
  }
  const band=(a,b,y,h,d,c)=>panel(at(...a),at(...b),y,h,d,c);
  const finish=0xb3aaa0,stone=0xb0aaa1,metal=0xb6c0c0,glass=0x35444b;
  // Level crossing beyond the two platform ramps, aligned with the visible
  // break in the grass-track reserve. Retain the flangeway through the deck.
  for(const [low,high] of [[-10.5,-5.45],[.0,3.2]]){
    patch([[0,low],[7,low],[7,high],[0,high]],.14,0xb1aba1,p=>{
      const dx=p[0]-370.28,dz=p[1]+163.07;
      return .20*Math.max(0,Math.min(1,1-(dx*.89951+dz*.4369)/7));
    });
    patch([[7,low],[11.9,low],[11.9,high],[7,high]],.14,finish);
    const r=low<0?low-.09:high+.09;
    for(const u of [.5,3.5,6.5]){const q=at(u,r);beam(P(q,.14),P(q,1.06+.20*(1-u/7)),.034,metal);}
    beam(P(at(.4,r),1.25),P(at(6.7,r),1.07),.039,metal);
  }
  patch([[8.5,-8.9],[12.9,-8.9],[12.9,3.4],[8.5,3.4]],.142,0xad947b);
  for(const v of [-5.24,-3.80,-1.70,-.26]){
    band([8.5,v],[12.9,v],.144,.006,.115,0x575855);
    band([8.5,v],[12.9,v],.149,.008,.051,0xadb4b0);
  }
  const foot=[[8.4,2.9],[13,3],[12.8,5.1],[4.4,8.1],[-3.2,11.3],[-3.8,16.3],[-8.8,17.6],[-8.9,12],[-6,8.1],[2.5,4.9]];
  patch(foot,.142,stone);
  // The garden and the retaining edge bend away at the crossing. Leave the
  // wedge-shaped paved opening unobstructed on the SW side of the rails.
  const garden=[[-39,11.7],[-14,11.7],[-11.7,13],[-10.2,15.3],[-12,17],[-26,20.8],[-39,25.3]];
  patch(garden,.154,0x748653);
  for(let i=1;i<garden.length;i++)band(garden[i-1],garden[i],.19,.16,.17,0xaaa998);
  for(const [u,v] of [[-33,16.1],[-23.2,15.4],[21.4,5.4],[34.1,5.4]]){
    tree(...at(u,v),.61,.75);
  }
  patch([[14.1,3.9],[41,3.9],[41,7],[14.1,7.2]],.145,0x788951);
  for(const [u,v] of [[13.3,-7.45],[13.4,2.1]]){
    const post=at(u,v);
    beam(P(post,.14),P(post,1.72),.036,metal);
    band([u,v-.23],[u,v+.23],1.47,.43,.07,0x397293);
  }
  // Ground taxi lane follows the overhead curve. The zebra and the apron
  // connect on the same level. No connecting strip crosses the planted ends.
  const bays=[[-40,25.9,36.2,46.8],[-24,19.9,31.6,40.7],[-8,15.7,28.3,35.7],
    [6,11.7,24.4,34.1],[21,8.7,21.2,31.9],[38,7.9,18.9,27.5],[55,7.9,17.0,25.0]];
  for(let i=1;i<bays.length;i++){
    const [a,far,near,wall]=bays[i-1],[b,f,n,w]=bays[i];
    patch([[a,far],[b,f],[b,n],[a,near]],.092,0x727573);
    patch([[a,near],[b,n],[b,w],[a,wall]],.143,stone);
    band([a,near],[b,n],.135,.019,.12,0xdfb34c);
    if(a!==-8)band([a+.6,(near+far)/2],[a+3.2,(near+far)/2-.52],.099,.009,.12,0xe5e2d8);
    const corners=[[a,far-2.3],[b,f-2.3],[b,n+1.7],[a,near+1.7]];
    patch(corners,5.35,0xbebfb9);
    for(const [s,t] of [[far-2.3,f-2.3],[near+1.7,n+1.7]])band([a,s],[b,t],5.78,.86,.27,0xc3c2b9);
    for(const side of [0,1]){
      const pos=side?near+.65:far-1.22,top=side?near+1.45:far-2.05;
      if(a!==-8){ // this bay is the marked crossing, between structural bents
        beam(P(at(a,pos),.13),P(at(a+.55,top),4.35),.48,0xc3c5c0,.55);
        for(const shift of [-.61,.61])beam(P(at(a+.48,top),4.25),P(at(a+.48+shift,top),5.34),.46,0xcdcec8);
      }
    }
  }
  for(let i=0;i<11;i++){
    const t=i/11,u=-5.9+2.8*t,v=15.6+10.7*t;
    patch([[u-1.64,v+.41],[u+1.64,v-.41],[u+1.77,v+.11],[u-1.51,v+.93]],.15,0xeae8dc);
  }
  // The glass entrance and round silver column are visible on the hall side
  // of the covered grey forecourt. Recess the doors behind the walking end.
  const facade=u=>35.66-.175*u;
  const face=(a,b,y,h,d,color,offset=0)=>band([a,facade(a)+offset],[b,facade(b)+offset],y,h,d,color);
  for(let u=3;u<53;u+=2.5){
    face(u,u+2.5,2.21,4.22,.095,glass);
    face(u,u+.066,2.19,4.14,.12,metal,-.08);
    face(u+.07,u+2.49,1.83,.64,.045,u%5===3?0x4f6062:0x47595c,-.065);
  }
  face(3,53,2.83,.075,.14,metal,-.08);
  face(3,53,.29,.21,.12,0x454b4e,-.07);
  for(const u of [16.6,17.8,19,27,28.2,29.4]){
    face(u-.038,u+.038,1.4,2.49,.15,metal,-.11);
  }
  for(const u of [16.6,27]){
    face(u,u+2.4,2.63,.10,.18,metal,-.11);
    for(const center of [u+1.03,u+1.34])face(center-.027,center+.027,1.16,.44,.09,metal,-.16);
    face(u+.10,u+2.32,1.36,.045,.06,0xb6bfbc,-.14);
    face(u-.2,u+2.6,3.08,.065,.35,0xefead7,-.25);
  }
  beam(P(at(12.8,facade(12.8)-.28),.14),P(at(12.8,facade(12.8)-.28),5.25),.85,0xaab0ae);
  face(3,33,4.48,.24,1.22,0x9da6a5);
}
