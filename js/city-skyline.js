import {guoyanTowers} from '../data/exhibition-quay.js';
import {steelTowerKey,chenggongApartmentHeight} from './chenggong-frontage.js';
import buildings from '../data/distant-buildings.js';
import {siweiProfile} from './siwei-junction.js';
import {tongmengProfile} from './tongmeng-frontage.js';
import {dreamMall,isDreamMallFootprint} from './dream-mall.js?v=lobby7b';
import {sanduoStationFootprint} from './sanduo-station-shell.js';

// World coordinates are shared with street geometry. The mapped upper parts
// of the 85 Sky Tower remain visible close up; its base is in the street layer.
export function citySkyline(scene,route,harbor=false){
  const tiles=new Map(),size=240;
  const mall=dreamMall(scene,route);
  const extent=new THREE.Box3().setFromPoints(route).expandByScalar(1300);
  for(const [mappedHeight,ring,base=0,pointed=false] of buildings){
    if(siweiProfile(ring)||tongmengProfile(ring)||isDreamMallFootprint(ring)||ring[0].join()===sanduoStationFootprint)continue;
    const height=chenggongApartmentHeight(ring[0])??mappedHeight;
    const steel=ring[0].join()===steelTowerKey;
    const paired=guoyanTowers.has(ring[0].join());
    const n=ring.length,x=ring.reduce((v,p)=>v+p[0],0)/n,z=ring.reduce((v,p)=>v+p[1],0)/n;
    if(x<extent.min.x||x>extent.max.x||z<extent.min.z||z>extent.max.z)continue;
    // Keep the mapped podium in the same far tile as its stepped towers.
    // Only the podium has a near duplicate in the street layer.
    const podium=harbor&&height===50&&ring[0][0]===1100&&ring[0][1]===-122;
    const tall=podium||(harbor&&base>0&&x>970&&x<1095&&z>-270&&z<-95);
    const key=tall?'sky85':Math.floor(x/size)+','+Math.floor(z/size);
    if(!tiles.has(key))tiles.set(key,{pos:[],uv:[],tint:[],detail:[]});
    const t=tiles.get(key),warm=Math.abs(Math.sin(x+z));
    function tri(a,b,c,side,roof){
      for(const p of [a,b,c]){
        t.pos.push(...p);t.uv.push(side[0]*p[0]+side[1]*p[2],p[1]);
        t.detail.push(podium?5:tall?4:steel?3:paired?2:base>0?1:0,roof?1:0);
        const light=roof?1:.79+.17*side[0]-.10*side[1];
        const rgb=base?[.24,.37,.38]:[.54+.11*warm,.55+.036*warm,.55-.05*warm];
        t.tint.push(...rgb.map(v=>v*light));
      }
    }
    for(let i=0;i<n;i++){
      const a=ring[i],b=ring[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      if(len<.05)continue;
      const at=(p,h)=>[p[0],h,p[1]],side=[dx/len,dz/len];
      if(pointed)tri(at(a,base),at(b,base),[x,height,z],side,true);
      else{tri(at(a,base),at(b,base),at(b,height),side,false);tri(at(a,base),at(b,height),at(a,height),side,false);}
    }
    if(!pointed)for(const ids of THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[])){
      const [a,b,c]=ids.map(i=>[ring[i][0],height,ring[i][1]]);tri(a,b,c,[1,0],true);
    }
  }
  const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:`
    attribute vec3 tint;attribute vec2 detail;varying vec3 tone,world;varying vec2 facade,kind;
    void main(){tone=tint;kind=detail;facade=uv;world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    varying vec3 tone,world;varying vec2 facade,kind;
    void main(){
      float d=length(world.xz-cameraPosition.xz);
      if((kind.x<.5 || kind.x>4.5) && d<247.)discard;
      if(kind.x>2.5 && kind.x<3.5 && d<335.)discard;
      bool skyline=kind.x>3.5;
      float fade=skyline?smoothstep(1990.,2270.,d):smoothstep(1120.,1480.,d);if(fade>.998)discard;
      vec2 cell=fract(facade/vec2(3.5,3.5));
      float panes=step(.12,cell.x)*step(cell.x,.87)*step(.19,cell.y)*step(cell.y,.85)*(1.-kind.y);
      float quality=1.-smoothstep(170.,750.,d);
      vec3 surface=tone*(1.-panes*(.10+.21*quality));
      vec3 haze=vec3(.73,.79,.80);surface=mix(surface,haze,.14+.49*smoothstep(100.,1250.,d)+fade*.36);
      if(skyline){
        float spandrel=step(.77,cell.y);
        vec3 glass=mix(vec3(.19,.28,.32),vec3(.41,.49,.51),spandrel*.33+panes*.25);
        surface=mix(glass,haze,.14+.34*smoothstep(200.,1840.,d)+fade*.52);
      }else if(kind.x>2.5){
        vec2 diamonds=abs(fract((facade.x+vec2(facade.y,-facade.y)*.61)/4.8+.5)-.5);
        vec3 glaze=mix(vec3(.24,.34,.39),vec3(.65,.69,.69),1.-smoothstep(.02,.07,min(diamonds.x,diamonds.y)));
        surface=mix(glaze,haze,.35+.55*smoothstep(335.,1300.,d));
      }else if(kind.x>1.5){
        // Forty-one storeys with pale slab edges and darker window bays.
        vec2 bay=fract(facade/vec2(2.9,173./41.));
        float band=smoothstep(.74,.83,bay.y);
        float pier=1.-smoothstep(.025,.10,abs(bay.x-.5));
        vec3 glazing=mix(vec3(.23,.31,.34),vec3(.41,.49,.51),.5+.5*sin(facade.x*.27));
        glazing=mix(glazing,vec3(.61,.63,.60),max(band,pier*.62));
        surface=mix(glazing,haze,.20+.47*smoothstep(260.,1360.,d));
        if(kind.y>.5)surface=mix(surface,haze,.32);
      }
      gl_FragColor=vec4(surface,1.);
    }`});
  const meshes=[];
  for(const [id,tile] of tiles){
    const geo=new THREE.BufferGeometry();
    for(const [name,data,count] of [['position',tile.pos,3],['tint',tile.tint,3],['uv',tile.uv,2],['detail',tile.detail,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,count));
    geo.computeBoundingBox();
    const mesh=new THREE.Mesh(geo,material);scene.add(mesh);meshes.push([mesh,id==='sky85'?2300:1520]);
  }
  tiles.clear();
  return {update(p){mall?.update(p);for(const [mesh,limit] of meshes)mesh.visible=mesh.geometry.boundingBox.distanceToPoint(p)<limit+(mesh.visible?60:0);},
    dispose(){mall?.dispose();for(const [mesh] of meshes){scene.remove(mesh);mesh.geometry.dispose();}material.dispose();}};
}
