import {marinaBerths} from './marina-berths.js?v=h39c';
import {eastLobby} from './east-lobby.js';
import {steppedWhaleRoof} from './whale-roof-steps.js';
import {hallOutline,westDoor,whaleHalls} from '../data/exhibition-quay.js';

// A single coloured mesh per building. Only aluminium cassettes have edge seams.
function envelope(group,anchor){
  const vertices=[],colors=[],borders=[],color=new THREE.Color();
  function face(a,b,c,ink,seam=false){
    vertices.push(...a,...b,...c);color.setHex(ink).convertSRGBToLinear();
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
    if(seam==='glass')borders.push(-1,-1,-1,-1,-1,-1,-1,-1,-1);
    else borders.push(...(seam?[1,0,0,0,1,0,0,0,1]:[1,1,1,1,1,1,1,1,1]));
  }
  function quad(a,b,c,d,ink,finish){face(a,b,c,ink,finish);face(a,c,d,ink,finish);}
  function finish(){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('rim',new THREE.Float32BufferAttribute(borders,3));g.computeVertexNormals();
    const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
    m.onBeforeCompile=s=>{
      s.vertexShader='attribute vec3 rim; varying vec3 edgeRatio; varying vec3 glassSite;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nedgeRatio=rim;glassSite=position;');
      s.fragmentShader='varying vec3 edgeRatio; varying vec3 glassSite;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float edge=min(edgeRatio.x,min(edgeRatio.y,edgeRatio.z));
        if(edge<-.5){
          vec3 eye=normalize(glassSite-cameraPosition);
          vec3 reflection=reflect(eye,vec3(.9434,0.,-.3317));
          float haze=smoothstep(-.09,.41,reflection.y);
          float skyline=.025+.085*floor(2.+2.*cos(atan(reflection.z,reflection.x)*19.))/4.;
          float horizon=smoothstep(skyline-.018,skyline+.018,reflection.y);
          vec3 glass=mix(vec3(.039,.093,.135),vec3(.15,.29,.41),haze*.55+.45*horizon);
          diffuseColor.rgb=mix(diffuseColor.rgb,glass,.72);
        }else diffuseColor.rgb*=mix(.69,1.,smoothstep(.002,.014,edge));`);
    };
    const mesh=new THREE.Mesh(g,m);group(...anchor).add(mesh);
  }
  return {face,quad,finish};
}

const xyz=(p,h)=>[p[0],h,p[1]];
const lerp=(a,b,t)=>a+(b-a)*t;

// West/east doors share the boulevard axis. Work in transverse sections so
// the roof, both long sides and the scalloped ends meet at identical heights.
export function exhibitionHall({panel,beam,P,group,tree,mix}){
  const mesh=envelope(group,westDoor),ux=.9434,uz=-.3317;
  const site=(u,v)=>[westDoor[0]+u*ux-v*uz,westDoor[1]+u*uz+v*ux];
  const local=([x,z])=>[(x-westDoor[0])*ux+(z-westDoor[1])*uz,-(x-westDoor[0])*uz+(z-westDoor[1])*ux];
  const ring=hallOutline.map(local),across=ring.map(p=>p[1]),south=Math.max(...across),north=Math.min(...across);
  function roof(v){const t=Math.min(1,Math.abs(v/(v<0?north:south)));return 12.3+12.4*Math.sin(t*Math.PI)**.92+2.1*t;}
  const rows=[...new Set([...across,0,...Array.from({length:49},(_,i)=>lerp(north,south,i/48))])].sort((a,b)=>a-b);
  let prev=null;
  for(const v of rows){
    const intersections=[];
    for(let i=1;i<ring.length;i++){
      const [a,b]=[ring[i-1],ring[i]];
      if(v<Math.min(a[1],b[1])-1e-7||v>Math.max(a[1],b[1])+1e-7||Math.abs(b[1]-a[1])<1e-8)continue;
      intersections.push(lerp(a[0],b[0],(v-a[1])/(b[1]-a[1])));
    }
    if(!intersections.length)continue;
    const edge=[Math.min(...intersections),Math.max(...intersections)].map(u=>xyz(site(u,v),roof(v)));
    if(prev)mesh.quad(prev[0],prev[1],edge[1],edge[0],Math.abs(v)<4.7?0x899d9e:0xb7bfc0);
    prev=edge;
  }
  const metals=[0xdde0dc,0xc3cbca,0xb9bfbd,0xd1d5d1,0xa2aaa9,0xd4d7d3,0xbfc8cb,0xe2e4de];
  for(let k=1;k<ring.length;k++){
    const a=ring[k-1],b=ring[k],len=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(len/3.3);
    // Right-hand (exterior) normal in local east/south coordinates.
    const normal=[-(b[1]-a[1])/len,(b[0]-a[0])/len];
    function point(t,offset=0){
      // At the east end an independent normal per bay opened gaps in the glass.
      const east=normal[0]>.55;
      return site(lerp(a[0],b[0],t)+(east?1:normal[0])*offset,lerp(a[1],b[1],t)+(east?0:normal[1])*offset);
    }
    function wall(t,row){
      const v=lerp(a[1],b[1],t),portal=Math.abs(v)<10.5;
      const eave=roof(v),base=portal?8:4.05;
      const height=lerp(base,eave,row),offset=-1.15*(1-row)+1.25*Math.sin(row*Math.PI);
      return xyz(point(t,offset),height);
    }
    for(let j=0;j<count;j++){
      const lo=j/count,hi=(j+1)/count,v=lerp(a[1],b[1],(lo+hi)/2),portal=Math.abs(v)<10.5;
      // The ends of both halls are glazed from the plinth to the wave roof.
      // A deep open truss projects past the glass, seen from the park and East Lobby.
      if(Math.abs(normal[0])>.55){
        const p=point(lo,-5.4),q=point(hi,-5.4),e=point(lo),f=point(hi);
        const upper=t=>roof(lerp(a[1],b[1],t));
        const hl=upper(lo),hr=upper(hi);
        for(let r=0;r<7;r++){
          const low=r/7,top=(r+1)/7;
          const tones=[0x6d888d,0x516e77,0x557580,0x7b9b9e,0x829da2,0x738e94,0x637e87];
          const color=r<3&&((j+2*k)%7)<2?0x53696a:tones[r];
          mesh.quad(xyz(p,lerp(.32,hl-.8,low)),xyz(q,lerp(.32,hr-.8,low)),xyz(q,lerp(.32,hr-.8,top)),xyz(p,lerp(.32,hl-.8,top)),color,'glass');
          if(normal[0]<0)beam(P(p,lerp(.32,hl-.8,low)),P(q,lerp(.32,hr-.8,low)),.037,0xb1bfbc);
        }
        beam(P(p,.18),P(p,hl-.8),.062,0xb3bfba);
        mesh.quad(xyz(e,hl),xyz(f,hr),xyz(q,hr-.72),xyz(p,hl-.72),0x859293);
        beam(P(e,hl+.03),P(f,hr+.03),.17,0xd9dcd4);
        beam(P(e,hl-.78),P(f,hr-.78),.091,0x9aa5a2);
        beam(P(e,hl-.78),P(q,hr-.13),.094,0xb6bdb4);
        beam(P(e,hl-.1),P(p,hl-.78),.075,0xa8b1a9);
        // Open-web canopy above the east frontage. In the oblique approach
        // the chords return under the roof, clear of the glazed entrance.
        if(normal[0]>.55){
          const n0=point(lo,-2.63),n1=point(hi,-2.63);
          const depth=h=>Math.min(2.5,h*.124);
          const y0=hl-depth(hl),y1=hr-depth(hr);
          for(const [a,b,ra,rb] of [[e,f,hl,hr],[p,q,hl-.72,hr-.72]]){
            beam(P(a,ra-.21),P(n0,y0),.084,0xbcc2bf);
            beam(P(b,rb-.21),P(n0,y0),.071,0xadb8b9);
          }
          beam(P(n0,y0),P(n1,y1),.14,0xc3cac6);
          // Glass returns at the bottom of each leaf, with a continuous
          // dark base and a second, narrow horizontal mullion rhythm.
          panel(p,q,.184,.34,.26,0x4e585a);
          // Floor-parallel mullions, clipped only at the top. No second
          // grid following the roof over the door frames.
          for(let h=1.37;h<Math.max(hl,hr)-.79;h+=1.37){
            if(portal&&h<3)continue;
            const clip=Math.min(1,Math.max(0,(h+.79-hl)/(hr-hl||1)));
            const left=h+.79>hl?clip:0,right=h+.79>hr?clip:1;
            panel(point(lerp(lo,hi,left),-5.33),point(lerp(lo,hi,right),-5.33),h,.059,.14,0xa3b2b3);
          }
          const half=point((lo+hi)*.5,-5.32);
          beam(P(half,.23),P(half,(hl+hr)*.5-.81),.039,0x344b54);
          // Soffit, forecourt under the cantilever and folded corner reveals.
          mesh.quad(xyz(p,.076),xyz(q,.076),xyz(f,.076),xyz(e,.076),0xbab8af);
          if(k===6&&j===0||k===15&&j===count-1){
            const u=k===6?p:q,w=k===6?e:f,h=k===6?hl:hr;
            mesh.quad(xyz(u,.08),xyz(w,.08),xyz(w,h),xyz(u,h-.72),0x737f81);
          }
        }

        if(portal&&normal[0]<0){
          panel(p,q,1.27,2.42,.16,0x465b60);
          for(const h of [.16,2.46])panel(p,q,h,.095,.24,0xc6ccc5);
          if(j%3===1){
            const foot=point((lo+hi)/2,-2.3),fork=P(foot,hl*.66);
            beam(P(foot,.1),fork,.21,0xe2e1d5);
            beam(fork,P(e,hl-.8),.14,0xe2e1d5);beam(fork,P(q,hr-.7),.14,0xe2e1d5);
          }
        }
        continue;
      }
      const p=point(lo,portal?-3:-1.75),q=point(hi,portal?-3:-1.75);
      if(portal){
        panel(p,q,3.7,7.36,.18,0x435d62);
        for(const h of [.32,2.32,4.15,6.5,7.65])panel(p,q,h,.075,.25,0xbac4bf);
        beam(P(p,.1),P(p,7.8),.07,0xa7b3b0);
        mesh.quad(xyz(p,7.95),xyz(q,7.95),wall(hi,0),wall(lo,0),0x868d88);
      }else if(k===5&&j*len/count>=61&&(j+1)*len/count<=83){
        // S06, November 2025. Two closed service bays interrupt the south
        // plinth. The projection of the side views is 67–77 m along this wall.
        const firstLeaf=j%3;
        panel(p,q,1.60,3.12,.21,firstLeaf===1?0x818586:0x919393);
        panel(p,q,3.41,.48,.26,0x6f7473);
        panel(p,q,.10,.09,.32,0xaaa79c);
        beam(P(point(lo,-1.55),.14),P(point(lo,-1.55),3.14),.036,0x606865);
        if(firstLeaf!==0){
          const handle=point(lo+.12/count,-1.53);
          beam(P(handle,1.03),P(handle,1.42),.027,0x454b48);
        }else{
          const foot=point(lo,-.97),fork=P(foot,2.62);
          beam(P(foot,.13),fork,.115,0xd9dacd);
          beam(fork,P(point(lo-.37/count,-.96),4.17),.090,0xd9dacd);
          beam(fork,P(point(lo+.37/count,-.96),4.17),.090,0xd9dacd);
        }
      }else{
        panel(p,q,1.92,3.8,.23,0x68716f);
        panel(p,q,.68,1.28,.35,0x938f82);
        for(let h=1.4;h<4;h+=.235)panel(point(lo,-1.57),point(hi,-1.57),h,.09,.19,0xa6ada9);
        if(j%4===1)beam(P(point(lo,-1.63),2.9),P(point(hi,-1.2),4.22),.095,0xd2d4c8);
      }
      for(let r=0;r<4;r++){
        const l=wall(lo,r/4),m=wall(hi,r/4),n=wall(hi,(r+1)/4),o=wall(lo,(r+1)/4);
        const t=(r*7+j*3+k)%metals.length;
        const glass=r===2&&(j+3*k)%8===2;
        if((r+j)%2){mesh.face(l,m,o,metals[t],true);mesh.face(o,m,n,glass?0x64808b:metals[(t+3)%8],true);}
        else{mesh.face(l,m,n,metals[t],true);mesh.face(l,n,o,glass?0x5e7884:metals[(t+1)%8],true);}
      }
    }
    // Grey forecourt pavers meet the grass-block margin on the long south front.
    if(k===5){
      const apron=[point(0,-1.46),point(1,-1.46),point(1,7.4),point(0,7.4)];
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(apron.flatMap(p=>xyz(p,.121)),3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,len,0,len,8.86,0,8.86],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
      const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{
        s.vertexShader='varying vec2 plaza;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplaza=uv;');
        s.fragmentShader='varying vec2 plaza;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 grid=plaza*3.8;
        float tone=fract(sin(dot(floor(grid),vec2(27.32,71.21)))*4375.);
        vec2 cell=abs(fract(grid)-.5);
        float aperture=1.-smoothstep(.20,.32,max(cell.x,cell.y));
        float visibility=1.-smoothstep(.18,.55,max(fwidth(grid.x),fwidth(grid.y)));
        vec3 concrete=vec3(.34,.34,.31)*(.9+.12*tone);
        vec3 fill=mix(vec3(.15,.14,.12),vec3(.13,.18,.10),tone);
        vec2 tile=plaza*2.45;
        float checker=mod(floor(tile.x)+floor(tile.y),2.);
        float tileDetail=1.-smoothstep(.18,.55,max(fwidth(tile.x),fwidth(tile.y)));
        vec3 stone=mix(vec3(.23,.23,.22),vec3(.30,.29,.28),mix(.5,checker,tileDetail));
        vec3 margin=mix(concrete,fill,mix(.26,aperture,visibility));
        diffuseColor.rgb=mix(stone,margin,smoothstep(4.65,4.85,plaza.y));`);
      };
      group(...apron[0]).add(new THREE.Mesh(g,m));
      // Bent downpipes run against the louvred plinth, clear of the path.
      for(let d=14;d<len-8;d+=18){
        if(d>=61&&d<=83)continue;
        const t=d/len,top=P(point(t,-1.4),3.95),elbow=P(point(t,-1.4),.56);
        const run=P(point((d+.75)/len,-1.28),.48),foot=P(point((d+.82)/len,-1.28),.16);
        beam(top,elbow,.125,0xaab0ad);beam(elbow,run,.12,0xaab0ad);beam(run,foot,.12,0xaab0ad);
      }
      // A hedge separates the grey servicing apron from the tree-lined lane.
      for(let d=8;d<len-6;d+=4.2){
        const t=d/len,center=point(t,9.15);
        panel(point((d-1.95)/len,9.15),point((d+1.95)/len,9.15),.31,.47,.85,0x6e7f56);
        tree(...center,.15,1.7);
        if(Math.round((d-8)/4.2)%3===0)tree(...point(t,11.15),.9,1.15);
      }
    }
  }
  eastLobby({ring,roof,site,mesh,group,beam,panel,P,tree});
  // East Lobby: the flagstaffs are set back along the glazed frontage. The
  // grass island and its low tubular fence sit south of the paved access,
  // leaving the east-west approach to Chenggong Road open.
  const flagBase=0xd2d1c4,aluminium=0xb9c4c3;
  panel(site(229,18),site(229,56),.20,.27,1.21,flagBase);
  for(let v=20;v<=54;v+=4.8){
    const foot=site(229,v);
    beam(P(foot,.28),P(foot,.56),.155,0x8f9a99);
    beam(P(foot,.54),P(foot,7.7),.066,aluminium);
    beam(P(foot,7.7),P(foot,9.1),.046,aluminium);
    // Omit changing flags and their graphics; the regularly spaced masts
    // remain visible from the approach as well as in the return view.
  }
  // South of the drive this island runs along the hall side of the mapped
  // public footway. Anchor both edges to that footway, not to the roof axis:
  // a transverse fence here would cut across the approach from the south.
  const southWalk=[1025.2,257.8],southEnd=[1072.7,395.8];
  const sx=southEnd[0]-southWalk[0],sz=southEnd[1]-southWalk[1],span=Math.hypot(sx,sz);
  const inside=(along,inland)=>[southWalk[0]+(sx*along-sz*inland)/span,southWalk[1]+(sz*along+sx*inland)/span];
  const island=[inside(8,3.2),inside(28,3.2),inside(28,8.5),inside(10,8.5)];
  mesh.quad(...island.map(p=>xyz(p,.145)),0x7d8859);
  const iron=0x566b54;
  for(let k=0;k<island.length;k++){
    const a=island[k],b=island[(k+1)%island.length];
    const spans=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3.7);
    for(let i=0;i<spans;i++){
      const foot=mix(a,b,i/spans);
      beam(P(foot,.14),P(foot,.79),.047,iron);
    }
    for(const h of [.43,.73])beam(P(a,h),P(b,h),.035,iron);
  }
  // Approach from the park, along the mapped walk rather than through the play area.
  const approach=[[765.9,390.1],[768.2,373.5],[772.7,362.5],[778.3,349.9],[787.8,342.8],[795.3,341.4]];
  // Offset both sides of each turn by their shared bisector. Independent
  // rectangles left visible slivers of the placeholder grass at the joins.
  const direction=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return [-dz/len,dx/len];};
  const frames=approach.map((p,i)=>{
    const a=direction(approach[Math.max(0,i-1)],i? p:approach[1]);
    const b=direction(i===approach.length-1?approach[i-1]:p,approach[Math.min(approach.length-1,i+1)]);
    const k=1/(1+a[0]*b[0]+a[1]*b[1]);
    return [(a[0]+b[0])*k,(a[1]+b[1])*k];
  });
  const offset=(i,t)=>[approach[i][0]+t*frames[i][0],approach[i][1]+t*frames[i][1]];
  function parkSurface(left,right,finish,intervals){
    const pos=[],uv=[];let d=0;
    for(let i=1;i<=intervals;i++){
      const a=offset(i-1,left[i-1]),b=offset(i-1,right[i-1]),c=offset(i,left[i]),e=offset(i,right[i]);
      const end=d+Math.hypot(approach[i][0]-approach[i-1][0],approach[i][1]-approach[i-1][1]);
      for(const [p,u,v] of [[a,left[i-1],d],[c,left[i],end],[b,right[i-1],d],[b,right[i-1],d],[c,left[i],end],[e,right[i],end]]){
        pos.push(...xyz(p,.135));uv.push(u,v);
      }
      d=end;
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:finish==='gravel'?0x969991:0xb3b3a9});
    m.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 aggregate;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naggregate=uv;');
      shader.fragmentShader='varying vec2 aggregate;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 cell=floor(aggregate*65.);
        float fleck=fract(sin(dot(cell,vec2(41.31,79.61)))*3571.);
        float fade=smoothstep(.025,.32,gl_FragCoord.w);
        diffuseColor.rgb*=(.93+.07*sin(aggregate.y*.65+cos(aggregate.x*1.2)))*(1.+(fleck-.5)*fade*.64);`);
    };
    group(...approach[0]).add(new THREE.Mesh(g,m));
  }
  parkSurface([-2.1,-2.1,-2.1,-2.6,-4,-6.5],[2.8,2.8,2.8,3.6,6.6,7],'concrete',5);
  parkSurface([2.8,2.8,2.8,3.6],[10.5,10.5,10.5,10.5],'gravel',3);
  for(const p of [[758,383],[756,367],[760,348],[769,336],[787,382],[797,367]])tree(...p,1.19,1.18);
  for(const [x,z] of [[775,383],[782,369]]){
    beam(P([x,z],.12),P([x,z],2.35),.065,0xd98542);
    beam(P([x+2.5,z-.7],.12),P([x+2.5,z-.7],2.35),.065,0x528eb0);
    beam(P([x,z],2.35),P([x+2.5,z-.7],2.35),.067,0x679eb0);
  }
  for(const [x,z] of [[757,372],[768,341]]){
    beam(P([x,z],.12),P([x,z],4.5),.072,0x9a9f98);
    beam(P([x,z],4.5),P([x+.45,z-.16],4.94),.06,0x939a96);
    panel([x+.38,z-.16],[x+1.05,z-.39],4.95,.10,.17,0xaeb6b0);
  }
  mesh.finish();
}

export function whaleHall(ring,{panel,beam,P,mix,slab,group}){
  const mesh=envelope(group,ring[0]),a=ring[0],b=ring[1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
  const inland=p=>(p[0]-a[0])*(-dz)+(p[1]-a[1])*dx;
  const depth=Math.max(...ring.map(inland));
  const number=whaleHalls.indexOf(ring)+1;
  const stepped=number>0&&number<=3;
  const foot=stepped ? .14 : .8;
  const h=p=>foot+(8.6-foot)*(1-THREE.MathUtils.clamp(inland(p)/depth,0,1));
  slab(ring,.12,0xc7c7be);
  if(stepped)steppedWhaleRoof(ring,h,{group,mesh});
  else slab(ring,0,0x748c4c,h);
  for(let j=1;j<ring.length;j++){
    const p=ring[j-1],q=ring[j];
    if(j===1){
      // Inset the tall glass opening into the white harbour-facing frame.
      const l=mix(p,q,.09),r=mix(p,q,.91);
      const inset=x=>[x[0]-dz*.44,x[1]+dx*.44];
      const lower=1.05,upper=7.85;
      for(const [c,d] of [[p,l],[r,q]])mesh.quad(xyz(c,.13),xyz(d,.13),xyz(d,h(d)),xyz(c,h(c)),0xdddcd4);
      for(const [bottom,top] of [[.13,lower],[upper,h(p)]])mesh.quad(xyz(l,bottom),xyz(r,bottom),xyz(r,top),xyz(l,top),0xd6d8d2);
      for(const x of [l,r])mesh.quad(xyz(x,lower),xyz(inset(x),lower),xyz(inset(x),upper),xyz(x,upper),0xabb2ac);
      const g=inset(l),i=inset(r);
      for(let t=0;t<6;t++){
        const c=mix(g,i,t/6),d=mix(g,i,(t+1)/6);
        for(const [bot,top,tint] of [[lower,2.55,0x253540],[2.55,5.35,0x354851],[5.35,upper,0x637888]])
          mesh.quad(xyz(c,bot),xyz(d,bot),xyz(d,top),xyz(c,top),tint);
        beam(P(c,lower),P(c,upper),.042,0xbcc6c4);
      }
      for(const y of [lower,2.55,5.35,upper])panel(g,i,y,.065,.13,0xc1c9c5);
      panel(l,r,.61,.82,.16,0x525451);
      for(const y of [8.99,9.52])panel(p,q,y,.035,.052,0xa0a4a4);
      for(let k=0;k<=9;k++)beam(P(mix(p,q,k/9),8.56),P(mix(p,q,k/9),9.54),.028,0x878e8b);
    }else{
      const planted=stepped&&j>=7;
      mesh.quad(xyz(p,.1),xyz(q,.1),xyz(q,h(q)),xyz(p,h(p)),planted?0x647957:0xc7ccc3);
      // 2026-02: the number faces the south court beside the glazed end.
      // Keep the openings on this side clear of the internal approach.
      if(j===ring.length-1){
        const mat=new THREE.MeshLambertMaterial({color:0xf9f8ed});
        const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
        const ctx=canvas.getContext('2d');
        ctx.font='bold 103px Georgia, serif';ctx.textAlign='center';
        ctx.shadowColor='#343638';ctx.shadowBlur=8;ctx.shadowOffsetY=6;
        ctx.fillStyle='#ffffff';ctx.fillText(String(number).padStart(2,'0'),128,96);
        mat.map=new THREE.CanvasTexture(canvas);mat.map.encoding=THREE.sRGBEncoding;
        mat.alphaTest=.32;mat.addEventListener('dispose',()=>mat.map.dispose());
        const digits=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),mat);
        const along=Math.atan2(p[1]-q[1],p[0]-q[0]);
        digits.position.set(q[0]+1.59*Math.cos(along)-.06*Math.sin(along),1.92,q[1]+1.59*Math.sin(along)+.06*Math.cos(along));
        digits.rotation.y=-along;group(...q).add(digits);
      }
      if(stepped&&(j===5||j===6))continue; // Grass and the low stair entrance meet the east apron.
      beam(P(p,h(p)),P(q,h(q)),.095,0xc5cac4);
      if(Math.hypot(q[0]-p[0],q[1]-p[1])>9){
        for(let n=0;n<8;n++){
          const t=n/8,m=mix(p,q,t);
          if(h(m)>2.6&&n%2===1){const side=mix(p,q,t+.075),y=h(m)*.47;
            // Offset the navy panes clear of the concrete, avoiding coplanar flicker.
            const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
            const win=(t,r)=>xyz([t[0]+.025*(q[1]-p[1])/len,t[1]-.025*(q[0]-p[0])/len],r);
            mesh.quad(win(mix(m,side,.5),y-.43),win(side,y),win(mix(m,side,.5),y+.43),win(m,y),0x243849);}
          beam(P(m,h(m)+.04),P(m,h(m)+.94),.028,0x929b91);
        }
        for(const y of [.53,.96])beam(P(p,h(p)+y),P(q,h(q)+y),.033,0xaeb6af);
      }
    }
  }
  mesh.finish();
}

export function waterfrontBuildings(kit){
  marinaBerths(kit);
  if(hallOutline.some(p=>kit.nearby.has(kit.key(...p))))exhibitionHall(kit);
  for(const ring of whaleHalls)if(kit.nearby.has(kit.key(...ring[0])))whaleHall(ring,kit);
}
