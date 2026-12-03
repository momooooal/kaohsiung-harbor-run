// Kaohsiung SIDEWALK_202606, features 10785–88, 10791, 10797, 10995, 11240.
// PHOTO2 locates the zebra crossings. June 2026 street views 6BsHudoMpIDJsGvc4Dd5mQ,
// w6SNNl-NazwNlXD-YooCYw, CBzUD5FwTTb0eghQUESE9g and R4WNqhRqLdykIb7iRFpbNg
// show the terminal apron, queue exit, bridge stairs and the northern bus stop.
// Nov 2025 3dsefvv150cK4ZoUcVOb3Q and u1lZbqKtcUZsVCleXpGZuA show the
// bridge ramp and the crossing north of it. The course stays at street level.
// © OpenStreetMap contributors, footway 1388687890 at the tunnel-side join.
const marketApproach=[[22.619941,120.272865],[22.6199156,120.272587]];
const market=[marketApproach.at(-1),[22.6198789,120.272581],[22.6198712,120.272505],
  [22.6198573,120.272355],[22.6198225,120.27197],[22.6198018,120.271742],
  [22.6198004,120.271683],[22.6197852,120.271545],[22.6197501,120.271161],
  [22.6197399,120.270986],[22.6197327,120.270957],[22.6197226,120.270848],
  [22.6197201,120.270827],[22.6197102,120.270696],[22.6196936,120.270448],
  [22.6196808,120.270324],[22.619668,120.270269],[22.619671,120.270242],
  [22.619666,120.270119],[22.61967,120.270087],[22.619714,120.270083],
  [22.6197659,120.2700924]];
const gateCross=[market.at(-1),[22.6198026,120.2702061],[22.6198273,120.2701943]];
const eastFront=[gateCross.at(-1),[22.619925,120.270191],[22.6200947,120.2701921],
  [22.6201314,120.2701879],[22.620175,120.270194],[22.620223,120.2701867],
  [22.6202374,120.2701857]];
const guboCross=[eastFront.at(-1),[22.6203295,120.2701761],[22.620354,120.2701688]];
const eastWalk=[guboCross.at(-1),[22.620402,120.2701684],[22.620571,120.270159],
  [22.6208,120.2701466],[22.62105,120.2701335],[22.62128,120.2701214],
  [22.621424,120.2701164]];
const gunanCross=[eastWalk.at(-1),[22.6214188,120.2699786],[22.621427,120.2699715]];
const quay=[gunanCross.at(-1),[22.6215,120.2699562],[22.62155,120.2699489],
  [22.621585,120.2699459],[22.62169,120.2699462],[22.6219,120.2699732],
  [22.62199,120.2699782],[22.62223,120.269963],[22.6224,120.2699322],
  [22.62258,120.2699136],[22.62271,120.2699201],[22.62298,120.2699131],
  [22.62324,120.269864],[22.62344,120.2698451],[22.6236,120.2698507],
  [22.62364,120.269856],[22.623705,120.2698663],[22.623721,120.269864],
  [22.623731,120.269834]];

const sections=[
  ['market-approach','濱海一路・接往路側行穿線',marketApproach,'mixed'],
  ['market','濱海一路・福泉冰店至輪渡站',market,'paint'],
  ['gate','鼓山輪渡站前・斜向行穿線',gateCross,'cross'],
  ['east-front','濱海二路東側・渡輪站對面',eastFront,'front'],
  ['gubo','鼓波街口・行穿線',guboCross,'cross'],
  ['east-walk','濱海二路東側・鼓波街至鼓南街',eastWalk,'front'],
  ['gunan','鼓南街口・往水岸行穿線',gunanCross,'cross'],
  ['quay','濱海二路・水岸步道往隧道口',quay,'quay']
];
export function ferryWalk(original){
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const start=original.findIndex(p=>same(p,marketApproach[0]));
  const end=original.findIndex(p=>same(p,quay.at(-1)));
  if(start<0||end<=start)throw Error('無法對應鼓山輪渡站前後路線');
  return [...original.slice(0,start+1),...sections.flatMap(s=>s[2].slice(1)),...original.slice(end+1)];
}
export function bindFerryWalk(edges,key){
  for(const [id,name,line,type] of sections){
    const cross=type==='cross',mixed=type==='mixed',paint=type==='paint';
    const detail=cross?'這裡要穿越車流。':mixed?'前一段街廓的人車空間重疊。':paint?'沿南側綠色標線，經過店門與巷口。':type==='quay'?'走靠水岸的地面步道，途中經過站牌與出入口。':'沿濱海二路東側走，避開對面景觀橋的階梯。';
    const foot={status:'conditional',reason:detail,action:cross?'留意轉彎車，再沿行穿線過街。':mixed?'先辨認行人可走的位置，再接行穿線。':'遇排隊或車輛進出請放慢。'};
    const rec={id:'harbor-binhai-'+id,name,suggestedHoldModes:[],modes:{
      run:foot, walk:{...foot,status:!mixed&&!paint&&!cross?'supported':'conditional'},
      bike:{status:'dismount',reason:detail,action:'下車牽行，留意人流及現場標誌。'},
      wheelchair:{status:'unverified',reason:'路口高差、店前及站牌旁的淨寬未量測。',action:'先確認能沿同側到達下一個街口。'},
      cane:{status:'conditional',reason:detail,action:cross?'留意路緣和車流，慢慢過街。':'留意鋪面交界、門前與巷口的高差。'}
    }};
    for(let i=1;i<line.length;i++)edges.set(key(line[i-1],line[i],'harbor-108-out'),rec);
  }
}
