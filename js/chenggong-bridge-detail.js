import {bank,far,second,canal,north,bridgeLevel,levelAt,breaks} from './chenggong-path.js';
import {streetPalms} from './street-palms.js';

// Chenggong, from the port turning head to the south end of C6.
// Use the same local frames and grade as the greenway. All objects are
// outside the running strip; dimensions of small fittings are approximate.
const steel=0xa9b7b5, dark=0x475858, cap=0xd6d9cd;
export function bridgeDetails({nearby,key,group,tree,beam,panel,P,slab}){
  if(!nearby.has(key(...bank))&&!nearby.has(key(...far)))return;
  const post=(p,lo,hi,r,c)=>beam(P(p,lo),P(p,hi),r,c);
  const run=(line,a,b,r,y,h,d,c)=>panel(line(a,r),line(b,r),y,h,d,c);
  const south=(s,r)=>second(second.lengthM+s,r);

  // July 2026, UmQ6hBh88MsV0LBh3punOQ / OhEyTVkwxvY3FBILYN23Kg.
  // The lower road turns west below the raised path. Follow the red
  // curb in greenwayGround, leaving the whole turning area open.
  const corner=[[-34,-1.96],[-20,-1.96],[-14,-4.6],[-10,-10],[-10,-88]];
  for(let i=1;i<corner.length;i++){
    const [s,r]=corner[i-1],[u,v]=corner[i];
    panel(south(s,r),south(u,v),.127,.104,.18,0xaa4e41);
    panel(south(s+.13,r+.11),south(u+.13,v+.11),.103,.124,.19,0xb9b6a9);
  }
  for(const s of [-31,-23,-14,-7]){
    const y=levelAt(second,second.lengthM+s);
    run(south,s-.17,s+.17,-1.444,y*.36,y*.64,.023,0x75756b);
    run(south,s+.14,s+.23,-1.447,y*.43,y*.77,.024,0x858477);
  }
  // Vertical joints and small reflectors on the outside of the wall.
  // Use the ramp profile here too so none protrude above the walkway.
  for(let s=-46;s<=-4;s+=3.7){
    const y=levelAt(second,second.lengthM+s);
    run(south,s,s+.036,-1.54,y*.46,y*.82,.018,0x65635d);
    if(s>=-34){
      run(south,s+.08,s+.29,-1.55,y-.21,.13,.033,cap);
      run(south,s+.11,s+.23,-1.57,y-.21,.072,.018,0xd88c32);
    }
  }
  // Warning triangle and studded arrow panel face the lower quay, not
  // the running path. Leave the existing black/yellow bend signs intact.
  const sign=(s,h)=>P(south(-16.62+s,-2.86),h);
  beam(sign(0,.07),sign(0,2.36),.051,dark);
  run(south,-17.12,-16.12,-2.90,1.87,.70,.098,0x333939);
  for(let j=-2;j<=2;j++){
    const s=-16.85+Math.abs(j)*.14,y=1.87+j*.114;
    beam(P(south(s,-2.93),y),P(south(s,-2.972),y),.043,0xf1b339);
  }
  const tip=sign(0,3.17),l=sign(-.48,2.36),r=sign(.48,2.36);
  for(const [a,b] of [[tip,l],[l,r],[r,tip]])beam(a,b,.054,0xc3382c);
  if(group){
    const geo=new THREE.BufferGeometry().setFromPoints([tip,l,r]);
    geo.computeVertexNormals();
    const face=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0xf0eacc,side:THREE.DoubleSide}));
    group(...south(-16.62,-2.86)).add(face);
  }
  for(const [line,a,b] of [[second,second.lengthM-72,second.lengthM],[north,0,51]]){
    // The sloping wall already has handrails. Fit a continuous dark
    // reveal below its outer coping, rather than another row of rails.
    const cut=breaks(line,a,b);
    for(let j=1;j<cut.length;j++){
      const l=cut[j-1],u=cut[j],h=s=>Math.max(.05,levelAt(line,s)-.09);
      for(const r of [-1.431,1.431])
        beam(P(line(l,r),h(l)),P(line(u,r),h(u)),.036,0x646d68);
    }
  }

  // Match the actual post pitch and the three existing joints of the
  // independent cycle bridge. No raised inserts across the walk.
  const span=canal.lengthM,bays=Math.ceil(span/2.25);
  for(const side of [-1,1]){
    const edge=side*1.31;
    run(canal,0,span,side*1.446,bridgeLevel+.024,.054,.092,0xb7bcb2);
    run(canal,0,span,side*1.49,bridgeLevel-.206,.124,.077,0x637478);
    for(let k=0;k<=bays;k++){
      const s=k*span/bays;
      run(canal,s-.087,s+.087,edge,bridgeLevel+.035,.074,.158,0x7c8b89);
    }
    for(const s of [1.2,span/2,span-1.2]){
      run(canal,s-.082,s+.082,side*1.37,bridgeLevel+.012,.028,.25,0x686e6b);
    }
  }
  // Low quay returns, seen through the open west rail. The opposite
  // banks have independent angles. Leave the canal water visible.
  for(const [line,s,start,end] of [[south,-1.09,-3.4,-89],[north,.42,-7.5,-119]]){
    panel(line(s,start),line(s,end),.175,.32,.38,0x747e77);
    panel(line(s,start),line(s,end),.346,.084,.44,0xb9b9ab);
    for(let r=start-4;r>end+1;r-=8.4)
      panel(line(s,r-.065),line(s,r+.065),.19,.35,.43,0x555f5a);
  }

  // June 2026, _B9b9x3HQIwM-EcyCsJOYw. Add the thin upper rail and rust
  // runs to the near face of the existing 36-sided tank, not a second shell.
  const rim=(i,r)=>[1249.35+r*Math.cos(i*Math.PI/18),1114.9+r*Math.sin(i*Math.PI/18)];
  for(let i=-8;i<=10;i++){
    const a=rim(i,24.49),b=rim(i+1,24.49);
    post(a,15.2,16.11,.041,steel);
    for(const y of [15.66,16.1])panel(a,b,y,.052,.055,steel);
    if(i%3===0)continue;
    const h=1.4+.73*Math.sin(i*1.2);
    panel(rim(i+.41,24.95),rim(i+.5,24.95),14.39-h/2,h,.073,0x9a8055);
  }
  post(rim(11,24.49),15.2,16.11,.041,steel);
  if(group){
    const palms=streetPalms({group,key,beam,P},'成功橋北岸・棕櫚樹冠');
    for(const [s,r,h] of [[9,-16,10.3],[11,-26,11.8],[7,-38,9.18],[31,-17,10.61],[51,-19,11.47]])
      palms.add(north(s,r),h);
    palms.finish();
  }
  // Behind the north bank mesh: break up the row of trunks with
  // uneven forks and low foliage. Use the crown of the shared tree
  // texture so a second floating trunk cannot show above the hedge.
  for(const [s,r,k] of [[6,-8,.89],[15,-9,1.13],[27,-8,.97],[40,-8.5,1.08],
      [82,-7.4,.89],[95,-8.6,1.12],[110,-7.8,.97],[124,-10,1.12]]){
    const foot=north(s,r),fork=P(foot,1.95*k);
    beam(P(foot,.06),fork,.166*k,0x665c49);
    for(const side of [-1,1])
      beam(fork,P(north(s+side*k*1.36,r+.62*side),k*(3.06+.33*side)),.099*k,0x6b604a);
    tree(...foot,k*.83,1.45,2.45*k,.5,true);
  }
  // The low return by the canal carries a separate line of shrubs on
  // the industrial side. Keep the wall and tank visible through gaps.
  for(let r=-9;r>-75;r-=4.9){
    const h=.6+.21*Math.sin(r);
    panel(north(2.33,r),north(2.33,r-4.92),.1+h/2,h,1.37,r%3<-1?0x51684a:0x607748);
    if(Math.sin(r)>.05)tree(...north(2.27,r-2),.32,1.56,.39,.5,true);
  }

  // C6 crossing (427797776). The south ramps rise from the ends of
  // its two short access paths to the two existing platform slabs.
  // Keep the public way west of both platforms and the rail slots clear.
  for(const [a,b,r] of [[136.6,146.79,3.69],[136.11,146.55,13.71]]){
    const h=s=>.083+.237*(s-a)/(b-a);
    const edge=(s,side)=>north(s,r+side*.79);
    const corners=[edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)];
    slab([...corners,corners[0]],0,0xbabdb3,p=>h(north.along(...p)));
    for(const side of [-1,1]){
      const p=s=>edge(s,side);
      for(const y of [.035,.55,.94])beam(P(p(a),h(a)+y),P(p(b),h(b)+y),y<.1?.055:.033,steel);
      for(let j=0;j<=5;j++){
        const s=a+(b-a)*j/5;
        post(p(s),.073,h(s)+.945,.04,steel);
      }
    }
  }
  // The ends of the bollard rows face each other across the track.
  for(const r of [3.12,11.86])for(const s of [130.07,134.14]){
    const p=north(s,r);
    post(p,.064,.84,.068,dark);
    post(p,.65,.752,.071,0xe1b853);
    post(p,.83,.865,.07,cap);
  }
}
