// The adopted out-and-back is in the eastbound lane, not the south walkway.
// Match geographic endpoints in either direction, never historic point indices.
const turn=[22.620621,120.290282],bridge=[22.620622,120.290717],crossing=[22.620624,120.290768];
export const bridgeTrafficLine=[crossing,bridge,turn];
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export function bridgeTrafficReview(parent,a,b){
  if(parent.id!=='central-wufu-bridge-connection')return parent;
  const overlaps=(same(a,bridge)&&(same(b,turn)||same(b,crossing)))||
    (same(b,bridge)&&(same(a,turn)||same(a,crossing)));
  return overlaps?traffic:parent;
}
const reason='原折返線位於五福三路車道。';
const traffic={
  id:'central-wufu-traffic-spur',name:'高雄橋東端車道折返',suggestedHoldModes:[],
  captured:'2026-06',checked:'2026-12-02',
  source:'https://www.google.com/maps/@?api=1&map_action=pano&pano=yLhZwLS2On4z76uXXh0qzg&heading=250',
  sources:['https://www.openstreetmap.org/way/104963438','https://www.openstreetmap.org/way/683896241'],
  modes:{
    run:{status:'blocked',reason,action:'請勿跑入車道。橋側另有人行空間，與原線的接法仍待確認。'},
    walk:{status:'blocked',reason,action:'請勿沿車道步行。由橋頭辨認人行道入口。'},
    bike:{status:'blocked',reason,action:'此處停止按原線騎乘，請在橋頭依標誌確認可騎或牽行的位置。'},
    wheelchair:{status:'blocked',reason,action:'請避開車道。側道入口的高差與寬度仍待確認。'},
    cane:{status:'blocked',reason,action:'請留在人行空間，側道入口的路緣與落腳處仍待確認。'}
  }
};
