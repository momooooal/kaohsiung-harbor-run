import {cianjhenCycleBridge} from './cianjhen-cycle-bridge.js';
import {lightRailCar} from './light-rail-car.js';
import precincts from '../data/station-surroundings.js';
import {lightRailBoard} from './station-entrance.js';

const names={C3:'前鎮之星',C7:'軟體園區',C8:'高雄展覽館',C10:'光榮碼頭',C11:'真愛碼頭',C12:'駁二大義',C13:'駁二蓬萊',C14:'哈瑪星'};

// The same elevation profile is used in both the street network and the
// compressed harbour illustration. Only the former uses geographic placement.
export function lightRailStreet(code,root,length=39,platforms=null,hasMappedShelter=false){
  const elevated=code==='C11',deck=elevated?6.4:.35;
  const matrices=[],dummy=new THREE.Object3D();
  function box(x,y,z,w,h,d,c,tilt=0){
    dummy.position.set(x,y,z);dummy.rotation.set(tilt,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();matrices.push([dummy.matrix.clone(),c]);
  }
  if(elevated){
    box(0,deck-.61,0,13,.99,length+8,0x978f81);
    for(const z of [-length*.36,0,length*.36]){
      box(0,2.7,z,1.45,5.4,1.5,0xada99e);box(0,5.16,z,7.2,.65,1.65,0xb7b1a5);
    }
    for(const sign of [-1,1]){
      // Inclined access stair and its pair of silver guardrails.
      for(let i=0;i<34;i++)box(sign*4.7,(i+.5)*deck/34,-length/2-11+i*.33,2.15,deck/34+.04,.36,0xaaa69c);
      for(const side of [-1,1])box(sign*4.7+side*1.08,deck/2+.96,-length/2-5.5,.07,.075,12.8,0x9ea8a2,-.52);
    }
  }
  for(const platform of platforms??[-1,1].map(s=>({x:4.75*s,z:0,len:length}))){
    const {x,z:offset,len}=platform,s=Math.sign(x);
    box(x,deck-.13,offset,3.25,.30,len,0xaaa698);
    box(x-1.24*s,deck+.036,offset,.23,.055,len-.35,0xcbb06e);
    for(const lane of [-.74,.74])box(s*1.93+lane,elevated?deck-.24:.14,0,.10,.12,length+5,0x737c79);
    const roofHeight=elevated?3.6:3.16;
    if(code==='C3' && platforms){
      // July 2026, from Kaisyuan Fourth Road. The rust-red colonnade is on
      // the outer edge. Keep the track-facing edge and both end entries open.
      const side=x+s*1.56,half=len*.5,covered=Math.min(16.5,half-4);
      box(x,deck+roofHeight+.08,offset,3.63,.13,covered*2,0xb6b9ae);
      for(let d=-covered;d<=covered;d+=1.42){
        box(side,deck+1.58,offset+d,.12,3.16,.15,0xa74e36);
        box(x,deck+roofHeight,offset+d,3.67,.18,.15,0xb5533a);
      }
      for(const end of [-1,1]){
        const a=offset+end*covered,b=offset+end*(half-.25),middle=(a+b)/2,span=Math.abs(a-b);
        box(side,deck+1.04,middle,.08,.075,span,0xc3c8bc);
        box(side,deck+.2,middle,.08,.068,span,0xaeb7b0);
        for(let t=.10;t<span;t+=.24)box(side,deck+.61,a+end*t,.047,.82,.045,0xb9c1ba);
      }
      for(const d of [-6.8,4.2]){
        box(x+s*.59,deck+.44,offset+d,.79,.13,2.45,0x99988a);
        box(x+s*.59,deck+.20,offset+d,.15,.42,1.52,0x8c9288);
      }
    }
    const c8Waterfront=code==='C8'&&platforms;
    if(c8Waterfront){
      // The walk from Xinguang crosses at the end of the platforms. The
      // white pickets and shelter are on the OUTER edge of this platform,
      // leaving the paved end approach and the track crossing open.
      const outer=x+s*1.51,half=len/2,roofHalf=8.28;
      // Both small roof polygons are the open shelters. The track and
      // crossing can be seen through the lower glazing from either walk.
      const panes=new THREE.Mesh(new THREE.BoxGeometry(.042,2.76,2*roofHalf),
        new THREE.MeshPhongMaterial({color:0x83adad,transparent:true,opacity:.35,depthWrite:false}));
      panes.position.set(outer,deck+1.48,offset);root.add(panes);
      for(const h of [.38,1.99,2.89])box(outer,deck+h,offset,.09,.057,roofHalf*2,0xb3bcb7);
      for(const end of [-1,1]){
        const z=offset+end*4.81;
        box(outer,deck+1.39,z,.072,.73,3.54,0xa9c0ba);
        box(x+.75*s,deck+.47,z,.77,.092,3.04,0x887962);
        box(x+.88*s,deck+.24,z,.18,.42,2.56,0x666461);
        box(x,deck+2.93,z,.19,.08,5.76,0xf4efcb);
      }
      box(x,deck+3.29,offset,3.7,.14,roofHalf*2,0xd5dbce);
      box(x-s*1.80,deck+3.22,offset,.11,.20,roofHalf*2,0x819a80);
      for(let i=0;i<=5;i++){
        const z=offset-roofHalf+2*roofHalf*i/5;
        box(outer,deck+1.62,z,.16,3.24,.23,0xe0e2d7);
        if(i%2===1)box(outer,deck+3.85,z,.12,1.2,.12,0xe0e2d7);
        box(x,deck+3.10,z,3.62,.24,.23,0xd9ded3);
      }
      for(const end of [-1,1]){
        const first=roofHalf,last=half-1.2,span=last-first;
        const middle=offset+end*(first+last)/2;
        for(const y of [.22,.98])box(outer,deck+y,middle,.085,.066,span,0xe6e6d9);
        const posts=Math.ceil(span/.27);
        for(let i=0;i<=posts;i++){
          const z=offset+end*(first+i*span/posts);
          box(outer,deck+.58,z,.049,.80,.049,0xe2e3d7);
        }
      }
    }
    for(let i=0;!hasMappedShelter&&!(code==='C3'&&platforms)&&!c8Waterfront&&i<5;i++){
      const z=offset+(i-2)*len*.17;
      box(x+.52*s,deck+roofHeight/2,z,.18,roofHeight,.19,0x909e95);
      box(x,deck+roofHeight-.23,z,3.5,.17,.22,0x9ea99f);
      box(x,deck+roofHeight,z,3.68,.11,len*.169,0xdadbd2);
      if(elevated)box(x+1.62*s,deck+.7,z,.08,1.37,len*.17-.08,0x92a8a5);
      if(i%2===1){box(x+.32*s,deck+.45,z,1.05,.105,2.2,0x97836c);box(x+.6*s,deck+.66,z,.08,.42,2.2,0x97836c)}
    }
    lightRailBoard(root,code,names[code],x,deck+2.14,offset-len*.38);
    if(elevated)for(const z of [-length/2,length/2])box(x,deck+.92,z,3.15,.08,.10,0x84918b);
  }
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({roughness:.80}),matrices.length);
  matrices.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new THREE.Color(color).convertSRGBToLinear())});mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
}

export function mappedTransit(scene,hasMappedStations=false){
  const roots=[];
  for(const [code,platforms] of Object.entries(precincts.platforms)){
    if(platforms.length!==2||(code==='C11'&&hasMappedStations))continue;
    const points=platforms.flat(),center=points.reduce(([x,z],p)=>[x+p[0]/points.length,z+p[1]/points.length],[0,0]);
    // Covariance gives the along-track axis even for the curved Love Pier deck.
    let xx=0,zz=0,xz=0;
    for(const p of points){const x=p[0]-center[0],z=p[1]-center[1];xx+=x*x;zz+=z*z;xz+=x*z}
    const theta=.5*Math.atan2(2*xz,xx-zz),u=Math.cos(theta),v=Math.sin(theta);
    const projections=points.map(p=>(p[0]-center[0])*u+(p[1]-center[1])*v);
    const mid=(Math.max(...projections)+Math.min(...projections))/2;
    const root=new THREE.Group();root.position.set(center[0]+u*mid,0,center[1]+v*mid);root.rotation.y=Math.atan2(u,v);scene.add(root);
    const sides=platforms.map(poly=>{
      const local=poly.map(([x,z])=>[(x-root.position.x)*v-(z-root.position.z)*u,(x-root.position.x)*u+(z-root.position.z)*v]);
      const bounds=axis=>{const p=local.map(q=>q[axis]);return [Math.min(...p),Math.max(...p)]};
      const [left,right]=bounds(0),[start,end]=bounds(1);
      return {x:(left+right)/2,z:(start+end)/2,len:end-start};
    });
    lightRailStreet(code,root,Math.max(...projections)-Math.min(...projections),sides,hasMappedStations&&code==='C13');roots.push(root);
    if(code==='C12'){
      const car=new THREE.Group();car.position.x=1.93;root.add(car);
      const paints=new Map();
      const material=(c,r=.8)=>{if(!paints.has(c))paints.set(c,new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r}));return paints.get(c);};
      const mesh=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);car.add(o);return o;};
      const solid=(x,y,z,w,h,d,c)=>mesh(new THREE.BoxGeometry(w,h,d),material(c),x,y,z);
      const beam=(a,b,r,c)=>{const v=new THREE.Vector3(...a),u=new THREE.Vector3(...b),dir=u.clone().sub(v);const o=mesh(new THREE.CylinderGeometry(r,r,dir.length(),9),material(c),0,0,0);o.position.copy(v).lerp(u,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());};
      lightRailCar(car,material,mesh,solid,beam);
    }
  }
  const updateBridge=cianjhenCycleBridge(scene,precincts.bridges);
  return (x,z)=>{
    updateBridge(x,z);
    for(const root of roots)root.visible=Math.hypot(x-root.position.x,z-root.position.z)<230;
  };
}
