// West footway south of Shennong. The planting pits and parking are on
// the curb side of BOTH recorded passes. Not a change to the GPX.
export const shennongTrees=[[1326.94,-5280,1.28],[1327.66,-5267,1.06],[1329.31,-5242,1.24]];
const curb=(s,r=0)=>[1327.1+.0574*s-r,-5297+s+.0574*r];

export function shennongFront({slab,post,bar,panel,text,tree,steel,silver,chalk,basalt}){
  const leaf=0x64764a, sand=0xbdb9ab;
  const edge=(a,b,r,y,h,w,c)=>panel(curb(a,r),curb(b,r),y,h,w,c);
  // Recessed bicycle stands, interrupting the row at the tree pits.
  // Do not reproduce parked vehicles, temporary hoarding or scaffolding.
  for(const [x,z,k] of shennongTrees){
    const p=[x,z];
    panel([x-.054,z-.95],[x+.054,z+.95],.095,.016,1.61,0x816f54);
    for(const s of [-1,1]){
      panel([x-.054+s*.815,z-.98],[x+.054+s*.815,z+.98],.111,.064,.075,sand);
      bar(p,1.71,[x+s*.53,z+.35*s],3.08,.071*k,0x786146);
    }
    post(p,.09,2.85,.141*k,0x685446);
    tree(x,z,k,1.11,2.22,.5,true);
  }
  for(const [a,b] of [[.9,15.6],[18.45,28.75],[31.65,37.25]]){
    edge(a,b,1.25,.09,.015,2.06,0x949386);
    edge(a,b,1.98,.18,.073,.064,steel);
    for(let t=a+.57;t<b-.28;t+=1.05){
      for(const i of [0,.15]){
        const q=curb(t+i,1.98);
        post(q,.097,.58,.021,silver);
        bar(q,.58,curb(t+i,1.41),.14,.021,silver);
      }
    }
  }
  // Low island and signal on the SW side of the Shennong intersection.
  edge(-4.43,.24,1.33,.18,.27,2.32,sand);
  edge(-4.35,.16,1.33,.345,.186,2.21,leaf);
  edge(-3.22,-2.36,1.42,.97,1.38,.56,0x9da599);
  const stem=curb(-1.13,1.04),end=curb(-1.13,-5.5);
  post(stem,.12,8.03,.095,steel);
  bar(stem,6.39,end,6.39,.071,steel);
  bar(stem,7.86,end,6.39,.034,steel);
  bar(stem,7.93,curb(-1.13,-2.2),9.26,.074,steel);
  panel(curb(-1.13,-3.04),curb(-1.13,-1.87),9.31,.16,.4,chalk);
  const board=r=>curb(-1.29,r);
  panel(board(-4.76),board(.45),5.63,1.55,.18,steel);
  panel(board(-3.98),board(-2),5.99,.56,.4,basalt);
  text(curb(-1.41,-4.38),curb(-1.41,-.85),5.29,.59,'神農路  ▶','#295a47','#ffffff');
  for(const k of [-3.53,-2.99,-2.45])
    bar(curb(-1.51,k),5.99,curb(-1.36,k),5.99,.163,0x362f2b);
  for(const d of [2.1,3.9,5.66])post(curb(-4.16,d),.08,.77,.14,0xa8a598);

  // West of the pavement: January street views show the structural bays
  // and setback. The September photograph confirms bands of white spandrels
  // wrapping onto the short side. Dimensions are approximate, no shop entries.
  const tower=(u,v)=>[1298.4+.062*v-u,-5280.5+v+.062*u];
  const ring=[tower(0,0),tower(0,48),tower(52,48),tower(52,0),tower(0,0)];
  const paint=0xd5d8d8;
  function frame(a,b,base,roof,bays,show){
    const at=s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s];
    panel(a,b,(base+roof)/2,roof-base,.52,show?0x475a68:0x526572);
    for(let t=0;t<=bays;t++)panel(at(t/bays),at(t/bays+.005),(base+roof)/2,roof-base,.98,steel);
    if(show){
      for(let y=base+4.84;y<roof;y+=4.84)panel(a,b,y,1.01,1.27,0xb1b2ab);
    }
    panel(a,b,roof,.81,1.16,paint);
  }
  for(let j=1;j<ring.length;j++){
    const a=ring[j-1],b=ring[j];
    frame(a,b,0,38.72,8,true);
    frame(a,b,38.72,230.16,14,false);
    for(let i=1;i<39;i++){
      const t=i%10===0;
      // The eastern face has a recessed structural strip, unlike the
      // broad horizontal bands on the south and north faces.
      panel(j===1?tower(0,28.5):a,b,38.72+i*4.88,t?2.26:1.44,1.07,t?0x9facb4:paint);
      if(j===1)panel(a,tower(0,17.5),38.72+i*4.88,.59,1.08,0x899294);
    }
    panel(a,b,232.5,4.8,.97,steel);
  }
  slab(ring,234.9,steel);
  // The narrow vertical bands face Bo'ai, to the north of the glass bays.
  panel(tower(-.64,17.5),tower(-.64,28.5),131.8,194,.76,0x526375);
  for(let i=0;i<7;i++)panel(tower(-1.04,17.8+i*1.68),tower(-1.04,18.38+i*1.68),132,194,.32,paint);
  for(let j=0;j<8;j++){
    const s=j*5.86;
    for(const k of [1.7,3.4])
      panel(tower(-.59,s+k),tower(-.59,s+k+.12),16.93,33.86,.18,steel);
    for(let i=1;i<=7;i++){
      const y=4.84*i;
      panel(tower(-1.16,s),tower(-1.16,s+5.86),y-.29,.46,2.1,0xa7a79e);
      panel(tower(-2.23,s),tower(-2.23,s+5.86),y,.22,.16,silver);
      if(i<5)panel(tower(-.64,s),tower(-.64,s+5.86),y+1.16,.43,.27,0x2d3b40);
    }
  }
  const apron=[tower(0,48),tower(0,71),tower(53,71),tower(52,48),tower(0,48)];
  for(let i=1;i<=3;i++)frame(apron[i-1],apron[i],0,38.72,i===2?9:4,true);
  slab(apron,39.1,0x848d93);
  for(let i=0;i<=8;i++)panel(tower(.4,i*5.86),tower(-2.06,i*5.86),18,36,.87,0x9c9b94);
  edge(-1,66,14.4,.37,.61,.35,sand);
  edge(-1,66,14.4,1.28,1.22,.7,leaf);
  for(const s of [2,11,20,34,44,59]){
    const [x,z]=curb(s,13.68);
    tree(x,z,1.1+(s%3)*.09,1.14);
  }
}
