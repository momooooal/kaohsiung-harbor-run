// Shore and side-street details for the recorded run only. The fixtures use
// existing metre frames and shell edges; heights and ornament are approximate.
// No change to the walking surface, landmark coordinates, or route progress.
import {linhaiPoint as linhai} from './linhai-street.js?v=pier';
import {streetPalms} from './street-palms.js';
import relief from '../data/walking-relief.js';
import environment from '../data/walking-environment.js';

const pale=0xe6e3d8, iron=0x596868, silver=0xa4b1af, dark=0x334449;
const tau=Math.PI*2;
const wharf=(s,n)=>[-1256-.8944*s+.4472*n,-946-.4472*s-.8944*n];
const jie=(s,n)=>[-1478.5-s,-1022.4-.0623*s+n];
const pier=(s,n)=>[-1964-.99451*s+.10468*n,-1081+.10468*s+.99451*n];
const radial=(p,t,r,y)=>[p[0]+Math.cos(t)*r,y,p[1]+Math.sin(t)*r];

// One vertex-coloured batch for each free-form landmark. Caps, flutes and
// trim share a draw call and the host cell's visibility/disposal lifecycle.
function facets(group,where,name){
  const xyz=[],rgb=[],c=new THREE.Color();
  function face(ink,a,b,d,e){
    c.setHex(ink).convertSRGBToLinear();
    for(const p of e?[a,b,d,a,d,e]:[a,b,d]){
      xyz.push(...p);
      rgb.push(c.r,c.g,c.b);
    }
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
    mesh.name=name;
    group(...where).add(mesh);
  }
  return {face,finish};
}

// The city tourism aerial (khh.travel/image/37471/1920x1080) places the
// white merry-go-round at the west gable. The recorded path stays outside
// the circular fence, lower down on the waterfront apron.
function carousel({group,beam,P}){
  const p=wharf(177.65,-6.47), ivory=0xf5f3ea, trim=0xc9c8c3, light=0xffdf9c;
  const {face,finish}=facets(group,p,'棧貳庫西端・白色旋轉木馬');
  const ring=(i,r,y)=>radial(p,tau*i/48,r,y);
  const path=[[.01,.37],[5.82,.37],[5.85,.64],[5.78,.72],[1.61,.72],
    [1.57,1.02],[1.18,1.84],[1.07,2.82],[1.45,3.67],[2.08,4.19],
    [5.83,4.19],[6,4.28],[6,4.72],[5.9,4.79],[.01,5.42]];
  for(let i=0;i<48;i++){
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j];
      face(j===2||j===11?trim:j===4?0xded5bf:ivory,ring(i,...a),ring(i+1,...a),ring(i+1,...b),ring(i,...b));
    }
    for(const y of [.52,.97,1.31]){
      face(y<.6?trim:ivory,ring(i,6.53,y),ring(i+1,6.53,y),ring(i+1,6.53,y+.054),ring(i,6.53,y+.054));
    }
    if(i%2===0){
      const post=ring(i,6.53,.12);
      beam(new THREE.Vector3(...post),new THREE.Vector3(...ring(i,6.53,1.38)),.04,ivory);
      const rail=ring(i,5.59,.72);
      beam(new THREE.Vector3(...rail),new THREE.Vector3(...ring(i,5.59,4.22)),.031,pale);
      face(light,ring(i,1.37,3.55),ring(i+.21,1.37,3.55),ring(i+.057,5.9,4.16),ring(i,5.9,4.16));
    }
    const crest=v=>4.83+.38*Math.sin(v*Math.PI/4)**2+.075*Math.cos(Math.PI*v);
    for(let n=0;n<4;n++){
      const a=i+n/4,b=a+.25;
      for(const [y,z,ink] of [[()=>4.78,crest,ivory],[v=>crest(v)-.055,crest,light]]){
        face(ink,ring(a,6.02,y(a)),ring(b,6.02,y(b)),ring(b,6.02,z(b)),ring(a,6.02,z(a)));
      }
    }
  }
  // A tapered set of cross-sections gives each horse a raised neck,
  // muzzle, saddle and distinct bent legs instead of a flat billboard.
  for(let i=0;i<22;i++){
    const t=tau*i/22,r=i%2===0?4.84:3.20,lift=i%3*.105;
    const at=(s,h,v=0)=>[p[0]+(r+v)*Math.cos(t)-s*Math.sin(t),1.59+lift+h,p[1]+(r+v)*Math.sin(t)+s*Math.cos(t)];
    function profile(rows,ink){
      const oval=([s,h,w,d],j)=>at(s,h+Math.sin(j*tau/8)*w,Math.cos(j*tau/8)*d);
      for(let k=1;k<rows.length;k++)for(let j=0;j<8;j++){
        const a=rows[k-1],b=rows[k];
        face(ink,oval(a,j),oval(a,j+1),oval(b,j+1),oval(b,j));
      }
    }
    profile([[-.78,-.37,.02,.01],[-.58,.10,.12,.08],[-.48,.04,.27,.18],[-.25,0,.29,.24],
      [.23,.05,.29,.236],[.36,.29,.44,.177],[.49,.51,.27,.159],[.69,.53,.17,.121],[.88,.42,.106,.091],[.90,.42,0,0]],ivory);
    profile([[-.29,.21,.106,.228],[.08,.24,.072,.235],[.17,.32,.07,.16]],0xd8cbb7);
    for(const side of [-1,1]){
      const d=.138*side;
      for(const [a,b] of [[[.30,.03],[.61,.01]],[[.61,.01],[.5+.15*side,-.34]],[[-.36,.02],[-.55,-.34]],[[-.55,-.34],[-.46+.12*side,-.66]]]){
        beam(new THREE.Vector3(...at(...a,d)),new THREE.Vector3(...at(...b,d)),.056,ivory);
      }
    }
    const [x,,z]=at(0,0);
    beam(P([x,z],.72),P([x,z],4.19),.035,trim);
  }
  finish();
}

// Put a near canopy on the same 75 m DEM nodes as route-architecture.
// Fold the lowest edge back behind the quay buildings and the tunnel.
function ridge({group}){
  const vertices=[],indices=[],width=24;
  function elevation(i,j){
    const h=relief.rows[j][i],u=Math.max(0,Math.min(1,(h-12)/18));
    return Math.max(0,h-6)*u*u*(3-2*u);
  }
  for(let j=0;j<=60;j++){
    const z=-1800+j*12.5;
    for(let i=0;i<=width;i++){
      const x=-2325+i*12.5;
      const u=(x-relief.x)/relief.step,v=(z-relief.z)/relief.step;
      const a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b;
      const linear=b=>elevation(a,b)*(1-s)+elevation(a+1,b)*s;
      const h=linear(b)*(1-t)+linear(b+1)*t;
      const toe=-2147+Math.max(0,-z-1610)*1.35;
      const edge=Math.max(0,Math.min(1,(toe-x)/57));
      const y=(h+Math.sin(i*5.321+j)*1.38+Math.cos(j*3.8-i)*1.26)*edge-1.62;
      vertices.push(x,y,z);
      if(i&&j&&x<=toe+12.5&&h>1){
        const k=j*(width+1)+i;
        indices.push(k-width-2,k-1,k,k-width-2,k,k-width-1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  // Blend into the existing shaded relief instead of fogging the near
  // edge to solid sky blue. World-space shading remains stable on turns.
  const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,
    vertexShader:`varying vec3 land;
      varying float light;
      void main(){
        land=position;
        light=clamp(.48+.48*dot(normal,normalize(vec3(-.5,.8,.3))),.2,.92);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 land;
      varying float light;
      float hash(vec2 p){return fract(sin(dot(p,vec2(73.7,61.9)))*2388.);}
      float canopy(vec2 p){
        vec2 a=floor(p),t=smoothstep(vec2(0.),vec2(1.),fract(p));
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),t.x),
          mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),t.x),t.y);
      }
      void main(){
        float d=distance(cameraPosition,land);
        vec2 p=land.xz+land.y*vec2(.21,-.41);
        float cover=.47*canopy(.22*p)+.31*canopy(.63*p)+.22*canopy(1.6*p);
        vec3 shade=mix(vec3(.09,.19,.14),vec3(.35,.53,.28),cover)*(.64+.53*light);
        gl_FragColor=vec4(mix(shade,vec3(.33,.46,.405),smoothstep(65.,345.,d)*.82),1.);
      }`
  });
  const mesh=new THREE.Mesh(geo,material);
  mesh.name='壽山・西側港池近景林緣';
  group(-2175,-1470).add(mesh);
}

// Short fishing craft moored against the colourful houses and in the
// north basin. Individual paint, sizes and mooring positions are indicative.
function boats({panel,beam,P,group}){
  function craft(base,dir,count){
    const {face,finish}=facets(group,base,'鼓山漁港・繫泊漁船');
    for(let i=0;i<count;i++){
      const [s,r,l,w,ink]=[[0,0,11.26,3.52,0x3c8294],[17.65,.38,8.64,2.78,0x528173],[42.7,.86,12.61,3.67,0x3675a3],[64.3,.07,10.73,3.63,0x385967]][i];
      const p=(a,n)=>[base[0]+(s+a)*dir[0]-(n+r)*dir[1],base[1]+(s+a)*dir[1]+(n+r)*dir[0]];
      const tube=(a,n,y,b,m,h,t,c)=>beam(P(p(a,n),y),P(p(b,m),h),t,c);
      const wall=(a,b,n,y,h,d,c)=>panel(p(a,n),p(b,n),y,h,d,c);
      const rail=[[-.5,.37],[-.38,.48],[.15,.50],[.35,.37],[.50,0],[.35,-.37],[.15,-.5],[-.38,-.48],[-.5,-.37]];
      function v(j,f,h){
        const [a,b]=rail[j%rail.length];
        return P(p(a*l*f,b*w*f),h+Math.max(0,a-.13)*h*.61).toArray();
      }
      for(let j=0;j<rail.length;j++){
        face(0xc8c5ab,v(j,1,1.06),v(j+1,1,1.06),P(p(0,0),1.06).toArray());
        for(const [a,b,h,k,c] of [[.75,.95,-.04,.71,ink],[.95,1,.71,1,pale],[1,1,1,1.06,dark]]){
          face(c,v(j,a,h),v(j,b,k),v(j+1,b,k),v(j+1,a,h));
        }
      }
      wall(-l*.25,l*.17,0,1.7,1.33,w*.68,pale);
      wall(-l*.28,l*.20,0,2.4,.18,w*.78,ink);
      wall(-l*.2,l*.17,0,2.02,.54,w*.7,0x2f5158);
      for(const d of [-1,1]){
        for(const f of [-.17,-.06,.06,.16])tube(f*l,d*w*.35,1.71,f*l,d*w*.35,2.32,.047,pale);
        for(const f of [-.33,-.03,.20])tube(f*l,d*(w*.47),.84,f*l,d*(w*.52),.84,.251,dark);
        tube(-.06*l,0,5.4,-.28*l,d*.38*w,2.47,.022,silver);
      }
      tube(-.06*l,0,2.42,-.06*l,0,5.86+.62*(i%2),.058,pale);
      tube(-.06*l,-.83,4.36,-.06*l,.83,4.36,.054,iron);
      tube(-.06*l,0,3.51,-.06*l,0,3.78,.33,pale);
      // End each rope on the water-facing coping, short of the walk.
      const south=dir[0]>0,[x,z]=p(.48*l,0);
      const edge=south?[x,-1018.78+.108*(-1724-x)+4.95]:[-2065.11-.051*(-z-1265),z];
      beam(P(p(.32*l,(south?-1:1)*.31*w),1.1),P(edge,.21),.027,iron);
      beam(P(edge,.06),P(edge,.28),.126,dark);
    }
    finish();
  }
  craft([-1981,-977],[.994,-.111],4);
  craft([-1903,-985.8],[.994,-.111],3);
  craft([-2077.40,-1358],[-.05,-.9987],4);
  craft([-2080.25,-1441],[-.05,-.9987],3);
}
// 60 Linhai 2nd Road. The mapped footprint (-2078,-1617) has an
// indicative 8 m extrusion. Retain its base and complete the five upper
// window rows. The staircase and diagonal bracing return on both ends.
function portOffice({panel,beam,P,group}){
  const f=(l,r,n,y,h,w,c)=>panel(linhai(l,n),linhai(r,n),y,h,w,c);
  const end=(s,l,r,y,h,w,c)=>panel(linhai(s,l),linhai(s,r),y,h,w,c);
  const rod=(s,t,u,v,y,h,r,c)=>beam(P(linhai(s,t),y),P(linhai(u,v),h),r,c);
  const stone=0xd0aa9d,buff=0xdacbb6,window=0x4b667c;
  f(-56.9,-26.42,-24.27,13.78,11.64,18.8,stone);
  f(-56.94,-26.39,-14.82,9.83,19.48,.22,stone);
  f(-47,-36,-25,19.85,.88,5.8,buff);
  for(let j=0;j<7;j++){
    const s=-56.89+j*4.35;
    if(j!==3){
      f(s+.17,s+4.27,-14.65,1.99,1.91,.13,0x40484a);
      for(let i=0;i<11;i++)f(s+.29+i*.36,s+.36+i*.36,-14.557,2,.97,.038,0x788385);
    }
    for(let i=1;i<=5;i++){
      const y=2.44+3.11*i;
      f(s+.14,s+4.25,-14.66,y,1.49,.12,(j+i)%4?window:0x76858e);
      for(let k=1;k<=4;k++)f(s+k*.823,s+k*.823+.044,-14.565,y,1.51,.051,silver);
      f(s+.05,s+4.29,-14.11,y+.83,.138,1.36,buff);
      f(s+.11,s+4.25,-14.555,y-.776,.095,.22,buff);
    }
    if(j>0&&j<6)for(let i=0;i<5;i++)f(s+.06,s+4.29,-14.3,6.78+i*.15,.105,.18,0x936656);
  }
  for(let j=0;j<=7;j++){
    const s=-56.89+j*4.35;
    f(s-.106,s+.106,-14.25,11.68,15.62,1.14,stone);
  }
  for(const [s,d] of [[-56.89,-1],[-26.39,1]]){
    end(s+d*.19,-32.9,-19.82,9.72,19.3,.47,0x917774);
    for(const z of [-19.84,-25.76,-32.86])end(s+d*.89,z-.17,z+.17,9.82,19.54,1.26,stone);
    for(let i=0;i<=6;i++){
      const y=.51+i*3.11;
      end(s+d*.87,-32.84,-19.89,y,.24,1.44,buff);
      if(i===6)break;
      rod(s+d*1.51,-32.8,s+d*1.51,-25.82,y,y+3.11,.156,buff);
      rod(s+d*1.51,-25.82,s+d*1.51,-32.8,y,y+3.11,.156,buff);
      for(const dir of [-1,1]){
        const a=dir===1?-25.45:-20,b=dir===1?-20:-25.45,t=s+d*(dir===1?1.17:.63),u=y+(dir===1?0:1.555);
        rod(t,a,t,b,u,u+1.555,.142,buff);
        rod(t,a,t,b,u+.79,u+2.345,.044,pale);
        for(let j=0;j<9;j++){
          const r=a+(b-a)*j/9,v=u+1.555*j/9;
          rod(t,r,t,r,v,v+.81,.021,pale);
        }
      }
    }
  }

  // The street trees are clipped into tapering crowns. Use fixed world
  // geometry to avoid a sprite swinging across the runner on a turn.
  const {face,finish}=facets(group,linhai(-42,-15),'港務分公司門前雙花台');
  for(const [a,b] of [[-56.73,-45.22],[-38.61,-26.81]]){
    f(a,b,-14.31,.286,.403,.79,0xae9d80);
    f(a-.03,b+.03,-14.31,.512,.102,.88,buff);
    f(a+.08,b-.08,-14.34,.574,.049,.69,0x708144);
    for(let j=0;j<3;j++){
      const m=a+(b-a)*(j+.5)/3;
      rod(m,-14.34,m,-14.34,.56,2.18,.121,0x71513e);
      const radii=[0,.51,.93,1.15,1.26,1.28,1.18,1.08,.95,.84,.67,.53,.39,.24,0];
      const sections=24;
      const rings=radii.map((radius,k)=>Array.from({length:sections},(_,i)=>{
        const alpha=tau*i/sections+.12*(k%2)+.11*j;
        const r=radius*(1+.06*Math.sin(i*3+k*4+j+m));
        const [x,z]=linhai(m+r*Math.sin(alpha),-14.4+r*.68*Math.cos(alpha));
        return [x,1.04+k*(.31+j*.005)+.05*radius*Math.sin(i*5+k),z];
      }));
      const leaves=[0x4c6b3b,0x607b41,0x547737,0x57733e,0x607b42];
      for(let k=1;k<rings.length;k++)for(let i=0;i<sections;i++){
        const next=(i+1)%sections,low=rings[k-1],high=rings[k];
        const color=k<3?0x3d5b33:leaves[(i*3+j+k*4)%5];
        if(k>1)face(color,low[i],low[next],high[next]);
        if(k<rings.length-1)face(color,high[next],high[i],low[i]);
      }
    }
  }
  finish();
}

// Existing east portal axis from walking-scenery.js. Arched trellises,
// thin stringers and planters on both sides of the pedestrian forecourt.
function forecourt({beam,P,panel,tree,group}){
  const [[x,z],[xx,zz]]=environment.portals[0],length=Math.hypot(xx-x,zz-z);
  const dx=(x-xx)/length,dz=(z-zz)/length;
  const p=(s,n)=>[x+s*dx-n*dz,z+s*dz+n*dx];
  const tube=(a,b,r,c)=>beam(P(p(a[0],a[1]),a[2]),P(p(b[0],b[1]),b[2]),r,c);
  panel(p(-15,0),p(30,0),.082,.022,8.28,0x979895);
  for(let i=0;i<10;i++){
    const s=i*3;
    panel(p(s,-3.7),p(s,3.7),.098,.013,1.06,0xc9cac5);
    panel(p(s,Math.cos(i)*1.4),p(s+3,Math.cos(i+1)*1.4),.11,.009,.19,0xd6d4cc);
  }
  // Two staggered tensile triangles over the outer slatted portal.
  // Finish the small elements in one mesh in the existing portal cell.
  const {face,finish}=facets(group,p(19,0),'西子灣隧道東口帆棚與格柵');
  const pt=(s,n,y)=>{const [x,z]=p(s,n);return [x,y,z]};
  for(const side of [-1,1]){
    const t=side===1?20.76:24.24;
    const tips=[[t-2,side*3.87,6.62],[t+2.6,side*3.87,5.31],[t+.3,-side*3.98,7.06]];
    const mid=pt(t+.28,side*.98,5.76);
    for(let i=0;i<3;i++){
      const a=tips[i],b=tips[(i+1)%3];
      face(0xf5e9cc,pt(...a),pt(...b),mid);
      tube(a,b,.061,silver);
    }
    for(const s of [16.25,18.95,21.6,24.1,26.8]){
      tube([s,side*4.03,.13],[s,side*4.03,9.08],.079,iron);
      for(const h of [.27,.51])tube([s,side*4.03,h],[s+2.32,side*4.03,h],.041,silver);
    }
    for(let j=0;j<39;j++){
      const y=.71+.217*j,r=side*(3.43+.62*Math.min(1,Math.max(0,(y-2.2)*.54)));
      panel(p(16.17,r),p(26.94,r),y,.149,.095,j%4?0x724c38:0x835c43);
    }
    for(const s of [18.2,19.24]){
      const a=side*1.89,b=side*3.03;
      tube([s,a,.08],[s,a,.94],.055,silver);
      tube([s,b,.08],[s,b,.94],.055,silver);
      tube([s,a,.94],[s,b,.94],.056,silver);
      panel(p(s,a+.08*side),p(s,b-.08*side),.6,.48,.052,0xcfbdaa);
    }
    const pot=p(22.53,side*2.74);
    beam(P(pot,.11),P(pot,.54),.49,0x8a8578);
    tree(...pot,.194,1.14,.49,.5,true);
  }
  finish();
  for(const side of [-1,1]){
    panel(p(.5,side*5.77),p(1.1,side*19),3.28,6.56,1.34,0x948c7b);
    panel(p(3,side*3.36),p(16,side*3.36),.29,.49,.63,0xb6ab91);
    for(let s=2.7;s<16;s+=1.63)tree(...p(s,side*3.43),.32+.04*Math.sin(s),1.52,.46,.5,true);
    for(let s=2.75;s<=16;s+=1.84){
      const q=u=>[s,side*(3.73-1.35*u**2.4),.58+4.73*u];
      for(let i=0;i<5;i++)tube(q(i/5),q((i+1)/5),.108,0xded4bb);
      if(s+1.84<=16)for(const v of [.27,.47,.72,.85]){
        const [a,n,h]=q(v);
        tube([a,n,h],[a+1.84,n,h],.026,0x74775f);
      }
    }
    for(let s=0;s<11;s++)tree(...p(-4+s%4,side*(5.5+s*1.5)),1.48,1.07,3.9,.5,true);
  }
  panel(p(0,-7.4),p(0,7.4),6.63,2.10,1.12,0x9e937e);
  panel(p(.66,-2.31),p(.66,2.31),6.41,.76,.12,0x454d41);
  for(let j=0;j<6;j++)tree(...p(-3.3,j*2.4-6),1.1+j%3*.14,1.31,6.8,.5,true);
}

export function westDetails(api){
  const {nearby,key}=api;
  const palms=streetPalms(api,"捷興一街及鼓山國小・椰樹");
  if(nearby.has(key(...jie(26,2))))customs(api,palms);
  if(nearby.has(key(-2030,-1070)))market(api);
  if(nearby.has(key(-2040,-1140)))balconies(api);
  if(nearby.has(key(...linhai(133,0))))schoolAndStation(api,palms);
  palms.finish();
  if(nearby.has(key(...wharf(170,-9))))carousel(api);
  if(nearby.has(key(-2073,-1354))){ridge(api);boats(api);}
  if(nearby.has(key(-2082,-1592))){portOffice(api);forecourt(api);}
}

// 2026-06, 9 捷興一街 (-iMCSRbU_c-xA-rOH1OlJw), looking southeast:
// palms opposite the tiled, hedge-lined wall. Keep the road margin free.
function customs({panel,tree,beam,P},palms){
  for(const [s,n,h] of [[-12,-9,10.8],[-6,-8.6,11.2],[4,-10.4,10.1],[18,-11.1,12.6],[23,-10.5,11]]){
    palms.add(jie(s,n),h);
  }
  for(const [a,b] of [[-5,13.4],[20,25.1],[60.1,71.6]]){
    panel(jie(a,5.6),jie(b,5.6),.34,.6,.65,dark);
    for(let s=a+.55;s<b;s+=1.14)tree(...jie(s,5.56),.38+.025*Math.sin(4*s),.86,.43,.5,true);
  }
  for(let i=0;i<5;i++)panel(jie(14.09,6.71),jie(42,6.71),.52+.32*i,.025,.09,0xa8aaa6);
  for(let i=0;i<41;i++)panel(jie(14.21+i*.67,6.6),jie(14.52+i*.67,6.6),2.1,.166,.026,i%2?pale:0x466176);
  // Old port: west end of the painted houses. Compressors sit on
  // steel brackets above the shutters, not on the public lane.
  const house=(s,n)=>[-1634-s,-1018.78+.108*(s-90)+n];
  for(const s of [243,259,278,284,315,342,354]){
    panel(house(s-.52,-1),house(s+.52,-1),4.07,.59,.54,0xc7c4b8);
    panel(house(s-.57,-1),house(s+.57,-1),3.77,.066,.66,iron);
    beam(P(house(s+.11,-.78),4.07),P(house(s+.11,-.69),4.07),.225,iron);
    for(let v=-2;v<=2;v++)panel(house(s-.07,-.685),house(s+.29,-.685),4.07+v*.071,.023,.04,silver);
  }
}

// The shuttered rows on the opposite side of Binhai 1st Road can be
// seen past the market arch. Sight lines from 94/98 (2026-06).
function market({panel,beam,P}){
  for(const [s,n,y] of [[12,-7.3,5.3],[19,-7.3,7.8],[36,-7.4,4.67],[46,-7.21,5.17],[60,-7.2,4.94],[38,7.22,5.08]]){
    const side=Math.sign(n);
    panel(pier(s-.53,n),pier(s+.53,n),y,.67,.73,0xdad8c6);
    beam(P(pier(s-.12,n-side*.31),y),P(pier(s-.12,n-side*.43),y),.24,iron);
    for(let i=-2;i<=2;i++)panel(pier(s-.31,n-side*.43),pier(s+.07,n-side*.43),y+i*.069,.019,.04,silver);
    beam(P(pier(s+.43,n),y-.24),P(pier(s+.43,n),y-1.29),.047,pale);
  }
  // Blue/yellow projecting band and circular blade at the ochre corner.
  panel(pier(54.5,-5.13),pier(63.32,-5.13),3.78,.77,.12,0x28518a);
  panel(pier(54.5,-5.07),pier(63.32,-5.07),3.44,.14,.13,0xefbb39);
  beam(P(pier(62.89,-7.03),5.85),P(pier(62.89,-5.11),5.85),.049,iron);
  beam(P(pier(62.89,-5.18),5.85),P(pier(62.89,-5.18),5.37),.042,iron);
  beam(P(pier(62.75,-5.18),5),P(pier(63.03,-5.18),5),.49,0xb63729);
  beam(P(pier(62.73,-5.18),5),P(pier(63.05,-5.18),5),.303,0xf4ce6a);
  for(let i=0;i<13;i++){
    const s=46.9+i*.225;
    panel(pier(s,-6.6),pier(s+.22,-6.6),2.61,.084,1.55,i%2?pale:0xbb4c3f);
    panel(pier(s,-5.85),pier(s+.22,-5.85),2.49,.24,.08,i%2?pale:0xbb4c3f);
  }
  for(const s of [47,49.74])beam(P(pier(s,-6.04),.2),P(pier(s,-6.04),2.64),.04,iron);
  panel(pier(47,-6.72),pier(49.74,-6.72),.86,.18,1.32,silver);
  // Eave braces on the terminal side of the green crossing.
  for(let j=0;j<6;j++){
    const z=-1090.1-5.4*j,x=-2050.62-.276*j;
    for(const d of [-1,1])beam(P([x+d*1.3,z],2.73),P([x,z-2.7],2.19),.052,pale);
    beam(P([x,z],2.19),P([x-.28,z-5.4],2.19),.056,silver);
  }
}

// Facing the fork from 2 鼓波街 (3FL-BJorN4n1irHyMgkeQA) and the
// residences opposite the boat docks (MaDK9hNaveIXcTDAAl0OgA), Jun 2026.
// Follow each existing footprint, including its sloped return.
function balconies({panel,beam,P,tree}){
  for(const [a,b,count,h,ink,awning] of [
    [[-2032.7,-1134.2],[-2027,-1154],4,7.82,0x646764,0x487957],
    [[-2023,-1162],[-2013,-1175],3,7.84,0xb78168,0x57875c],
    [[-2056,-1470],[-2056,-1485],3,8.47,0xc9b599],
    [[-2053,-1492],[-2059,-1515],5,8.41,0xd7c5af],
    [[-2049,-1511],[-2049,-1521],2,11.3,0xb87872],
    [[-2048,-1531],[-2043,-1539],2,11.22,0xce9187]
  ]){
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
    const p=(s,r)=>[a[0]+(s*dx+r*dz)/w,a[1]+(s*dz-r*dx)/w];
    panel(p(.12,.03),p(w-.12,.03),(h+3.26)/2,h-3.26,.13,ink);
    for(let i=0;i<count;i++){
      const left=i*w/count+.27,right=(i+1)*w/count-.27,mid=(left+right)/2;
      if(awning){
        for(let j=0;j<9;j++)panel(p(left+(right-left)*j/9,.85),p(left+(right-left)*(j+1)/9,.85),3.13,.17,1.88,i===0?iron:j%2?awning:pale);
        panel(p(left,.1),p(right,.1),1.48,2.84,.28,0x817e77);
        for(let j=0;j<12;j++)panel(p(left,.25),p(right,.25),.36+j*.213,.032,.026,0x636561);
      }
      for(let y=4.93;y<h-.87;y+=2.91){
        panel(p(left,.22),p(right,.22),y,1.96,.17,pale);
        panel(p(left+.15,.3),p(right-.15,.3),y,1.74,.14,i%2?0x516968:0x415455);
        panel(p(left,.34),p(right,.34),y-.91,.17,.73,0xe1d7c4);
        for(let k=1;k<5;k++){
          const v=left+(right-left)*k/5;
          beam(P(p(v,.4),y-.8),P(p(v,.4),y+.86),.032,silver);
        }
        if((i+Math.floor(y))%3){
          const c=p(right-.62,.68);
          panel(p(right-1.1,.62),p(right-.12,.62),y-.57,.58,.57,pale);
          beam(P(c,y-.55),P(p(right-.62,.975),y-.55),.227,iron);
        }else{
          for(const v of [left+.09,mid,right-.1])beam(P(p(v,.68),y-.88),P(p(v,.68),y+.4),.04,iron);
          for(const o of [-.47,-.04,.4])panel(p(left,.68),p(right,.68),y+o,.05,.055,silver);
          tree(...p(mid,.52),.18,.86,y-.76,.5,true);
        }
      }
    }
  }
}

// 55 臨海二路 and O1 across the street (2026-06). Fit the curved bars
// behind the existing header and leave the pavement in front untouched.
function schoolAndStation({panel,beam,P,tree},palms){
  for(const [s,n,h] of [[110,-30,12.2],[116,-31,11.5],[124,-30,12.65],[131,-32,11.9],[156,-30,13.24],[164,-30,12.56],[173,-30,10.86]])palms.add(linhai(s,n),h);
  // Pale spring lines and arches over the red-brick courtyard windows.
  for(const [a,b,n] of [[87.4,113.8,-36.5],[134.6,148.6,-39.66],[149,178.4,-43.6]]){
    for(let s=a+1.9;s<b-1.1;s+=3.6){
      for(const y of [2.18,5.53,8.86]){
        const point=t=>P(linhai(s+1.27*Math.cos(t),n),y+.98*Math.sin(t));
        for(let i=0;i<7;i++)beam(point(i*Math.PI/7),point((i+1)*Math.PI/7),.092,pale);
      }
    }
  }
  for(let i=0;i<32;i++){
    const u=129.2+i*.345,y=2.04+.32*Math.sin(i*.28);
    beam(P(linhai(u,-15.67),.15),P(linhai(u,-15.67),y),.044,0x457768);
    beam(P(linhai(u,-15.67),y),P(linhai(u+.345,-15.67),2.04+.32*Math.sin((i+1)*.28)),.052,0x6b9787);
  }
  panel(linhai(129,-15.67),linhai(140.4,-15.67),.34,.37,.19,0x457768);
  for(const u of [101,117,124,155,176,198]){
    panel(linhai(u,-15),linhai(u+1.56,-15),.37,.58,.67,0xb18c75);
    tree(...linhai(u+.77,-15),.225,1.17,.48,.5,true);
  }
  for(const [a,b] of [[400.22,408.72],[421.38,429.6]]){
    for(let i=0;i<=5;i++){
      const p=linhai(a+(b-a)*i/5,8.67);
      beam(P(p,.15),P(p,1.2),.044,silver);
    }
    for(const y of [.68,1.18])panel(linhai(a,8.67),linhai(b,8.67),y,.078,.08,0xc0c9c1);
  }
  for(const m of [403,419,428]){
    panel(linhai(m,-11.87),linhai(m+1.6,-11.87),.35,.56,.52,0x93583f);
    tree(...linhai(m+.81,-11.87),.193,1.32,.49,.5,true);
  }
}
