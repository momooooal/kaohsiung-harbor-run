// July 2026 northbound views from the Zhongshan slow lane: zKBm_vuNHAeXc7sKhoc7XQ,
// dssq_5GGeRmNY9m9z3BSfw and JNIK322Se2QE0iEC7odcmw. Station distances
// below use the public sidewalk's axis, with transverse positions from PHOTO2.
// These markings belong to motor traffic and do not change pedestrian routing.
export function approachingFlyoverPaint(axis,quad,strip){
  const paint=(line,w=.12,color='line')=>strip(line.map(([s,r])=>axis(s,r)),w,color,.069);
  // Three successive sets of transverse reduction bars are confined to the
  // inner northbound carriageway. They do not cross the slow lane or pavement.
  for(const s of [79.2,94.9,108.8])for(let i=-2;i<=2;i++){
    const mark=s+i*.32;
    paint([[mark,13.15],[mark,24.05]],.13);
  }
  for(const r of [13.04,13.28,16.37,16.61])paint([[60,r],[109.7,r]]);
  for(const r of [24.09,25.10])paint([[47,r],[137,r]],.14,'yellow');
  for(let s=47;s<136;s+=2.3)paint([[s,25.02],[s+.9,24.17]],.13,'yellow');
  // The three outer lanes point north. The painted heads are on the asphalt
  // just before the two carriageways split, and never project onto the curb.
  function arrow(s,r){
    paint([[s+2.5,r],[s-.66,r]],.27);
    const tip=axis(s-2.70,r);
    quad(axis(s-.48,r-.66),axis(s-.48,r+.66),tip,tip,.069,'line');
  }
  for(const s of [90.1,102.3,112.4,130.45])arrow(s,18.55);
  for(const r of [3.55,6.92,10.20])arrow(130.45,r);
  paint([[116.5,4.92],[138,4.96]]);
  // The white tapered edge encloses the fixed yellow/black divider nose.
  paint([[90.7,12.24],[109.7,12.35],[135.6,11.9]]);
}

export function flyoverDivider(axis,{nearby,key,group}){
  const mid=axis(121.9,12.6);
  if(!nearby.has(key(...mid)))return;
  const positions=[],colors=[];
  const vertex=(s,r,y)=>{const p=axis(s,r);return [p[0],y,p[1]];};
  const face=(a,b,c,d,ink)=>{
    const tint=new THREE.Color(ink).convertSRGBToLinear();
    for(const v of [a,b,c,a,c,d]){positions.push(...v);colors.push(tint.r,tint.g,tint.b);}
  };
  // Slightly tapered concrete units, with reflectors along the crest. The
  // green planted divider seen farther south is already modeled separately.
  const center=s=>12.93-(s-109.7)*.014;
  for(let a=109.9;a<134.5;a+=1.6){
    const b=Math.min(a+1.56,135.0),ra=center(a),rb=center(b),base=.052,top=.46;
    const ochre=0xbf934e,dark=0x58534a;
    face(vertex(a,ra-.11,top),vertex(b,rb-.11,top),vertex(b,rb+.11,top),vertex(a,ra+.11,top),ochre);
    for(const side of [-1,1]){
      face(vertex(a,ra+.265*side,base),vertex(b,rb+.265*side,base),vertex(b,rb+.11*side,top),vertex(a,ra+.11*side,top),ochre);
      for(const ds of [.13,.89]){
        const s=a+ds;
        face(vertex(s,center(s)+.262*side,.07),vertex(s+.24,center(s+.24)+.262*side,.07),
          vertex(s+.51,center(s+.51)+.120*side,.446),vertex(s+.27,center(s+.27)+.120*side,.446),dark);
      }
    }
    for(const s of [a,b]){
      const r=center(s);
      face(vertex(s,r-.265,base),vertex(s,r+.265,base),vertex(s,r+.11,top),vertex(s,r-.11,top),ochre);
    }
    const s=(a+b)/2,r=center(s);
    face(vertex(s-.10,r-.085,top),vertex(s+.10,r-.085,top),vertex(s+.08,r+.03,.57),vertex(s-.075,r+.03,.57),0x48473f);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  mesh.name='凱旋陸橋北端快慢車道分隔';group(...mid).add(mesh);
}
