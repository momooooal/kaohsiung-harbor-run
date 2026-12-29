// Only break ties on the same physical plane. Surveyed local finishes take
// precedence over generic street strips, paint over both. Moving all paint
// toward the camera would expose lane lines through ramps and bridge decks.
const priority={road:0,grass:1,path:2,slabs:3,brick:4,gravel:4,grassBlock:4,
  paintedWalk:6,binhaiPaint:6,parkCurbRed:7,yellow:8,line:9};
const rank=type=>priority[type]??5;
const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);

// Subtract a triangle from a convex polygon. At each edge the outside
// fragment is finished. Only the inside can meet the two remaining edges.
function subtract(poly,clip,out){
  const start=out.length;
  let inside=poly;
  for(let i=0;i<3;i++){
    const a=clip[i],b=clip[(i+1)%3],outside=[],next=[];
    let p=inside.at(-1),d=side(a,b,p);
    for(const q of inside){
      const e=side(a,b,q);
      if(d*e<0){
        const t=d/(d-e),cut=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
        next.push(cut);outside.push(cut);
      }
      if(e>=0)next.push(q);
      if(e<=0)outside.push(q);
      p=q;d=e;
    }
    // Preserve the original triangulation for disjoint or touching faces.
    if(next.length<3){out.length=start;out.push(poly);return;}
    if(outside.length>=3)out.push(outside);
    inside=next;
  }
}

// Run once before uploading the buffers. A 24 m grid finds neighbours even
// when the two source polygons were assigned to different draw batches.
export function trimGroundOverlaps(batches){
  const sorted=Array.from(batches).sort((a,b)=>rank(b.type)-rank(a.type)||(a.type>b.type?1:a.type<b.type?-1:0));
  // Most faces (notably the numerous zebra bars) have no competing
  // material at their level. Don't index them or rebuild their buffers.
  const levels=new Map(),first=new Map();
  for(const {type,pos} of sorted)for(let i=1;i<pos.length;i+=9){
    const y=Math.fround(pos[i]);
    if(!first.has(y))first.set(y,type);
    else if(first.get(y)!==type&&!levels.has(y))levels.set(y,new Map());
  }
  for(const batch of sorted){
    const {pos,type}=batch;
    let result=null,start=0;
    for(let i=0;i<pos.length;i+=9){
      const y=Math.fround(pos[i+1]),grid=levels.get(y);
      if(!grid||y!==Math.fround(pos[i+4])||y!==Math.fround(pos[i+7]))continue;
      const left=Math.min(pos[i],pos[i+3],pos[i+6]),right=Math.max(pos[i],pos[i+3],pos[i+6]);
      const top=Math.min(pos[i+2],pos[i+5],pos[i+8]),bottom=Math.max(pos[i+2],pos[i+5],pos[i+8]);
      const face={type,left,right,top,bottom,pos,i,last:null};
      let pieces;
      for(let x=Math.floor(left/24);x<=Math.floor(right/24);x++)for(let z=Math.floor(top/24);z<=Math.floor(bottom/24);z++){
        const key=x*65536+z;
        if(!grid.has(key))grid.set(key,[]);
        const bucket=grid.get(key);
        for(const other of bucket){
          if(other.type===type||other.last===face||other.right<=left||other.left>=right||other.bottom<=top||other.top>=bottom)continue;
          other.last=face;
          const clip=triangle(other),area=side(...clip);
          if(Math.abs(area)<1e-10)continue;
          if(area<0)clip.reverse();
          pieces??=[triangle(face)];
          const fragments=[];
          for(const p of pieces)subtract(p,clip,fragments);
          pieces=fragments;
          if(!pieces.length)break;
        }
        bucket.push(face);
      }
      if(!pieces)continue;
      result??=[];
      for(let j=start;j<i;j++)result.push(pos[j]);
      start=i+9;
      for(const poly of pieces)for(let j=2;j<poly.length;j++){
        const p=poly[0],q=poly[j-1],r=poly[j];
        if(Math.abs(side(p,q,r))>1e-10)result.push(p[0],y,p[1],q[0],y,q[1],r[0],y,r[1]);
      }
    }
    if(result){
      for(let j=start;j<pos.length;j++)result.push(pos[j]);
      batch.pos=result;
    }
  }
}

function triangle({pos,i}){
  return [[pos[i],pos[i+2]],[pos[i+3],pos[i+5]],[pos[i+6],pos[i+8]]];
}
