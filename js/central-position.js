// Location on the current walk, not the nearest attraction in a straight
// line. Use the same stationing as the avatar (including pedestrian bends).
// No navigation destinations or changes to the shared itinerary.
const streets=[
  [22.6105897,120.3011301,'新光路・總館側'],
  [22.6100421,120.2994761,'成功二路與新光路口'],
  [22.6099841,120.299299,'成功二路'],
  [22.6119402,120.2985393,'海邊路'],
  [22.6109232,120.2951177,'海邊路・旅運中心前'],
  [22.6115598,120.2937339,'高雄港旅運中心附近'],
  [22.6118316,120.2931491,'海邊路'],
  [22.6172123,120.2936047,'愛河口步道'],
  [22.6199184,120.291388,'高雄橋東岸步道'],
  [22.6206124,120.2908692,'高雄橋・南側人行道'],
  [22.6206918,120.2908702,'河東路・愛河東岸'],
  [22.6230887,120.2906157,'河東路與民生二路口'],
  [22.6233528,120.2905408,'民生二路'],
  [22.6236938,120.2912198,'民生二路 201-1 號附近'],
  [22.6239098,120.2918654,'民生二路'],
  [22.6256603,120.2971577,'高雄文學館附近'],
  [22.6253662,120.2977495,'高雄文學館旁園路'],
  [22.624855,120.2979462,'中央公園西側步道'],
  [22.6239756,120.2980751,'中華三路・長生里'],
  [22.6232261,120.2983673,'中華三路與五福三路口'],
  [22.6225904,120.2990948,'五福三路・城市光廊'],
  [22.6231704,120.3009587,'五福路與中山路口'],
  [22.6228372,120.3010689,'中山二路・西側步道'],
  [22.617464,120.303157,'中山二路與四維四路口'],
  [22.6168702,120.3033874,'中山二路・西側步道'],
  [22.6159265,120.3037432,'中山二路・興中路口附近'],
  [22.6154087,120.3039411,'中山二路・西側步道'],
  [22.6145913,120.3042582,'三多商圈附近'],
  [22.613174,120.3048125,'中山二路・西側步道'],
  [22.6125742,120.3050266,'中山二路與新光路口'],
  [22.6118218,120.3048379,'新光路'],
  [22.6108605,120.3019341,'高雄市立圖書館總館附近']
];

export function centralPosition(course,rawIndices,laneIndices,fullLengths){
  if(course.version!=='central-google-walk-20261209')return null;
  const spans=[];
  let i=0;
  for(const [lat,lon,name] of streets){
    while(i<course.coordinates.length){
      const [a,b]=course.coordinates[i];
      if(a===lat&&b===lon)break;
      i++;
    }
    const distance=fullLengths[laneIndices[rawIndices[i]]];
    if(!Number.isFinite(distance))return null;
    spans.push({distance,name});
    i++;
  }
  return distance=>{
    for(let j=spans.length-1;j>=0;j--){
      if(distance>=spans[j].distance)return spans[j].name;
    }
    return '高雄市立圖書館總館附近';
  };
}
