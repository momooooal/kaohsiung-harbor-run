// Consecutive geographic endpoints on the adopted northbound route. Both
// directions of exploration must stop before following the lane divider.
// Four adopted crossing/corner edges between the two streets are separate.
export const c6TrafficLines=[
  [[22.5995727,120.3033284],[22.599602,120.3033183],
   [22.5998799,120.3032113],[22.6002321,120.3030758],
   [22.6005744,120.302944],[22.6006987,120.3028962],[22.6016688,120.3025393]],
  [[22.6018728,120.3024608],[22.6025997,120.3021623],
   [22.6036041,120.3017597],[22.6036888,120.3017257]]
];
const blockedEdges=new Set();
for(const line of c6TrafficLines){
  for(let i=1;i<line.length;i++){
    blockedEdges.add(line[i-1]+'|'+line[i]);
    blockedEdges.add(line[i]+'|'+line[i-1]);
  }
}
const reason='原線沿成功二路車道中央分向線行進。';
const traffic={
  id:'harbor-chenggong-c6-carriageway',name:'經貿園區站前成功二路車道',suggestedHoldModes:[],
  approach:'前方原線沿成功二路車道中央行進，請勿跟隨原線進入車道。',
  viewOnly:'此處停止導引。可選「經貿園區站北側・棒球場側街口」繼續查看原線。',
  captured:'2026-06',checked:'2026-12-02',
  source:'https://www.google.com/maps/@?api=1&map_action=pano&pano=favboW705BKP_wDuHjXtng&heading=340',
  sources:['https://www.google.com/maps/@?api=1&map_action=pano&pano=9Am43ypUWI_Tj3jfDBFynQ&heading=337','https://www.openstreetmap.org/way/150461876','https://www.openstreetmap.org/way/246576605','https://maps.nlsc.gov.tw/'],
  modes:{
    run:{status:'blocked',reason,action:'請勿沿車道跑步。棒球場側有人行空間，接回原線的位置仍待確認。'},
    walk:{status:'blocked',reason,action:'請勿沿車道步行。請先確認路側人行道與過街位置。'},
    bike:{status:'blocked',reason,action:'請勿沿分向線騎車或牽車。適合騎乘或下車牽行的位置仍待確認。'},
    wheelchair:{status:'blocked',reason,action:'請避開車道。路側步道的無階入口、淨寬與路緣高差仍待確認。'},
    cane:{status:'blocked',reason,action:'請留在人行空間，換側前先確認路緣高差與落腳處。'}
  }
};
export function c6Access(a,b,fallback){
  return blockedEdges.has(a+'|'+b)?traffic:fallback;
}
