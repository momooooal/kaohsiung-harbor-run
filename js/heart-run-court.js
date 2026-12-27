import {shennongFront} from './shennong-front.js';

// North end of R13. These three OSM outlines are entrance structures
// and an open park shade, not solid multi-storey commercial buildings.
export const courtShells=['1303,-5367','1355,-5314','1290,-5399'];

export function northCourt({slab,post,bar,panel,text,tree,along,steel,silver,chalk,basalt,stub=draw=>draw()}){
  const sand=0xc5c1b7,glass=0x566e76,leaf=0x607735;
  const wall=(x,z,end,y,h,w,c)=>panel([x,z],[x,end],y,h,w,c);
  const endWall=(x,z,end,y,h,w,c)=>panel([x,z],[end,z],y,h,w,c);
  // Exit 4. Long panel wall broken by a recessed portal facing Bo'ai.
  // The short approach steps and rail stay entirely behind the plaza line.
  const west=along([1312.3,-5366.7],[1311.5,-5329.3]);
  const band=(a,b,u,y,h,w,c)=>panel(west(a,u),west(b,u),y,h,w,c);
  // Recessed shaft near the north end and stair mouth near the south.
  // Retain the opaque back and the two side wings when their doors open.
  for(const [a,b] of [[0,5],[9.4,23.8],[28.3,37]])
    band(a,b,5.7,1.92,3.71,7.9,0x858d89);
  band(5,9.4,8.53,1.92,3.71,2.2,0x858d89);
  stub(()=>{
    band(5,9.4,4.58,1.92,3.71,5.7,0x858d89);
    band(23.8,28.3,5.7,1.92,3.71,7.9,0x858d89);
  });
  for(const [start,count] of [[0,8],[24,7]]){
    for(let i=0;i<count;i++){
      const from=start+i*1.82;
      const draw=()=>band(from,from+1.76,1.64,2.02,3.05,.34,chalk);
      if((from<9.4&&from+1.76>5)||(from<28.3&&from+1.76>23.8))stub(draw);
      else draw();
    }
    if(start===0){
      band(0,5,1.6,.41,.65,.44,sand);band(9.4,14.56,1.6,.41,.65,.44,sand);
      stub(()=>band(5,9.4,1.6,.41,.65,.44,sand));
    }else{
      band(28.3,36.74,1.6,.41,.65,.44,sand);
      stub(()=>band(24,28.3,1.6,.41,.65,.44,sand));
    }
    band(start,start+count*1.82,1.6,3.88,.76,.38,chalk);
  }
  band(14.55,24,1.66,1.94,3.65,.2,glass);
  band(14.55,24,1.46,1.01,.76,.38,sand);
  band(14.55,24,1.36,3.88,.76,.74,chalk);
  for(const t of [23.83,28.15]){
    panel(west(t,2.2),west(t,-.24),2.98,5.66,.97,chalk);
    for(let y=1;y<5;y++)panel(west(t,2.2),west(t,-.26),y,.028,.98,steel);
  }
  band(23.31,28.68,.1,5.21,1.28,1.41,chalk);
  text(west(28.13,-.62),west(23.82,-.62),5.14,.73,'R13  凹子底  4','#e2e4df','#1d4059');
  stub(()=>{
    band(24.3,27.68,1.28,2.18,3.08,.32,basalt);
    for(const t of [24.57,25.98,27.4])post(west(t,1.06),.64,3.69,.066,silver);
    for(let i=0;i<4;i++)band(23.48,28.42,-1.81+i*.39,.146+i*.142,.15,.39,0x8a8073);
    band(23.48,28.42,.24,.37,.59,1.44,sand);
  });
  for(const t of [23.45,28.39]){
    bar(west(t,-2.11),.99,west(t,-.28),1.57,.042,silver);
    post(west(t,-1.95),.13,1.04,.044,silver);
    post(west(t,-.32),.64,1.57,.044,silver);
  }
  for(const d of [-.34,-1.88]){
    for(const y of [.51,.95])bar(west(8,d),y,west(23.4,d),y+.55,.044,silver);
    for(let j=0;j<8;j++)post(west(8+j*2.15,d),.09,.95+j*.077,.036,silver);
  }
  slab([west(8,-.32),west(8,-1.91),west(23.46,-1.91),west(23.46,-.32),west(8,-.32)],
    .09,sand,p=>p[1]>-5344?.55:0);
  // Open tensile roof in the park. Its underside is visible from the run.
  const rim=[[1282,-5394],[1294,-5401],[1302,-5395],[1307,-5390],[1304,-5382],[1297,-5377],[1287,-5380],[1281,-5391]];
  const peak=[1294,-5389];
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    slab([a,b,peak,a],3.85,0xedece8,q=>q===peak?2.5:0);
    bar(a,3.85,peak,6.35,.091,silver);
    bar(a,3.8,b,3.8,.121,chalk);
    post(a,.08,3.84,.128,chalk);
  }
  for(const [x,z,l] of [[1305,-5373,13],[1306.8,-5326,10],[1310,-5404,9],[1313,-5293,11]]){
    endWall(x-l/2,z,x+l/2,.32,.49,2.83,sand);
    endWall(x-l/2+.18,z,x+l/2-.18,.89,.72,2.38,leaf);
    tree(x-l*.25,z,1.22,1.19,.47);
    tree(x+l*.29,z,1.37,1.16,.43);
  }
  for(const [x,z,k] of [[1323.5,-5400,1.2],[1323,-5387,1.15],[1323,-5375,1.34],[1322,-5353,1.1],
    [1322.15,-5343,1.17],[1312,-5319,1.38],
    [1355,-5307,1.13],[1355,-5294,1.18],[1357.3,-5275,1.24]]){
    wall(x,z-1.1,z+1.1,.093,.018,1.94,0x74674f);
    for(const u of [-.99,.99])wall(x+u,z-1.13,z+1.13,.116,.066,.105,sand);
    tree(x,z,k,1.14,.09);
  }
  shennongFront({slab,post,bar,panel,text,tree,steel,silver,chalk,basalt});
  // Bollards end before both marked crossings, including the return turn.
  for(const [x,z] of [[1324.7,-5350],[1324.7,-5346],[1324.6,-5342],[1324.4,-5338],[1324.5,-5328],
    [1324,-5324],[1323.4,-5320],[1322.4,-5317],[1315,-5317],[1311,-5317],
    [1354.9,-5328],[1354.9,-5325],[1354.9,-5322],[1354.9,-5319]]){
    post([x,z],.08,.76,.138,steel);post([x,z],.56,.68,.145,0xb75343);
  }
  // North facing No.3, angled glazing, planted strip and bank behind it.
  for(const x of [1355.6,1360.37]){
    wall(x,-5314,-5295.5,.53,.89,.27,sand);
    for(let j=0;j<9;j++){
      const z=-5313.6+j*2,h=3.91-j*.255;
      wall(x,z,z+2,(h+.88)/2,h-.88,.107,glass);
      bar([x,z+1.03],.9,[x,z],h,.092,silver);
    }
  }
  for(let j=0;j<18;j++)endWall(1355.17,-5314.54+j,1360.78,4.04-j*.126,.28,1.04,silver);
  endWall(1355.28,-5314.86,1360.66,3.48,.91,.42,chalk);
  text([1360.6,-5315.08],[1355.39,-5315.08],3.49,.86,'R13  凹子底站  3','#e7e5df','#223848');
  stub(()=>{
    endWall(1355.6,-5310,1360.3,1.54,2.96,.26,basalt);
  });
  endWall(1355.49,-5295.5,1360.5,1.03,1.97,.38,steel);
  stub(()=>{
    for(let i=0;i<4;i++)endWall(1355.72,-5316.49+i*.415,1360.2,.146+i*.14,.14,.42,sand);
  });
  for(const x of [1355.76,1360.2])bar([x,-5316.8],1,[x,-5314.29],1.67,.045,silver);
  wall(1354.84,-5317,-5296,.405,.63,1.02,leaf);
  // Sidewalk-facing structural bay and deep horizontal fascias, without
  // duplicating either underlying building footprint.
  for(const [x,z,d] of [[1373.05,-5341.6,15.36],[1375.54,-5310.7,9.9]]){
    wall(x,z,z+d,4.7,9.32,.55,0x676c70);
    wall(x-.34,z,z+d,4.15,4.68,.31,0x33474c);
    wall(x-.5,z,z+d,7.92,2.9,.21,0x888b89);
    for(let t=.15;t<d-.1;t+=2.44){
      wall(x-.61,z+t,z+t+.14,3.7,6.42,.18,steel);
      bar([x-.67,z+t],6.3,[x-1.35,z+t+.84],3.85,.059,silver);
    }
    wall(x-.9,z,z+d,3.83,.25,1.18,basalt);
  }
  text([1374.89,-5310.45],[1374.89,-5300.97],8.62,1.2,'中國信託商業銀行','#13626c','#f7f3e3');
  wall(1363,-5319.52,-5318.65,1.91,3.72,.64,0x126578);
  for(const [x,z] of [[1323,-5336.6],[1356,-5329.2],[1315.9,-5318.2]]){
    post([x,z],.08,3.29,.064,silver);
    wall(x,z-.19,z+.19,2.64,.89,.38,basalt);
    for(const u of [-.21,.21])post([x,z+u],2.71,2.92,.083,0xb64037);
  }
}
