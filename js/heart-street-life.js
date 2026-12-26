// Secondary street furniture for the two sides of the Bo'ai corridor.
// Local axes match northCourt / boaiShops. Parked vehicles, planter contents
// and facade finishes are representative; no route, obstruction or POI edits.
export function streetLife({nearby,key,group,panel,beam,P}){
  if(!nearby.has(key(1340,-5130)))return;
  const chalk=0xeceae1,steel=0xb7bdbd,ink=0x252c31,trim=0x48555a,red=0xb6433d;
  const bar=(a,y,b,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const post=(a,y,h,r,c)=>bar(a,y,a,h,r,c);
  const paint=(a,b,w,c=chalk,y=.076)=>panel(a,b,y,.006,w,c);
  // A shared illuminated marker face, visible to approaching runners from
  // either direction. Exit 2 already has a pylon, do not add a second one.
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1536;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fcfbf4';ctx.fillRect(0,0,256,1536);ctx.textAlign='center';
  ctx.fillStyle='#073e63';ctx.fillRect(0,0,256,242);
  ctx.fillStyle='#fff';ctx.font='bold 105px sans-serif';ctx.fillText('R13',128,155);
  ctx.fillStyle='#b03542';ctx.fillRect(0,248,256,74);
  ctx.fillStyle='#253541';ctx.font='bold 181px sans-serif';
  [...'凹子底站'].forEach((v,i)=>ctx.fillText(v,128,540+230*i));
  ctx.font='bold 49px Arial';ctx.fillText('Aozihdi',128,1408);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshBasicMaterial({map});
  material.addEventListener('dispose',()=>map.dispose());
  for(const [x,z] of [[1315.4,-5344.3],[1356.15,-5318.4],[1323.8,-5233.8]]){
    const band=(y,h,d,w,c)=>panel([x-w/2,z],[x+w/2,z],y,h,d,c);
    band(.21,.3,.63,1.04,trim);band(.57,.48,.48,.88,steel);
    band(3.15,4.85,.41,.82,chalk);band(5.19,.79,.45,.86,0x073e63);
    band(4.68,.214,.44,.849,0xb03542);
    for(const d of [-1,1]){
      const skin=new THREE.Mesh(new THREE.PlaneGeometry(.8,4.8),material);
      skin.name='R13 lightbox';skin.position.set(x,3.15,z+.236*d);
      skin.rotation.y=d>0?0:Math.PI;group(x,z).add(skin);
    }
  }
  // Terra-cotta inserts along the edges of the station forecourt. Keep
  // the actual stair nosing, ramp and sloping deck untouched.
  for(const x of [1316.53,1318.29]){
    for(const [a,b] of [[-5365,-5358],[-5358,-5350],[-5350,-5342],[-5342,-5331]]){
      paint([x,a],[x,b],.51,0xa76554,.086);
      for(let i=a;i<b;i+=.45)paint([x-.25,i],[x+.25,i],.019,0xd8b4a3,.091);
    }
  }
  for(const [x,z] of [[1314.1,-5360],[1314.1,-5356],[1314.1,-5346],[1314.1,-5334],
    [1361.8,-5316.4],[1363.1,-5316.4],[1364.4,-5316.4],[1365.7,-5316.4]]){
    post([x,z],.081,.58,.39,0x985d44);
    post([x,z],.54,.66,.433,0xc18560);
    post([x,z],.66,.68,.37,0x4f4238);
    for(let i=0;i<6;i++){
      const t=i*2.4+x;
      bar([x,z],.69,[x+.38*Math.sin(t),z+.38*Math.cos(t)],.91+(i%3)*.17,.105,
        [0x476133,0x587438,0x68844a][i%3]);
    }
  }

  // Station-side parking strips. Wheels are cross-axis cylinders, not
  // sprites, so both the return pass and a look across the road work.
  function scooter(x,z,theta,c){
    const cs=Math.cos(theta),sn=Math.sin(theta);
    const p=(t,r=0)=>[x+t*cs-r*sn,z+t*sn+r*cs];
    const body=(a,b,y,h,w,col)=>panel(p(a),p(b),y,h,w,col);
    const axle=(t,r,y,size,col)=>bar(p(t,-r),y,p(t,r),y,size,col);
    body(-.8,.83,.106,.008,.4,0x746e64);
    for(const t of [-.588,.601]){
      axle(t,.075,.325,.227,ink);axle(t,.082,.325,.137,steel);axle(t,.093,.325,.062,trim);
    }
    body(-.76,.33,.441,.143,.393,ink);
    body(-.765,-.105,.639,.27,.464,c);
    body(-.73,-.039,.812,.104,.451,ink);
    body(-.778,-.733,.681,.094,.358,0xb33528);
    body(-.767,-.738,.522,.119,.224,chalk);
    body(.42,.792,.566,.098,.253,c);
    bar(p(.32),.477,p(.58),1.001,.186,c);
    bar(p(.574),.319,p(.493),.861,.049,trim);
    axle(.472,.342,1.03,.039,ink);
    body(.448,.677,1.072,.154,.31,c);
    body(.674,.71,1.089,.101,.232,0xe9e3cd);
    for(const d of [-1,1]){
      bar(p(.492,.221*d),1.047,p(.52,.312*d),1.266,.014,ink);
      bar(p(.52,.311*d),1.26,p(.516,.412*d),1.292,.053,trim);
    }
  }
  const colors=[0x525763,0xb4aea7,0x8d4843,0xf1eade,0x273541,0x4f7985];
  function parking(p,rows,theta){
    for(const [t,n] of rows){
      const b=t+n*1.038;
      for(const r of [-1.07,1.07])paint(p(t,r),p(b,r),.052,chalk,.099);
      for(let i=0;i<=n;i++){
        const s=t+1.038*i;
        paint(p(s,-1.07),p(s,1.07),.055,chalk,.099);
        if(i===n||i===2&&n>4)continue;
        scooter(...p(s+.52,.061*Math.cos(s)),theta+.073*Math.sin(8*s),colors[(i+Math.floor(Math.abs(t)))%6]);
      }
    }
  }
  parking((z,r)=>[1323.36+r,z],[[-5398.5,5],[-5385,6],[-5373,6],[-5350.8,5]],Math.PI);
  parking((z,r)=>[1356.44+r,z],[[-5363,5]],0);
  // Longde: just inside the commercial frontage; leave the driveway open.
  const west=(s,r)=>[1350.1+.163*s+r,-5089.1+s];
  parking((s,r)=>west(s,-1.903+r),[[27.8,4],[45.36,6],[64,4]],-.162);
  // Low divided boulevard and its yellow double edge. End each island
  // upstream of both marked crossings, resume south of Zhongyan.
  for(const [x0,x1,z0,z1] of [[1339.57,1339.76,-5404,-5354],[1339.95,1341.3,-5314,-5268]]){
    const q=(z,r=0)=>[x0+(x1-x0)*(z-z0)/(z1-z0)+r,z];
    panel(q(z0),q(z1),.178,.219,.976,0xb4b6a9);
    for(let z=z0;z<z1-.8;z+=1.18){
      panel(q(z+.1),q(Math.min(z+1.18,z1)),.384+.044*Math.sin(z*.604),.312,.83,
        z%3<-1?0x667347:0x57693e);
    }
    for(const d of [-1,1]){
      paint(q(z0,d*.71),q(z1,d*.71),.11,0xe1af51);
      for(let z=z0+2;z<z1-1;z+=6.1)panel(q(z,d*.452),q(z+.23,d*.452),.245,.069,.125,0xe7a33f);
    }
    const z=(z0+z1)/2;
    post(q(z),.22,9.89,.104,trim);
    for(const d of [-1,1]){
      bar(q(z),9.03,q(z,d*3.43),10.17,.072,steel);
      bar(q(z),9.81,q(z,d*2.46),9.85,.039,steel);
      panel(q(z,d*3.36),q(z,d*4.32),10.188,.166,.39,steel);
      panel(q(z,d*3.49),q(z,d*4.3),10.094,.039,.29,chalk);
    }
  }
  // Give the straight lanes a head at the approach, not in the crossing.
  for(const [x,z,d] of [[1328,-5359,1],[1334,-5359,1],[1344,-5310,-1],[1350,-5310,-1]]){
    paint([x,z-3*d],[x,z],.203);
    for(const s of [-1,1])paint([x+s*.547,z-d*1.1],[x,z],.208);
  }
  // Blue-grey mesh set inside a selection of the exposed steel bays.
  // Other bays remain see-through. The stair spans are deliberately open.
  const steelBay=(s,r)=>[1297.7+.128*s+r,-5197+s-.128*r];
  for(const [i,from,count] of [[0,1,5],[1,4,4],[2,4,4],[5,1,6],[6,3,4],[9,1,6]]){
    const s=i*5.78+.36,b=s+5.03,y=.76+from*4.8;
    panel(steelBay(s,2.68),steelBay(b,2.68),y+count*2.4,count*4.8,.074,0x344e65);
    for(let j=1;j<5;j++)panel(steelBay(s+j,2.76),steelBay(s+j+.061,2.76),y+count*2.4,count*4.8,.102,0x48687f);
  }
  // Green canopy already carries the name facing Bo'ai. The thin yellow
  // and red bands continue along both side returns and around the corners.
  for(const [ink,y] of [[0xe3b13e,5.19],[0xbd473d,5.061]]){
    for(const z of [-5056.045,-5044.955])panel([1396,z],[1420,z],y,.115,.068,ink);
    panel([1395.753,-5056],[1395.753,-5045],y-.099,.1,.073,ink);
  }
  for(const x of [1398.3,1406.7,1415.1]){
    paint([x,-5059.7],[x,-5056.6],.079,chalk,.073);
    paint([x,-5044.4],[x,-5041.3],.079,chalk,.073);
  }
}
