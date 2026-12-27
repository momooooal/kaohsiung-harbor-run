import {concourseLevel as B1,exitOneLocal,stairPoint,stairProfile,stationWorld,treadHeight} from '../data/r6-public-walk.js';

const colours={
  tile:0xc6c5c1,grout:0x929491,graphite:0x555858,cream:0xf1eee6,
  steel:0xa5aaa9,rail:0x758381,black:0x393b3b,yellow:0xe0bc54,glass:0xabc2ba
};

// The model uses approximate dimensions in the public walking coordinate
// system. It contains the concourse frontage and stops at the WC vestibule.
export function createR6StationScene(scene){
  const group=new THREE.Group(),start=stationWorld(0,0),end=stationWorld(1,0);
  group.name='凱旋站公共通道';
  group.position.set(start.x,0,start.z);
  group.rotation.y=-Math.atan2(end.z-start.z,end.x-start.x);
  const oldStairs=[];
  scene.traverse(object=>{
    if(object.userData.r6PreviewStairs){
      oldStairs.push([object,object.visible]);object.visible=false;
    }
  });
  scene.add(group);
  const cube=new THREE.BoxGeometry(),round=new THREE.CylinderGeometry(1,1,1,8);
  const solid=new THREE.MeshLambertMaterial({color:0xffffff});
  const luminous=new THREE.MeshBasicMaterial({color:0xffffff});
  const batches=new Map(),cameraObstacles=[],signMaterials=new Map();
  const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
  function record(geometry,colour,block,lit,matrix){
    const key=geometry.uuid+Number(block)+Number(lit);
    let set=batches.get(key);
    if(!set){set={geometry,block,lit,instances:[]};batches.set(key,set);}
    if(!matrix)dummy.updateMatrix();
    set.instances.push([(matrix??dummy.matrix).clone(),colour]);
  }
  // s is longitudinal, r is lateral, y is the elevation of the centre.
  function box(s,r,y,length,width,height,colour,block=false,slope=0,lit=false){
    dummy.position.set(s,y,r);dummy.rotation.set(0,0,slope);
    dummy.scale.set(length,height,width);record(cube,colour,block,lit);
  }
  function rod(a,b,radius,colour,block=false){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b);
    dummy.position.copy(p).lerp(q,.5);
    dummy.quaternion.setFromUnitVectors(up,q.clone().sub(p).normalize());
    dummy.scale.set(radius,q.distanceTo(p),radius);record(round,colour,block,false);
  }
  function sign(s,r,y,width,height,heading,text,kind='direction'){
    const key=kind+'|'+text;
    let material=signMaterials.get(key);
    if(!material){
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
      const c=canvas.getContext('2d');
      c.fillStyle={direction:'#20282b',place:'#e6e6de',map:'#dee4df',wc:'#e8ebeb'}[kind];
      c.fillRect(0,0,canvas.width,canvas.height);
      c.fillStyle=kind==='direction'?'#f6e79a':kind==='wc'?'#215a88':'#214348';
      c.textAlign='center';c.textBaseline='middle';
      c.font='bold 76px "Microsoft JhengHei",sans-serif';
      c.fillText(text,384,74,728);
      const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
      material=new THREE.MeshBasicMaterial({map});signMaterials.set(key,material);
    }
    const m=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
    m.position.set(s,y,r);m.rotation.y=heading;group.add(m);
  }
  function floor(s0,s1,r0,r1,ink=colours.tile){
    const s=(s0+s1)/2,r=(r0+r1)/2,width=r1-r0,len=s1-s0;
    box(s,r,B1-.15,len,width,.30,ink);
    for(let x=s0+.6;x<s1-.05;x+=.60)box(x,r,B1+.002,.012,width,.004,colours.grout);
    for(let z=r0+.6;z<r1-.05;z+=.60)box(s,z,B1+.002,len,.012,.004,colours.grout);
  }
  function wall(s0,s1,r){
    const s=(s0+s1)/2,len=s1-s0;
    box(s,r,B1+1.69,len,.18,3.38,colours.cream,true);
    box(s,r,B1+.35,len+.012,.205,.70,colours.graphite);
    for(let x=s0+1.2;x<s1-.03;x+=1.2)box(x,r,B1+1.96,.012,.19,2.52,0xc9c9c0);
  }
  function endWall(s,r0,r1){
    box(s,(r0+r1)/2,B1+1.69,.19,r1-r0,3.38,colours.cream,true);
    box(s,(r0+r1)/2,B1+.35,.205,r1-r0+.012,.70,colours.graphite);
  }
  function ceiling(s0,s1,r0,r1){
    const s=(s0+s1)/2,r=(r0+r1)/2,width=r1-r0,len=s1-s0;
    box(s,r,B1+3.47,len,width,.18,0xd0d0c8,true);
    for(let x=s0+.76;x<s1-.07;x+=.76)box(x,r,B1+3.37,.019,width,.02,0x989b95);
    for(let z=r0+1.4;z<=r1-.7;z+=3.1)
      for(let x=s0+1.85;x<s1-1;x+=3.7)box(x,z,B1+3.35,1.02,.19,.045,0xfffae9,false,0,true);
  }
  function windowDisplay(s,r,face,scheme){
    const base=r+face*.15;
    box(s,r,B1+1.24,1.24,.65,2.48,scheme,true);
    box(s,base+face*.205,B1+1.62,.98,.024,1.04,0xecede0);
    box(s,base+face*.21,B1+.58,.53,.03,.24,0x535759);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      box(s-.37+i*.239,base+face*.233,B1+1.33+j*.31,.104,.08,.208,[0xa88d67,0x7e9775,0xc3a88c,0x8da3ac][(i+j)%4]);
    }
  }
  function tileMotif(s,r){
    for(const [x,z] of [[0,0],[.6,0],[1.2,0],[.6,.6],[.6,-.6],[1.8,.6],[1.8,-.6]]){
      box(s+x,r+z,B1+.008,.57,.57,.008,0xa7a8a4);
    }
  }
  // Reuse the above-ground roofs and street signs. While this walk is active
  // the short blind stairs of the outdoor preview are replaced with these.
  for(const number of [3,1]){
    const knots=stairProfile(number),side=number===3?1:-1;
    const at=(s,r)=>stairPoint(number,s,r);
    function stepBox(s,r,y,l,w,h,col,block=false,slope=0,lit=false){
      const p=at(s,r);box(p.s,p.r,y,l,w,h,col,block,slope*side,lit);
    }
    function handrail(s0,s1,r,y0,y1,thick=.048){
      const p=at(s0,r),q=at(s1,r);rod([p.s,y0,p.r],[q.s,y1,q.r],thick,colours.steel,true);
    }
    function wellPanel(a,b,r,width,height,centreAbove,ink,block=false){
      // Shear the longitudinal axis only. Rotating a tall solid would tilt its
      // end cap and open triangular holes at each flat landing.
      const mid=at((a.s+b.s)/2,r),m=new THREE.Matrix4().makeScale(b.s-a.s,height,width);
      m.elements[1]=side*(b.y-a.y);m.setPosition(mid.s,(a.y+b.y)/2+centreAbove,mid.r);
      record(cube,ink,block,false,m);
    }
    const stairLeft=-.74,stairRight=3.72,escalatorLeft=-3.72;
    for(let i=1;i<knots.length;i++){
      const a=knots[i-1],b=knots[i],ds=b.s-a.s,dy=b.y-a.y;
      const steps=b.steps||1,span=ds/steps,apron=i<=2;
      const left=apron?escalatorLeft:stairLeft;
      for(let j=0;j<steps;j++){
        const s=a.s+(j+.5)*span,y=treadHeight(a,b,(j+.5)/steps);
        stepBox(s,(left+stairRight)/2,y-.11,span+.001,stairRight-left,.22,0xb9b9b4);
        if(b.steps){
          const nose=dy>0?-1:1;
          stepBox(s+nose*span*.37,(left+stairRight)/2,y+.003,.032,stairRight-left-.06,.008,
            j===0||j===steps-1?colours.yellow:0x848581);
        }
      }
      if(!apron){
        const angle=Math.atan2(dy,ds);
        for(const r of [escalatorLeft,stairRight+.12]){
          wellPanel(a,b,r,.18,3.8,1.55,colours.cream,true);
          wellPanel(a,b,r,.209,.73,.36,colours.graphite);
        }
        for(const r of [stairLeft+.11,1.75,stairRight-.12]){
          handrail(a.s,b.s,r,a.y+.94,b.y+.94);
          const n=Math.ceil(ds/1.40);
          for(let j=0;j<n;j++){
            const t=(j+.5)/n,p=at(a.s+ds*t,r),y=a.y+dy*t;
            rod([p.s,y,p.r],[p.s,y+.94,p.r],.033,colours.steel,true);
          }
        }
        if(i>=4){
          wellPanel(a,b,0,7.78,.16,3.33,0xcacbc6,true);
          for(const r of [-2.3,.1,2.35]){
            for(let s=a.s+.68;s<b.s-.18;s+=1.55){
              const t=(s-a.s)/ds;
              stepBox(s,r,a.y+dy*t+3.205,.18,.18,.035,0xfffbed,false,angle,true);
            }
          }
        }
        if(!b.steps){
          for(let s=a.s+.20;s<b.s-.12;s+=.12)for(let r=stairLeft+.10;r<stairRight-.10;r+=.17)
            stepBox(s,r,a.y+.008,.034,.034,.018,0x82847d);
        }
      }
    }
    // The escalators run beside the pedestrian landings without flattening
    // between flights. Exit 3 has one up escalator; exit 1 has a pair.
    const top=knots[2],bottom=knots.at(-1),ds=bottom.s-top.s,dy=bottom.y-top.y;
    const rails=[escalatorLeft+.15,stairLeft-.11];
    if(number===1)rails.splice(1,0,(escalatorLeft+stairLeft)/2);
    for(const r of rails){
      wellPanel(top,bottom,r,.16,.86,.44,0xa3ada8,true);
      const a=at(top.s,r),b=at(bottom.s,r);
      rod([a.s,top.y+.92,a.r],[b.s,bottom.y+.92,b.r],.070,colours.black,true);
    }
    const count=Math.ceil(ds/.39);
    for(let lane=1;lane<rails.length;lane++){
      const r=(rails[lane-1]+rails[lane])/2,width=rails[lane]-rails[lane-1]-.13;
      for(let i=0;i<count;i++){
        const ratio=(i+.5)/count,s=top.s+ds*ratio,y=top.y+dy*ratio;
        stepBox(s,r,y-.095,ds/count+.002,width,.19,0x777c79);
        stepBox(s+ds/count*.42,r,y+.003,.021,width,.008,0xc4b969);
      }
    }
  }
  const stairFoot=stairProfile(3).at(-1).s;
  const oneFoot=exitOneLocal.s-stairProfile(1).at(-1).s;
  floor(stairFoot,75,-3.75,3.82);
  ceiling(stairFoot,75,-3.75,3.82);wall(stairFoot,143,3.82);wall(stairFoot,75,-3.75);
  for(let s=27;s<70;s+=10.5)tileMotif(s,.25);
  for(const [s,ink] of [[40,0xa84340],[42,0xe2dfd5],[56,0xb5c0a5]])windowDisplay(s,-3.32,1,ink);
  sign(28,3.70,B1+1.95,3.15,.87,Math.PI,'站內導覽圖','map');
  sign(60,3.70,B1+1.95,2.85,.80,Math.PI,'往穿堂層','map');
  floor(75,99,-10.5,3.82);
  floor(99,106,-10.5,-6.5);floor(99,106,-3.15,3.82);
  floor(106,151.9,-10.5,3.82);ceiling(75,151.9,-10.5,3.82);
  // Publicly visible upper portion beyond the glass. Platform floors and
  // other spaces beyond the passenger walk are outside the model.
  for(let i=0;i<20;i++){
    const s=99+(i+.5)*.35,top=B1-i*.15;
    box(s,-4.825,top-.10,.351,3.35,.20,0x959a97);
  }
  for(const r of [-6.5,-3.15]){
    box(102.5,r,B1+.37,7,.19,.74,colours.glass,true);
    rod([99,B1+.92,r],[106,B1+.92,r],.05,colours.steel,true);
    rod([99,B1+.87,r],[106,B1-2.01,r],.055,colours.black);
  }
  wall(75,151.9,-10.5);endWall(75,-10.5,-3.75);endWall(151.9,-10.5,3.82);
  for(let s=84;s<139;s+=11.4)tileMotif(s,1.9);
  // The transparent separator is the boundary of the playable public passage.
  const glass=new THREE.MeshPhongMaterial({color:0xaac6bf,transparent:true,opacity:.31,side:THREE.DoubleSide,depthWrite:false});
  const railing=new THREE.Mesh(new THREE.BoxGeometry(54,.74,.05),glass);
  railing.position.set(113,B1+.56,.30);group.add(railing);
  for(let s=86;s<=140;s+=2.16)rod([s,B1,.30],[s,B1+.99,.30],.055,colours.rail,true);
  rod([86,B1+.97,.30],[140,B1+.97,.30],.064,colours.steel,true);
  for(const s of [81,137]){
    for(let r=-8.8;r<=-1.8;r+=1.4){
      box(s,r,B1+.46,1.28,.49,.92,colours.steel,true);
      box(s,r,B1+.955,.72,.42,.08,0x893649);
    }
  }
  for(let s=81;s<144;s+=12){
    box(s,-8.7,B1+1.67,.66,.66,3.34,0xd0cfc7,true);
    box(s,-8.7,B1+.37,.69,.69,.74,colours.graphite);
  }
  for(const s of [95,109,123]){
    const c=s===109?0x7fa5ab:s===95?0xc6b59b:0x97b3a5;
    box(s,3.68,B1+1.76,6.9,.12,1.45,c);
    box(s,3.608,B1+1.28,6.82,.035,.29,0x647b78);
    for(let i=0;i<5;i++)box(s-2.8+i*1.22,3.602,B1+1.54,.44,.04,.42,[0x8ea99c,0xa07d76,0x969a94,0xb2b09e,0xc7997a][i]);
  }
  box(129.4,3.12,B1+.47,2.05,.52,.16,0x65808a,true);
  for(const s of [128.6,130.2])box(s,3.15,B1+.24,.07,.32,.48,colours.steel);
  for(const s of [73,107,136]){
    sign(s,1.65,B1+2.67,3.38,.51,-Math.PI/2,'↑ 廁所　出口 1、2');
    sign(s+.032,1.65,B1+2.67,3.38,.51,Math.PI/2,'↑  出口 3');
  }
  // The public lobby turns right across the opening; no way through the
  // paid-area model is generated. Exit 1 shares this lobby with the WC.
  const rOne=exitOneLocal.r;
  floor(139.5,oneFoot,3.82,rOne+5.15);ceiling(139.5,oneFoot,3.82,rOne+5.15);
  wall(139.5,oneFoot,rOne+5.15);endWall(139.5,3.82,12.08);endWall(139.5,15.30,rOne+5.15);
  wall(151.9,oneFoot,3.82);endWall(oneFoot,3.82,rOne-3.73);
  endWall(oneFoot,rOne+3.73,rOne+5.15);
  tileMotif(148.2,7);tileMotif(152.1,14.6);
  sign(147,3.6,B1+2.68,2.6,.51,-Math.PI/2,'廁所  →');
  sign(149.0,9.8,B1+2.65,3.0,.50,Math.PI,'← 廁所　出口 1 →');
  sign(oneFoot-.23,rOne,B1+2.68,3.25,.51,-Math.PI/2,'↑  出口 1　地面');
  r6PublicFoyer({box,rod,wall,endWall,ceiling,floor,group,signMaterials,B1});
  const elevatorR=rOne-4.5;
  box(161,elevatorR,B1+1.18,1.92,.20,2.36,colours.steel,true);
  box(161,elevatorR+.11,B1+1.12,.032,.02,2.22,colours.graphite);
  sign(161,elevatorR+.13,B1+2.57,2.0,.39,0,'1 號出口電梯','place');
  for(const {geometry,block,lit,instances} of batches.values()){
    const mesh=new THREE.InstancedMesh(geometry,lit?luminous:solid,instances.length);
    for(const [i,[matrix,ink]] of instances.entries()){
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new THREE.Color(ink).convertSRGBToLinear());
    }
    mesh.frustumCulled=false;group.add(mesh);
    if(block)cameraObstacles.push(mesh);
  }
  group.updateMatrixWorld(true);
  return {group,cameraObstacles,dispose(){
    group.parent?.remove(group);
    for(const [object,visible] of oldStairs)object.visible=visible;
    for(const mesh of group.children){
      if(mesh.isInstancedMesh)mesh.dispose?.();
      else mesh.geometry?.dispose();
    }
    for(const material of signMaterials.values()){material.map.dispose();material.dispose();}
    glass.dispose();solid.dispose();luminous.dispose();round.dispose();cube.dispose();
  }};
}

// The original filmed vestibule is shared by the two-exit walk and the
// multi-exit station. Each supplies its own floor datum and mesh batch.
export function r6PublicFoyer({box,rod,wall,endWall,ceiling,floor,group,signMaterials,B1}){
  // The last seconds reveal three different planes. The blue male icon is
  // on the visitor's right and the pink female icon on the recessed left.
  // The frontal opening is left unlabelled. Only shallow doorway returns
  // and lit thresholds visible from the public forecourt are represented.
  const darkStone=0x606263,trim=0x343635,warm=0xe9dfbf;
  box(140.3,13.69,B1+.011,4.30,3.28,.025,darkStone);
  box(142.52,13.69,B1+.013,.17,3.29,.027,0x424447);
  floor(137.75,139.5,12.08,15.30,darkStone);
  ceiling(137.75,139.5,12.08,15.30);
  function reveal(side,s,r,w){
    const across=side===0,intoR=side===1?-1:1;
    const place=(along,back,y,length,depth,height,colour,blocking=false)=>{
      if(across)box(s-back,r+along,y,depth,length,height,colour,blocking);
      else box(s+along,r+intoR*back,y,length,depth,height,colour,blocking);
    };
    for(const i of [-1,1]){
      place(i*(w/2+.065),0,B1+1.14,.13,.16,2.28,trim,true);
      place(i*(w/2-.035),.33,B1+1.1,.07,.61,2.20,0xc4b99e,true);
    }
    place(0,0,B1+2.28,w+.26,.16,.17,trim);
    place(0,.33,B1+.011,w,.66,.025,warm);
    place(0,.62,B1+1.08,w,.10,2.16,warm,true);
    place(0,.54,B1+.13,w,.05,.26,0xb3ad97);
    place(0,.34,B1+2.19,w,.63,.06,0xfff3c8);
    place(0,.32,B1+2.13,.47,.13,.022,0xffffe0);
  }
  // Back wall looking into the recess, plus its door header.
  endWall(138.5,12.08,12.59);endWall(138.5,13.78,15.30);
  box(138.5,13.185,B1+2.82,.19,1.19,1.12,colours.cream,true);
  reveal(0,138.58,13.185,.98);
  for(const [r,side] of [[12.08,1],[15.30,-1]]){
    wall(138.5,139.53,r);wall(140.80,side===1?142.35:141.65,r);
    box(140.165,r,B1+2.82,1.27,.18,1.12,colours.cream,true);
    reveal(side,140.165,r,1.06);
  }
  // Flat pictograms are painted on opposite inner faces, as seen at 03:39.
  function personSign(s,r,toward,female){
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=208;
    const c=canvas.getContext('2d'),ink=female?'#ad4e87':'#326fa3';
    c.fillStyle=ink;c.strokeStyle=ink;c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.arc(64,21,15,0,Math.PI*2);c.fill();
    const stroke=(points,width)=>{
      c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.stroke();
    };
    stroke([[34,109],[40,55],[49,48],[79,48],[88,55],[94,109]],12);
    c.fillRect(46,46,36,66);
    stroke([[51,99],[51,191]],15);stroke([[77,99],[77,191]],15);
    if(female){c.beginPath();c.moveTo(48,72);c.lineTo(26,138);c.lineTo(103,138);c.lineTo(80,72);c.fill();}
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    signMaterials.set('wc-person-'+toward,material);
    const decal=new THREE.Mesh(new THREE.PlaneGeometry(.56,.91),material);
    decal.position.set(s,B1+1.57,r+toward*.121);decal.rotation.y=toward===1?0:Math.PI;group.add(decal);
  }
  personSign(141.64,12.08,1,false);personSign(141.14,15.30,-1,true);
  // The return wall hides the left-hand doorway until the visitor reaches
  // the threshold. The two metal bins and the red cabinet face the lobby.
  endWall(141.65,15.30,17.55);endWall(142.35,10.48,12.08);
  box(141.89,16.36,B1+1.07,.68,.68,2.14,0xb34137,true);
  box(142.24,16.36,B1+1.51,.035,.57,.75,0xe2c996);
  for(const r of [15.43,15.82]){
    const s=141.94;
    rod([s,B1+.023,r],[s,B1+.73,r],.167,colours.steel,true);
    rod([s,B1+.73,r],[s,B1+.742,r],.131,0x333738);
    box(s+.157,r,B1+.40,.018,.18,.24,0xe9e6df);
    box(s+.168,r,B1+.45,.018,.15,.060,r<15.8?0x537261:0x934942);
  }
}
