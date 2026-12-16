import {xinguangReturn} from './xinguang-junction.js';
// Zhongshan edges were re-matched to adjacent OSM node IDs.
// First/last coordinates are the existing route anchors. Interior coordinates
// retain the actual node positions. from/to are local to each new line.
// The separate Minsheng proposal (ways 1337646429 through 909621588) is
// excluded. June 2026 panoramas vtrSr6x8lbG1SZWSYsWzoA / 4wRlbdL5G3heIU5XEm5HjA
// show the northern vehicle lane and a different path beside the canal.
// Zhongshan stays on the west side from Wufu to Xinguang.
// Zhongshan west side at Xintian: June 2026, panoramas jGYOTZaWUt7PX0uQ0K51iw
// and jOnGYl6Arb7ptzm8maVVfA, viewed west from the road. At Siwei:
// April 2024 cross-street views. The views do not measure kerbs or gradients.
// © OpenStreetMap contributors, www.openstreetmap.org/copyright
export const centralSidewalks = [
  {
    id:'minsheng-south',name:'民生二路南側人行道',
    // NLMA SIDEWALK_高雄市_202606_WGS84, polygons between 自強二路、
    // 文武二街、光復三街4巷、中華三路. Follow the paved side of the
    // planted strip inside these polygons. Way 1386163105 marks the Wenwu crossing.
    // April 2024 Qg95GbVCOuEJ5cEDXdB3lw and June 2026 0GpU7RFIEwQ1eEsRKnbSHQ
    // show its bars and short bollards. H3oBJwVu_BKLhWGMlHq3XA and
    // 5FwicbOFfmfTKv1w7f_StQ (June 2026) show an unmarked alley opening.
    coordinates:[
      [22.625053,120.295591], [22.6250832,120.2956650], [22.6251524,120.2958750],
      [22.6252255,120.2961000], [22.6252969,120.2963200], [22.625341,120.296422],
      [22.6253290,120.2964606], [22.6253572,120.2965359], [22.6253863,120.2966138],
      [22.62541,120.296635], [22.6254236,120.2966540], [22.6254490,120.2967300],
      [22.6254880,120.2968550], [22.6255024,120.2968892], [22.6255416,120.2970100],
      [22.6255558,120.2970540], [22.625569,120.297093]
    ],
    ways:[
      {id:'nlma-ziqiang-wenwu',from:0,to:6,kind:'sidewalk'},
      {id:'1386163105',from:6,to:8,kind:'crossing'},
      {id:'nlma-wenwu-guangfu',from:8,to:12,kind:'sidewalk'},
      {id:'310490018',from:12,to:13,kind:'alley'},
      {id:'nlma-guangfu-zhonghua',from:13,to:16,kind:'sidewalk'}
    ]
  },
  {
    id:'zhongshan', name:'中山二路西側人行道',
    coordinates:[
      [22.6232, 120.300729], [22.6231675, 120.3007396], [22.6230862, 120.3007716],
      [22.6229974, 120.3008042], [22.6228734, 120.3008506], [22.6228531, 120.3008808],
      [22.6216185, 120.301374], [22.6215624, 120.301326], [22.6215046, 120.3013429],
      [22.6214093, 120.3013759], [22.6213915, 120.3014313], [22.6201161, 120.3019293],
      [22.620034, 120.3019138], [22.6199291, 120.3019644], [22.6197793, 120.3020192],
      [22.6197629, 120.3020754], [22.6192746, 120.3022678], [22.6189004, 120.3024021],
      [22.6185158, 120.3025506], [22.6184673, 120.3025448], [22.6183843, 120.3025776],
      [22.61825, 120.3026208], [22.6171966, 120.3030853], [22.6170558, 120.3030646],
      [22.617008, 120.3030816], [22.6169203, 120.3031191], [22.6167955, 120.303169],
      [22.6167188, 120.3032024], [22.6166439, 120.3032493], [22.6155266, 120.3037086],
      [22.6154903, 120.3037028], [22.6154234, 120.3037336], [22.6153027, 120.3038027],
      [22.6147503, 120.3040082], [22.6147328, 120.3040461], [22.6146034, 120.3040957],
      [22.6144625, 120.304092], [22.6143655, 120.3041288], [22.6143193, 120.3041466],
      [22.6139951, 120.3042947], [22.6139421, 120.3042603], [22.6138434, 120.3042944],
      [22.6137427, 120.3043278], [22.6137057, 120.3043357], [22.6135814, 120.3044015],
      [22.6135482, 120.304466], [22.6133583, 120.304547], [22.6124956, 120.3048515],
      [22.612515, 120.304886]
    ],
    ways:[
      {id:'782410974', from:0, to:4, kind:'cycle-crossing', signal:true, bicycle:'designated'},
      {id:'914410177', from:4, to:7, kind:'sidewalk', bicycle:'designated'},
      {id:'1319646088', from:7, to:9, kind:'cycle-crossing', signal:true, bicycle:'designated'},
      {id:'1319646089', from:9, to:12, kind:'sidewalk', bicycle:'designated'},
      {id:'1319646093', from:12, to:14, kind:'cycle-crossing', signal:true, bicycle:'designated'},
      {id:'1251483293', from:14, to:19, kind:'sidewalk', bicycle:'designated'},
      {id:'1251483297', from:19, to:21, kind:'cycle-crossing', signal:true, bicycle:'designated'},
      {id:'1251483303', from:21, to:23, kind:'sidewalk', bicycle:'designated'},
      {id:'1251483301', from:23, to:27, kind:'cycle-crossing', signal:true, bicycle:'designated'},
      {id:'1251477568', from:27, to:30, kind:'sidewalk'},
      {id:'1251483306', from:30, to:32, kind:'crossing'},
      {id:'1251483310', from:32, to:33, kind:'sidewalk'},
      {id:'1262485991', from:33, to:36, kind:'sidewalk', bicycle:'yes'},
      {id:'1262485992', from:36, to:38, kind:'crossing', bicycle:'yes'},
      {id:'1257068148', from:38, to:40, kind:'sidewalk', bicycle:'yes'},
      {id:'1257068131', from:40, to:43, kind:'cycle-crossing', bicycle:'designated'},
      {id:'1257068130', from:43, to:46, kind:'sidewalk', bicycle:'yes'},
      {id:'1251524287', from:46, to:47, kind:'sidewalk', bicycle:'yes'},
      {id:'1257068146', from:47, to:48, kind:'cycle-crossing', bicycle:'designated'}
    ]
  },
  {
    id:'xinguang',name:'新光路西側雙重過街處',coordinates:xinguangReturn,
    ways:[
      {id:'north-landing',from:0,to:4,kind:'sidewalk'},
      {id:'north-zebra',from:4,to:5,kind:'crossing',signal:true},
      {id:'median',from:5,to:8,kind:'sidewalk'},
      {id:'south-zebra',from:8,to:9,kind:'crossing',signal:true},
      {id:'south-landing',from:9,to:14,kind:'sidewalk'}
    ]
  }
];

function passageAdvice(street,way){
  if(way.kind==='alley'){
    const wait='在兩側人行道之間，先看巷內進出車輛再通過。';
    return {id:'central-'+street.id+'-'+way.id,name:'光復三街4巷口',suggestedHoldModes:[],modes:{
      run:{status:'conditional',reason:'人行道在巷口相隔一段車道。',action:'放慢、步行過巷口。'},
      walk:{status:'conditional',reason:'這裡要穿過巷口。',action:wait},
      bike:{status:'dismount',reason:'兩側接的是行人鋪面。',action:'下車牽行，留意轉入巷內的車。'},
      wheelchair:{status:'unverified',reason:'兩端坡口與高差未量測。',action:'請先看清另一側的接點再通過。'},
      cane:{status:'conditional',reason:'鋪面在巷口轉為柏油。',action:'留意路緣高差及出入車輛。'}
    }};
  }
  const crossing=way.kind!=='sidewalk';
  const location=crossing?(way.kind==='cycle-crossing'?'行人與自行車過街處':'行人穿越道'):'沿街人行道';
  const crossHint=way.signal?'依行人號誌過街，注意轉向車。':'確認來車停讓後再過街。';
  const bike=way.bicycle?{
    status:'conditional',reason:way.kind==='cycle-crossing'?'此處有自行車過街動線。':'圖資標有自行車共用路段。',
    action:crossing?'先看現場標線與號誌，讓行人先行。':'依入口標誌慢行，優先讓行人通過。'
  }:{
    status:'dismount',reason:crossing?'這裡採用行人穿越道。':'這段人行道的騎乘條件未確認。',
    action:'請下車牽行。'
  };
  return {id:'central-'+street.id+'-'+way.id,name:street.name+'・'+location,suggestedHoldModes:[],
    modes:{
      run:{status:'conditional',reason:crossing?'這裡需要過街。':'沿街有人進出。',action:crossing?crossHint:'遇出入口或人多時改步行。'},
      walk:{status:crossing?'conditional':'supported',reason:crossing?'此處有行人穿越動線。':'這段有獨立人行道。',action:crossing?crossHint:'沿路側人行空間前進。'},
      bike,
      wheelchair:{status:'unverified',reason:crossing?'兩端緣石與等候空間未量測。':'沿街出入口的高差及最窄處未量測。',action:crossing?'先確認兩端可銜接再過街。':'請先確認可用淨寬。'},
      cane:{status:'conditional',reason:crossing?'過街須經過路緣和車道。':'沿街路面經過多處出入口。',action:crossing?'留意路緣與過街時間。':'放慢步伐，留意腳下接縫和高差。'}
    }};
}

export function bindCentralSidewalks(edges,key){
  for(const street of centralSidewalks){
    for(const way of street.ways){
      const entry=passageAdvice(street,way);
      for(let i=way.from;i<way.to;i++){
        edges.set(key(street.coordinates[i],street.coordinates[i+1],'central-52-out'),entry);
      }
    }
  }
}
