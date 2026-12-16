import {shihjiaZhongshan,bindShihjiaWalk} from '../data/shihjia-zhongshan-walk.js';
import {firstPavers,firstCross,secondPavers,secondCross,thirdPavers,mallCross} from '../data/kaixuan-link.js';
import {stationWestCross,toExitThree,toExitOne,toTransferCrossing,kaixuanRoadCrossing,toNorthPlatform} from '../data/kaixuan-station-walk.js';

// C3 and the metro are separate outdoor stops. Only the walk south of Shidai
// is retraced; at its west corner the route turns toward Dream Mall.
const stationVisit=[
  ['exit-three','中山三路西側・凱旋站3號出口',toExitThree,'station'],
  ['exit-one','中山三路西側・凱旋站1號出口',toExitOne,'station'],
  ['station-plaza','凱旋站1號出口前廣場',toTransferCrossing,'plaza'],
  ['c3-cross','凱旋四路・北側車道行穿線',kaixuanRoadCrossing,'cross'],
  ['c3-entry','前鎮之星站・北側月台東端外',toNorthPlatform,'island']
];
const sections=[
  ['west-cross','中山三路西側・跨時代大道',stationWestCross,'cross'],
  ...stationVisit,
  ...stationVisit.slice().reverse().map(([id,name,line,type])=>[id+'-back',name,line.slice().reverse(),type]),
  ['shidai-east','時代大道・往時代南一路',firstPavers,'avenue'],
  ['south-one','時代南一路口',firstCross,'cross'],
  ['shidai-middle','時代大道・南一至南二路',secondPavers,'avenue'],
  ['south-two','時代南二路口',secondCross,'cross'],
  ['shidai-west','時代大道・往中華五路',thirdPavers,'avenue'],
  ['mall-cross','中華五路口・過時代大道往商場',mallCross,'cross']
];
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];

export function kaixuanToMall(original){
  const start=original.findIndex(p=>same(p,[22.605421,120.308296]));
  const end=original.findIndex(p=>same(p,mallCross.at(-1)));
  if(start<0||end<=start)throw Error('獅甲站至中華五路的原始接點已變動');
  return [...original.slice(0,start),...shihjiaZhongshan,...sections.flatMap(([, ,line])=>line.slice(1)),...original.slice(end+1)];
}

// Transfer: KRTC R6 station plan and MRT/light rail interchange FAQ.
// Ground sidewalk/crossing sources and exterior stop positions are in
// kaixuan-station-walk.js. No surveyed kerb height or grade is available.
const walkingNotes={
  cross:'沿地面行穿線過街，留意轉向車輛。',
  station:'沿中山三路西側地面人行道，經過捷運出口前方。',
  plaza:'站外廣場接凱旋四路路口，留意轉角的短柱。',
  island:'沿安全島走到北側月台東端入口外，到站後原路折返。',
  avenue:'沿時代大道南側人行道，留意樹穴、出入口和路口。'
};
export function bindKaixuanToMall(edges,key){
  bindShihjiaWalk(edges,key);
  for(const [id,name,line,type] of sections){
    const cross=type==='cross';
    const foot={status:cross?'conditional':'supported',reason:walkingNotes[type],action:cross?'等行人號誌再通過。':'遇人流或進出車輛請放慢。'};
    const narrow=type==='plaza'||type==='island';
    const record={id:'harbor-kaixuan-'+id,name,suggestedHoldModes:[],checked:'2026-12-04',modes:{
      walk:foot,run:{...foot,status:'conditional'},
      bike:cross?{status:'dismount',reason:'本線採用行人穿越道。',action:'請下車牽行，依行人號誌過街。'}:
        {status:'dismount',reason:'這段路線採用人行道。',action:'建議下車牽行，依現場標誌通過。'},
      wheelchair:{status:'unverified',reason:cross?'斜坡與路緣銜接的高差未量測。':narrow?'路口短柱與安全島入口的通行淨寬未量測。':'人行帶部分位置鄰近樹穴，連續淨寬未量測。',action:'先確認路緣、通行寬度及下一處落點。'},
      cane:{status:'conditional',reason:cross?'地面有行穿線，轉角與路緣有鋪面交界。':narrow?'轉角與入口有短柱及鋪面交界。':'有樹穴及不同鋪面交界。',action:cross?'慢行辨認落差，預留過街時間。':'先確認落腳處，再慢步通過。'}
    }};
    for(let i=1;i<line.length;i++)edges.set(key(line[i-1],line[i],'harbor-108-out'),record);
  }
}
