// NW quadrant of Bo'ai / Dashun. Coordinates are walkway and curb estimates,
// not the camera's traffic lane. Street views and limitations in docs/heart-gaps-dec21.md.
// Model both passes against the same continuous curb. West is to the right
// of a southbound runner. The trees sit inside the block, away from the kerb.
export const westCurb=[[1332.7,-5208],[1334,-5200],[1336.6,-5181],
  [1339.9,-5158],[1344.4,-5134],[1344.4,-5130.9],[1343.8,-5128.7],
  [1342.4,-5126],[1340,-5124.8],[1337.5,-5124.35],[1332,-5123.14]];
export const vergeTrees=[
  [1324.7,-5200.4,.78],[1326.4,-5193,.71],[1328,-5183.3,.93],
  [1329.7,-5171,.92],[1331.1,-5161.5,.86],[1333.1,-5148,1.05],[1335.2,-5136.9,.91]
];
const median=(s,r=0)=>[1347.46+.163*s+r,-5211+s];

export function westTransferPaving(quad,strip,finish){
  finish('r13Grain','concrete_pavement_02.jpg',0xb2b2aa);
  // Ground within the setback, behind the public sidewalk. No alley or
  // shortcut across the base of the development is implied.
  const rows=[[1297,-5197,1312.9],[1299,-5181,1325],[1302,-5158,1328.5],
    [1304.4,-5139.1,1333],[1306,-5134,1334],[1309,-5126,1335]];
  for(let i=1;i<rows.length;i++){
    const [a,b,r]=rows[i-1],[c,d,s]=rows[i];
    quad([a,b],[r,b],[c,d],[s,d],.067,'r13Grain');
  }
  // Rounded corner at the west/north zebra heads. Both waiting areas are
  // on the pavement. The signal pole is set back from the dropped edge.
  for(let i=5;i<westCurb.length;i++){
    const p=westCurb[i-1],q=westCurb[i];
    quad(p,q,[1334,-5134],[1334,-5134],.08,'r13Granite');
  }
  strip(westCurb,.26,'slabs',.084);
  strip(westCurb.slice(0,5),.098,'parkCurbRed',.085);
  strip(westCurb.slice(7),.098,'parkCurbRed',.085);
  for(const [x,z] of vergeTrees){
    quad([x-.76,z-.85],[x+.76,z-.99],[x-.49,z+.98],[x+1.03,z+.84],.089,'r13Grain');
    strip([[x-.76,z-.85],[x+.76,z-.99],[x+1.03,z+.84],[x-.49,z+.98],[x-.76,z-.85]],.062,'slabs',.09);
  }
  // Tapered hatch on the NB side of the traffic divider. Its nose and
  // the left-turn stop bar both end before the crosswalk.
  strip([median(-10,1.92),median(49,2.37),median(69.8,1.24)],.113,'yellow',.069);
  for(let s=-9;s<68;s+=1.4)strip([median(s,.75),median(s+1.02,s>=48?2.32-(s-48)*.055:2+s*.007)],.16,'yellow',.069);
  for(const d of [-.17,.16])strip([[1343.7,-5136.5+d],[1359.3,-5139.7+d]],.105,'line',.069);
  strip([[1344.6,-5136.84],[1343.3,-5144.3],[1349.35,-5145.49],[1350.49,-5138.1]],.142,'line',.07);
  for(const offset of [-4.52,-8.04,-11.49]){
    const s=offset===-11.49?52:58;
    strip([median(s,offset),median(s+3.1,offset)],.215,'line',.071);
    for(const sign of [-1,1])
      strip([median(s+2.12,offset+.55*sign),median(s+3.22,offset)],.18,'line',.071);
  }
  for(const z of [-5191,-5176,-5154,-5140]){
    const x=z<-5181?1334+(z+5200)*.137:1336.6+(z+5181)*.166;
    quad([x+.11,z-.55],[x+.5,z-.62],[x+.3,z+.55],[x+.69,z+.48],.071,'road');
    for(let i=-5;i<=5;i++)strip([[x+.15+i*.016,z+i*.09],[x+.59+i*.016,z+i*.09-.065]],.043,'slabs',.074);
  }
}

export function westTransfer({panel,bar,post,tree,lights,steel,basalt,chalk}){
  for(const [x,z,k] of vergeTrees){
    const foot=[x,z],fork=[x-.06,z+.06];
    post(foot,.083,2.84,.103*k,0x716252);
    for(const side of [-1,1])bar(fork,1.85,[x+.34*side,z+.48*side],3.01,.061*k,0x756653);
    tree(x,z,k,.91,2.12,.5,true);
  }
  // Separate the reddish curb, the footway and the low traffic divider.
  for(let s=-9;s<68;s+=3.5)
    panel(median(s),median(Math.min(68,s+3.44)),.181,.226,1.22,0xb7b39f);
  for(const s of [3,37,66]){
    const q=median(s);
    post(q,.24,8.7,.106,steel);
    for(const side of [-1,1]){
      const elbow=median(s,side*1.59),tip=median(s,side*3.52);
      bar(q,7.8,elbow,8.69,.078,steel);bar(elbow,8.69,tip,8.91,.065,steel);
      panel(tip,median(s,side*4.38),8.91,.16,.39,chalk);
    }
  }
  lights([1341.9,-5136.4],[.982,-.19],1,'大順一路');
  for(const [x,z] of [[1341.56,-5138.72],[1341.74,-5137.88]]){
    panel([x-.31,z],[x+.31,z],1.03,1.82,.61,0x427563);
    panel([x-.35,z],[x+.35,z],1.98,.12,.71,0x385446);
    for(let i=0;i<4;i++)panel([x-.26,z+.322],[x+.216,z+.322],1+i*.085,.034,.036,basalt);
  }
  // Base of the western podium. Show the deep structural bays and
  // stair landings visible from the opposite side, not a guessed shopfront.
  const edge=(s,d=0)=>[1297.7+.128*s+d,-5197+s-.128*d];
  for(let i=0;i<=10;i++){
    const s=i*5.78;
    panel(edge(s,.54),edge(s,3.73),19.52,39,.66,0x787e7d);
    for(let j=0;j<8;j++){
      const y=5.4+4.8*j;
      if(i!==10)panel(edge(s,3.48),edge(s+5.78,3.48),y,.52,.56,0xa7aaa5);
      panel(edge(s,1.6),edge(s,3.57),y+.28,.38,.76,0x6a7676);
      if(i===3||i===4){
        const a=i===3?s+.36:s+5.42,b=i===3?s+5.42:s+.36;
        bar(edge(a,2.84),y-4.46,edge(b,2.84),y-.24,.18,0x818d85);
        bar(edge(a,2.84),y-3.7,edge(b,2.84),y+.54,.047,steel);
      }
    }
  }
}
