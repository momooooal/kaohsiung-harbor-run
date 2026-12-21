import ways from '../data/love-pier-viaduct.js';
import {lightRailBoard} from './station-entrance.js';
import streets from '../data/route-streets.js';

// Twin-track railway, never a walking surface. Each pair is oriented towards
// Dayi. A pair ends at the same two vertices at which the next pair starts.
const pairs=[[1559431720,1559431721],[1559431722,1559431723],
  [224343173,435657353],[509451211,509451210]];
export const lovePierPlatforms=[ways[488045301],ways[488045302]];
const parkWalk=streets.roads.find(([, , , ,p])=>p[0][0]===-339.4&&p[0][1]===-852.5)?.[4];
// S16 ground level. The numbered vertices belong to OSM 894199893, which
// continues around the park after the last photographed curb. Keep that
// separate side on its original surface.
export function dayiParkSurface(line,width,base,strip,quad){
  if(line===parkWalk){
    strip(line,width,i=>i<11?'quayHex':base,.069);
    return true;
  }
  if(line[0][0]!==-153||line[0][1]!==-971.3)return false;
  strip(line,width,'road',.050);
  let station=0;
  // The diagonally painted zone is on the viaduct side of the driving
  // lane. The park-side curb is red. Stop at the two road junctions.
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const point=(d,side)=>[a[0]+(d*dx-side*dz)/len,a[1]+(d*dz+side*dx)/len];
    if(i>1&&i<line.length-1){
      quad(point(0,-width/2),point(0,-width/2-2.3),point(len,-width/2),point(len,-width/2-2.3),.050,'road');
      for(let d=(3.1-station%3.1)%3.1;d+1.6<len;d+=3.1){
        const near=-width/2+.12,far=near-2.3;
        quad(point(d,near),point(d+.22,near),point(d+1.35,far),point(d+1.57,far),.068,'line');
      }
      quad(point(0,width/2-.13),point(0,width/2),point(len,width/2-.13),point(len,width/2),.067,'parkCurbRed');
    }
    station+=len;
  }
  return true;
}

// On the ground north of the tracks the June 2026 sequence shows a lawn
// between two groups of trees. Approximate the visible groves, leaving
// the photographed opening onto the lawn and the mapped walks unobstructed.
export function dayiParkTrees({key,nearby,tree,beam,P}){
  if(!parkWalk||!parkWalk.slice(0,13).some(p=>nearby.has(key(...p))))return;
  const trail=measure(parkWalk.slice(0,13).reverse());
  const clusters=[
    [15,6.8,.80],[19,14,.95],[25,9,.86],[31,18,.76],[34,26,.84],
    [43,31,.92],[56,36,1.0],[73,35,.90],[86,22,.89],[91,31,.94],
    [99,9,.91],[104,17,.84],[112,13,.98],[121,22,.91],[127,7,1.05],
    [133,14,.94],[142,4.8,1.12],[145,22,1.04],[154,14,.95],
    [166,8,.99],[172,19,.96],[184,15,.92],[190,6,.84],[199,17,.83]
  ];
  for(const [d,s,scale] of clusters){
    const a=trail.point((d-.5)/trail.length),b=trail.point((d+.5)/trail.length);
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const p=[(a[0]+b[0])/2-dz*s/l,(a[1]+b[1])/2+dx*s/l];
    tree(...p,scale,1.18);
    beam(P(p,.055),P(p,2.8*scale),.17*scale,0x786c5c);
    for(const sign of [-1,1]){
      const fork=[p[0]+dx/l*sign*.74,p[1]+dz/l*sign*.74];
      beam(P(p,1.75*scale),P(fork,3.4*scale),.093*scale,0x776c5e);
    }
  }
}
const gauge=1.435;
function measure(line){
  const chain=[0];
  for(let i=1;i<line.length;i++)chain.push(chain[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  const length=chain.at(-1);
  function point(t){
    const d=length*Math.max(0,Math.min(1,t));let i=1;
    while(i<line.length-1&&chain[i]<d)i++;
    const q=(d-chain[i-1])/(chain[i]-chain[i-1]);
    return line[i-1].map((v,k)=>v+(line[i][k]-v)*q);
  }
  return {chain,length,point};
}
const sections=[];let distance=0;
for(const [left,right] of pairs){
  const a=measure(ways[left]),b=measure([...ways[right]].reverse()),length=(a.length+b.length)/2;
  sections.push({a,b,start:distance,length});distance+=length;
}
const westLanding=sections.at(-1).start;
const mix=(a,b,t)=>a.map((v,k)=>v+t*(b[k]-v));
function sectionAt(d){
  const s=sections.find(s=>d<=s.start+s.length)||sections.at(-1),t=(d-s.start)/s.length;
  return [s.a.point(t),s.b.point(t)];
}
function frame(d){
  const [a,b]=sectionAt(d),before=sectionAt(d-.35),after=sectionAt(d+.35);
  const dx=after[0][0]+after[1][0]-before[0][0]-before[1][0],dz=after[0][1]+after[1][1]-before[0][1]-before[1][1];
  const len=Math.hypot(dx,dz),sign=Math.sign((b[0]-a[0])*(-dz)+(b[1]-a[1])*dx);
  const nx=-sign*dz/len,nz=sign*dx/len;
  const shift=(p,w)=>[p[0]+nx*w,p[1]+nz*w];
  // Rails approach grade on either end. The west descent is the mapped
  // embankment (509451210/211). Heights are visual, not surveyed gradients.
  const y=.112+5.94*Math.min(1,d/150,(distance-d)/(distance-westLanding));
  return {y,a,b,center:mix(a,b,.5),shift,side:(i,w=0)=>shift(i?b:a,(i?1:-1)*(1.46+w))};
}

export function lovePierViaduct({nearby,key,group,beam,panel,P,slab}){
  if(!pairs.some(([id])=>ways[id].some(p=>nearby.has(key(...p)))))return;
  const chunks=new Map(),color=new THREE.Color();
  // Pack the railway into the same spatial groups and release cycle as the
  // quay structures. The four individual rails preserve both surveyed curves.
  function face(a,b,c,d,ink){
    const id=key(a[0],a[2]);if(!nearby.has(id))return;
    if(!chunks.has(id))chunks.set(id,{anchor:a,vertices:[],colors:[]});
    const row=chunks.get(id);row.vertices.push(...a,...b,...c,...a,...c,...d);
    color.setHex(ink).convertSRGBToLinear();
    for(let i=0;i<6;i++)row.colors.push(color.r,color.g,color.b);
  }
  const v=(p,y)=>[p[0],y,p[1]];
  const stations=new Set([0,distance,westLanding]);
  for(const s of sections){
    for(const line of [s.a,s.b])for(const d of line.chain)stations.add(s.start+s.length*d/line.length);
  }
  for(let d=4;d<distance;d+=4)stations.add(d);
  // Join rails and deck edges with the exact same cross-section at every turn.
  let prev=frame(0),last=0;
  for(const d of [...stations].sort((a,b)=>a-b)){
    if(d-last<.001)continue;
    const next=frame(d),onFill=last>=westLanding-.001;
    const quad=(lo,hi,y,color)=>face(v(lo(prev),prev.y+y),v(hi(prev),prev.y+y),v(hi(next),next.y+y),v(lo(next),next.y+y),color);
    quad(f=>f.side(0),f=>f.side(1),-.09,0x817e72);
    for(const rail of ['a','b'])for(const offset of [-gauge/2,gauge/2]){
      quad(f=>f.shift(f[rail],offset-.036),f=>f.shift(f[rail],offset+.036),.015,0xc2bfad);
    }
    for(let side=0;side<2;side++){
      const a=prev.side(side),b=next.side(side);
      if(onFill&&side===1){
        // February 2026, approach to C12. The quay faces the vertical
        // retaining wall, not the grassy bank on the opposite side.
        face(v(a,prev.y),v(b,next.y),v(b,.065),v(a,.065),0xaaa99f);
        face(v(a,prev.y+.21),v(b,next.y+.21),v(b,next.y),v(a,prev.y),0xc6c6bc);
        if(last%4===0&&prev.y>.35){
          const seam=prev.side(1,.008);
          beam(P(seam,.067),P(seam,prev.y),.019,0x84857e);
        }
        quad(f=>f.side(1),f=>f.side(1,-.28),.21,0xd1d2c8);
      }else if(onFill){
        face(v(a,prev.y-.09),v(b,next.y-.09),v(next.side(side,next.y*.68),.073),v(prev.side(side,prev.y*.68),.073),0x75806b);
      }else{
        const depth=.63;
        face(v(a,prev.y+.21),v(b,next.y+.21),v(b,next.y-depth),v(a,prev.y-depth),0x818a8b);
        const innerPrev=prev.side(side,-.2),innerNext=next.side(side,-.2);
        face(v(a,prev.y+.21),v(innerPrev,prev.y+.21),v(innerNext,next.y+.21),v(b,next.y+.21),0xa6afb0);
        // The lower flange and transverse diaphragm are visible from below.
        face(v(a,prev.y-depth),v(prev.side(side,-.46),prev.y-depth),v(next.side(side,-.46),next.y-depth),v(b,next.y-depth),0x68777b);
      }
    }
    if(!onFill)quad(f=>f.side(0,-.12),f=>f.side(1,-.12),-.57,0x758286);
    last=d;prev=next;
  }
  // The cool grey open spandrels over the Love River are visible from the
  // north bank (Nov 2025). Limit these ribs to the crossing itself.
  const east=sections[0],spanStart=east.start+east.length*east.a.chain[12]/east.a.length;
  const spanEnd=east.start+east.length*east.a.chain[14]/east.a.length;
  // Blue-grey web, ribs and continuous flange over the river (ground view
  // 272). The white open railing west of the station is visible in view 42.
  // Leave the track-facing platform edges open for tram doors.
  const stationWest=sections[2];
  for(const side of [0,1]){
    for(let d=spanStart;d<spanEnd;d+=2.1){
      const a=frame(d),b=frame(Math.min(d+2.1,spanEnd)),edge=a.side(side,.018),p=b.side(side,.018);
      face(v(edge,a.y+.24),v(p,b.y+.24),v(p,b.y-.60),v(edge,a.y-.60),0x697e89);
      beam(P(a.side(side,.051),a.y-.59),P(a.side(side,.051),a.y+.22),.055,0x526b75);
    }
    const railEnd=side===1?distance:westLanding;
    for(let d=stationWest.start+26;d<railEnd;d+=2.5){
      const a=frame(d),b=frame(Math.min(d+2.5,railEnd)),edge=a.side(side,-.06),next=b.side(side,-.06);
      beam(P(edge,a.y+.20),P(edge,a.y+.99),.040,0xc2c8bf);
      for(const h of [.60,.99])beam(P(edge,a.y+h),P(next,b.y+h),.038,0xc8cfc6);
    }
  }
  for(const side of [0,1]){
    for(let span=0;span<3;span++){
      let previous;
      for(let i=0;i<=16;i++){
        const t=i/16,d=spanStart+(spanEnd-spanStart)*(span+t)/3;
        const f=frame(d),p=f.side(side,-.34),y=1.24+3.62*Math.sin(t*Math.PI);
        const rib=P(p,y);
        if(previous)beam(previous,rib,.25,0x929f9d,.32);
        if(i%4===0)beam(rib,P(p,f.y-.6),.105,0x8c9999);
        previous=rib;
      }
    }
  }
  // The western curve is a deeper plate girder with exposed diagonal
  // stiffeners. Finish at the abutment, before the descending earthwork.
  for(let i=0;i<40;i++){
    const d=westLanding-92+i*2.3;
    const a=frame(d),m=frame(d+1.15),b=frame(d+2.3);
    for(const side of [0,1]){
      const web=f=>f.side(side,-.27);
      face(v(web(a),a.y-.55),v(web(b),b.y-.55),v(web(b),b.y-1.44),v(web(a),a.y-1.44),0xb0a89c);
      const foot=P(m.side(side,-.21),m.y-1.41);
      for(const f of [a,b])beam(foot,P(f.side(side,-.21),f.y-.57),.039,0x50585a);
      beam(P(a.side(side,-.18),a.y-1.44),P(b.side(side,-.18),b.y-1.44),.093,0xcbc7bd);
    }
    face(v(a.side(0,-.27),a.y-1.41),v(a.side(1,-.27),a.y-1.41),v(b.side(0,-.27),b.y-1.41),v(b.side(1,-.27),b.y-1.41),0x797c76);
  }
  for(let d=18;d<westLanding;d+=26){
    const f=frame(d);if(f.y<1.4||d>spanStart-8&&d<spanEnd+8)continue;
    const top=P(f.center,f.y-1.32);
    beam(P(f.center,.04),top,.64,0xa2a39a);
    if(f.center[0]<-180&&f.center[0]>-334&&f.center[1]>-946&&f.center[1]<-830){
      const next=frame(d+1).center,dx=next[0]-f.center[0],dz=next[1]-f.center[1],l=Math.hypot(dx,dz);
      const at=(m,s)=>[f.center[0]+(dx*m-dz*s)/l,f.center[1]+(dz*m+dx*s)/l];
      // Low planted refuges surround the columns, wholly under the railway.
      panel(at(-4,0),at(4,0),.13,.16,2.15,0xb0ada3);
      for(const side of [-.74,.74])panel(at(-3.65,side),at(3.65,side),.32,.35,.50,0x70894d);
    }
    beam(top,P(f.side(0,-.76),f.y-.56),.37,0x959c93);
    beam(top,P(f.side(1,-.76),f.y-.56),.37,0x959c93);
  }
  for(const ring of lovePierPlatforms){
    if(!ring.some(p=>nearby.has(key(...p))))continue;
    // Each platform has one straight track-facing edge. On the northern
    // platform this is the closing edge, not its first short end.
    const edges=ring.slice(1).map((b,i)=>{const a=ring[i];return {a,b,l:Math.hypot(b[0]-a[0],b[1]-a[1])};});
    const trackEdge=edges.reduce((x,y)=>x.l>y.l?x:y),{a,b,l}=trackEdge,top=6.4;
    const dx=b[0]-a[0],dz=b[1]-a[1];
    const center=ring.slice(0,-1).reduce((p,q)=>[p[0]+q[0]/(ring.length-1),p[1]+q[1]/(ring.length-1)],[0,0]);
    const sign=Math.sign(-dz*(center[0]-a[0])+dx*(center[1]-a[1]));
    const axis=(d,s)=>[a[0]+(dx*d-sign*dz*s)/l,a[1]+(dz*d+sign*dx*s)/l];
    slab(ring,top,0xb6afa1);slab(ring,top-.35,0x8f9590);
    for(let i=1;i<ring.length;i++)panel(ring[i-1],ring[i],top-.18,.36,.13,0x9d9e97);
    panel(axis(0,.22),axis(l,.22),top+.018,.028,.18,0xc5a757);
    for(const edge of edges){
      if(edge===trackEdge||edge.l<3.7)continue;
      const along=Math.abs((edge.b[0]-edge.a[0])*dx+(edge.b[1]-edge.a[1])*dz)/(l*edge.l);
      if(along<.56)continue;
      beam(P(edge.a,top+1.15),P(edge.b,top+1.15),.046,0x94a7a5);
      beam(P(edge.a,top+.34),P(edge.b,top+.34),.034,0xa8b4b1);
      const n=Math.ceil(edge.l/2.3);
      for(let j=0;j<n;j++){const p=mix(edge.a,edge.b,j/n);beam(P(p,top+.05),P(p,top+1.15),.041,0x8c999a);}
    }
    const p0=axis(2.6,1.38),p1=axis(l-2.6,1.38);
    panel(p0,p1,top+3.73,.46,2.6,0xc1c7c2);
    for(let d=4.8;d<l-3.7;d+=6){
      const foot=P(axis(d,1.75),top+.05),joint=P(axis(d,1.75),top+2.15);
      beam(foot,joint,.13,0xabb0a8);
      beam(joint,P(axis(d-1.75,.25),top+3.57),.11,0xc2c6bc);
      beam(joint,P(axis(d+1.75,1.95),top+3.57),.12,0xc2c6bc);
    }
    const signPoint=axis(l*.51,2.25);
    lightRailBoard(group(...signPoint),'C11','真愛碼頭',signPoint[0],top+2.8,signPoint[1],Math.atan2(-dz,dx));
  }
  for(const row of chunks.values()){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(row.vertices,3));g.setAttribute('color',new THREE.Float32BufferAttribute(row.colors,3));g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
    mesh.name='真愛碼頭輕軌高架';mesh.receiveShadow=true;group(row.anchor[0],row.anchor[2]).add(mesh);
  }
}
