// Harbor 108, C6 to the southeast terminal approach. In the same local
// frames as west-tram, library-turn, xinguang-north and star-promenade.
// Side elevations follow the street survey footprints. Small dimensions,
// materials, planting and occupancy are estimates. No new route geometry.
import {at as rail} from './west-tram.js';
import {gymBay as gym} from './gym-shopfront.js';
import {parkedVehicles} from './harbor-south-details.js?v=bay26';

const south=(s,r)=>[1165+.9465*s+.3227*r,-66.1-.3227*s+.9465*r];
const north=(x,b)=>[x,b-.36*x];
const wharf=(s,r)=>[685.6-.8944*s-.4472*r,-5.4-.4472*s+.8944*r];
const ink=0x283638,steel=0x778383,silver=0xb2bfbe,cream=0xe7e5d9;
const glass=0x476270,gold=0xba9558,red=0xa84233;

export function asiaGround({quad,strip}){
  const band=(p,a,b,l,r,y,m)=>quad(p(a,l),p(a,r),p(b,l),p(b,r),y,m);
  const line=(p,a,l,b,r,y=.084,m='line',w=.12)=>strip([p(a,l),p(b,r)],w,m,y);
  // Short returns through the *existing* openings on the west side.
  // End before all pavement joins and do not cover the rail crossings.
  for(const [s,t,a,b] of [[750,749,-22,-112],[997,999,-24,-110],
    [1152,1153,-22,-127],[1289,1290,-25,-147]]){
    const c=r=>s+(t-s)*(r-a)/(b-a);
    const at=(r,d)=>rail(c(r)+d,r);
    const w=s===1152?5.9:3.03;
    band(at,a,b,-w,w,.068,'road');
    for(const dir of [-1,1]){
      const edge=dir*w;
      line(at,a,edge-dir*.25,b,edge-dir*.25);
      band(at,a,b,edge,edge+dir*2.76,.073,'slabs');
      if(s===1152)line(at,a,edge,b,edge,.079,'parkCurbRed',.18);
    }
    for(let r=a-4;r>b+4;r-=9)line(at,r,0,r-4,0,.082,'yellow');
  }
  // Mark the eastern service streets separately from the above arms.
  for(const [s,t,a,b] of [[747,746,43,122],[842,842,43,123],[970,970,47,141],[1154,1152,44,154]]){
    const at=(r,d)=>rail(s+(t-s)*(r-a)/(b-a)+d,r);
    for(const side of [-1,1])line(at,a,2.78*side,b,2.78*side,.073);
    for(let r=a;r<b-4;r+=8.8)line(at,r,0,r+3.9,0,.074,'yellow');
    line(at,a,-2.7,a,-.13,.077,'line',.31);
  }
  // The dark path at C7 has two fine white sides. Its concrete edge
  // and the raised station deck are already in the street layer.
  const track=(s,r)=>rail(s,r+(s-1167)/107);
  for(const [a,b] of [[1168,1173.6],[1178.3,1242.4],[1247.8,1273]]){
    band(track,a,b,-1.41,1.41,.101,'road');
    for(const r of [-1.34,1.24])band(track,a,b,r,r+.099,.104,'line');
  }
  // The curved white return lines stay inside the drop-off.
  for(const [s,sign] of [[1460,-1],[1528,1]]){
    const arc=[];
    for(let i=0;i<=9;i++){
      const a=i*Math.PI/18;
      arc.push(rail(s+3.6*sign*Math.sin(a),-13.08+3.6*Math.cos(a)));
    }
    strip(arc,.112,'line',.105);
  }
  line(rail,1460,-9.48,1528,-9.48,.105);
  // Inside two parking courts. The open lane in each leads to the
  // street, outside the public walking strip. Separate scooter pockets.
  for(const [a,b,r] of [[862,983,-25],[1011,1125,-33],[1315,1417,-65],[1315,1417,-106]]){
    band(rail,a,b,r-9,r+6,.067,'quayApron');
    for(let s=a;s<b-2;s+=2.66)line(rail,s,r-5.06,s,r,.074,'line',.089);
    line(rail,a,r,b,r,.074);
  }
  for(let s=1176;s<1204;s+=1.14)line(rail,s,-23,s,-20.6,.092,'line',.07);
  band(rail,1176,1204,-23.2,-20.5,.087,'quayApron');
  // Grey modules between Chenggong and the library. Keep breaks over
  // the existing driveway aprons and leave the forecourt shader visible.
  for(const [a,b] of [[-191,-169],[-156,-125],[-118,-94],[-88,-71]]){
    band(south,a,b,-1.16,1.26,.089,'northSlate');
    for(let s=a+.7;s<b-.1;s+=1.3)band(south,s,s+.024,-1.16,1.26,.091,'slabs');
  }
  // Xinguang south side, apron in front of the library's neighbouring
  // car park. Interrupt the second row before both turn-ins.
  band(south,71,143,11.8,41,.061,'quayApron');
  for(const [a,b] of [[73,103],[111,139]])for(const r of [17,32]){
    for(let s=a;s<=b;s+=2.62)line(south,s,r,s,r+5.14,.071,'line',.092);
    line(south,a,r,b,r,.071);
  }
  // Continue into the three minor alleys behind the commercial frontage.
  // Stop at the edge of the yellow boxes modeled by northPaving.
  for(const [a,b,c,d] of [[983.5,269,973,238],[1155.8,264,1143,223],[1201,263,1190,226]]){
    const at=(k,r)=>north(a+(c-a)*k+r,b+(d-b)*k);
    band(at,0,1,-2.22,2.22,.071,'road');
    for(const r of [-2.17,2.17])line(at,0,r,1,r,.079,'parkCurbRed',.105);
  }
  band(gym,-76,-8,-6.6,.35,.068,'brick');
  for(let s=-72;s<-11;s+=4.43)line(gym,s,-6.6,s,.2,.074,'slabs',.105);
  // Behind the first two rows opposite the grass tracks. Keep out of
  // the southwest corner of the lot, which tapers toward the inlet.
  for(const r of [44,60])for(let s=50;s<126;s+=2.56)
    line(wharf,s,r,s,r+5.4,.084,'line',.083);
  for(let s=12;s<136;s+=9)line(wharf,s,6.2,s+3.6,6.2,.082);
  for(const s of [24,88,134]){
    line(wharf,s,4.4,s+3.15,4.4,.083,'line',.19);
    for(const sign of [-1,1])line(wharf,s+2,4.4+sign*.52,s+3.15,4.4,.083,'line',.17);
  }
}

function details(kit){
  const {panel,P,beam,tree}=kit;
  const along=p=>(a,b,r,y,h,d,c)=>panel(p(a,r),p(b,r),y,h,d,c);
  const tube=(a,y,b,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const post=(p,h,r,c,y=.08)=>tube(p,y,p,h,r,c);
  const light=(p,s,r,dir,h=6)=>{
    post(p(s,r),h,.079,silver);
    post(p(s,r),.51,.147,steel);
    tube(p(s,r),h-.66,p(s,r+dir*1.35),h+.15,.046,silver);
    panel(p(s,r+dir),p(s,r+dir*1.92),h+.16,.128,.29,ink);
    panel(p(s,r+dir*1.13),p(s,r+dir*1.84),h+.088,.041,.21,cream);
  };
  const pane=(p,a,b,r,y,h,side,tint=glass,n=Math.ceil((b-a)/1.48))=>{
    const face=along(p);
    face(a,b,r,y,h,.12,tint);
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n;
      face(t-.041,t+.041,r+side*.09,y,h,.12,silver);
    }
    for(const d of [-.49,.31])face(a,b,r+side*.09,y+h*d,.081,.13,steel);
  };
  const stake=(p,s,r,h)=>{
    const v=p(s,r);
    for(const a of [.26,2.36,4.45]){
      const end=p(s+.84*Math.cos(a),r+.84*Math.sin(a));
      tube(end,.11,v,h,.035,0x98714d);
    }
    post(v,h+.03,.159,ink,h-.07);
  };
  const shade=(p,s,r,size)=>{
    const v=p(s,r);
    tree(...v,size,1.17,.1,.45);
    post(v,size*2.47,.165*size,0x6f5c4e);
    for(const d of [-1,1])tube(v,size*1.72,p(s+d*1.25,r+.35),size*3.7,.114*size,0x78654f);
  };
  return {...kit,...parkedVehicles(kit),along,tube,post,pane,light,shade,stake};
}

// Chenggong 2nd Rd. The red gate and arcade front have their own
// geometry in west-tram. Continue around their sides and into the block.
function c6(d){
  const {along,shade,pane,post,panel,light,car}=d;
  const f=along(rail);
  for(const [a,b,r] of [[615,649,-37.88],[694,709,-47.86],[754,836,-155.28]]){
    for(const y of [2.09,5.21,8.25]){
      f(a,b,r,y,1.77,.2,0x475a5a);
      f(a,b,r+.09,y-.91,.25,.59,cream);
      for(let s=a;s<b;s+=4.81)f(s,s+.32,r+.18,y,2.13,.34,0xc1b7a7);
    }
    f(a-.31,b+.31,r,9.42,.34,1.3,steel);
  }
  for(const [s,r] of [[627,-29],[636,-25],[650,-29],[669,-62],[680,-42],[690,-33],
    [708,-31],[718,-44],[736,-46],[738,-70],[759,-56],[773,-52],[791,-51],[811,-44],[829,-38]])
    shade(rail,s,r,1.11+.32*Math.sin(s));
  // C6 side screen and the reverse of its low plinth.
  for(const r of [-5.31,-5.59])for(const y of [.35,.58])f(617,677,r,y,.065,.078,silver);
  for(let s=617;s<678;s+=3.2)post(rail(s,-5.46),.69,.048,steel);
  // June 2026. Planting and the wire on the west, red hydrant on
  // the approach side of the gate. All are outside the pedestrian strip.
  for(const [a,b] of [[618,674],[696,731],[769,850]]){
    for(let s=a;s<b-1;s+=3.22){
      const top=1.39+.19*Math.sin(s),end=Math.min(b,s+3.2);
      f(s,end,-6.37,top*.5+.09,top,1.19,s%5<3?0x456630:0x587137);
      f(s,end,-6.29,top+.15,.29,1.21,0x718843);
    }
    for(const y of [2.06,2.6])f(a,b,-5.6,y,.039,.04,0x586860);
    for(let s=a;s<b;s+=2.79){
      post(rail(s,-5.6),2.63,.046,0x4f655d);
      for(const sign of [-1,1])
        d.tube(rail(s,-5.6),2.05+.55*(sign>0),rail(s+2.7,-5.6),2.05+.55*(sign<0),.014,0x617266);
    }
  }
  const tap=rail(728,-3.91);
  post(tap,.83,.117,red);
  post(tap,.84,.165,0xd65a47,.73);
  d.tube(rail(727.77,-3.91),.54,rail(728.23,-3.91),.54,.08,red);
  for(const [a,b,r] of [[731,736,12],[764,770,13.4],[1179,1193,15.5],[1229,1241,15.7]]){
    for(const h of [.5,.94])f(a,b,r-.1,h,.05,.06,cream);
    for(let s=a;s<=b;s+=1.4)post(rail(s,r-.1),.97,.04,cream);
  }
  for(const s of [738,761]){
    for(const r of [-16,-22,-28]){
      post(rail(s,r),1.09,.105,ink);
      for(const y of [.52,.84])post(rail(s,r),y+.11,.109,gold,y);
    }
    for(const r of [-41,-71,-101]){
      const p=(u,v)=>rail(v,u);
      light(p,r,s,s<750?1:-1);
    }
  }
  // Return around the east corner on Zhengqin, leaving the side street
  // and the slot through to the apartment courtyards open.
  const side=(u,v)=>rail(758.2+v,u);
  for(const [a,b] of [[51,63],[63,75],[75,88],[93,115]]){
    pane(side,a,b,-.17,1.68,3.19,-1,0x465550,5);
    panel(side(a,-.37),side(b,-.37),3.61,.51,1.07,0xa25c4d);
    for(const y of [5.46,8.42]){
      pane(side,a+.4,b-.36,-.18,y,1.84,-1,glass,6);
      panel(side(a,-.4),side(b,-.4),y-.96,.28,1.22,0xb88069);
    }
  }
  for(const s of [741,752,835,849,963]){
    for(const r of [52,66,81,103])shade(rail,s,r,.69+.18*Math.cos(s+r));
  }
  // The lot below the low office is visible along almost 130 m of tread.
  for(const i of [0,2,3,7,9,10,12,14,17,18,19,23,25,29,33,36,41,44]){
    const s=863.33+2.66*i;
    car((x,y)=>rail(s+y,-27.53+(i%2?x:-x)),i,.072);
  }
  for(const s of [871,903,938,974])light(rail,s,-31.4,1,7.1);
  for(const i of [1,4,6,10,11,13,19,21,27,31,34,36,38])
    car((x,y)=>rail(1012.33+i*2.66+y,-35.5+x),i+1,.073);
  for(let i=0;i<7;i++)shade(rail,877+i*11,70+12*Math.sin(i),.93);
}

// Software park reflected side curtain wall, the finned return above the
// recessed lobby and the tall, segmented entrance marker. Corner study:
// ivsr.org.tw/ksp/introduce, takao.kcg.gov.tw/issue/article/161.
function c7(d){
  const {along,post,pane,tube,shade,scooter,light}=d;
  const side=(r,u)=>rail(1174.36+u,r),f=along(side),edge=along(rail);
  f(-126,-55,-.19,23.37,38.24,.34,0x728999);
  for(let i=0;i<10;i++){
    const h=5.33+i*3.85;
    f(-126,-55,-.43,h,.38,.62,0xbac1bf);
    f(-126,-55,-.62,h+.32,.08,.37,0x506671);
    f(-84,-79,-.85,h+1.69,3.34,1.91,0x3a464a);
    f(-83.7,-79.3,-1.88,h+1.74,.34,.17,silver);
  }
  for(let r=-126;r<-56;r+=4.83)f(r,r+.104,-.51,23.5,38,.21,silver);
  for(const r of [-126,-95,-88,-57])f(r,r+2.42,-.92,22.04,43.96,1.76,0x595957);
  f(-127,-54,-.21,43.57,.54,3.73,ink);
  pane(side,-121,-60,-.4,2.37,4.39,-1,0x344953,26);
  for(let r=-119;r<-65;r+=6.84)f(r,r+.51,-1.1,2.35,4.67,1.19,steel);
  for(const r of [-115,-91,-69,-38])light(side,r,-9,1,7.76);
  for(const r of [-118,-102,-86,-66,-47,-33])shade(rail,1168,r,.87);
  for(const i of [1,2,4,7,8,9,11,15,16,17,19,22])
    scooter((x,y)=>rail(1176.57+1.14*i+y,-21.8+x),.09,5+i);
  for(let i=0;i<6;i++){
    const y=1.07+i*1.74;
    edge(1181,1183.6,-39,y,1.69,.8,0x52646b);
    edge(1181.14,1183.48,-38.57,y,1.47,.134,[0xd9a35c,0xa95539,0x927a6e,0x406c89,0xada48a,0xb9c0bd][i]);
  }
  for(const s of [1180.92,1183.68])post(rail(s,-39),10.88,.117,silver);
  // Rear face of the C7 charging shelter, backlit posts and slim trough.
  for(const [r,sign] of [[2.36,-1],[15.49,1]]){
    edge(1199.56,1216.05,r+.11*sign,3.19,.21,.27,0x5c7779);
    for(const s of [1200.1,1204,1208,1212,1215.6]){
      tube(rail(s,r),2.51,rail(s,r-sign*.86),3.26,.056,silver);
      edge(s-.47,s+.47,r-.49*sign,3.14,.066,.21,cream);
    }
  }
  for(const [s,r] of [[1018,95],[1038,91],[1050,134],[1122,128],[1133,86],[1132,116],[1177,61],
    [1210,70],[1232,78],[1251,87]])shade(rail,s,r,1.12);
}

// South parking, the east lobby and the office forecourt. The southern
// door line is kept behind the pedestrian apron. KECC outdoor plaza and
// arrival photos, kecc.com.tw/zh-tw/rental-venue/space/20.
function exhibition(d){
  const {along,panel,post,tube,light,shade,car}=d;
  const edge=along(rail);
  for(const [k,r] of [[0,-65],[1,-106]]){
    for(const i of [0,1,3,5,9,10,12,15,17,18,19,22,26,32,35]){
      if(k===1&&i%3)continue;
      const s=1316.33+i*2.66;
      car((x,y)=>rail(s-y,r-2.55+(i%2?x:-x)),i+2*k,.069);
    }
    for(const s of [1313,1367,1419])light(rail,s,r-7,1,7.98);
  }
  for(const s of [1317,1332,1341,1356,1372,1388,1407,1421])shade(rail,s,-48,.92);
  // Add depth to the south wall's service bays, without blocking the
  // adjoining drive or adding a service point to the public itinerary.
  for(const r of [-214,-185,-142,-104,-67]){
    const p=(a,b)=>rail(1449.14-.0102*(a+r)+b,a+r),f=along(p);
    f(-4,4,-.56,2.14,4.12,.27,0x667775);
    for(let j=0;j<13;j++)f(-3.86,3.86,-.73,.25+j*.29,.043,.113,silver);
    for(const a of [-4,4]){
      f(a-.13,a+.13,-.73,2.2,4.22,.39,steel);
      post(p(a,-1.55),1.1,.124,ink);
      for(const y of [.39,.83])post(p(a,-1.55),y+.135,.128,gold,y);
    }
    f(-4.3,4.3,-1,4.36,.28,2.17,silver);
  }
  for(const s of [1461,1476,1492,1509,1526]){
    const r=-7.45;
    for(const dir of [-1,1]){
      panel(rail(s-.86,r+dir*.85),rail(s+.86,r+dir*.85),.17,.15,.124,0x9e9e91);
      for(const y of [.34,.7])edge(s-.74,s+.74,r+dir*.7,y,.036,.042,0x67573f);
      for(const sign of [-1,1])post(rail(s+sign*.73,r+dir*.72),.77,.039,0x645846);
    }
  }
  // Guard post at the edge of the vehicle apron behind the flag row.
  edge(1433.2,1436.6,-17.8,.64,1.11,2.27,0x97978f);
  edge(1433.2,1436.6,-17.8,1.92,1.48,2.16,0x425960);
  edge(1432.97,1436.84,-17.8,2.76,.24,2.73,cream);
  for(const r of [-18.9,-16.7])for(const s of [1433.24,1434.9,1436.56])
    post(rail(s,r),2.73,.061,silver,1.11);
  // Slatted seats on the inner granite band, clear of the lobby axis.
  for(const s of [1465,1472,1512,1522,1531]){
    for(const side of [-1,1])edge(s+.91*side-.11,s+.91*side+.11,-18,.31,.44,.6,steel);
    for(let i=0;i<5;i++)edge(s-1.25,s+1.25,-18.27+i*.135,.557,.088,.11,0x785c48);
  }
  for(const [s,r] of [[1465,68],[1483,73],[1498,88],[1538,68],[1563,82],[1582,78],
    [1597,59],[1622,65],[1658,62],[1681,63]])shade(rail,s,r,.96);
  // Non-continuous equipment screen. The openings for traffic and the
  // two separate crossings beyond the north end stay open.
  for(const [a,b] of [[1565,1587],[1593,1600]]){
    for(const h of [.26,.82])edge(a,b,-4.73,h,.043,.065,silver);
    for(let s=a;s<b;s+=2.35)post(rail(s,-4.73),.86,.048,steel);
  }
  for(const s of [1604.7,1616.4]){
    edge(s-1.25,s+1.25,-3.57,5.96,.93,2.14,0xc2c6bc);
    for(const y of [5.71,5.91,6.11])edge(s-1,s+1,-2.46,y,.091,.07,steel);
  }
  for(const s of [1631.2,1642.1]){
    for(const r of [6.4,14.8]){
      const sign=s<1640?1:-1;
      for(const y of [2.95,3.29])tube(rail(s+.14*sign,r),y,rail(s+.23*sign,r),y,.12,ink);
    }
  }
  for(const r of [-6.6,-11.7,-17,-22.7]){
    panel(rail(1640.7,r),rail(1640.7,r+3.06),3.88,.22,1.03,cream);
    for(const sign of [.07,2.99])post(rail(1640.41,r+sign),3.81,.066,steel);
  }
}

function library(d){
  const {along,panel,tube,post,shade,car,scooter}=d;
  // Southern service lane. Stay on the road side of the hedges, with
  // gaps at each break in the recorded kerb. The first row follows the
  // smaller marked pockets already in exhibitionGround.
  const avenue=(s,r)=>[979+s*.943+r*.333,-2-s*.333+r*.943];
  for(const s of [14.84,20.52,46.84,58.2,63.88,81.84,93.2,111.84])
    car((x,y)=>avenue(s+x,-3.25+y),Math.round(s),.076);
  for(const i of [0,1,4,6,8,9,12,15,17,18,20,23,25]){
    car((x,y)=>south(73.31+i*2.62+y,6.42+(i%3?x:-x)),5+i,.08);
  }
  for(const r of [17,32])for(const i of [0,2,3,4,6,9,10,16,17,18,21,23])
    car((x,y)=>south(74.31+2.62*i+y+(i>13?1.32:0),r+2.54+x),i+r,.075);
  for(const i of [1,3,4,7,9,12,14])scooter((x,y)=>south(86.61+i*1.25+y,-6.94+x),.076,i);
  const front=along(south);
  for(const s of [81,103,114,137]){
    post(south(s,13.6),5.75,.078,silver);
    for(const sign of [-1,1]){
      tube(south(s,13.6),5.18,south(s+1.12*sign,13.6),6.12,.052,silver);
      front(s+.86*sign,s+1.79*sign,13.6,6.1,.112,.25,steel);
    }
  }
  for(const s of [81,94,113,133,142])shade(south,s,42,.87);
  // Library rooftop terraces and circular skylight seen across Xinguang
  // (khh.travel/zh-tw/attractions/detail/66). One existing 33 m roof.
  const lib=(s,r)=>[1173.9+.94065*s-.33936*r,-28.2-.33936*s-.94065*r];
  const rim=along(lib);
  for(const r of [-.55,-68.7]){
    rim(1,69,r,33.36,.73,.69,cream);
    for(const h of [33.9,34.21])rim(1,69,r,h,.051,.052,steel);
    for(let s=1;s<69;s+=3.39)post(lib(s,r),34.24,.043,steel,33.64);
  }
  const arc=(i,r)=>lib(36+r*Math.cos(i*Math.PI/18),-35+r*Math.sin(i*Math.PI/18));
  for(let i=0;i<36;i++){
    panel(arc(i,10.4),arc(i+1,10.4),34.21,2.38,.39,glass);
    panel(arc(i,10.4),arc(i+1,10.4),35.36,.19,.6,cream);
    post(arc(i,10.64),35.46,.058,silver,33);
  }
  for(const s of [4.4,8.8,16.5,22,32,48,53,61,66.5])d.tree(...lib(s,-3.9),.5+.12*Math.cos(s),1.06,33.09);
  // Soffit recess and light bars above the open square, beside the
  // existing stair. Hold the open middle span in the reverse view.
  for(const [a,b] of [[2.1,16.3],[50.6,68.3]]){
    for(const r of [-2.4,-4.8,-12,-15.1]){
      rim(a,b,r,7.21,.21,.28,0x797c72);
      for(let s=a+.4;s<b-2.8;s+=3.33)rim(s,s+2.52,r,7.083,.071,.21,0xfff5d9);
    }
  }
}

// Looking north past the turnaround and across Zhonghua 4th Road.
// Keep the gym lettering and its recessed doorway on the surveyed bays.
function gymStreet(d){
  const {along,post,panel,pane,light,shade,scooter}=d;
  const face=along(gym);
  for(const [a,b,y,col] of [[-73,-46,9,0xc5bfb4],[-43,-28,10,0x9a8172],[-27,-12,12,0xb1ac9e],[-11.4,-3.5,8.3,0xb09e87]]){
    const r=a<-45?.73:.36;
    face(a,b,r+1.91,y/2,y,3.74,col);
    pane(gym,a+.33,b-.44,r-.21,1.62,3.03,-1,0x34494b);
    face(a,b,r-.78,3.34,.31,2.33,steel);
    for(let i=a;i<b-1.2;i+=5.2){
      face(i,i+.32,r-.39,1.76,3.48,.58,col);
      for(let h=5.27;h<y-.79;h+=3.04){
        const k=Math.min(b-.33,i+4.72);
        pane(gym,i+.59,k,r-.15,h,1.52,-1,glass,3);
        face(i+.37,k+.12,r-.29,h-.83,.25,.96,cream);
      }
    }
  }
  for(const s of [-70,-43,-21])light(gym,s,-9.7,-1,6.8);
  for(const s of [-58,-50,-39,-21,-13])shade(gym,s,-5.75,.73);
  for(const i of [1,2,5,8,9,12,13,15])scooter((x,y)=>gym(-35+i*1.17+y,-1.16+x),.07,i);
  for(const [i,s] of [14.6,15.6,17.6,20.3,22.3,29.3,31.3,44,45,46,49,54,55].entries())
    scooter((x,y)=>gym(s+y,-1.27+x),.075,i);
  // White aquarium fascia and warm yellow strip facing the side lane.
  face(47.7,68.5,-37,4.57,1.29,.12,0xf2eee1);
  face(47.7,68.5,-36.91,4.04,.21,.09,0xe1b333);
  for(const s of [49,52.2,55.3,59.4,62.6,66])face(s,s+1.5,-36.87,4.7,.48,.074,0x627c4d);
  // Flush sill, brass door pulls and white downlights between the
  // original piers. The pots and door lettering have their own layer.
  for(const [a,b] of [[-2.87,-.19],[.29,2.87],[3.43,7],[7.66,12.6]]){
    const m=(a+b)*.5;
    face(a,b,1.61,.111,.053,1.6,0x766f62);
    face(a+.22,b-.22,1.29,.144,.017,.67,0x414443);
    for(const i of [-1,1]){
      const s=m+i*.17;
      post(gym(s,2.24),1.49,.019,0xc6b08c,.71);
      for(const y of [.74,1.46])panel(gym(s,2.24),gym(s,2.45),y,.033,.036,gold);
      post(gym(m+i*.77,.66),2.92,.108,cream,2.85);
    }
    face(m-.036,m+.036,2.34,1.25,2.18,.058,silver);
  }
  // Tilework and returned corners across the slow lane.
  for(const [a,b,r] of [[-66,-25,-43.7],[-21,34,-45.1],[47,68,-38.1]]){
    for(let s=a;s<b-1;s+=5.79){
      const u=r-(s-a)*.044;
      if(a<-30)pane(gym,s,Math.min(s+5.6,b),u,2.22,4.1,1,0x405456,3);
      face(s,s+.45,u+1.52,3.22,.31,2.65,steel);
      face(s,Math.min(s+5.77,b),u+1.52,3.42,.12,2.71,0x9f9c90);
    }
  }
  for(const s of [-59,-45,-24,-2,13,29,49,65])shade(gym,s,-35.5-.033*s,.8);
}

// June view along the return carriageway. Continue the brick and stone
// arcades around the mouths of the alleys. Do not fill the alleys with
// a regular line of unrelated buildings.
function returnStreet(d){
  const {along,panel,pane,post,light,shade}=d;
  const f=along(north);
  for(const [x,b,k,depth,dir,h,clad] of [[977.42,274.8,.303,20,1,4.96,0x956454],
    [990.54,273.8,.34,26,-1,5.36,0x8d4a3d],[1119,269,.337,39,-1,5.05,0x9e7868],
    [1154,269,.337,31,1,5.07,0xa28073],[1160,268,.297,32,-1,4.29,0xb79686],
    [1207.8,268,.302,25,-1,4.3,0x9c7962]]){
    const p=(u,v)=>north(x-u*k+v*dir,b-u),g=along(p);
    for(let i=0;i<depth-3;i+=6.25){
      const j=Math.min(depth,i+6.22);
      pane(p,i,j,.03,h/2,h,1,i%3?0x425860:0x36484f,4);
      g(i,i+.59,.32,h*.5,h,.69,clad);
      g(i,j,.28,h-.28,.56,.69,clad);
      if(i>10)continue;
      g(i,j,.42,h+.33,.23,.94,cream);
      pane(p,i+.16,j-.15,.11,h+1.8,2.04,1,glass,4);
    }
    if(x===1119){
      g(0,11.5,.61,3.71,1.21,.21,cream);
      for(const [h,c] of [[4.1,0xec7421],[3.36,0xb73625],[3.17,0x167750]])g(0,11.5,.74,h,.14,.13,c);
    }
  }
  // Bronze-framed entry behind the stair, beneath the existing 85
  // canopy. Recessed mats, paired handles and two contrasting side bays.
  for(const [a,b] of [[1050,1058],[1060,1066],[1066,1072],[1074,1082]]){
    const mid=(a+b)/2,c=a===1060||a===1066?gold:0x8f8177;
    f(a,b,262.65,2.24,3.36,.19,a<1060||a>1070?0x3b555e:0x313e41);
    f(a,b,262.78,4.16,.76,.27,c);
    for(const x of [a,mid,b])f(x-.069,x+.069,262.87,2.16,3.16,.17,c);
    f(a,b,262.87,3.55,.14,.19,c);
    f(a+.37,b-.37,264.15,.554,.025,1.59,0x5e514e);
    for(const x of [mid-.19,mid+.19])post(north(x,263.03),1.99,.034,c,1.14);
  }
  for(const s of [1051,1057,1076,1082]){
    f(s-1.8,s+1.8,271.87,.93,.23,1.05,0x79685d);
    f(s-1.66,s+1.66,271.81,1.21,.42,.85,0x57713e);
    for(let i=0;i<6;i++)post(north(s-1.32+i*.54,271.82),1.58+.12*Math.sin(i+s),.27,i%3?0x688040:0x7a8b46,1.38);
  }
  // Inset shutters and paired door handles, set well back from the pier
  // line. Work in individual bays so they don't cross the corner cuts.
  for(const [a,b,r,closed] of [[957,960,270.05,0],[968,971,270.05,0],[997,1000,271,1],
    [1012,1015,271,0],[1133,1136,266.46,1],[1139,1143,266.46,0],[1162,1167,267.98,1],
    [1174,1179,267.98,0],[1193,1196,267.98,0],[1214,1217,267.98,0],[1226,1230,267.98,1]]){
    const m=(a+b)/2;
    if(closed){
      f(a,b,r,1.48,2.71,.13,0x828682);
      for(let i=0;i<15;i++)f(a+.03,b-.03,r+.08,.25+i*.175,.034,.048,0xa7aba6);
    }else{
      f(a,b,r,1.39,2.62,.13,0x344a51);
      for(const x of [a,m,b])f(x-.034,x+.034,r+.1,1.42,2.62,.096,silver);
      for(const x of [m-.13,m+.13])post(north(x,r+.21),1.38,.023,silver,.71);
      f(a,b,r+.13,2.47,.096,.12,silver);
    }
  }
  for(const s of [974,994,1018,1095,1136,1161,1182,1211,1232,1261]){
    shade(north,s,317.62,.87+.21*Math.cos(s));
    if(s%2===0)light(north,s,319.3,1,8.36);
  }
}

// 2026 southern play area visible from the C8 park loop. Keep scenery
// over the existing pond and within the green parcel south of the tracks.
// kcg.gov.tw news 9D7925FBF078AAF9, news111.com.tw/news/51/11171.
function park(d){
  const {tube,post,shade,panel,slab}=d;
  const surface=(s,r,w,h,y,col)=>{
    const pts=Array.from({length:32},(_,i)=>rail(s+w*Math.cos(i*Math.PI/16),r+h*Math.sin(i*Math.PI/16)));
    slab([...pts,pts[0]],y,col);
  };
  // C8, opposite the roof. The access road and both approaches to
  // the rail crossings stay clear. Stakes and paired seats on the lawn
  // have different elevations from the low panel below the station roof.
  const strip=(x,r)=>north(x,266.6+r);
  const face=d.along(strip);
  for(const [a,b] of [[781,797],[805,818],[823,849],[854,863]]){
    face(a,b,-3.55,.193,.194,1.21,0xaea99f);
    for(let x=a;x<b-.2;x+=2.11){
      const h=.37+.12*Math.sin(x);
      face(x,Math.min(b,x+2.08),-3.55,.27+h/2,h,1.09,x%4<2?0x638140:0x57713a);
    }
  }
  for(const x of [775,796,818,846,865,894]){
    post(strip(x,-5.74),3.76,.065,cream);
    post(strip(x,-5.74),3.83,.352,cream,3.74);
    for(const sign of [-1,1])tube(strip(x,-5.74),3.19,strip(x+sign*.35,-5.74),3.73,.033,silver);
  }
  for(const x of [792,814,839,872,892]){
    for(const k of [-1,1])face(x+.81*k-.11,x+.81*k+.11,-6.93,.27,.39,.53,steel);
    for(const r of [-7.11,-6.96,-6.81,-6.66])face(x-1.14,x+1.14,r,.51,.107,.127,0x986644);
  }
  // Shallow, scalloped basin around planted islands. Do not widen the
  // separate harbour water polygon or extend the route onto this apron.
  for(const [i,[s,r,w,h]] of [[1633,-115,15,23],[1642,-136,20,21],[1651,-161,22,23],
      [1642,-187,18,24],[1662,-205,15,19],[1673,-223,13,15]].entries()){
    surface(s,r,w+2,h+2,.126+i*.0005,0xdbe2d9);
    surface(s,r,w,h,.14+i*.001,0x92d6dd);
    surface(s,r,w-2.1,h-1.9,.152+i*.001,0x54b5c7);
  }
  for(const [s,r,w,h] of [[1635,-149,6.8,7.1],[1667,-178,8,9],[1641,-210,9,11],[1652,-117,7.7,9.7]]){
    surface(s,r,w,h,.169,0xe8e1d0);
    surface(s,r,w-.88,h-.84,.177,0x86a354);
    shade(rail,s,r,.72);
  }
  // Three parallel white chutes on one inclined frame.
  const at=(u,v)=>rail(1662-u,-160+v);
  const height=t=>.41+5.36*(1-t*t*(3-2*t));
  for(let i=0;i<24;i++){
    const t=i/24,b=t+1/24,y=height(t),z=height(b);
    for(let j=-1;j<=1;j++){
      const x=j*1.51;
      const a=at(15*t,x-.72),p=at(15*t,x+.72),q=at(15*b,x+.72),r=at(15*b,x-.72);
      if(!j){
        const start=at(15*t,-2.23),end=at(15*t,2.23);
        slab([start,end,at(15*b,2.23),at(15*b,-2.23),start],
          y,0xf3f4ef,v=>v===start||v===end?0:z-y);
      }
      tube(a,y+.06,r,z+.06,.144,cream);
      if(j===1)tube(p,y+.06,q,z+.06,.144,cream);
    }
  }
  panel(at(-1,-2.28),at(-1,2.28),5.68,.21,2.1,cream);
  for(const v of [-2.21,2.21]){
    for(const u of [-2,0,4,8,11])post(at(u,v),u<0?6.77:height(u/15),.124,silver);
    tube(at(-2,v),6.75,at(0,v),6.75,.055,cream);
    tube(at(-2,v),6.75,at(-10,v),1.18,.066,cream);
  }
  for(let j=0;j<27;j++){
    const u=-10+.3*j;
    panel(at(u,-2.21),at(u,2.21),.26+.207*j,.216,.32,0xdfded6);
  }
  for(const [s,r] of [[1628,-106],[1631,-112],[1638,-130],[1644,-185],[1662,-208],[1669,-221]]){
    post(rail(s,r),2.33,.115,red);
    tube(rail(s,r),2.33,rail(s+1,r),2.81,.112,red);
    post(rail(s+1,r),2.88,.54,0xf0805d,2.74);
  }
  for(const [s,r] of [[1727,-37],[1737,-52],[1741,-69],[1728,-78],[1743,-103],
    [1713,-139],[1716,-152],[1699,-178],[1698,-201],[1704,-220],[1707,-235],[1685,-240]])
    shade(rail,s,r,.92+.17*Math.sin(r));
}

function quay(d){
  const {along,post,stake,shade,car,tube,panel}=d;
  const f=along(wharf);
  for(const r of [46.7,62.7])for(const i of [0,2,3,7,8,11,17,20,23,24,27])
    car((x,y)=>wharf(51.28+2.56*i+y,r+x),i+Math.floor(r),.068);
  for(const s of [25,42,60,87,104,126])shade(wharf,s,37.94,.94);
  for(const s of [13,28,42,57,74,88,101,119,132]){
    shade(wharf,s,-2.81,.76+.11*Math.sin(s));
    stake(wharf,s,-2.81,1.69);
  }
  // Leave the road/rail crossing open. The terminal-side bed stops
  // before the vehicle bays, with supports clustered around each trunk.
  for(const [a,b] of [[185,215],[231,258],[275,295]]){
    f(a,b,3.11,.195,.21,1.07,0xa59f91);
    f(a,b,3.11,.448,.34,.93,0x63763b);
    for(let s=a;s<b-1;s+=1.53)f(s,Math.min(b,s+1.54),3.12,.64+.039*Math.cos(s),.135,.86,s%4<2?0x748d4b:0x82985a);
    for(let s=a+2;s<b-2;s+=7.68){
      const p=wharf(s,-2.65);
      d.tree(...p,.81+.14*Math.sin(s),1,.4);
      stake(wharf,s,-2.65,1.98);
    }
  }
  // Across Haibian, the tree-lined median and return of the frontage.
  for(const s of [179,193,209,226,238,254,277,289,301,313]){
    shade(wharf,s,-26.48,1.16+.2*Math.sin(s));
    shade(wharf,s,-54.7,.96+.19*Math.cos(s));
  }
  for(const s of [189,216,244,269,294]){
    const a=wharf(s,4.59);
    post(a,3.14,.066,steel);
    tube(a,2.91,wharf(s,5.14),3.32,.048,silver);
    panel(wharf(s,4.95),wharf(s,5.41),3.31,.117,.31,silver);
  }
}

export function asiaBlocks(kit){
  const d=details(kit);
  const visible=p=>kit.nearby.has(kit.key(...p));
  if(visible(rail(788)))c6(d);
  if(visible(rail(1151)))c7(d);
  if(visible(rail(1527)))exhibition(d);
  if(visible(south(0,0)))library(d);
  if(visible(gym(0,0)))gymStreet(d);
  if(visible(north(1109,270)))returnStreet(d);
  if(visible(rail(1777,-114)))park(d);
  if(visible(wharf(117,0)))quay(d);
}
