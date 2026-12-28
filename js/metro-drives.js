import {tread} from './metro-flight.js?v=ride29k';

// Riser, comb and rail joints share a single phase. Reuse the room's box
// and material, with one instance buffer per flight (no per-frame meshes).
export function movingSteps(THREE,group,cube,material){
  const drives=[],obj=new THREE.Object3D();
  function add({at,angle,width,length,height,sign,rail=.912}){
    const count=Math.ceil(length/tread)+2;
    const mesh=new THREE.InstancedMesh(cube,material,count*6);
    mesh.name='Moving stair '+(sign>0?'up':'down');
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(mesh);
    const mid=at(0,length/2,0);
    let last;
    function tick(distance,eye){
      if(last===distance||last!=null&&eye&&Math.hypot(eye.x-mid.x,eye.z-mid.z)>65)return;
      const first=last==null;last=distance;
      let k=0;
      function panel(s,x,y,w,h,d,c){
        const p=at(x,s,y);
        obj.position.set(p.x,p.y,p.z);
        obj.rotation.set(0,angle,0);
        obj.scale.set(w,h,d);obj.updateMatrix();
        mesh.setMatrixAt(k,obj.matrix);
        if(first)mesh.setColorAt(k,new THREE.Color(c).convertSRGBToLinear());
        k++;
      }
      const phase=((sign>0?distance:length-distance)%tread+tread)%tread;
      for(let i=0;i<count;i++){
        const ctr=(i-1)*tread+phase;
        const start=Math.max(0,ctr-tread/2),end=Math.min(length,ctr+tread/2);
        const d=Math.max(.0001,end-start),s=Math.min(length,start+d/2);
        if(end<=start&&!first){
          // Spare slot outside the two comb plates.
          obj.position.set(mid.x,mid.y,mid.z);obj.scale.set(0,0,0);obj.updateMatrix();
          for(let a=0;a<6;a++)mesh.setMatrixAt(k++,obj.matrix);
          continue;
        }
        const h=height(Math.max(0,Math.min(length,ctr)));
        // One full riser, the yellow transverse lip and two longitudinal
        // nosings. Clip the ends to the combs instead of wrapping in view.
        panel(s,0,h-.19,width,.38,d,0x566168);
        panel(start+d*.075,0,h+.003,width,.009,d*.11,0xffcb38);
        for(const side of [-1,1]){
          panel(s,side*(width/2-.027),h+.003,.033,.009,d,0xe7b839);
          panel(s,side*(width/2+.033),height(s)+rail+.041,.088,.018,.024,0x667074);
        }
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(first)mesh.computeBoundingSphere?.();
    }
    tick(0);drives.push(tick);
  }
  return {add,tick(d,eye){for(const step of drives)step(d,eye);}};
}
