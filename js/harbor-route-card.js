// Image coordinates only. The geographic map keeps its own numbered stops.
// [centre x, centre y], [label x, y, width, height], [itinerary x, y, width, height].
export const harborPrint = {
  asset: 'assets/routes/harbor-1224-05.webp',
  width: 2048, height: 1152,
  alt: '高雄最推薦的跑步路線，約 10 公里。從獅甲站到哈瑪星站，可點選編號、站序表或星號查看地點。',
  stops: [
    ['shihjia', 'R7 獅甲站', [1526,681], [1445,504,255,119], [43,790,233,66]],
    ['kaixuan', 'R6 凱旋站', [1736,972], [1738,803,254,120], [43,921,233,65]],
    ['harbor-lrt-c5', '輕軌 C5 夢時代站', [1434,999], [1184,993,219,102], [43,1051,233,65]],
    ['exhibition', '高雄展覽館', [1282,587], [935,666,239,247], [313,790,290,66]],
    ['music', '高雄流行音樂中心', [979,281], [802,372,245,250], [313,921,290,65]],
    ['greatbridge', '大港橋', [840,301], [489,426,245,217], [313,1051,290,65]],
    ['ferry', '鼓山輪渡站', [442,264], [116,189,254,119], [635,790,260,66]],
    ['tunnel', '西子灣／中山大學隧道口', [435,124], [159,65,192,90], [635,921,260,67]],
    ['hamasen', 'O1 哈瑪星站', [571,206], [541,32,254,119], [635,1051,260,65]],
  ],
  places: [
    ['qianjin', '前金運動中心', [1138,76], [1158,56,270,127]],
    ['gym', '泓荒之力健身房', [1226,229], [1247,222,205,97]],
    ['ruh5', '路人咖啡 5 號店', [892,315], [799,160,186,88]],
    ['ice', '福泉冰店', [501,262], [335,330,186,89]],
    ['decathlon', '迪卡儂亞灣店', [1540,934], [1401,805,209,98]],
  ],
};

export function harborTargets() {
  const {width, height, stops, places} = harborPrint;
  return [...stops, ...places].map(([id, name, [cx, cy], label, row], i) => {
    const text = row ? (i+1)+' 號 '+name : name;
    const button = (role, [x,y,w,h]) => {
      const style = 'left:'+100*x/width+'%;top:'+100*y/height+'%;width:'+100*w/width+'%;height:'+100*h/height+'%';
      // One tab stop per POI. The duplicate printed labels remain clickable.
      return '<button type="button" class="'+role+'" data-poi="'+id+'" aria-label="查看'+text+'" aria-haspopup="dialog" aria-pressed="false" style="'+style+'"'+
        (role==='run-hotspot'?'':' tabindex="-1"')+'></button>';
    };
    const radius = row ? 29 : 20;
    return button('run-hotspot', [cx-radius, cy-radius, 2*radius, 2*radius])+
      button('card-label-target',label)+(row?button('card-row-target',row):'');
  }).join('');
}

// Small screens: allow near misses on the printed dots without placing
// overlapping hitboxes on adjacent stars, labels or either QR code.
export function bindHarborPrint(wrap) {
  const dots = [...wrap.querySelectorAll('.run-hotspot')];
  wrap.addEventListener('click', e => {
    if (e.target!==wrap && e.target.tagName!=='IMG') return;
    const box = wrap.getBoundingClientRect();
    const x = (e.clientX-box.left)*harborPrint.width/box.width;
    const y = (e.clientY-box.top)*harborPrint.height/box.height;
    if (x<400 && y>=440 && y<=640) return;
    let hit, radius = 17;
    for (const dot of dots) {
      const r = dot.getBoundingClientRect();
      const gap = Math.hypot(e.clientX-r.left-r.width/2, e.clientY-r.top-r.height/2);
      if (gap<radius) { hit=dot; radius=gap; }
    }
    if (hit) {
      hit.focus({preventScroll:true});
      hit.click();
    }
  });
}

// Scope entry aliases to the print. No new services or geographic markers.
export function harborPrintPoi(id, poi) {
  if (id==='harbor-lrt-c5' && !poi) {
    // The transit catalog may be temporarily unavailable.
    return {poiId:id,name:'輕軌夢時代站 C5',address:'成功二路與時代大道路口',coordinates:[22.5948593,120.3049849],
      publicGuide:{label:'查看車站資訊',url:'https://www.krtc.com.tw/KLRT/station_info?id=9427796b1c254c7bab697a98ae316bf2'}};
  }
  if (!poi) return;
  if (id==='ferry') return {...poi, name:'鼓山輪渡站'};
  if (id==='greatbridge' || id==='tunnel') {
    // The shared entries have no link for the bridge / tunnel itself.
    return {...poi, mapPlaces:[{name:poi.name,coordinates:poi.coordinates,
      infoUrl:'https://www.google.com/maps/search/?api=1&query='+poi.coordinates.join(',')}]};
  }
  if (id==='ruh5' || id==='ice') {
    const shop=poi.mapPlaces?.find(p=>p.name.includes(id==='ruh5'?'路人咖啡':'福泉冰店'));
    if (shop) return {...poi,mapPlaces:[shop]};
  }
  return poi;
}
