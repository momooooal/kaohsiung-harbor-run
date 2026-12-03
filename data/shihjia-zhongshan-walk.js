// The local axis follows the street from R7-1 to the NW corner of Shidai Blvd.
// Positive side is southwest, towards the school, Formosa park and the grass.
// Do not use panorama camera positions (often in the scooter lane) as a walk.
const lat0=22.605421,lon0=120.308296;
const northWest=[22.5985266,120.3136682];
const dx=(northWest[1]-lon0)*102820,dz=(lat0-northWest[0])*110750;
const length=Math.hypot(dx,dz),ex=dx/length,ez=dz/length;
export function zhongshanPoint(m,side){
  return [(lon0-120.29)*102820+ex*m-ez*side,(22.61-lat0)*110750+ez*m+ex*side];
}
const geo=([m,side])=>{
  const [x,z]=zhongshanPoint(m,side);
  return [+(22.61-z/110750).toFixed(7),+(120.29+x/102820).toFixed(7)];
};
// NLMA SIDEWALK_202606, Kaohsiung features 7793, 7305, 7307, 6756,
// 6757, 6796, 6758, 6762, 7264 and 7265. Crossings use the zebra
// alignment in the NLSC orthophoto and at ground level, independently of
// the general road centreline. Wheelchair kerb heights were not measured.
const sections=[
  ['school','獅甲站・校園側人行道',[
    [-.14,8.08],[5.86,8.17],[18.89,6.42],[23,5.98],[37.6,5.90],[41,5.88],
    [66,5.6],[91,5.9],[117,5.95],[129.4,6.9],[134.6,6.85],[143,4.92],[149,2.1],[157,1.7],[167.2,1.8],[171.5,3.03]
  ],'school'],
  ['zhengqin','正勤路口・往台塑公園',[[193.0,3.1],[196.9,2.10]],'cross'],
  ['park','台塑王氏昆仲公園外側',[
    [212.1,1.45],[229,1.02],[239.0,1.37],[253.0,1.27],[261,.77],[275,.36],[286,.47],
    [295.3,.72],[309,.76],[323,1.00],[339,-.28],[355,-.49],[372,-.3],[385,.10],[399,-.12],[418,-.8],
    [428,-.87],[433,-.93],[437.2,-1.05]
  ],'park'],
  ['access','園區南側路口',[[454.9,-1.18],[458.5,-1.20]],'cross'],
  ['garden','園區南側・往光華四路',[[463.2,-1.33],[482.3,-1.62],[510,-1.40],[525,-1.65],
    [530.2,-2.0],[534.5,-.55],[537.1,1.08]],'garden'],
  ['guanghua','光華四路口',[[556.3,1.04],[560.6,-.76]],'cross'],
  ['south','中山三路・時代大道前',[[566.1,-2.95],[588,-2.72],[640,-2.53],[693,-2.22],
    [705.5,-2.35],[724,-2.54],[768,-2.92],[825,-3.40],[876,-3.85],[908,-4.12],
    [923,-3.98],[932.0,-3.04],[937.3,-1.41],[length,0]],'garden']
];
export const shihjiaZhongshan=sections.flatMap(s=>s[2].map(geo));
shihjiaZhongshan[0]=[22.6053793,120.3082315];
shihjiaZhongshan[shihjiaZhongshan.length-1]=northWest;

export function bindShihjiaWalk(edges,key){
  let index=0;
  for(const [id,name,samples,type] of sections){
    const cross=type==='cross',school=type==='school';
    const reason=cross?'行穿線連接兩側人行道。':school?'行人通道在校門、樹池和車站之間。':
      type==='park'?'沿公園街側經過出入口及人行道收窄處。':id==='south'?'深色磚道人行道在慢車道和草地之間。':'沿街側步道前往光華四路。';
    const crossingAction=id==='access'?'先確認兩側車流，再沿斑馬線過街。':'依號誌過街，留意轉彎車。';
    const foot={status:cross||school?'conditional':'supported',reason,action:cross?crossingAction:school?'在校門前留意接送車輛。':'沿人行道走。'};
    const segment={id:'harbor-shihjia-'+id,name,suggestedHoldModes:[],modes:{
      run:{...foot,status:'conditional',action:cross?crossingAction:'遇到出入口和人潮時請放慢。'},
      walk:foot,
      bike:{status:'dismount',reason:cross?'行穿線上有轉彎車。':'此側採用人行道，部分路口較窄。',action:'下車牽行，禮讓行人。'},
      wheelchair:{status:'unverified',reason:cross?'兩端緣石高差與轉向空間未量測。':'人行道有樹池、入口及鋪面交界，淨寬未逐處量測。',action:'先確認下一個銜接點能通過。'},
      cane:{status:'conditional',reason:cross?'留意路緣與斜向車流。':'留意磚縫、樹池及出入口坡面。',action:cross?crossingAction:'在高差處放慢。'}
    }};
    for(let j=0;j<samples.length;j++,index++){
      if(index)edges.set(key(shihjiaZhongshan[index-1],shihjiaZhongshan[index],'harbor-108-out'),segment);
    }
  }
}
