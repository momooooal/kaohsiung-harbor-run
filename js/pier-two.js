// P3336–3456. Local coordinates follow the Dayi quay, w towards Penglai,
// n towards the tram. Centre lines and walls follow the surveyed footprints.
// Section depths, step rises and planting intervals are visual approximations.
import {quay as q} from './music-quay.js?v=p2';

const passage=[[552.7,5.8],[617.7,3.7],[641.4,3.4],[649.3,1.3],
  [721.2,.7],[799.1,-.2],[807.2,1.6]];
const openings=[552.7,641.2,721.6];
export function warehouseWalk(quad,finish){
  finish('pierBrick','herringbone_pavement.jpg',0xefa889);
  finish('pierDrain',null,0x605a54);
  finish('pierWalk','concrete_pavement_02.jpg',0xd2d3d3);
  const strip=(a,b,c,d,t,h=.083)=>quad(q(a,c),q(a,d),q(b,c),q(b,d),h,t);
  strip(501,552.7,-3.8,12,'dayiPavers');
  strip(487,546,12,15.9,'path');
  for(let i=0;i<196;i++)for(let k=i%2;k<13;k+=2){
    const x=487+i*.3,n=12+k*.3;
    strip(x,x+.3,n,n+.3,'pierBrick',.086);
  }
  // Slots beside the brick ribbon. The parallel concrete lane carries
  // arrows in the opposite direction, never used for the walking guide.
  for(let i=1;i<passage.length;i++){
    const [a,s]=passage[i-1],[b,t]=passage[i];
    const band=(lo,hi,mat)=>quad(q(a,s+lo),q(a,s+hi),q(b,t+lo),q(b,t+hi),.083,mat);
    const edge=i<4?-3.8:-3;
    quad(q(a,edge),q(a,s-1.12),q(b,edge),q(b,t-1.12),.083,'pierWalk');
    band(-1.12,1.12,'pierBrick');
    band(1.12,1.22,'pierDrain');
    quad(q(a,s+1.22),q(a,10),q(b,t+1.22),q(b,10),.083,'pierWalk');
    for(let w=a+8;w<b-1;w+=12){
      const n=s+(t-s)*(w-a)/(b-a)+1.17;
      strip(w,w+.67,n-.19,n+.19,'pierDrain',.086);
      for(let j=0;j<9;j++)strip(w+.03+j*.074,w+.061+j*.074,n-.17,n+.17,'slabs',.088);
    }
  }
  strip(552.7,807.2,10,16,'road',.077);
  for(const w of [665,699,745,781]){
    strip(w,w+2.7,4.84,5.16,'line',.089);
    quad(q(w-1.32,5),q(w-1.32,5),q(w,4.08),q(w,5.92),.089,'line');
  }
  for(const w of openings){
    for(let n=w<560?8:6.6;n<16;n+=.84)strip(w-1.48,w+1.48,n,n+.44,'line',.089);
  }
  const colors=[0xb9685d,0xd48c53,0xd2ae5c,0x7ca276,0x518b9d,0x8c7699];
  colors.forEach((t,i)=>{
    finish('pierPaint'+i,null,t);
    strip(809+i*2.3,809+(i+1)*2.3,-.45,17,'pierPaint'+i,.082);
  });
}

// The stair opens towards the apron. Two shallow, curved approaches
// flank it. The run passes in front without climbing the bridge.
function landing({P,panel,beam,slab,swingHeight:top}){
  const white=0xe9ece8,steel=0x99a4a5,h=(top-.083)/6;
  const at=(w,n,y)=>P(q(w,n),y);
  const bar=(a,b,r=.04,c=white)=>beam(at(...a),at(...b),r,c);
  for(let i=0;i<6;i++){
    const y=.083+h*(i+1),n=3.28-i*.36;
    panel(q(511.6,n-.18),q(523.1,n-.18),y/2,y,.36,0xababa1);
    panel(q(511.6,n-.03),q(523.1,n-.03),y+.005,.012,.057,0x736f62);
  }
  panel(q(511.6,.18),q(523.1,.18),top/2,top,1.88,0xaaa79f);
  for(const w of [511.64,517.35,523.06]){
    bar([w,3.47,1.02],[w,1,top+.94],.042,steel);
    for(let i=0;i<=6;i+=2)bar([w,3.15-i*.34,.083+h*i],[w,3.15-i*.34,1.15+h*i],.046,steel);
  }
  for(const sign of [-1,1]){
    const x=sign<0?511.6:523.1;
    function point(t,r){
      const w=x+sign*(1-t)*14.55,n=-1.46+3.1*t*t*(3-2*t);
      return [w,n+r,.083+(top-.083)*t];
    }
    for(let j=0;j<12;j++){
      const p=r=>point(j/12,r),v=r=>point((j+1)/12,r);
      const ring=[p(-1.12),p(1.12),v(1.12),v(-1.12),p(-1.12)].map(([w,n])=>q(w,n));
      const dy=(top-.083)/12;
      slab(ring,p(0)[2],0xc3beb3,a=>a===ring[2]||a===ring[3]?dy:0);
      for(const side of [-1.12,1.12]){
        const [a,b,z]=p(side),[c,d,y]=v(side);
        if(z>.17)panel(q(a,b),q(c,d),z/2,z-.09,.11,0xd7dbd7);
        for(const u of [-.1,.18,1.09])bar([a,b,z+u],[c,d,y+u],u<0?.118:.05);
        for(let k=0;k<6;k++){
          const [w,n,f]=point((j+k/6)/12,side);
          bar([w,n,f],[w,n,f+1.09],k?.023:.046);
        }
      }
    }
  }
  for(const [a,b] of [[507,513],[521,552.7]]){
    panel(q(a,-3.8),q(b,-3.8),.17,.36,.37,white);
    bar([a,-3.8,1.12],[b,-3.8,1.12]);
    for(let w=a;w<b;w+=.25)bar([w,-3.8,.34],[w,-3.8,1.12],.025);
  }
}

export function pierWarehouses(tools){
  const {P,panel,beam,tree,group}=tools;
  landing(tools);
  const metal=0x838b87,ivory=0xe4e4d7,iron=0x323139;
  const tile=(a,b,n,y,h,d,c)=>panel(q(a,n),q(b,n),y,h,d,c);
  const tube=([w,n,h],[x,m,k],r,c)=>beam(P(q(w,n),h),P(q(x,m),k),r,c);
  // Low planting between the exposed concrete and the service road.
  // Leave gaps at the tram crossings, including the alley at P2/P3.
  for(const [a,b] of [[558,596],[600,638],[645,686],[689,718],[725,763],[766,802]]){
    tile(a,b,8.98,.24,.34,1.83,0xa06a54);
    tile(a,b,8.98,.49,.28,1.59,0x738739);
    tile(a,b,15.68,.46,.78,.68,0x647939);
    for(let w=a+.2;w<b-.1;w+=1.85)tile(w,Math.min(w+1.85,b),9,.63,.26+.17*Math.sin(w),1.66,0x889c42);
    for(let w=a+3;w<b-1;w+=7.8){
      tree(...q(w,9),.74+.18*Math.sin(w),.89,.45);
      for(const sign of [-1,1])tube([w+sign*.94,9,.46],[w,9,2.52],.05,0x766344);
    }
    for(let w=a+6;w<b;w+=24){
      tube([w,8.51,.08],[w,8.51,4.1],.08,ivory);
      for(const s of [-1,1]){
        tube([w,8.51,4],[w,8.51+s*1.16,5.12],.063,ivory);
        tube([w,8.51+s*.85,4.88],[w,8.51+s*1.42,5.33],.145,ivory);
      }
    }
  }
  // The façades behind the tram are set well back. Retain the existing
  // ground-floor shop bays and use each wall's actual alignment.
  for(const [a,b,s,t] of [[561.6,598.7,32.8,33],[600.3,637.4,31,31.8],
      [652.5,705.1,31.3,30],[727.4,762.5,30.4,30.1],[764.2,797.9,32.5,32]]){
    const at=(w,d)=>q(w,s+(t-s)*(w-a)/(b-a)-d);
    for(let j=0;j<Math.floor((b-a)/6);j++){
      const gap=(b-a)/Math.floor((b-a)/6),x=a+j*gap,z=x+gap-.19;
      const tone=[0xa09175,0x84918c,0xae8a77,0xc3b799][Math.floor(x)%4];
      panel(at(x,.72),at(z,.72),4.42,.23,1.54,tone);
      panel(at(x,.55),at(x,1.48),5.07,1.18,.13,tone);
      for(const y of [4.92,5.54])beam(P(at(x,1.47),y),P(at(z,1.47),y),.041,metal);
      for(let w=x;w<z;w+=.56)beam(P(at(w,1.47),4.46),P(at(w,1.47),5.55),.03,metal);
      if(j%3===1){
        panel(at(x+.52,.46),at(x+1.46,.46),7.28,.64,.49,ivory);
        panel(at(x+.64,.72),at(x+1.34,.72),7.28,.47,.055,0x59615b);
      }
    }
  }
  // Add lintels, glazing, shutters and downpipes to the mapped warehouse
  // fronts. The two front walls have different setbacks and bearings.
  for(const [a,b,lo,hi,rib] of [[655.4,721.4,-2.7,-3.2,0x885143],[730.7,797.5,-2.3,-3.8,0x707e83]]){
    const front=w=>lo+(w-a)*(hi-lo)/(b-a);
    const face=(x,z,n,y,h,d,c)=>panel(q(x,front(x)+n),q(z,front(z)+n),y,h,d,c);
    face(a,b,.37,4.28,.21,1.65,0x6a6257);
    face(a,b,1.18,4.22,.15,.16,0x454847);
    face(a,b,.17,7.42,.13,.46,rib);
    const gap=(b-a)/10;
    for(let i=0;i<10;i++){
      const x=a+i*gap,z=x+gap;
      face(x,x+.34,.28,3.71,7.42,.56,rib);
      face(x+.49,z-.28,.24,5.87,1.21,.21,0x47565a);
      for(let j=0;j<=6;j++){
        const y=x+.46+j*(gap-.7)/6;
        face(y,y+.059,.36,5.87,1.23,.07,metal);
      }
      face(x+.41,z-.18,.35,5.22,.14,.24,ivory);
      if((a<700&&[1,2].includes(i))||(a>700&&i===3)){
        face(x+.5,z-.24,.35,2,3.8,.1,0x385259);
        for(let j=0;j<5;j++)face(x+.5+j*1.42,x+.59+j*1.42,.43,2,3.8,.08,metal);
        for(const y of [1,3.05])face(x+.45,z-.22,.46,y,.073,.07,ivory);
      }else if(i===0||i===4||i===5||i===8){
        face(x+.43,z-.12,.29,2.03,3.89,.22,0x787e7d);
        for(let j=0;j<23;j++)face(x+.48,z-.14,.416,.22+.155*j,.038,.044,0x575a59);
      }
      if(i%3===0)tube([x+.16,front(x)+.61,.1],[x+.16,front(x)+.61,4.2],.085,metal);
    }
  }
  // Circular bay number at the corner. Keep the type readable from the lane.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#482f2a';ctx.beginPath();ctx.arc(64,64,63,0,2*Math.PI);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle='#fffde4';ctx.font='bold 59px sans-serif';ctx.fillText('P2',64,85);
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(1.36,1.36),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(canvas),alphaTest:.4,side:THREE.DoubleSide}));
  badge.material.addEventListener('dispose',()=>badge.material.map.dispose());
  badge.position.copy(P(q(719.9,-2.54),3.05));badge.rotation.y=Math.atan2(.46,-.888);
  group(...q(719.9,-2.54)).add(badge);
  tile(719.38,720.46,-2.55,1.55,1.17,.08,ivory);
  // Colour fields only. Small print on the information board is unreadable.
  for(let k=0;k<4;k++)tile(719.48,720.33,-2.49,1.23+k*.21,.09,.024,[0x879891,0x9d7565,0xb5af9c,0x727365][k]);
  // White-tiled annex faces across the gap, not into the main walking lane.
  const end=(x,y,z,h,d,w,c)=>panel(q(x,y),q(x,z),h,d,w,c);
  end(729.79,-3.12,-15,1.84,3.6,2.02,0xd8d1ba);
  end(729.43,-2.87,-15.2,3.69,.16,3.16,0x849f89);
  for(const n of [-5.7,-10.2,-13.6]){
    end(728.7,n-.68,n+.68,1.28,2.48,.18,0x5a5144);
    end(728.55,n-.59,n+.59,2.93,.59,.39,0xe6e2d1);
    for(let j=0;j<5;j++)end(728.34,n-.4,n+.4,2.78+j*.065,.034,.03,metal);
  }
  end(728.68,-7.49,-9,1.66,1.07,.1,0x91afb0);
  end(728.45,-7.49,-9,.92,.23,.64,ivory);
  for(const n of [-7.8,-8.67])tube([728.62,n,.86],[728.62,n,1.17],.034,metal);
  for(const w of [585,647,763,798]){
    tile(w,w+1.36,8.14,.81,1.48,.74,0x7f907b);
    tile(w-.06,w+1.42,8.14,1.58,.08,.84,0xa2a597);
  }
  // Bollards at the end of the concrete strip. Leave the red walk open.
  for(const n of [3.35,4.97,6.59]){
    for(const s of [-1,1]){
      tube([807,n+s*.57,.08],[807,n+s*.57,.82],.057,iron);
      tube([807,n+s*.57,.82],[807,n+s*.46,.97],.058,0xe1bb52);
    }
    tube([807,n-.46,.97],[807,n+.46,.97],.06,0xe1bb52);
  }
  end(807,4.55,5.4,.63,.45,.06,iron);
}
