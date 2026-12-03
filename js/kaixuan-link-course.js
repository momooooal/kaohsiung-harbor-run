import {shihjiaZhongshan,bindShihjiaWalk} from '../data/shihjia-zhongshan-walk.js';
import {approachCross,eastCross,stationArm,stationCross,firstPavers,firstCross,
  secondPavers,secondCross,thirdPavers,mallCross} from '../data/kaixuan-link.js';

// The station is visited on an out-and-back arm. Its return uses the southern
// crossing, not a diagonal across the middle of Zhongshan / Shidai.
const sections=[
  ['north-cross','時代大道口・北側過中山三路',approachCross,'cross'],
  ['east-cross','時代大道口・東側行穿線',eastCross,'cross'],
  ['station','凱旋站・中山三路東側人行道',stationArm,'station'],
  ['station-back','凱旋站・原側返回時代大道',stationArm.slice().reverse(),'station'],
  ['south-cross','時代大道口・南側過中山三路',stationCross,'cross'],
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

// July 2026 street-level sequences: Google Maps selOwo7VgHCkXBMa1DgptA
// (east station arm), 9PYYWKCJP3UQCP2MdkGYRw and s0nQdXJo9j8R5LGOr4HViQ
// (Zhongshan crossings), 3k5SWo8R4HOLKBwrXb3Bvg and -FKeSKYK6hZmSv3DczGp-Q
// (Shidai). Photos are from the carriageway; kerb heights and clear widths
// cannot be measured there. The motor and bicycle flyovers are not this path.
// West block: https://www.google.com/maps/@?api=1&map_action=pano&pano=x3UlKykd3icP0KrMqMwcpQ
export function bindKaixuanToMall(edges,key){
  bindShihjiaWalk(edges,key);
  for(const [id,name,line,type] of sections){
    const cross=type==='cross';
    const detail=cross?'沿號誌與地面標線過街，留意轉向車輛。':type==='station'?'沿中山三路東側地面步道往返，靠近陸橋也留在地面。':'沿時代大道南側人行道，留意樹穴、出入口和路口。';
    const foot={status:cross?'conditional':'supported',reason:detail,action:cross?'等行人號誌再通過。':'遇人流或進出車輛請放慢。'};
    const record={id:'harbor-kaixuan-'+id,name,suggestedHoldModes:[],checked:'2026-12-03',modes:{
      walk:foot,run:{...foot,status:'conditional'},
      bike:cross?{status:'conditional',reason:'行人與自行車過街動線相鄰，留意轉向車。',action:'依現場標線與號誌；走行人穿越道時下車牽行。'}:
        {status:'dismount',reason:'這段路線採用人行道。',action:'建議下車牽行，依現場標誌通過。'},
      wheelchair:{status:'unverified',reason:cross?'斜坡與路緣銜接的高差未量測。':'人行帶部分位置鄰近樹穴，連續淨寬未量測。',action:'先確認路緣、通行寬度及下一處落點。'},
      cane:{status:'conditional',reason:cross?'地面有行穿線，轉角與路緣有鋪面交界。':'有樹穴及不同鋪面交界。',action:cross?'慢行辨認落差，預留過街時間。':'注意腳下落差；靠人行道內側走。'}
    }};
    for(let i=1;i<line.length;i++)edges.set(key(line[i-1],line[i],'harbor-108-out'),record);
  }
}
