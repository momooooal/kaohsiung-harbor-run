import streets from '../data/route-streets.js';
import stations from '../data/station-surroundings.js';
import {gymSpur} from '../data/harbor-course.js';

const width=900, height=1060;
const xy=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
const f=n=>Number(n.toFixed(1));
const box=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const words=(x,y,value,size,weight=600,fill='#183b40',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${value}</text>`;
const line=(points,project,closed=false)=>points.map((p,i)=>(i?'L':'M')+project(p).map(f).join(' ')).join('')+(closed?'Z':'');
function projection(points,frame) {
  const [x,y,w,h]=frame,xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x0=Math.min(...xs),y0=Math.min(...ys);
  const scale=Math.min(w/Math.max(1,Math.max(...xs)-x0),h/Math.max(1,Math.max(...ys)-y0));
  return {scale,project:p=>[x+(p[0]-x0)*scale,y+(p[1]-y0)*scale]};
}
function layer(data,project,frame,style,closed) {
  const [x,y,w,h]=frame;
  const paths=data.filter(points=>{
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const p of points){const [a,b]=project(p);left=Math.min(left,a);right=Math.max(right,a);top=Math.min(top,b);bottom=Math.max(bottom,b);}
    return right>=x&&left<=x+w&&bottom>=y&&top<=y+h;
  }).map(points=>line(points,project,closed)).join('');
  return paths?`<path d="${paths}" ${style}/>`:'';
}
function base(id,frame,project,detail) {
  const [x,y,w,h]=frame,parts=[`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#${id})">`,box(...frame,'#edf1ec')];
  for(const [type,color] of [['green','#d5e4d4'],['water','#bddddd']])parts.push(layer(streets.areas.filter(a=>a[0]===type).map(a=>a[1]),project,frame,`fill="${color}"`,true));
  if(detail)parts.push(layer(streets.buildings.map(b=>b[1]),project,frame,'fill="#d9d9d1"',true));
  for(const road of ['road','path'])parts.push(layer(streets.roads.filter(r=>r[0]===road).map(r=>r[4]),project,frame,`fill="none" stroke="${road==='road'?'#ffffff':'#d0d5c9'}" stroke-width="${detail?(road==='road'?6:2):1.5}"`,false));
  if(detail)parts.push(layer(stations.platforms.C3,project,frame,'fill="#9eabb4" stroke="#7a8d9a" stroke-width="1"',true));
  return parts.join('');
}
function trace(points,project){
  const d=line(points,project);
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="white" stroke-width="8"/><path d="${d}" stroke="#057666" stroke-width="4.5"/></g>`;
}
const labels=[
 ['shihjia','獅甲站・起點',[644,366,180,35]],['kaixuan','凱旋站 R6',[699,468,164,35]],
 ['c3-star','前鎮之星 C3',[698,550,180,35]],['decathlon','夢時代／迪卡儂',[324,523,210,35]],
 ['exhibition','高雄展覽館',[238,380,178,35]],['music','高雄流行音樂中心',[376,191,206,35]],
 ['ruh5','駁二・路人咖啡',[191,281,187,35]],['ice','福泉冰店',[114,204,126,35]],
 ['ferry','鼓山輪渡站',[17,250,156,35]],['tunnel','中山大學隧道口',[22,103,187,35]],
 ['hamasen','哈瑪星・終點',[192,148,160,35]],['qianjin','前金運動中心',[467,102,172,35]],['gym','泓荒之力健身房',[581,268,196,35]]
];
function marker(point,rect,name,kind='stop') {
  const [x,y]=point,[l,t,w,h]=rect,color=kind==='service'?'#716349':'#104c46';
  const a=Math.max(l,Math.min(x,l+w)),b=Math.max(t,Math.min(y,t+h));
  return `<path d="M${f(x)} ${f(y)}L${f(a)} ${f(b)}" stroke="${color}" stroke-width="1.4"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="${kind==='service'?'#e0b66e':'#ffca68'}" stroke="${color}" stroke-width="2"/>`+box(...rect,color,8)+words(l+w/2,t+h*.70,name,21,650,'#fff','text-anchor="middle"');
}
export function drawHarborCard(route,pois) {
  const geo=route.geometry[0].coordinates.map(xy),byId=new Map(pois.map(p=>[p.poiId,p]));
  const point=id=>xy(byId.get(id).coordinates);
  const overview=projection([...geo,point('qianjin'),point('gym')],[70,149,754,410]);
  const frame=[12,94,876,506], hotspots=[];
  const parts=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc"><title id="title">「公民參與討論」最推薦的跑步路線</title><desc id="desc">獅甲至哈瑪星，經捷運凱旋站及輕軌前鎮之星。下圖放大車站步行路段。</desc><g font-family="Noto Sans TC,Microsoft JhengHei,sans-serif">`,box(0,0,width,height,'#faf8f0'),box(0,0,width,85,'#143f43'),words(26,33,'「公民參與討論」最推薦的跑步路線',22,600,'#e2eade'),words(30,69,'獅甲 → 哈瑪星',31,700,'white'),words(868,57,route.display.distance,30,700,'#ffda89','text-anchor="end"'),base('overview',frame,overview.project,false),trace(geo,overview.project),`<path d="${line(gymSpur.map(xy),overview.project)}" fill="none" stroke="#906822" stroke-width="3" stroke-dasharray="6 4"/>`];
  function add(id,name,loc,rect,service=false) {
    parts.push(marker(loc,rect,name,service?'service':'stop'));
    hotspots.push({poiId:id,x:f(loc[0]/width*100),y:f(loc[1]/height*100),label:name,labelBox:rect});
  }
  for(const [id,name,rect] of labels)add(id,name,overview.project(point(id)),rect,id==='gym'||id==='qianjin');
  parts.push(words(850,140,'↑ 北',21,650,'#345251','text-anchor="end"'),'</g>',words(23,635,'凱旋站與前鎮之星怎麼走',28),words(23,665,'從獅甲往夢時代',19,500));
  const westCross=xy([22.5985266,120.3136682]),exit3=xy([22.5976428,120.3142892]),r6=point('kaixuan'),c3=point('c3-star');
  const zoomFrame=[12,681,525,322],inset=projection([westCross,c3,r6,exit3],[123,723,295,244]);
  parts.push(base('stations',zoomFrame,inset.project,true),trace(geo,inset.project),marker(inset.project(westCross),[203,697,150,32],'時代大道'),marker(inset.project(exit3),[246,799,183,32],'凱旋站 3 號口'));
  add('kaixuan','凱旋站 1 號口',inset.project(r6),[52,911,174,33]);
  add('c3-star','前鎮之星',inset.project(c3),[331,957,147,32]);
  parts.push('</g>',words(555,715,'中山三路西側',24),words(555,746,'過時代大道的行穿線，',19,500),words(555,772,'沿站側人行道經 3 號口。',19,500),words(555,821,'凱旋站 1 號口',24),words(555,852,'B1 穿堂可使用寄物櫃。',19,500),words(555,902,'前鎮之星 C3',24),words(555,933,'走凱旋四路行穿線到月台外；',19,500),words(555,959,'折回時代大道，往夢時代。',19,500),words(20,1037,'綠線　正式路線　　 虛線　泓荒之力選走支線',18),words(880,1037,'© OpenStreetMap contributors',15,500,'#426160','text-anchor="end"'),'</g></svg>');
  return {svg:parts.join('\n')+'\n',card:{id:'harbor-station-walk',asset:'assets/routes/harbor-station-walk.svg',width,height,credit:'跑出你的高雄；圖資 © OpenStreetMap contributors',publishedAt:null,hotspots}};
}
