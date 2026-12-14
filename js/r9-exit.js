import survey from '../data/preview-landmarks.js';
import {inclineLength as length,r9Local,rise,run,rest,flights,steps,stairCentre,stairY,rightUp,pitch,treadY} from '../data/r9-concourse.js';

const metal=0xc0c7ca,hand=0x292d32,greenGlass=0x8dd7d4;
const slope=Math.atan2(rise,length-1.82);

// The same roof, forked supports and glass tower face both the city and
// the concourse. Cross sections follow the existing OSM canopy perimeter.
export function canopy(m){
  const {mesh,texture,beam,box,sign}=m;
  const ring=survey.features.centralMrt.line.map(r9Local);
  const levels=ring.map(p=>p[1]).sort((a,b)=>a-b);
  const min=levels[0],max=levels.at(-1);
  const h=(x,s)=>rise+5.35+4.3*Math.sin((s-min)*Math.PI/(max-min))+.0019*x*x;
  function section(s){
    const xs=[];
    for(let i=1;i<ring.length;i++){
      const [x,a]=ring[i-1],[xx,b]=ring[i];
      if((s>=a)!==(s>=b))xs.push(x+(xx-x)*(s-a)/(b-a));
    }
    return [Math.min(...xs),Math.max(...xs)];
  }
  const pos=[],uv=[],indices=[];
  let prev;
  for(let i=0;i<=64;i++){
    const s=min+.002+(max-min-.004)*i/64,[left,right]=section(s);
    for(let j=0;j<=24;j++){
      const x=left+(right-left)*j/24;
      pos.push(x,h(x,s),-s);uv.push(x/3,s/3);
      if(i&&j){
        const k=i*25+j;
        indices.push(k-26,k-25,k,k-26,k,k-1);
      }
    }
    const current=[left,right].map(x=>[x,s,h(x,s)]);
    if(prev)for(let j=0;j<2;j++)beam(prev[j],current[j],.16,0xe9e9dc);
    prev=current;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const soffit=texture('perforated roof',512,512,c=>{
    c.fillStyle='#f2f1e7';c.fillRect(0,0,512,512);
    c.fillStyle='#deded4';c.fillRect(16,16,480,480);
    c.fillStyle='#f6f6ee';c.fillRect(104,104,304,304);
    c.fillStyle='#a2a69b';
    for(let i=22;i<494;i+=8)for(let j=22;j<494;j+=8)c.fillRect(i,j,3.5,3.5);
    c.fillStyle='#eeefe5';
    for(const k of [184,316])c.fillRect(k,102,12,309);
    c.fillRect(102,248,309,12);
  });
  mesh(geo,new THREE.MeshBasicMaterial({map:soffit,side:THREE.DoubleSide,toneMapped:false}));
  for(const side of [-1,1]){
    for(const [x,s] of [[9.53,15.4],[24.16,-16.9]]){
      const foot=[side*x,s,rise-.38];
      beam([foot[0],s,rise-1.56],[foot[0],s,rise+.38],.47,0xb3aca1);
      for(const [dx,ds] of [[-6,-7],[-5,3.8],[-1.3,3.3],[4,-5.7]]){
        const b=s+ds,[l,r]=section(b);
        const a=Math.max(l+.45,Math.min(r-.45,side*(x+dx)));
        beam(foot,[a,b,h(a,b)],.16,0xe4a111);
      }
    }
  }
  // Facing out, the public lift is to the right, distinct from the
  // purple platform lift inside the fare line.
  const x=12.6,s=-9.3;
  box(x,s,6.45,3.22,3.37,12.9,0x5b899e,'glass',true);
  for(const dx of [-1.65,1.65])for(const ds of [-1.72,1.72])
    box(x+dx,s+ds,6.5,.14,.14,13,metal,'metal',true);
  for(let i=0;i<=6;i++){
    const y=2.14*i;
    for(const d of [-1,1]){
      box(x,s+d*1.72,y,3.41,.11,.088,0x6d8290,'metal');
      box(x+d*1.65,s,y,.11,3.57,.088,0x6d8290,'metal');
    }
  }
  for(const d of [-1,1]){
    for(const k of [1.05,1.19])beam([x+d*k,s+.33,.1],[x+d*k,s+.33,12.95],.029,0x313b41);
    box(x+d*1.23,s,1.23,.09,2.48,2.46,0x7e949c,'metal');
  }
  box(x,s,2.5,2.58,2.53,.14,0x505a5d,'metal');
  box(x,s,0,3.58,3.74,.09,0x626b6c);
  for(const ds of [-1.7,1.7])for(const dx of [-.62,.62])
    box(x+dx,s+ds,6.5,.07,.084,12.9,0x789099,'metal');
  box(x,s,12.99,3.47,3.64,.16,0x889ba0,'metal');
  box(x,s-1.76,1.26,2.05,.18,2.52,metal,'metal',true);
  for(const dx of [-.43,.43]){
    box(x+dx,s-1.872,1.14,.83,.04,2.27,0x899ba3,'metal');
    box(x+dx,s-1.906,1.44,.53,.034,1.26,0x344d56,'glass');
  }
  sign(x,s-1.89,2.88,3.22,.72,'電梯   ↑ ↓    ♿','Elevator     1F',0,'#2762a3','#ffffff');
}

function planting(m){
  const {texture,mesh,beam,box}=m;
  const leaves=texture('terraced foliage',512,512,c=>{
    c.fillStyle='#264b28';c.fillRect(0,0,512,512);
    let t=85;
    const random=()=>{t=t*16807%2147483647;return t/2147483647;};
    const colors=['#1e4022','#3b622b','#67863a','#577e30','#759443','#98ae4a','#365d32'];
    for(let i=0;i<14500;i++){
      c.fillStyle=colors[Math.floor(random()*colors.length)];
      c.beginPath();c.ellipse(random()*512,random()*512,2+4*random(),1+2*random(),random()*Math.PI,0,Math.PI*2);c.fill();
    }
  });
  const leaf=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:leaves,color:0x9eb599});
  // Splayed banks: the foot recedes towards the street. Each slice meets
  // the stair cheek at one edge and the park railing at the other.
  for(const side of [-1,1]){
    const pos=[],uv=[],ix=[];
    function edge(s,t){
      const base=Math.max(0,Math.min(1,s/length)),x=8.53+Math.max(0,-s)*.44;
      const inset=side===1?Math.max(0,1-Math.max(0,Math.abs(s+9.3)-2.1)/3)*3.16:0;
      return [side*(x+t*(8.4-base*8.24)+inset*(1-t)),s,rise*(base+(1-base)*t)+.14];
    }
    let prior;
    for(let i=0;i<=48;i++){
      const s=-24+(24+length)*i/48;
      for(let j=0;j<=8;j++){
        const [x,z,h]=edge(s,j/8);
        pos.push(x,h,-z);uv.push(s/4,Math.hypot(h,x)/3);
        if(i&&j){
          const k=i*9+j;ix.push(k-10,k-9,k,k-10,k,k-1);
        }
      }
      const p=edge(s,1),top=[p[0],s,p[2]+1.12];
      beam(p,top,.034,metal);
      if(prior){
        for(const dh of [0,.37,.82])beam([prior[0],prior[1],prior[2]-dh],[top[0],s,top[2]-dh],.029,metal);
        for(const u of [.29,.54,.78])beam(edge(prior[1],u),edge(s,u),.087,0x435e2f);
      }
      prior=top;
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    mesh(g,leaf);
    // Flared edge of the sunken garden and the low wall at the base.
    for(let i=0;i<24;i++){
      const a=edge(-i,0),b=edge(-i-1,0);
      beam(a,b,.18,0x807c71);
    }
    // Retaining edge rises with each flight; never wall off the whole slope.
    for(let i=0;i<80;i++){
      const d=length/80,s=d*(i+.5),top=Math.max(stairY(s),s/length*rise)+.17;
      box(side*8.43,s,top/2,.24,d+.003,top,0x8c8981);
    }
  }
}

export function exitCourt(m){
  const {box,beam}=m;
  planting(m);
  const slopeBox=(x,a,b,ha,hb,w,thick,ink,kind='stone')=>
    box(x,(a+b)/2,(ha+hb)/2,w,Math.hypot(b-a,hb-ha),thick,ink,kind,false,Math.atan2(hb-ha,b-a));
  // Small service risers on the soffit frame the opening to daylight.
  for(const side of [-1,1]){
    box(16.3*side,-23.3,1.91,2.15,1.34,4.02,0xe6e4de,'stone',true);
    box(side*21.8,-24.6,4.55,8.1,.62,9.13,0xc7c5bc,'stone',true);
    for(let x=4;x<23;x+=5.5)beam([side*x,-24,3.65],[side*x,-24,10],.18,0xe1ded4);
    for(const y of [3.72,6.54,9.3])box(side*10,-24,y,20,.22,.18,metal,'metal');
    box(side*10,-24,6.48,20,.09,5.35,0x8babae,'glass');
  }
  for(let i=0;i<86;i++)box(0,-2.69+i*.008,.003,16.8,.004,.006,0x454749,'metal');
  box(0,-2.36,-.012,16.95,.73,.026,0x8a908f,'metal');
  // The cascade is a fixed dark stone spine. No decoration or temporary
  // restriction is inferred from the activity at the time of filming.
  for(let i=0;i<65;i++){
    const s=(i+.5)*length/65;
    box(0,s,treadY(s)-.04,2.80,.30,.20,i%3?0x36484c:0x40565c);
  }
  for(const side of [-1,1]){
    const x=side*stairCentre;
    for(let i=0;i<flights;i++){
      const base=i*(run+rest);
      for(let j=0;j<steps;j++){
        const s=base+(j+.5)*run/steps,y=stairY(s);
        box(x,s,y-.115,3.15,run/steps+.005,.23,0x767775);
        box(x,s-run/steps/2+.018,y+.004,3.08,.036,.012,0xc9cbc3);
      }
      const a=base,b=base+run,h0=rise*i/flights,h1=rise*(i+1)/flights;
      if(i<flights-1)box(x,b+rest/2,h1-.12,3.16,rest,.24,0x777974);
      for(const lateral of [5.26,8.27]){
        const xx=lateral*side;
        for(const [from,to,lo,hi] of [[a,b,h0,h1],[b,b+(i===flights-1?0:rest),h1,h1]]){
          if(to===from)continue;
          slopeBox(xx,from,to,lo+.64,hi+.64,.089,1.17,greenGlass,'glass');
          slopeBox(xx,from,to,lo+.43,hi+.43,.048,.68,0x9ccdc9);
          slopeBox(xx,from,to,lo+.10,hi+.10,.19,.28,0x888b85);
          for(const add of [.91,1.19])beam([xx,from,lo+add],[xx,to,hi+add],.044,metal);
          for(const [s,y] of [[from,lo],[(from+to)/2,(lo+hi)/2]])
            beam([xx,s,y],[xx,s,y+1.19],.033,metal);
        }
      }
    }
    // Two escalators on either side of the water stairs.
    for(const lane of [rightUp,2.43]){
      const x=lane*side;
      box(x,-.32,.005,1.56,1.27,.014,0x767d80,'metal');
      box(x,length+.34,rise+.01,1.56,1.32,.018,0x757879,'metal');
      for(const n of [-.726,.726]){
        const edge=x+n;
        for(const [a,b] of [[-.47,.91],[.91,length-.91],[length-.91,length+.5]]){
          const lo=treadY(a),hi=treadY(b);
          slopeBox(edge,a,b,lo+.45,hi+.45,.156,.94,0xb2c5bf);
          slopeBox(edge,a,b,lo+.17,hi+.17,.172,.19,metal,'metal');
          beam([edge,a,lo+.965],[edge,b,hi+.965],.076,hand);
        }
        for(const [s,h,dir] of [[-.47,0,-1],[length+.5,rise,1]]){
          for(let i=0;i<9;i++){
            const point=a=>[edge,s+dir*.34*Math.sin(a),h+.625+.34*Math.cos(a)];
            beam(point(i*Math.PI/9),point((i+1)*Math.PI/9),.074,hand);
          }
          box(edge,s,h+.513,.17,.23,.69,0xe6bd41);
        }
      }
      const runLength=Math.hypot(rise,length-1.82);
      box(x,length/2,rise*.5-.48,1.63,runLength+.26,.81,0x4e5559,'metal',false,slope);
      if(x!==rightUp)for(let s=0;s<length;s+=pitch){
        box(x,s,treadY(s)-.136,1.26,pitch+.004,.27,0x313337);
        box(x,s-pitch*.43,treadY(s)+.002,1.25,.027,.008,0xe9bc4b);
      }
    }
    // The stone cheeks and glass cap follow the incline, not the individual
    // stair nosings. Model actual pane joints rather than stepping the wall.
    for(const [start,end,count] of [[0,.91,1],[.91,length-.91,14],[length-.91,length,1]]){
      const d=(end-start)/count;
      for(let i=0;i<count;i++){
        const a=start+i*d,b=a+d,x=side*5.21,lo=treadY(a),hi=treadY(b);
        slopeBox(x,a,b,lo+.54,hi+.54,.16,1.5,i%3?0x797675:0x817f7e);
        slopeBox(x,a,b,lo+1.49,hi+1.49,.07,.78,greenGlass,'glass');
        beam([x,a,lo+1.87],[x,b,hi+1.87],.035,metal);
        beam([x,a,lo+1.25],[x,b,hi+1.25],.027,metal);
        beam([x,a,lo+1.25],[x,a,lo+1.87],.018,metal);
        box(x-side*.082,a,lo+.98,.008,.009,.48,0x4c4948);
      }
    }
  }
  box(0,length+3.6,rise-.175,22,7.2,.35,0xb8b7b1);
  for(let x=-10.8;x<11;x+=.85)box(x,length+3.6,rise+.004,.011,7.2,.008,0x898b88);
  for(const s of [0,length])box(rightUp,s,treadY(s)+.016,1.31,.062,.018,0xf0be26);
  return movingSteps(m);
}

// The visitor rides the centre of one moving tread. Flatten the treads at
// both comb plates; the stairs next to the ride have their own landings.
function movingSteps({group}){
  const n=Math.ceil(length/pitch)+3;
  const metal=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial(),n*5);
  metal.frustumCulled=false;
  group.add(metal);
  const temp=new THREE.Object3D(),color=new THREE.Color();
  const parts=[[0,-.133,0,1.264,.265,pitch+.004,0x33363b],
    [0,.002,-.163,1.25,.008,.036,0xe6b33b],[0,.002,0,.018,.008,.33,0xd5a337],
    [-.604,.002,0,.024,.008,.35,0xe6b33b],[.604,.002,0,.024,.008,.35,0xe6b33b]];
  function update(travel){
    let index=0;
    for(let i=-1;i<n-1;i++){
      const s=i*pitch+(travel%pitch);
      for(const [x,y,z,w,h,d,ink] of parts){
        const belowPlate=s>length+.11||s<-.11;
        temp.position.set(rightUp+x,treadY(s)+y-(belowPlate ? .22 : 0),-s-z);
        temp.scale.set(w,h,d);temp.updateMatrix();
        metal.setMatrixAt(index,temp.matrix);
        if(travel===0)metal.setColorAt(index,color.setHex(ink).convertSRGBToLinear());
        index++;
      }
    }
    metal.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return update;
}
