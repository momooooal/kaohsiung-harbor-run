import {zhongshanPoint as point} from '../data/shihjia-zhongshan-walk.js';

// Northeast side of Zhongshan. The shop block and the lawn face the route
// from across the boulevard. PHOTO2 supplies the footprint and paved paths.
// June 2026 x1uLXGBe1mEMCBewrz2zbw, QsraH5bZV_FrW2GKu1fiJg and July
// ZYe0vBgSgMg5M7PClFxClA show the lawn, street trees and shelter.
const lawnEnds=[[259,-47.2,-109],[273,-47.6,-127],[311,-47.5,-127],
  [390,-47.5,-128],[469,-47.2,-128],[481,-48.0,-127],[489,-61,-116]];
const shopSide=s=>-43.7+.022*(s-140);
const islandRuns=[[207,313],[324,449],[453,464]];
const islandSide=s=>-33.85-(s-207)*.0037;

export function oppositeGround(quad,strip){
  const area=(a,b,c,d,height,type)=>quad(point(...a),point(...b),point(...c),point(...d),height,type);
  for(let i=1;i<lawnEnds.length;i++){
    const [s,front,back]=lawnEnds[i-1],[t,end,far]=lawnEnds[i];
    area([s,front],[s,back],[t,end],[t,far],.065,'grass');
  }
  for(const [s,t,a,b] of [[226,269,-46.0,-49.0],[269,316,-45.8,-49.4],
    [325,404,-45.7,-49.5],[404,479,-45.8,-49.7]])
    area([s,a],[s,b],[t,a],[t,b],.074,'slabs');
  // The longitudinal park walk meets a separate, oblique entrance visible
  // at the north end. A driveway breaks the frontage at the large tree.
  strip([[228,-71],[265,-69],[270,-64],[305,-64],[314,-66.5],[479,-66.5],[488,-69]]
    .map(p=>point(...p)),3.1,'slabs',.075);
  strip([[267,-64],[264,-82],[261,-98]].map(p=>point(...p)),2.6,'slabs',.075);
  strip([[320,-45],[319,-60],[320,-67],[318,-76]].map(p=>point(...p)),6.4,'road',.076);
  area([406,-43.9],[406,-49.5],[430,-43.9],[430,-49.5],.075,'slabs');
  area([140,shopSide(140)+.7],[140,shopSide(140)-4.4],[185,shopSide(185)+.7],[185,shopSide(185)-4.4],.076,'slabs');
  for(const [a,b] of islandRuns){
    const edge=[[a,.16],[a+1.5,1.67],[b-1.5,1.67],[b,.16]];
    for(let i=1;i<edge.length;i++){
      const [s,w]=edge[i-1],[t,v]=edge[i];
      area([s,islandSide(s)-w],[s,islandSide(s)+w],[t,islandSide(t)-v],[t,islandSide(t)+v],.085,'grass');
    }
    for(const sign of [-1,1])strip(edge.map(([s,w])=>point(s,islandSide(s)+sign*w)),.16,'slabs',.094);
  }
}

function facadeSign(group,s,r,y,w,h,text,ink,paper,slope=.022){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle=paper;ctx.fillRect(0,0,384,128);
  ctx.font='bold 68px "Microsoft JhengHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
  ctx.fillText(text,192,64,355);
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshLambertMaterial({map:texture});
  mat.addEventListener('dispose',()=>texture.dispose());
  const pos=point(s,r),face=point(s-slope,r+1),board=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  board.position.set(pos[0],y,pos[1]);board.lookAt(face[0],y,face[1]);group(...pos).add(board);
}

// Short street-facing wall of the existing tower. The banded elevations
// continue behind the braced bay. June 2026: UEX_X8--FXlPC3OKTB0xKw.
function towerFront({panel,beam,P,group}){
  const front=s=>-49.8-.043*(s-101.2);
  const p=(s,offset=0)=>point(s,front(s)+offset);
  const wall=(a,b,offset,y,h,d,c)=>panel(p(a,offset),p(b,offset),y,h,d,c);
  const stone=0xb7ac98,steel=0x555955;
  wall(113.1,128.9,.21,3.23,6.15,.36,stone);
  for(const y of [1.36,2.65,3.95,5.25])wall(113.15,128.81,.411,y,.035,.016,0xa29b89);
  wall(116.3,128.7,.22,17.8,23.0,.37,steel);
  for(const s of [116.5,128.5])wall(s-.18,s+.18,.53,17.82,23.10,.32,0x828681);
  for(let y=6.65;y<27;y+=6.9){
    wall(116.5,128.5,.53,y,.32,.30,0x7d817c);
    for(const [a,b] of [[116.7,128.3],[128.3,116.7]])
      beam(P(p(a,.65),y+.22),P(p(b,.65),y+6.7),.23,0x82847f);
  }
  for(const s of [102,105.4,108.8]){
    wall(s,s+3.24,.20,2.88,5.26,.22,0x8da7a5);
    wall(s-.1,s+.03,.33,2.88,5.31,.10,0xa9a89a);
  }
  facadeSign(group,121,front(121)+.51,4.71,11.1,1.39,'寶成企業大樓','#f0eada','#b2a992',-.043);
}

// Low and contiguous with an open, column-supported arcade along the road.
// The tower to the NW is a separate model across a lane. The visible shops
// occupy only the street block, never the open ground past Zhengqin Road.
function shopBlock({panel,slab,group,beam,P}){
  const bays=[140.4,144.6,149.1,153.6,158.0,162.6,167.2,171.7,176.5,181,185.7];
  const shades=[0xc1b39f,0xd1c5af,0xb8aea6,0xc4b9aa,0xcdc6b9,0xc9b6a4,0xbeb5a6,0xcac4b6,0xcebcaa,0xd1c5b5];
  const pos=(s,d)=>point(s,shopSide(s)-d);
  const wall=(a,d,b,e,y,height,depth,color)=>panel(pos(a,d),pos(b,e),y,height,depth,color);
  for(let i=0;i<bays.length-1;i++){
    const a=bays[i],b=bays[i+1],height=14.4+[.15,.4,0,.32,.18][i%5],finish=shades[i],back=17.5+1.4*(i%3);
    let corners=[[a,0],[b,0],[b,back],[a,back]];
    if(i===bays.length-2)corners=[[a,0],[b-1.1,0],[b-.33,.32],[b,.93],[b,back],[a,back]];
    const ring=corners.map(p=>pos(...p));slab([...ring,ring[0]],height,0xb7b2a6);
    for(let j=0;j<corners.length;j++){
      const [s,d]=corners[j],[t,q]=corners[(j+1)%corners.length];
      if(j===0||i===0||i===bays.length-2||j===2)
        wall(s,d,t,q,(height+3.48)/2,height-3.48,.16,finish);
    }
    wall(a,3.25,b,3.25,1.82,3.48,.16,0x606c68);
    wall(a+.06,.12,a+.28,.12,1.8,3.44,.43,finish);
    wall(a-.05,-.11,b-.15,-.11,3.70,.34,.56,0xaea699);
    wall(a,back,b,back,height/2,height,.2,finish);
    for(let floor=0;floor<3;floor++){
      const y=5.30+floor*3.08,end=i===bays.length-2?b-1.24:b-.46;
      wall(a+.52,-.12,end,-.12,y,1.61,.13,i%3===0?0x7e7565:0x6d797a);
      wall(a+.40,-.11,end+.12,-.11,y-.87,.16,.38,finish);
      for(const x of [a+1.63,a+2.8])if(x<end-.1)wall(x,-.2,x+.055,-.2,y,1.55,.085,0xc8c7b9);
      if((i+floor)%4===0){
        for(let k=0;k<6;k++)wall(a+.5,-.20,end,-.20,y-.64+k*.23,.072,.075,0xaba594);
      }else if([0,2,3,6,8].includes(i)){
        const mid=(a+.52+end)/2,half=(end-a-.52)/2;
        for(let k=0;k<8;k++){
          const x=mid-half+k*half*.25,t=x+half*.25;
          const crown=v=>y+.61+.38*Math.sqrt(Math.max(0,1-((v-mid)/half)**2));
          beam(P(pos(x,-.24),crown(x)),P(pos(t,-.24),crown(t)),.068,0xac9f8f);
        }
      }
    }
    if([1,4,6,8].includes(i))wall(a+.4,-.13,a+1.2,-.13,7.45,.44,.52,0xaaa9a0);
    wall(a,0,b-.15,0,height+.15,.30,.22,finish);
  }
  const at=shopSide(170);
  facadeSign(group,169.7,at+.29,4.80,4.12,1.50,'洪家胡椒餅','#f5e5cb','#a64335');
  facadeSign(group,165.1,shopSide(165.1)+.29,4.21,3.95,.82,'影印・大圖','#f1d881','#244f83');
  for(const [y,h,c] of [[3.98,.19,0xe58230],[3.73,.17,0x368c66],[3.48,.13,0xb94237]])
    wall(173.0,-.37,184.8,-.37,y,h,.18,c);
  facadeSign(group,179.2,shopSide(179.2)+.53,3.77,2.8,.75,'7-ELEVEN','#297755','#f3f0de');
}

export function oppositeFrontage(parts){
  const {nearby,key,tree,panel,beam,P}=parts;
  if(!nearby.has(key(...point(319,-48))))return;
  towerFront(parts);
  shopBlock(parts);
  // Young supported trees line the pale walk. The established broad crown
  // beside the driveway is isolated from the new saplings.
  for(const [s,r] of [[268,-61],[282,-61],[296,-60.5],[310,-61.5],[337,-62],[349,-62],
    [361,-62.2],[373,-61],[386,-62],[398,-62],[411,-62],[422,-63],[435,-62],[447,-62],
    [459,-61.5],[470,-62],[290,-71],[309,-72],[341,-71],[355,-72],[380,-72],
    [397,-72],[411,-72],[435,-72],[453,-72],[467,-72]]){
    const p=point(s,r);tree(...p,.50+.08*Math.sin(s*.53),.6);
    for(const [ds,dr] of [[-.67,.39],[.68,.39],[0,-.72]])
      beam(P(point(s+ds,r+dr),.08),P(p,1.77),.035,0xb4a387);
  }
  tree(...point(316,-59),1.07,1.14);
  // Mature trees and their verge occupy the NE slow-lane island. The new
  // plaza trees are shorter and sit beyond the separate northbound lane.
  for(const s of [215,227,239,253,269,281,296,307,329,341,355,370,382,395,409,421,435,445,457])
    tree(...point(s,islandSide(s)),.99+.13*Math.sin(s*.91),1.12);
  for(const [a,b] of islandRuns)for(let s=a+2;s<b-1;s+=5.8){
    const t=Math.min(s+5.55,b-1.3);if(t-s<.5)continue;
    panel(point(s,islandSide(s)),point(t,islandSide(t)),.37,.56,1.79,0x648546);
  }
  // The shelter sits at the curb. The case is at the NW end and there is a
  // bench against the rear half. Do not add any unverified stop timetable.
  const part=(a,r,b,t,y,h,d,c)=>panel(point(a,r),point(b,t),y,h,d,c);
  const pale=0xd3d3c8,r=-45.6,s=421.7;
  part(s-1.95,r,s+1.95,r,2.62,.13,1.56,pale);
  for(const d of [-1.85,-.80,1.84])part(s+d-.044,r-.42,s+d+.044,r-.42,1.39,2.48,.11,pale);
  part(s-1.77,r-.40,s-.84,r-.40,1.36,1.53,.12,0x879b9f);
  part(s-.67,r-.47,s+1.25,r-.47,.54,.1,.39,0xacb7b8);
  for(const d of [-.58,1.11])part(s+d-.05,r-.47,s+d+.05,r-.47,.295,.45,.12,0x9babae);
}
