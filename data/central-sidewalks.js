// The 48 adopted edges were re-matched to adjacent OSM node IDs on 19 ways.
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
  }
];

function passageAdvice(street,way){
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
