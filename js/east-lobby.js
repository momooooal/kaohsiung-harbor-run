// Chenggong Road facade, looking west. Positive v is the flagstaff (south)
// end. Door bays and ornaments are visual estimates, not access points.
export function eastLobby({ring,roof,site,mesh,group,beam,panel,P,tree}){
  const east=ring.slice(5,16);
  const edge=v=>{
    const i=east.findIndex(p=>p[1]<=v);
    const [u1,v1]=east[i-1], [u2,v2]=east[i];
    return u1+(u2-u1)*(v-v1)/(v2-v1);
  };
  const glass=(v,depth=0)=>site(edge(v)-5.4+depth,v);
  const white=0xf4f3ea,alloy=0xd6d9d7;
  // Aligned to the boulevard. Keep both fork posts off the central doors.
  for(const side of [-1,1]){
    const v=side*7.1,p=glass(v,3.6),fork=P(p,10.65);
    beam(P(p,.09),fork,.79,white);
    beam(P(p,.105),P(p,.31),.83,0xacb4b2);
    for(const r of [-6,0,6]){
      const end=v+r;
      beam(fork,P(glass(end,4.15),roof(end)-.65),r===0 ? .56 : .205,white);
      beam(P(p,10.1),P(glass(end,.45),roof(end)-.87),.15,alloy);
    }
  }
  // Dark recessed vestibules and aluminium returns. Follow the actual
  // footprint joints, including the change in tangent by the doors.
  for(const [mid,width] of [[-38,7],[-4.9,4],[0,5.8],[4.9,4],[18.8,8.2],[32.4,8],[45.8,6.8]]){
    const count=Math.ceil(width/1.1),at=(j,t)=>glass(mid-width/2+j*width/count,t);
    for(let i=0;i<count;i++){
      panel(at(i,.19),at(i+1,.19),1.51,2.82,.13,i%2?0x23383d:0x223237);
      panel(at(i,.34),at(i+1,.34),2.89,.13,.32,alloy);
      panel(at(i,.33),at(i+1,.33),.17,.085,.33,0xb5b8b2);
      const p=at(i+.85,.33);
      beam(P(p,.94),P(p,1.47),.028,alloy);
    }
    for(let j=0;j<=count;j++){
      const p=at(j,.33);
      beam(P(p,.11),P(p,2.95),j>0&&j<count ? .062 : .097,white);
    }
  }
  // Silver lintel above the south doors.
  for(let v=10;v<31;v++)panel(glass(v,.32),glass(v+1,.32),9.86,.74,.48,alloy);

  // Recreate the fixed white lettering, leaving the changing event banner off.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=448;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=ctx.strokeStyle='#fffcf3';ctx.lineWidth=12;ctx.textAlign='center';
  ctx.shadowColor='#14242b';ctx.shadowBlur=6;ctx.shadowOffsetY=9;
  ctx.beginPath();ctx.moveTo(50,166);
  ctx.bezierCurveTo(189,58,270,56,360,120);
  ctx.bezierCurveTo(466,195,630,-71,979,100);ctx.stroke();
  ctx.font='bold 156px "Microsoft JhengHei",sans-serif';ctx.fillText('高雄展覽館',512,313,990);
  ctx.font='62px Arial,sans-serif';ctx.fillText('Kaohsiung Exhibition Center',512,405,980);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshBasicMaterial({map,alphaTest:.35});
  mat.addEventListener('dispose',()=>map.dispose());
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(16,7),mat);
  const a=glass(28),b=glass(44),c=glass(36,.69);
  mark.position.set(c[0],14.4,c[1]);mark.rotation.y=Math.atan2(b[1]-a[1],a[0]-b[0]);
  mark.name='高雄展覽館・東門館名';group(...c).add(mark);

  // The whale rises north of the central doors. Each section is a separate
  // cut fin, with real gaps in the oblique view. No photograph or billboard.
  const origin=edge(-20)+.5;
  const pt=(x,h,d)=>P(site(origin+d,-20-x),h).toArray();
  const plate=(x,h,d,w,thickness,color)=>{
    const verts=[];
    for(let i=0;i<14;i++){
      const t=i*Math.PI/7;
      verts.push(pt(x,h+w*Math.cos(t),d+thickness*Math.sin(t)));
    }
    for(let i=1;i<verts.length-1;i++)mesh.face(verts[0],verts[i],verts[i+1],color);
  };
  // Tapered arcing body, broad at the head and narrowing to the base.
  let spine;
  for(let i=0;i<=46;i++){
    const t=i/46,ang=Math.PI*t;
    const x=1.05+1.56*Math.sin(ang)-6.45*t*t;
    const y=.2+11.2*t;
    const radius=.68+1.64*Math.sin(ang*.94)*Math.sqrt(t)+.54*t;
    const depth=radius*(1-.84*Math.pow(t,12)),width=radius*(1-.87*Math.pow(t,16));
    const tilt=.18-1.14*t;
    const at=(r,d)=>pt(x+r*Math.cos(tilt),y-r*Math.sin(tilt),d);
    const arc=(theta,offset)=>{
      const [x0,y0,z0]=at(width*Math.cos(theta),depth*Math.sin(theta));
      return [x0,y0+offset,z0];
    };
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8,b=(k+1)*Math.PI/8;
      for(const off of [-.047,.047]){
        const [px,py,pz]=at(0,0);
        mesh.face([px,py+off,pz],arc(a,off),arc(b,off),white);
      }
      mesh.quad(arc(a,-.047),arc(a,.047),arc(b,.047),arc(b,-.047),k%4?white:0xe5e4dc);
    }
    if(i%3===0){
      const joint=P(site(origin,-20-x),y);
      if(spine)beam(spine,joint,.18,alloy);
      spine=joint;
    }
  }
  for(const side of [-1,1]){
    let prev;
    for(let i=0;i<24;i++){
      const t=i/23,x=-.3+side*(.6+6.5*t),h=7.95+side*3.45*t-.91*t*t,d=1.05*Math.sin(t*2.5);
      const r=.12+.76*Math.sin(Math.PI*(t+.22)*.78);
      plate(x,h,d,r,r*.44,white);
      const rib=P(site(origin+d,-20-x),h);
      if(prev)beam(prev,rib,.079,white);
      prev=rib;
    }
  }
  for(const [a,b] of [[-29,-25],[-16,-12],[28,54]]){
    for(let v=a;v<b;v+=2){
      panel(glass(v,7.4),glass(v+2,7.4),.275,.39,1.86,0xbdbcb1);
      panel(glass(v,7.4),glass(v+2,7.4),.66,.45,1.54,v%4?0x607440:0x536838);
    }
  }
  for(const v of [32,40,49])tree(...glass(v,7.5),.86,.93);
}
