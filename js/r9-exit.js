import survey from '../data/preview-landmarks.js';
import {liftTower as tower,inclineLength as length,r9Local,rise,run,rest,flights,steps,stairCentre,stairY,rightUp,pitch,treadY} from '../data/r9-concourse.js?v=r9-7';

const metal=0xc0c7ca,hand=0x292d32,greenGlass=0x8dd7d4;
const slope=Math.atan2(rise,length-1.82);

// The same roof, forked supports and glass tower face both the city and
// the concourse. Cross sections follow the existing OSM canopy perimeter.
export function canopy(m){
  const {mesh,texture,beam}=m;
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
  // 01:36–01:59 and the first seconds of the park walk: the white
  // soffit is seen against daylight, not as opaque printed checkerboard.
  const soffit=texture('perforated roof',512,512,c=>{
    const field=c.createLinearGradient(0,0,0,512);
    field.addColorStop(0,'#d6d3c6');field.addColorStop(.43,'#c5c1b8');field.addColorStop(1,'#e4e2d8');
    c.fillStyle=field;c.fillRect(0,0,512,512);
    c.fillStyle='#afada6';c.fillRect(21,21,470,470);
    c.fillStyle='#d6d4cc';c.fillRect(108,108,296,296);
    for(let i=27;i<488;i+=7)for(let j=27;j<488;j+=7){
      if(i<107||i>403||j<107||j>403)c.clearRect(i,j,3,3);
    }
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const u=116+i*96,v=116+j*144;
      c.fillStyle='#a8a8a1';c.fillRect(u-3,v-3,90,138);
      c.clearRect(u,v,86,134);
    }
  });
  mesh(geo,new THREE.MeshBasicMaterial({map:soffit,alphaTest:.67,side:THREE.DoubleSide,toneMapped:false}));
  // Glazing sits above the screen on the same curved frame. Share buffers
  // and depth-test the ribs so the openings stay put as the viewer moves.
  const pane=mesh(geo,new THREE.MeshBasicMaterial({color:0xfff9ed,transparent:true,
    opacity:.57,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));
  pane.position.y=.12;
  for(let s=Math.ceil(min/3)*3;s<max;s+=3){
    const [a,b]=section(s);
    for(let i=0;i<8;i++){
      const a0=a+i*(b-a)/8,a1=a0+(b-a)/8;
      beam([a0,s,h(a0,s)-.03],[a1,s,h(a1,s)-.03],.042,0xe4e3da);
    }
  }
  for(const side of [-1,1]){
    for(const [x,s] of [[9.53,15.4],[24.16,-16.9]]){
      const foot=[side*x,s,rise-.38];
      beam([foot[0],s,rise-1.56],[foot[0],s,rise+.38],.47,0xb3aca1);
      for(const [dx,ds] of [[-6,-7],[-5,3.8],[-1.3,3.3],[4,-5.7]]){
        const b=s+ds,[l,r]=section(b);
        const a=Math.max(l+.45,Math.min(r-.45,side*(x+dx)));
        const y=h(a,b);
        beam(foot,[a,b,y],.158,0xeeb329);
        beam([a,b,y-.15],[a,b,y+.025],.27,0xc3bdac);
        const collar=t=>[foot[0]+(a-foot[0])*t,s+ds*t,foot[2]+(y-foot[2])*t];
        beam(collar(.07),collar(.12),.198,0xca8c0b);
      }
    }
  }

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
  const leaf=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:leaves,color:0xc4cbb5,vertexColors:true});
  // Uneven leaf edges break up the planted face. One batch covers the
  // full bed, including reverse views from both upper landings.
  const foliage=new THREE.IcosahedronGeometry(1,0);
  const clumps=new THREE.InstancedMesh(foliage,new THREE.MeshLambertMaterial({map:leaves}),2*(4*86+4*21));
  clumps.frustumCulled=false;m.group.add(clumps);
  const shape=new THREE.Object3D(),ink=new THREE.Color();
  let clump=0;
  function shrub(x,y,z,w,h,d,turn,brightness,tilt=0){
    shape.position.set(x,y,z);shape.scale.set(w,h,d);
    shape.rotation.set(tilt,turn,0,'YXZ');shape.updateMatrix();
    clumps.setMatrixAt(clump,shape.matrix);
    clumps.setColorAt(clump++,ink.setRGB(brightness,brightness,.92*brightness));
  }
  let seed=1125;
  const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  // Splayed banks: the foot recedes towards the street. Each slice meets
  // the stair cheek at one edge and the park railing at the other.
  for(const side of [-1,1]){
    const pos=[],uv=[],ix=[],tints=[];
    function edge(s,t){
      const base=Math.max(0,Math.min(1,s/length)),x=8.53+Math.max(0,-s)*.44;
      const inset=side===1?Math.max(0,1-Math.max(0,Math.abs(s-tower.s)-2.1)/3)*1.2:0;
      return [side*(x+t*(8.4-base*8.24)+inset*(1-t)),s,rise*(base+(1-base)*t)+.14];
    }
    for(let j=0;j<4;j++)for(let i=0;i<86;i++){
      const s=-23.7+(i+rnd())*(23.2+length)/86,t=.17+j*.257+rnd()*.046;
      const [x,z,y]=edge(s,t),size=.21+rnd()*.19;
      const sun=side<0||s<-.7&&s>-7;
      const light=(sun?1.08:.57)*(.7+rnd()*.45);
      shrub(x-side*.1,y+.12,-z,size,size*.85,size*1.55,rnd(),light);
    }
    // Shrubs at the heads of the yellow braces, outside the stair rails.
    for(let i=0;i<4;i++){
      const s=13.9+i*1.1,[x,,y]=edge(s,.97);
      for(let j=0;j<21;j++){
        const angle=j*2.4,r=.33+.61*rnd();
        shrub(x,y+.32,-s,.15,.11,r,angle,.84+.31*(j%3),-.38-rnd()*.62);
      }
    }
    let prior;
    for(let i=0;i<=48;i++){
      const s=-24+(24+length)*i/48;
      for(let j=0;j<=8;j++){
        const [x,z,h]=edge(s,j/8);
        // Give each terraced bed a raised lip and a shaded lower band.
        const crown=Math.sin(j*Math.PI*.5)**2;
        const variation=.08*Math.cos(s*3+j)+.11*Math.sin(s*.87-j);
        const shade=(side>0?.79:1.11)*(.54+crown*.45+variation);
        tints.push(shade*(1.01+j*.02),shade,shade*.9);
        pos.push(x-side*crown*.165,h+crown*.17,-z);uv.push(s/4,Math.hypot(h,x)/3);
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
    g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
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
  // Cladding seams, tinted glass and stainless trims continue above
  // the B1 opening. No post extends into the public crossing below.
  for(let x=-16.5;x<=16.5;x+=1.5){
    box(x,-24,6.55,.055,.135,5.47,0x929ba1,'metal');
    box(x,-24.15,3.55,.024,1.52,.016,0x939595);
    if(x%3===0)box(x,-23.64,3.495,.245,.26,.11,0x444c51,'metal');
  }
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
      for(const n of [-.726,.726]){
        const edge=x+n;
        for(const u of [-.59,length+.6]){
          const y=treadY(u);
          box(edge,u,y+.55,.16,.08,.6,0x333945,'metal');
          box(edge,u+(u<0?-.05:.05),y+.78,.103,.024,.062,0xeecb43,'glow');
        }
        for(let s=1.45;s<length-1;s+=1.25)
          box(edge,s,treadY(s)+.48,.167,.012,.9,0x929899,'metal');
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
        box(x-side*.082,a,lo+.621,.01,.013,1.27,0x4c4948);
        slopeBox(x-side*.083,a,b,lo+.633,hi+.633,.016,.016,0x494e54);
        slopeBox(x-side*.086,a,b,lo+1.255,hi+1.255,.022,.044,0xb5b7b5,'metal');
      }
    }
  }
  for(const s of [0,length])box(rightUp,s,treadY(s)+.016,1.31,.062,.018,0xf0be26);
  return movingSteps(m);
}

// The visitor rides the centre of one moving tread. Flatten the treads at
// both comb plates; the stairs next to the ride have their own landings.
function movingSteps({group,texture}){
  const n=Math.ceil(length/pitch)+3;
  // Grooves stay with the animated tread rather than sliding beneath
  // the passenger. The rider and comb plates share the same pitch.
  const grooves=texture('grooved tread',512,128,c=>{
    c.fillStyle='#f0f0f0';c.fillRect(0,0,512,128);
    for(let x=0;x<512;x+=4){
      c.fillStyle='#969696';c.fillRect(x,0,1,128);
      c.fillStyle='#fff';c.fillRect(x+1,0,1,128);
    }
  });
  const metal=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial({map:grooves}),n*5);
  metal.frustumCulled=false;
  // Rubber splice seams on both handrails follow the same belt clock.
  const seams=new THREE.InstancedMesh(new THREE.CylinderGeometry(.079,.079,.066,12),
    new THREE.MeshLambertMaterial({color:0x49494a}),Math.ceil(length/(pitch*8))*2);
  seams.frustumCulled=false;
  group.add(metal,seams);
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
    let j=0;
    temp.scale.setScalar(1);
    for(let s=travel%(pitch*8);s<length;s+=pitch*8){
      temp.rotation.x=-Math.PI/2+Math.atan((treadY(s+.05)-treadY(s-.05))/.1);
      for(const side of [-.726,.726]){
        temp.position.set(rightUp+side,treadY(s)+.965,-s);
        temp.updateMatrix();seams.setMatrixAt(j++,temp.matrix);
      }
    }
    temp.rotation.x=0;
    seams.count=j;seams.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return update;
}
