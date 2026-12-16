// Card 3 follows Hedong to Minsheng. A QR address near Shizhong is still a
// stop on Minsheng, but it does not require walking the traffic lanes there.
// NLSC orthophoto and NLMA SIDEWALK_202606, Kaohsiung polygons 6550/6638:
// https://data.gov.tw/dataset/58791 . The shop-front line is inside polygon
// 6638, along the south side. OSM 1019915754, 771801128 and 1352985252 give
// the bridgehead crossing, east-bank promenade and Minsheng diagonal crossing.
// Google Street View: bridgehead Jun 2026, riverside road Oct 2024
// (zoL0Lv8XBjBV6qVyOEH6Cg is an earlier Apr 2024 view). Minsheng frontage
// Jun 2026: 14vDyXZf6V76MfvbNyXOpw and the adjacent panoramas westwards.
// These street-level references do not measure kerbs, crossfall or clear width.
export const bankApproach=[[22.620525,120.290795],[22.6206243,120.2907964],
  [22.6207273,120.2907981],[22.6208018,120.2907994]];
export const hedongWalk=[bankApproach.at(-1),[22.6208248,120.2908266],[22.6216376,120.2907456],
  [22.6219432,120.290675],[22.6220681,120.2906461],[22.6224488,120.2905582],
  [22.6226225,120.2905195],[22.6228842,120.2904613],[22.6232261,120.2903403]];
// Three Oct 2024 views show the paved opening and its centre bollard:
// E6AoMR-CtMP4vnUiaDggpQ, VZ3znPNoaKK8fsSR3VrJhQ, jTCs04THtDJyH2qHWrNoow.
// The Jun 2026 roadside view is partly obstructed by a utility cabinet.
// Continue along OSM 771801128 to the paved opening. Its south half
// passes between the white wayfinder and the short central concrete post.
export const bankExit=[hedongWalk.at(-1),[22.623256,120.2903297],[22.6232688,120.290397],
  [22.623277,120.290457],[22.6232709,120.2904686]];
export const minshengCross=[bankExit.at(-1),[22.6233396,120.2905658],[22.6234723,120.2907062]];
export const minshengFront=[minshengCross.at(-1),[22.6234567,120.2907307],
  // Inside the covered side of the municipal strip, behind the front piers.
  [22.6234646,120.290769],[22.6234881,120.290884],[22.623539,120.2910296],
  [22.6235739,120.2911401],[22.623588,120.291176],[22.6236247,120.2912858],
  [22.6236351,120.2913231],[22.6236492,120.291359],[22.623686,120.2914688],
  [22.6236965,120.2915061],[22.6237106,120.291542],[22.6237841,120.2917615],
  [22.6237991,120.291797],[22.6238105,120.291834],
  [22.6238126,120.2918812],[22.623806,120.291896],[22.623806,120.291913],
  [22.623836,120.292009],[22.62387,120.292111]];

export const hedongSections=[
  {id:'bridge-crossing',name:'高雄橋東端・過五福路往河岸',line:bankApproach,kind:'crossing'},
  {id:'east-bank',name:'河東路・愛河東岸步道',line:hedongWalk,kind:'walk'},
  {id:'bank-exit',name:'河東路・從水岸往行穿線',line:bankExit,kind:'landing'},
  {id:'minsheng-crossing',name:'河東路・往民生二路行穿線',line:minshengCross,kind:'crossing'},
  {id:'shop-side',name:'民生二路・河東路至市中一路南側',line:minshengFront,kind:'front'}
];

// NLMA 6638 simplified in local east/south metres. Keep the rounded corners
// and the rectangular tree-pit recesses along the frontage.
export const hedongFrontApron={id:'hedong-6638',use:'sidewalk',surface:'paving_stones',ring:[
  [73.7,-1487.1],[72.8,-1489.3],[73,-1490.5],[73.6,-1491.9],[74.5,-1493.1],
  [75.7,-1494],[77.5,-1494.7],[78.1,-1493.1],[89,-1496.9],[89.3,-1495.7],
  [94.2,-1497.5],[93.8,-1498.6],[113.1,-1505.5],[113.4,-1504.4],[117.3,-1505.9],
  [116.9,-1506.9],[133.6,-1512.9],[134,-1511.8],[138.8,-1513.6],[138.4,-1514.7],
  [151.9,-1519.5],[152.2,-1518.3],[157.1,-1520.1],[156.7,-1521.2],[181.6,-1530.1],
  [182.6,-1532.4],[184.6,-1533.2],[185.9,-1533.5],[187.7,-1533.5],[189,-1533.1],
  [190.3,-1532.4],[191.5,-1531.4],[192.5,-1529.9],[177.2,-1524.5],[141.2,-1511.4],[73.7,-1487.1]
]};

export function bindHedong(edges,key){
  for(const {id,name,line,kind} of hedongSections){
    const crossing=kind==='crossing',river=kind==='walk',landing=kind==='landing';
    const action=crossing?'依號誌通過，留意轉向車。':river?'留意河岸邊緣與其他行人。':'留意出入口及鋪面高低差。';
    const modes=landing?{
      run:{status:'conditional',reason:'樹帶的鋪面開口中間有短柱。',action:'請放慢，繞柱再過街。'},
      walk:{status:'conditional',reason:'樹帶的鋪面開口中間有短柱。',action:'從短柱旁走到行穿線。'},
      bike:{status:'dismount',reason:'樹帶開口有短柱，之後要過街。',action:'請下車牽行，留意車把。'},
      wheelchair:{status:'unverified',reason:'短柱與樹帶間的通行淨寬、坡口落差未量測。',action:'請先確認輪椅能通過再進入。'},
      cane:{status:'conditional',reason:'需繞過低矮短柱並通過路緣。',action:'放慢步伐，確認杖尖落點。'}
    }:{
      run:{status:'conditional',reason:crossing?'這裡需要穿越路口。':river?'沿水岸與行人共用步道。':'沿街有門口和車道出入口。',action},
      walk:{status:crossing?'conditional':'supported',reason:crossing?'此處有行人過街動線。':river?'沿愛河東岸有人行步道。':'沿民生二路南側人行空間前進。',action},
      bike:{status:'dismount',reason:crossing?'路線經行人過街處。':'請與行人共用這段人行空間。',action:'請下車牽行，依現場標誌通行。'},
      wheelchair:{status:'unverified',reason:crossing?'等待區和兩端的路緣高差未量測。':'轉彎空間、通行淨寬與鋪面高差未量測。',action:'請先確認入口及接出處。'},
      cane:{status:'conditional',reason:crossing?'行經路緣與路口。':'步道與出入口的鋪面有交界。',action:crossing?'留意號誌時間與路緣。':'放慢腳步，注意腳下接縫。'}
    };
    const rec={id:'central-hedong-'+id,name,suggestedHoldModes:[],modes};
    for(let i=1;i<line.length;i++)edges.set(key(line[i-1],line[i],'central-52-out'),rec);
  }
}
