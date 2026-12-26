// South portion of harbor-108. Reuse the street axes of the existing sidewalk,
// forecourt and park meshes. Local +r points to the right looking along +s.
// June/July 2026 street references: PBRUsYdDubxEcCLHCbf (school side),
// gAaKey6Oxe5kXsSy8tMyCw (view back from Guanghua), hdI9dc8rf1JB24v8sj2Fiw
// (Shidai). Dream Mall reverse view, Feb 2026. Geometry, heights and parked
// vehicle occupancy are illustrative. No panorama pixels or transient events.
import {zhongshanPoint as z} from '../data/shihjia-zhongshan-walk.js';
import {kaixuanStationPoint as k} from './kaixuan-road-fork.js';

function frame([x,y],[endX,endY]){
  const dx=endX-x,dy=endY-y,length=Math.hypot(dx,dy);
  return (s,r)=>[x+(s*dx-r*dy)/length,y+(s*dy+r*dx)/length];
}
const avenue=frame([2445.35,1300.42],[1936.78,1481.25]);
const mall=frame([1867.77671,1476.618675],[1545.353754,1592.839725]);
const steel=0x929d9d,iron=0x4b5659,black=0x252d30,white=0xe8e7df;

export function southGround({strip}){
  const mark=(at,points,width=.12,type='line')=>strip(points.map(p=>at(...p)),width,type,.085);
  mark(z,[[17.7,2.73],[42,2.54],[91,2.16],[125,1.73]],.125,'parkCurbRed');
  // Stop bars and straight arrows on the approach side of the slow lanes.
  for(const [s,l,r] of [[163,-7.6,-2.2],[432,-10.2,-4.7],[532,-11.4,-5.9],[931,-14.4,-6.6]]){
    mark(z,[[s,l],[s,r]],.37);
    const x=s-7,t=(l+r)/2;
    mark(z,[[x-3.6,t],[x,t]],.23);
    for(const side of [-1,1])mark(z,[[x-1.2,t+side*.54],[x,t]],.22);
  }
  // Curved, interrupted lane guides crossing the junction. Keep gaps at
  // the two zebra landings and don't continue the lines across the footpath.
  for(const [s,r,turn] of [[539,-9.1,1],[558,-19.4,-1]]){
    const at=a=>[s+turn*11*Math.sin(a),r+11*(1-Math.cos(a))];
    for(let i=0;i<6;i++)mark(z,[at(i*.23),at(i*.23+.105)],.13);
  }
  // Yellow 50 stencil facing westbound traffic seen from the Shidai
  // intersection. Separate strokes follow the true avenue axis.
  for(const digit of [
    [[3.3,-.22],[3.3,-1.38],[1.8,-1.38],[1.8,-.28],[.32,-.28],[.10,-.47],[.10,-1.15],[.42,-1.37]],
    [[2.97,.22],[3.3,.47],[3.3,1.14],[2.97,1.38],[.4,1.38],[.1,1.15],[.1,.43],[.4,.22],[2.97,.22]]
  ])mark(avenue,digit.map(([s,r])=>[s+29,r+7.4]),.175,'yellow');
  for(const s of [151,292,531]){
    mark(avenue,[[s,5.3],[s,12.9]],.38);
    for(const r of [7.2,11.2]){
      mark(avenue,[[s-10,r],[s-6.2,r]],.21);
      for(const side of [-1,1])mark(avenue,[[s-7.5,r+side*.55],[s-6.2,r]],.21);
    }
  }
}

export function southDetails({nearby,key,group,panel,beam,P}){
  const visible=p=>nearby.has(key(...p));
  const post=(p,base,top,radius,color)=>beam(P(p,base),P(p,top),radius,color);
  const bar=(a,b,y,r,c)=>beam(P(a,y),P(b,y),r,c);
  const face=(...args)=>wayfinding({group,P},...args);
  function mast(at,s,r,arm,name,vertical=false){
    if(!visible(at(s,r)))return;
    const p=at(s,r),side=Math.sign(arm),tip=r+arm;
    post(p,.08,7.5,.103,steel);post(p,.08,.32,.19,iron);
    for(let i=0;i<6;i++)post(p,.32+i*.17,.49+i*.17,.12,i%2?0xf2b637:black);
    bar(p,at(s,tip),6.31,.074,iron);
    beam(P(p,5.34),P(at(s,r+.48*arm),6.31),.049,steel);
    beam(P(p,7.39),P(at(s,r+.94*arm),6.31),.014,iron);
    const head=tip-side*.42;
    for(const t of [-.37,.37])post(at(s,head+t),6.01,6.31,.04,iron);
    panel(at(s,head-.65),at(s,head+.65),5.87,.49,.31,black);
    for(const i of [-1,0,1]){
      const u=head+i*.395;
      bar(at(s-.14,u),at(s-.3,u),5.87,.163,0x1e292b);
      bar(at(s-.29,u),at(s-.32,u),5.87,.126,i===1?0xeb5338:0x485457);
    }
    panel(at(s-.18,r-.2),at(s-.18,r+.2),2.82,.67,.23,black);
    for(const i of [0,1])bar(at(s-.29,r),at(s-.32,r),2.96-.29*i,.109,i?0x434d4c:0xda5939);
    if(!name)return;
    const u=r+side*(vertical ? .53:2.1);
    if(vertical){
      for(const h of [2.42,4.39])bar(p,at(s,u),h,.032,iron);
      panel(at(s,u-.31),at(s,u+.31),3.46,2.48,.112,iron);
    }else{
      for(const offset of [-.78,.78])post(at(s,u+offset),5.59,6.31,.035,iron);
      panel(at(s,u-1.28),at(s,u+1.28),5.32,.74,.1,iron);
    }
    face(at(s-.063,u),at(s-1,u),vertical?3.46:5.32,vertical ? .61:2.54,vertical?2.45:.72,name,vertical);
  }
  mast(z,-155,3.2,-6.1);
  mast(z,195,-1.2,-6.4,'正勤路');
  mast(z,562,-4.8,-6.5,'光華四路');
  mast(k,3.2,47.8,-6.1,'時代大道',true);
  mast(k,315.3,53.2,-6,'凱旋四路');
  mast(avenue,539,3.2,6.4);
  mast(mall,4,-22.6,5.7,'中華五路');
  // The C3 platform approach changes from the zebra to a separate path
  // parallel to the tracks. Leave the paved landing fully open.
  for(const [a,b] of [[62.3,66.2],[68.5,72.4]]){
    for(const h of [.51,.99])bar(k(334.12,a),k(334.12,b),h,.039,iron);
    for(let i=0;i<=6;i++){
      const p=k(334.12,a+(b-a)*i/6);
      post(p,.065,1.06,.037,steel);
      post(p,.79,.88,.04,i%2?white:0xf0aa38);
    }
  }
  // Distribution equipment along the school boundary. Vent strips face
  // the street; the planted edge stops short of the parking access.
  function cabinet(at,s,r,wide=1.58){
    if(!visible(at(s,r)))return;
    const band=(len,u,h,b,d,c)=>panel(at(s-len/2,u),at(s+len/2,u),h,b,d,c);
    band(wide+.13,r,.18,.22,.91,0xa8a799);
    band(wide,r,.86,1.14,.74,0x768a80);
    band(wide+.06,r,1.46,.09,.83,0x96a594);
    for(const sign of [-1,1]){
      const center=s+sign*wide/4;
      panel(at(center-wide*.235,r-.38),at(center+wide*.235,r-.38),.88,1.02,.04,0x8d9e8b);
      for(const h of [.51,.56,.61,1.24,1.29])panel(at(center-.17,r-.41),at(center+.17,r-.41),h,.019,.023,iron);
    }
  }
  cabinet(z,32,8.7);cabinet(z,34.1,8.68,1.82);cabinet(z,114.8,8.94,1.16);
  cabinet(z,525,.78);cabinet(avenue,526,-3.6);
  function hedge(at,a,b,r,height){
    if(!visible(at((a+b)/2,r)))return;
    panel(at(a,r),at(b,r),.07+height/2,height,.77,0x46642e);
    for(let s=a;s<b-.22;s+=1.33){
      const h=.06*Math.cos(s*2.3);
      panel(at(s,r+h),at(Math.min(s+1.35,b),r),height+.09+h,.18,.8+h,h>0?0x6e923d:0x64833e);
    }
  }
  for(const [a,b] of [[25.6,30.8],[34.9,36.3],[47,49.3]])hedge(z,a,b,8.65,.61);
  // Staked young trees beside the old works and opposite the broad median.
  for(const [s,r] of [[315.9,8.5],[323.2,7.8],[337.4,8.1],[343.5,7.7],[351.1,8.5],[359,8.6],
    [366.9,8.4],[373.2,8.5],[379.5,8.2],[386.1,8.2],[396.7,7.7],[407.1,8.1],
    [583.4,11.9],[590.1,11.7],[598.4,12],[609.5,11.4],[618.9,12.2],[631.4,12.6],[641,12.5],[649.2,12.3]]){
    if(!visible(z(s,r)))continue;
    for(let i=0;i<3;i++){
      const a=2*Math.PI*i/3+s;
      beam(P(z(s+.68*Math.cos(a),r+.68*Math.sin(a)),.068),P(z(s,r),1.52),.041,0x826346);
    }
    post(z(s,r),1.39,1.55,.15,0x606651);
  }
  for(const [s,r] of [[531,.8],[568,-.88],[563,-47.5]]){
    const p=z(s,r);
    post(p,.08,13.6,.143,steel);post(p,.08,.48,.252,iron);
    post(p,13.41,13.63,1.02,steel);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,q=z(s+.82*Math.cos(a),r+.82*Math.sin(a));
      beam(P(p,12.61),P(q,13.46),.045,steel);post(q,13.26,13.43,.157,white);
    }
  }
  // Short outer returns of the guard rail and the utility run along
  // Guanghua. No continuous barrier over the pavement or park entry.
  for(const [a,b] of [[4.8,13.8],[16,29]]){
    for(const h of [.53,1.02])bar(z(533,a),z(533,b),h,.043,white);
    for(let r=a;r<=b;r+=1.5)post(z(533,r),.08,1.07,.047,white);
    post(z(533,b),.08,1.07,.047,white);
    bar(z(532.3,a),z(532.3,b),.39,.178,0x81b3c0);
    for(const r of [a+.2,b-.2])post(z(532.3,r),.07,.39,.18,0x81b3c0);
  }
  for(const s of [215,255,311,353,391,429,592,633,671,715,753,796,829,866,908]){
    const r=-11.04-.0081*(s-210);
    const p=z(s,r);
    post(p,.12,9.47,.102,steel);
    for(const side of [-1,1]){
      const tip=z(s,r+side*2.85);
      beam(P(p,8.11),P(tip,9.62),.063,steel);
      panel(tip,z(s,r+side*3.66),9.6,.14,.36,0xd1d1bc);
    }
  }
  // Mall side reverse view: pale Y lamps on the island and the staggered
  // palm frontage. The gap in the centre stays open to the front doors.
  for(const [s,r] of [[123,-28.3],[137,-26.47],[153,-26.47],[171,-26.47],[201,-27.8],
      [224,-24.5],[249,-24.1],[279,-24.1],[304,-24.1],[324,-24.1]]){
    const p=mall(s,r);
    post(p,.08,6.74,.092,white);
    for(const dir of [-1,1]){
      const q=mall(s+dir*1.5,r);
      beam(P(p,5.51),P(q,7.3),.063,white);
      panel(q,mall(s+dir*1.93,r),7.31,.136,.44,0xe5e4d5);
    }
  }
  for(const [a,b] of [[7,28],[32,59],[64,91],[243,264],[269,293],[298,335]])hedge(mall,a,b,9.72,.42);
  const {car,scooter}=parkedVehicles({nearby,key,panel,beam,P});
  // The school-side bays face across the diagonal apron; station rows face
  // inland. Use the individual widths of the painted parking modules.
  for(const [across,indices] of [[1.525,[0,1,3,8,9]],[7.46,[1,2,4,7]],[9.49,[0,1,3,4]],[15.5,[3,4,6]]]){
    for(const i of indices){
      const d=1.915+i*1.03,polarity=across>8?-1:1;
      scooter((x,y)=>z(151.4+across+polarity*x-.283*d,4.65+d+polarity*y),.132,i+Math.floor(across));
    }
  }
  for(const [start,end,indices] of [[109,119,[2,3,4,6]],[123,143,[5,6,8,15]],
      [150,162,[0,1,3,4,6]],[168,183,[1,5,6]],[189,202,[2,5,6]],[208,219,[1,2]],[226,234,[2,3]]]){
    const width=(end-start)/Math.round((end-start)/1.14);
    for(const i of indices){
      const s=start+(i+.5)*width;
      scooter((x,y)=>k(s-y,47.86+x),.08,i+start);
    }
  }
  // The long axis of the last car park meets Zhonghua obliquely. Keep
  // vehicles within the existing marked bays and leave drive aisles open.
  for(const [start,r,indices] of [[6.25,-17.71,[0,2,3,6,11,12,14,23,38,39,41,46,52]],
      [22.25,-28.9,[0,2,3,8]],[81.25,-28.9,[0,3,4]],[186.25,-14.5,[1,4,6,7,14,15,21]],
      [254.75,-14.5,[1,3,4,5,11,13]]]){
    const sign=r<-20?-1:1;
    for(const i of indices)car((x,y)=>avenue(start+i*2.5-sign*y,r+sign*x),i+Math.floor(start));
  }
  for(const i of [2,5,6,11,12,13,16,18])car((x,y)=>avenue(476.6+2.9*i+.549*x-.836*y,-16.57+.836*x+.549*y),i,.062);
  for(const i of [1,2,5,7,17,18,31,32,33,59,60,67,91,97,109,112])car((x,y)=>mall(7.4+i*2.8-y,49.7+x),i);
}

export function parkedVehicles({nearby,key,panel,beam,P}){
  const visible=p=>nearby.has(key(...p));
  const bar=(a,b,y,r,c)=>beam(P(a,y),P(b,y),r,c);
  // Fill individual marked bays, never the walking strip. Wheels, hubs,
  // inclined forks and mirrors use the same local batches as street fixtures.
  const paint=[0x596574,0xc8c9bf,0x265077,0xf1eee6,0x323b3d,0x8d3b32,0x383b47];
  function scooter(at,base,i){
    if(!visible(at(0,0)))return;
    const colour=paint[(i*5)%paint.length],wheel=base+.221;
    const body=(a,b,h,d,w,c)=>panel(at(a,0),at(b,0),base+h,d,w,c);
    for(const x of [-.57,.58]){
      bar(at(x,-.071),at(x,.071),wheel,.22,black);
      bar(at(x,-.078),at(x,.078),wheel,.13,steel);
    }
    body(-.79,-.06,.55,.33,.44,colour);
    body(-.73,-.04,.77,.136,.46,black);
    body(-.85,-.78,.61,.105,.27,0xad3931);
    body(-.5,.35,.29,.1,.43,iron);
    beam(P(at(.58,0),wheel),P(at(.28,0),base+.95),.058,steel);
    beam(P(at(.33,0),base+.4),P(at(.46,0),base+.85),.151,colour,.234);
    body(.26,.50,.94,.19,.39,colour);
    body(.51,.54,.94,.105,.22,white);
    bar(at(.29,-.35),at(.29,.35),base+.97,.032,black);
    for(const dir of [-1,1]){
      const p=at(.37,dir*.33);
      beam(P(at(.29,dir*.22),base+.96),P(p,base+1.21),.014,iron);
      bar(p,at(.41,dir*.33),base+1.215,.076,black);
    }
  }
  function car(at,i,ground=.058){
    if(!visible(at(0,0)))return;
    const colour=paint[i%paint.length],high=i%3===0;
    const part=(a,b,h,d,w,c)=>panel(at(a,0),at(b,0),ground+h,d,w,c);
    const h=high?1.56:1.37;
    part(-1.98,2,.596,.55,1.79,colour);part(-1.95,1.95,.305,.09,1.72,black);
    part(high?-1.78:-1.18,1.05,.87+(h-.87)/2,h-.87,1.62,0x3c4b53);
    part(high?-1.77:-1.15,.81,h,.112,1.67,colour);
    part(-.28,-.2,.87+(h-.87)/2,h-.87,1.66,black);
    for(const side of [-1,1]){
      for(const x of [-1.31,1.28]){
        bar(at(x,.71*side),at(x,.92*side),ground+.313,.304,black);
        bar(at(x,.92*side),at(x,.94*side),ground+.31,.182,steel);
      }
      panel(at(-2,.48*side),at(-2,.78*side),ground+.68,.12,.07,0xad3530);
      panel(at(2,.48*side),at(2,.78*side),ground+.68,.138,.07,0xeae9d9);
    }
  }
  return {car,scooter};
}

export function wayfinding({group,P},p,toward,y,width,height,text,vertical=false){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=vertical?128:512;canvas.height=vertical?512:144;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.fillStyle='#116447';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle='#eaece5';ctx.lineWidth=4;
  ctx.strokeRect(5,5,canvas.width-10,canvas.height-10);
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 86px sans-serif';
  if(vertical)[...text].forEach((c,i)=>ctx.fillText(c,64,70+122*i));
  else ctx.fillText(text,256,72,462);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshBasicMaterial({map,toneMapped:false});
  material.addEventListener('dispose',()=>map.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
  sign.position.copy(P(p,y));sign.lookAt(P(toward,y));group(...p).add(sign);
}
