import river from '../data/preview-river.js';
import survey from '../data/preview-landmarks.js';
import streets from '../data/route-streets.js';

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
// Mapped median planting, not the river-side path. The three Tongmeng 3rd
// Road rows are OSM 751873650–652. The park frontage is 751873655.
const palms=new Map([
  ['-177.3,-4417.3',[-Infinity,Infinity]],['15.1,-4376',[-Infinity,Infinity]],
  ['100.5,-4349.1',[-Infinity,Infinity]],['727.3,-4537.6',[835,Infinity]]
]);
export function heartPalmRow(line){return palms.get(line[0].join());}
// Former ticket booth in Panhua Park, OSM 1274634217. Its glass enclosure
// is set back beneath the deep, square red-tiled fascia (city photo, Dec 2025).
export const parkShowcase=[[510.6,-4564.1],[513.8,-4560.2],[517.7,-4563.4],[514.5,-4567.3]];

export function heartRiverStreet({nearby,key,group,panel,beam,P,slab,tree}){
  const active=p=>nearby.has(key(...p));
  if(active(parkShowcase[0])){
    const [a,b,c,d]=parkShowcase;
    const at=(x,y)=>mix(mix(a,b,x),mix(d,c,x),y);
    const ring=(padding)=>[at(padding,padding),at(1-padding,padding),at(1-padding,1-padding),at(padding,1-padding),at(padding,padding)];
    slab(ring(0),.075,0xb2aaa2);slab(ring(0),3.2,0xad9490);
    const roof=ring(0),room=ring(.17);
    const glass=new THREE.BufferGeometry(),pos=[];
    for(let i=0;i<4;i++){
      const x=roof[i],y=roof[i+1],u=room[i],v=room[i+1];
      panel(x,y,2.87,.65,.18,0x93595d);
      for(let j=1;j<4;j++)panel(x,y,2.57+j*.145,.011,.185,0xa67672);
      for(let j=1;j<31;j++){
        const q=mix(x,y,j/31),r=mix(x,y,(j+.065)/31);
        panel(q,r,2.88,.60,.186,0xaa7a76);
      }
      const post=mix(x,room[i],.31);
      panel([post[0]-.09,post[1]],[post[0]+.09,post[1]],1.39,2.67,.20,0x995f61);
      panel(u,v,.15,.20,.13,0xb7b3a7);
      for(const t of [0,.5]){
        const p=mix(u,v,t);beam(P(p,.18),P(p,2.58),.042,0xb8c0b5);
      }
      for(const pt of [P(u,.2),P(v,.2),P(v,2.54),P(u,.2),P(v,2.54),P(u,2.54)])pos.push(pt.x,pt.y,pt.z);
    }
    glass.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));glass.computeVertexNormals();
    const gl=new THREE.Mesh(glass,new THREE.MeshLambertMaterial({color:0x9cbbaf,side:THREE.DoubleSide,transparent:true,opacity:.32,depthWrite:false}));
    gl.name='盤花公園藝術櫥窗';group(...a).add(gl);
    const plinth=ring(.34);slab(plinth,.6,0x918e7d);
    for(let j=1;j<plinth.length;j++)panel(plinth[j-1],plinth[j],.33,.53,.04,0xd7c6aa);
  }
  const [nw,ne,se,sw]=survey.features.boaiDeck.line;
  if(active(nw)){
    // Nov 2025, seven consecutive cameras on the west sidewalk. The real
    // guard is along the river; the north and south entrances are open.
    const point=(t,f)=>mix(mix(nw,sw,t),mix(ne,se,t),f);
    function promenade(side,width){
      const f=side===0?width/44:1-width/44;
      const a=point(0,side),b=point(1,side);
      slab([a,b,point(1,f),point(0,f),a],.146,0xa59f91);
      panel(point(0,f),point(1,f),.15,.17,.21,0xa4a097);
      for(let i=0;i<12;i++){
        const t=i/12,u=(i+1)/12,lo=point(t,side),hi=point(u,side);
        panel(lo,hi,.30,.37,.27,0xaaa99f);
        const from=point(t,side),end=point(Math.min(1,t+.26/span(a,b)),side);
        panel(from,end,.87,.94,.24,0xd0d0c4);
        for(const h of [.56,.75,.94])beam(P(lo,h),P(hi,h),.033,0xaeb9b8);
        panel(lo,hi,1.27,.105,.19,0xe0e0d4);
      }
    }
    slab([nw,ne,se,sw,nw],.096,0x74736f);
    promenade(0,5.15);promenade(1,3.35);
    for(const f of [.28,.74])for(let i=0;i<5;i++)panel(point(.04+i*.19,f),point(.10+i*.19,f),.105,.009,.13,0xe4e0c9);
  }
  const orchard=streets.rows.filter(l=>heartPalmRow(l)&&l.some(active));
  if(orchard.length){
    // Render each crown as one set of folded original fronds in its local
    // spatial cell. Width and tree spacing approximate the dated street view.
    const cells=new Map();
    function leaf(p,h,k,yaw){
      const ink=k%3===0?0x668143:k%3===1?0x567741:0x73864b;
      const angle=yaw+k*2.39996,r=2.1+(k%4)*.19;
      const at=(t,side,up=0)=>[p[0]+Math.cos(angle)*r*t-Math.sin(angle)*side,
        h+1.3*Math.sin(t*2.4)-1.64*t*t+up,p[1]+Math.sin(angle)*r*t+Math.cos(angle)*side];
      const id=key(...p),v=cells.get(id);
      for(let j=0;j<6;j++){
        const t=j/6,u=(j+1)/6;
        const width=t=>.02+.33*Math.sin(Math.PI*t);
        for(const sign of [-1,1]){
          const a=at(t,0,.055),b=at(t,sign*width(t)),c=at(u,sign*width(u)),d=at(u,0,.055);
          for(const q of [a,b,c,a,c,d]){v.pos.push(...q);v.inks.push(ink);}
        }
      }
    }
    for(const row of orchard){
      let next=0;
      for(let i=1;i<row.length;i++){
        const a=row[i-1],b=row[i],length=span(a,b),bounds=heartPalmRow(row);
        for(;next<length;next+=9.4){
          const p=mix(a,b,next/length);if(!active(p))continue;
          if(p[0]<bounds[0]||p[0]>bounds[1]){tree(...p);continue;}
          const id=key(...p);
          if(!cells.has(id))cells.set(id,{p,pos:[],inks:[]});
          const h=6.3+.52*Math.sin(p[0]*.075);
          beam(P(p,.14),P(p,h),.205,0x877765);
          for(let j=0;j<7;j++)beam(P(p,.42+j*.76),P(p,.48+j*.76),.22,0x948374);
          for(let k=0;k<13;k++)leaf(p,h,k,p[1]*.011);
        }
        next-=length;
      }
    }
    const color=new THREE.Color();
    for(const {p,pos,inks} of cells.values()){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(inks.flatMap(k=>color.setHex(k).convertSRGBToLinear().toArray()),3));geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
      mesh.name='同盟路分隔島棕櫚';group(...p).add(mesh);
    }
  }
  const tower=[649.2,-4596.4]; // OSM node 2719284820
  if(active(tower)){
    // Panhua Park's former power tower, also visible from the opposite bank.
    // The city describes a ~40 m lattice with two viewing platforms. No
    // seasonal decorations, electrical wires or public access assumptions.
    const sections=[[.10,5.85],[5.7,4.5],[10.7,3.25],[15.9,2.36],[21.0,1.77],[27.1,1.40],[32.8,1.12],[39.8,.58]];
    const colours=[0xbc5f4f,0xc68c50,0xcdaf65,0x859e68,0x659498,0x717f9b,0x877b9e];
    const corner=(level,i)=>{
      const [h,r]=sections[level],angle=Math.PI*.17+i*Math.PI/2;
      return P([tower[0]+r*Math.cos(angle),tower[1]+r*Math.sin(angle)],h);
    };
    for(let k=1;k<sections.length;k++)for(let i=0;i<4;i++){
      const j=(i+1)%4,a=corner(k-1,i),b=corner(k,i),c=corner(k-1,j),d=corner(k,j),ink=colours[k-1];
      beam(a,b,k<=2?.17:.12,ink);beam(b,d,.092,ink);
      beam(a,d,.069,ink);beam(c,b,.069,ink);
    }
    for(const [height,radius] of [[5.7,3.95],[10.7,2.65]]){
      const ring=Array.from({length:13},(_,i)=>[tower[0]+radius*Math.cos(i*Math.PI/6),tower[1]+radius*Math.sin(i*Math.PI/6)]);
      slab(ring,height,0xb7b7ae);
      for(let j=1;j<ring.length;j++){
        panel(ring[j-1],ring[j],height-.13,.28,.14,0xa6a8a2);
        beam(P(ring[j],height),P(ring[j],height+1),.046,0xaeb8b6);
        beam(P(ring[j-1],height+1),P(ring[j],height+1),.05,0xb7c1bd);
      }
    }
    beam(P(tower,.1),P(tower,10.75),.12,0xa5aaa3);
    for(let i=0;i<60;i++){
      const a=i*Math.PI/10,q=[tower[0]+1.46*Math.cos(a),tower[1]+1.46*Math.sin(a)];
      panel(tower,q,.24+i*.176,.12,.35,0xacaaa1);
    }
  }
  // Lane 433 is on the opposite (north) bank. These capped stone posts and
  // sagging dark chains can be seen there in Jan 2026 (photos 173,399,512).
  // Do not duplicate them on the running path across the river.
  const bank=river.outer[0],start=bank.findIndex(p=>p[0]===627&&p[1]===-4703);
  if(start>=0&&active(bank[start])){
    const line=bank.slice(start,start+3);let next=0,last;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],l=span(a,b),dx=b[0]-a[0],dz=b[1]-a[1];
      for(;next<l;next+=3.15){
        const p=mix(a,b,next/l);p[0]-=dz*.70/l;p[1]+=dx*.70/l;
        panel([p[0]-.13,p[1]],[p[0]+.13,p[1]],.48,.92,.27,0x99958c);
        panel([p[0]-.19,p[1]],[p[0]+.19,p[1]],.93,.13,.37,0xb8b4a8);
        if(last){
          let v=P(last,.78);
          for(let j=1;j<=5;j++){const t=j/5,q=P(mix(last,p,t),.78-.29*Math.sin(t*Math.PI));beam(v,q,.023,0x454842);v=q;}
        }
        last=p;
      }
      next-=l;
    }
  }
}
