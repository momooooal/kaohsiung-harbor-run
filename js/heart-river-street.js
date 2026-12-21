import {streetPalms} from './street-palms.js';
import river from '../data/preview-river.js';
import survey from '../data/preview-landmarks.js';
import streets from '../data/route-streets.js';
import {panhuaRibbonSeating} from './panhua-ribbon-seating.js';
import {panhuaWestGrove} from './panhua-west-grove.js?v=bankwalk16';
import {longxinRiverBend} from './longxin-river-bend.js';
import {tongmengGarden} from './tongmeng-frontage.js';
import {parkShowcase} from './panhua-showcase.js';
import {panhuaRestroom} from './panhua-restroom.js?v=lakewalls21';
import {longdeCorner} from './longde-corner.js';
import {marathonStorefront} from './marathons-world-front.js';
export {parkShowcase};

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
// Mapped median planting, not the river-side path. The three Tongmeng 3rd
// Road rows are OSM 751873650–652. The park frontage is 751873655.
const palms=new Map([
  ['1426.6,-4647.3',[-Infinity,Infinity]],['1509,-4653.1',[-Infinity,1582]],
  ['-177.3,-4417.3',[-Infinity,Infinity]],['15.1,-4376',[-Infinity,Infinity]],
  ['100.5,-4349.1',[-Infinity,Infinity]],['727.3,-4537.6',[835,Infinity]]
]);
export function heartPalmRow(line){return palms.get(line[0].join());}
export function heartRiverStreet({nearby,key,group,panel,beam,P,slab,tree}){
  marathonStorefront({nearby,key,group,panel,slab,tree});
  longdeCorner({nearby,key,group,panel,beam,P,slab});
  panhuaRestroom({nearby,key,slab,panel,beam,P,tree});
  tongmengGarden({nearby,key,panel,slab,tree});
  panhuaRibbonSeating({nearby,key,group,panel,beam,P,tree});
  panhuaWestGrove({nearby,key,group,panel,beam,P,slab,tree});
  longxinRiverBend({nearby,key,group,panel,beam,P,tree});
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
      slab([a,b,point(1,f),point(0,f),a],.146,side===0?0x656360:0xa59f91);
      if(side===1){
        // Northbound slab bands, thin red kerb and white rails, Jan 2026.
        panel(point(0,f+.004),point(1,f+.004),.165,.038,.086,0xa54237);
        for(let i=1;i<17;i++)panel(point(i/17,1),point(i/17,f),.151,.008,.028,0x77766f);
        for(const q of [.952,.976])panel(point(0,q),point(1,q),.151,.008,.026,0x797770);
      }
      if(side===0){
        // The dark aggregate strip is level with the other bridge footway.
        panel(point(0,f-.004),point(1,f-.004),.165,.038,.086,0xba5845);
        for(let i=1;i<14;i++)panel(point(i/14,0),point(i/14,f),.15,.007,.032,0x4f5051);
        panel(point(0,.04),point(1,.04),.154,.009,.03,0x898781);
      }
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
    for(const t of [.28,.8])for(const f of [.2,.365]){
      panel(point(t-.062,f),point(t+.008,f),.109,.009,.18,0xe2ded0);
      for(const d of [-1,1])panel(point(t-.018,f+.014*d),point(t+.014,f),.11,.01,.17,0xe2ded0);
    }
    // Behind the arch: paired verges and the two street faces of the
    // corner high-rise. Footprint from route-streets, height approximate.
    for(const [x,z,x2,z2] of [[1422.2,-4633.1,1453.4,-4631.5],[1419.9,-4590,1422.2,-4633.1],
      [1453.4,-4631.5,1451.1,-4588.4],[1451.1,-4588.4,1419.9,-4590]]){
      const a=[x,z],b=[x2,z2],len=span(a,b),at=(t,u)=>[x+(x2-x)*t+(z2-z)*u/len,z+(z2-z)*t-(x2-x)*u/len];
      panel(a,b,43,68,.58,0x424956);
      for(let i=0;i<20;i++){
        const y=11.4+3.34*i;
        panel(at(0,.47),at(1,.47),y,.85,1.31,0xb9a995);
        panel(at(.01,.91),at(.99,.91),y+.81,.12,.18,0x918476);
      }
      for(let i=0;i<=7;i++)panel(at(i/7-.012,1.14),at(i/7+.012,1.14),39.25,76,.76,0xd6c9ba);
      panel(a,b,77.32,.89,3.01,0xc2b6a3);
      panel(a,b,5.13,9.4,1.42,0x817568);
      for(let i=0;i<7;i++)panel(at((i+.14)/7,.84),at((i+.86)/7,.84),4.9,6.64,.27,0x434d50);
    }
    slab([[1422.2,-4633.1],[1453.4,-4631.5],[1451.1,-4588.4],[1419.9,-4590],[1422.2,-4633.1]],77.7,0xc0b9aa);
    for(const d of [11,19,29,40,51,59,69,79,93]){
      const x=1389-d*.049,z=-4758+d;
      panel([x,z-3],[x-.29,z+2.9],.32,.57,1.6,0x5d7337);
      tree(x,z,1.19+.24*Math.sin(d),1.1,.12);
      if(d>31)tree(x-8.6,z+2,1.47,.96,.17);
    }
    for(const f of [.28,.74])for(let i=0;i<5;i++)panel(point(.04+i*.19,f),point(.10+i*.19,f),.105,.009,.13,0xe4e0c9);
  }
  const orchard=streets.rows.filter(l=>heartPalmRow(l)&&l.some(active));
  if(orchard.length){
    // Render each crown as one set of folded original fronds in its local
    // spatial cell. Width and tree spacing approximate the dated street view.
    const crowns=streetPalms({key,group,beam,P},'同盟路分隔島棕櫚');
    for(const row of orchard){
      let next=0;
      for(let i=1;i<row.length;i++){
        const a=row[i-1],b=row[i],length=span(a,b),bounds=heartPalmRow(row);
        for(;next<length;next+=9.4){
          const p=mix(a,b,next/length);if(!active(p))continue;
          if(p[0]<bounds[0]||p[0]>bounds[1]){tree(...p);continue;}
          crowns.add(p,6.3+.52*Math.sin(p[0]*.075));
        }
        next-=length;
      }
    }
    crowns.finish();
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
    // The square viewing platforms and projecting white frame use the
    // park photograph together with the bridgehead details in panhuaBridges.
    for(const [h,reach] of [[26.4,2.05],[31.8,2.35],[36.4,2.05],[39.5,1.56]]){
      for(const sign of [-1,1]){
        const tip=P([tower[0]+sign*reach,tower[1]+sign*reach*.37],h+.64);
        beam(P(tower,h-.9),tip,.073,0x8e818f);
        beam(P(tower,h+.34),tip,.058,0x927f91);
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
