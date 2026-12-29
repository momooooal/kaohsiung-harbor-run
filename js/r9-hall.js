import {gateX,gateS,liftTower} from '../data/r9-concourse.js?v=r9-7';

const steel=0xa3adb2,glass=0x92cfcf,grout=0x606061,panel=0xe4e3dd;
const leftFace=-Math.PI/2,rightFace=Math.PI/2;

function floorLight(x,s){
  const u=Math.abs(x);
  const shade=(dx,ds,r=1)=>Math.max(0,1-Math.hypot(Math.max(0,dx),Math.max(0,ds))/r);
  const day=THREE.MathUtils.smoothstep(s+.21*x,-17.8,-17.12);
  const hall=.39+.065*Math.cos(x*2.24)*Math.cos(s*1.96);
  const edge=shade(30-u,0,1.3)+shade(s+62,0,1.2);
  const counter=shade(u-2.92,Math.abs(s+36.3)-1.73);
  const pillar=shade(Math.min(Math.abs(u-15),Math.abs(u-23))-.51,
    Math.min(Math.abs(s+55),Math.abs(s+44),Math.abs(s+26))-.51);
  const gate=shade(Math.abs(u-8.4)-5,Math.abs(s-gateS)-1);
  const shop=shade(Math.abs(x+22)-8,Math.abs(s+26)-3.15);
  const garden=shade(8.5-.44*s-u,0,1.48);
  const tower=shade(Math.abs(x-liftTower.x)-1.68,Math.abs(s-liftTower.s)-1.8,1.3);
  const roof=THREE.MathUtils.smoothstep(s+.31*x,-2.8,-2.2);
  const sunlight=(1-day)*hall+day*(1.63-.91*roof);
  return sunlight*(1-.48*Math.max(edge,counter,pillar,gate,shop,tower,s>-24?garden:0,
    shade(Math.abs(x+4.9),Math.abs(s+43)-3),shade(u-8.4,-s,.86)));
}

// Draw ceramic colour fields from the rider's visual reference. Avoid using
// a photograph, signs or a video frame as a texture.
function mural(m,second){
  return m.texture(second?'blue-frame':'blue-red',960,500,(c,w,h)=>{
    c.fillStyle='#eeeae1';c.fillRect(0,0,w,h);
    let seed=713;
    const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
    for(let i=0;i<1800;i++){
      c.fillStyle=['#22427e','#345594','#233068','#7c8ac0','#655e91'][i%5];
      c.globalAlpha=random()*.22;
      const x=157+random()*636;
      if(second)c.fillRect(random()*w,i%2?36:405,75,random()*52);
      else c.fillRect(x,random()*97-24,2+random()*28,168+random()*61);
    }
    for(let i=0;i<280;i++){
      c.fillStyle=i%3?'#c23733':'#fa7655';c.globalAlpha=.025+random()*.09;
      c.beginPath();c.ellipse(random()*w,480-random()*50,random()*96,random()*55,random(),0,Math.PI*2);c.fill();
    }
    if(!second){
      // 00:00. Cobalt streaks over a pale band; pale fragments of glaze
      // show through the denser red shapes along the lower edge.
      for(let i=0;i<410;i++){
        c.fillStyle=i%7?'#102660':'#faf3ef';c.globalAlpha=.025+random()*.18;
        c.fillRect(167+random()*620,random()*76,1+random()*5,112+random()*136);
      }
      for(let i=0;i<60;i++){
        const x=random()*w,y=453+random()*39;
        c.beginPath();c.ellipse(x,y,21+random()*42,19+random()*17,-.24,Math.PI*.8,Math.PI*1.95);
        c.strokeStyle=i%4?'#ac193d':'#ffb498';c.lineWidth=1+random()*5;c.globalAlpha=.52;c.stroke();
      }
    }
    c.globalAlpha=.24;c.fillStyle='#fbf4ea';
    for(let i=0;i<7500;i++)c.fillRect(random()*w,random()*h,1+random()*2,random()*7);
    c.fillStyle='#534f4b';
    for(let i=0;i<w;i+=80)c.fillRect(i,0,1,h);
    for(let i=0;i<h;i+=83)c.fillRect(0,i,w,1);
  });
}

export function concourse(m,linked=false){
  const {box,beam,tile,poster,sign,texture}=m;
  const paving=texture('grey-granite',512,512,(c,w,h)=>{
    c.fillStyle='#aaa9a4';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=128)for(let j=0;j<h;j+=128){
      c.fillStyle=['#b9b8b4','#b5b5b4','#adadac','#b3b2ae'][(i*3/128+j/128)%4];
      c.fillRect(i,j,127,127);
    }
    c.fillStyle='#747579';c.fillRect(0,0,33,h);
    c.fillStyle='#696866';for(let i=0;i<h;i+=128)c.fillRect(0,i,w,1.4);
    const data=c.getImageData(0,0,w,h);
    for(let i=0;i<data.data.length;i+=4){
      const variation=Math.sin(i*1.73)*Math.sin(i*.01157)*14;
      for(let j=0;j<3;j++)data.data[i+j]+=variation;
    }
    c.putImageData(data,0,0);
  });
  const mosaic=texture('mosaic',512,512,(c,w,h)=>{
    c.fillStyle='#abaeaa';c.fillRect(0,0,w,h);
    for(let i=0;i<48;i++)for(let j=0;j<48;j++){
      c.fillStyle=(i*13+j*107)%197<2?'#969893':(i+j)%3?'#e1e0d9':'#d9dad2';
      c.fillRect(i*w/48,j*h/48,9.65,9.65);
    }
  });
  // The platform stairs occupy a real opening. The four adjoining floor
  // rectangles end at the glass balustrade instead of spanning its void.
  // Integrated visit: the real lift now travels to B2; the inclined
  // platforms sit under the two side stairs. Leave the stair wells open.
  const slabs=linked?[[0,-35.35,60,22.3], [0,-49.5,32,6],
    [-28,-49.5,4,6],[28,-49.5,4,6],[0,-57.4,60,9.8]]:
    [[0,-35.1,60,21.8],[-17.5,-50,25,8],[17.5,-50,25,8],[0,-58,60,8]];
  for(const [x,s,w,d] of [...slabs,[0,-12.1,39,24.2]])tile(x,s,0,w,d,paving,2.8,floorLight);
  for(let x=-14;x<=14;x+=2.8)for(let s=-43;s<-.5;s+=3.2){
    box(x+.09,s,.004,.10,.10,.008,steel,'metal');
    box(x+.09,s,.009,.055,.055,.005,0xd9e1dc,'glow');
  }
  function wall(x,s,length,across=false){
    const part=(h,w,height,depth,color,block=false)=>
      box(x,s,h,across?w:depth,across?depth:w,height,color,'stone',block);
    part(1.92,length,3.84,.16,panel,true);
    part(.16,length,.32,.206,0x696867);
    part(.84,length,.02,.20,grout);
    part(3.24,length,.025,.20,grout);
    for(let i=-length/2;i<=length/2;i+=1.24)
      box(x+(across?i:0),s+(across?0:i),1.92,across?.014:.177,across?.177:.014,3.84,0x777775);
  }
  for(const side of [-1,1]){
    if(linked)wall(side*30,-40.22,32.04);
    else wall(side*30,-43.1,37.8);
  }
  wall(0,linked?-62.28:-62,60,true);
  // Ribbed ceiling changes to a low panelled soffit by the sunken court.
  box(0,-43.4,3.94,60,37.3,.26,0x4d5053);
  for(let s=-61.9;s<-28.7;s+=.152)
    box(0,s,3.74,60,.092,.16,0xa7a9a7);
  for(let x=-28;x<=28;x+=2.8){
    box(x,-45.3,3.655,.039,33.2,.06,0x888e90,'metal');
    for(let s=-60;s<-29;s+=3.2){
      box(x+1.25,s,3.63,1.65,.29,.069,0x7c8484,'metal');
      box(x+1.25,s,3.58,1.57,.22,.035,0xfffdf5,'glow');
    }
  }
  // Perforated return grilles alternate with the fluorescent strips.
  for(let x=-27;x<=27;x+=5.6)for(let s=-58.5;s<-29;s+=6.4){
    box(x,s,3.621,1.53,.62,.073,0x5c6166,'metal');
    for(let j=-3;j<=3;j++)box(x,s+j*.087,3.567,1.48,.028,.04,0xb2b6b7,'metal');
  }
  for(const s of [-53.6,-45.86,-39.5]){
    box(0,s,3.54,59.9,.62,.43,0xacaeac,'metal');
    for(let x=-16;x<18;x+=1.28)box(x,s,3.315,.13,.13,.035,0xfffced,'glow');
  }
  for(let x=-29.5;x<30;x++)for(let i=0;i<6;i++){
    box(x,-28.25+i,3.65,.99,.99,.15,0xdedbd5);
    if(i%3===0&&x%3===.5)box(x,-28.25+i,3.56,.18,.18,.024,0xfffaf2,'glow');
  }
  for(const x of [-23,-15,15,23])for(const s of [-55,-44,-26]){
    if(linked&&s===-55)continue;
    box(x,s,1.84,1.02,1.02,3.68,panel,'stone',true);
    for(const h of [.31,.98,2.94])box(x,s,h,1.04,1.04,.024,grout);
  }
  // 00:00 and 00:27 show the same ceramic panel at the end of the pier.
  wall(-4.87,-42.98,5.94);
  for(let i=0;i<6;i++){
    const t=poster(-4.97,-45.45+i*.99,1.85,.988,3.14,mosaic,leftFace);
    t.material.color.setHex(0xe3e5df);
  }
  box(-4.99,-43.14,1.972,.048,5.17,2.48,0x3b3b40,'metal',true);
  poster(-5.021,-43.14,1.973,5.1,2.412,mural(m,false),leftFace);
  sign(-4.879,-39.897,1.56,.64,.25,'禁菸','',Math.PI,'#efefeb','#9b4035');
  poster(-7.4,linked?-62.17:-61.89,1.93,5.1,2.43,mural(m,true),Math.PI);
  if(linked)platformRailings(m);
  else{
    // Purple glazing and stairs to the platform are visible from the paid side.
    box(0,-50,-5.52,10,8,.1,0x383841);
    for(const x of [-4.98,4.98]){
      box(x,-50,-2.76,.14,8,5.55,0x777a82);
      box(x,-50,.57,.064,8,1.14,glass,'glass',true);
      for(let i=0;i<=8;i++)beam([x,-46-i,0],[x,-46-i,1.08],.031,steel);
      beam([x,-46,1.09],[x,-54,1.09],.052,steel);
    }
    for(const s of [-54,-46]){
      box(0,s,-2.76,10,.14,5.55,0x777a82);
      box(0,s,.56,9.97,.065,1.12,glass,'glass',true);
      beam([-5,s,1.12],[5,s,1.12],.048,steel);
      for(let i=-5;i<=5;i++)beam([i,s,0],[i,s,1.12],.028,steel);
    }
    for(let i=0;i<23;i++){
      box(-3.48,-53.85+i*.31,-.22-i*.168,2.9,.32,.18,0x63616a);
      box(-3.48,-54+i*.31,-.12-i*.168,2.9,.03,.02,0x997cb2);
    }
    for(const x of [-4.6,-3.47,-2.13])beam([x,-54,1],[x,-46.92,-2.87],.055,steel);
    box(-.17,-50,.16,2.98,2.72,6.62,0x9292be,'glass',true);
    for(const x of [-1.66,1.32])for(const s of [-51.36,-48.64])
      box(x,s,.15,.13,.13,6.7,0x614675,'metal');
    for(const h of [-.25,2.22,3.43])box(-.17,-50,h,3.1,2.86,.13,0x705187);
    for(let i=0;i<12;i++){
      const a=Math.PI*2*i/12;
      beam([-1.5,-50,2.89],[-1.5,-50+.54*Math.cos(a),2.89+.54*Math.sin(a)],.085,0x267a6c);
    }
    for(const x of [2.4,3.88]){
      box(x,-50,-1.99,1.33,8.9,.26,0x33383a,'stone',false,.46);
      for(const a of [x-.66,x+.66])beam([a,-54,1],[a,-46,-2.96],.058,0x303635);
    }
    sign(-3.65,-45.68,3,2.56,.42,'↓  往月台','Platforms',Math.PI,'#494a50','#fdfcf2');
  }
  // Fixed outer glass partitions, the sidelong view through to the shops.
  function screen(x,s,d){
    box(x,s,1.71,.048,d,3.42,glass,'glass',true);
    for(const h of [.08,1.01,3.26])box(x,s,h,.11,d,.08,steel,'metal');
    for(const ds of [-d/2,d/2])box(x,s+ds,1.72,.095,.09,3.44,steel,'metal',true);
  }
  screen(-12.36,-37.78,6.08);screen(-12.36,-26.74,6.08);
  screen(-3.66,-38.61,3.36);
  for(const s of [-34.69,-29.84]){
    box(-13.1,s,1.51,1.47,.06,3.01,glass,'glass',true);
    for(const h of [.13,2.98])box(-13.1,s,h,1.48,.1,.08,steel,'metal');
    box(-13.82,s,1.52,.066,.06,3,steel,'metal',true);
    const opening=s<-32?1:-1;
    for(const h of [.31,.99,2.74])box(-13.1,s,h,1.47,.092,.05,0x8b9194,'metal');
    for(const h of [.66,1.38])box(-13.65,s+.09*opening,h,.044,.20,.04,steel,'metal');
    beam([-13.65,s+.18*opening,.66],[-13.65,s+.18*opening,1.38],.022,steel);
    box(-12.36,s+.4*opening,3.34,.11,.81,.42,glass,'glass');
  }
  box(-12.36,-32.26,3.11,.19,5.18,.21,steel,'metal');
  for(const s of [-40.65,-40.93])box(gateX,s,.014,9.46,.076,.026,steel,'metal');
  const shade=0x4d555a;
  function board(x,s,h,w,label,english,angle=0){
    const along=angle===rightFace;
    box(x,s,h,along?.17:w,along?w:.17,.56,shade,'metal');
    for(const d of [-w*.38,w*.38])
      beam([x+(along?0:d),s+(along?d:0),h],[x+(along?0:d),s+(along?d:0),3.69],.022,steel);
    sign(x+(along?.091:0),s+(along?0:-.091),h,w-.04,.515,label,english,angle);
  }
  board(-7.96,-38.88,2.83,5.14,'中央公園 · 城市光廊    出口 1 ↑','Central Park · Urban Spotlight      EXIT 1');
  sign(-7.96,-38.789,2.83,5.10,.515,'↑  往月台','Platforms',Math.PI);
  board(-18.56,-32.1,2.86,5.55,'← 2 出口   新興高中・中央公園商圈','EXIT 2    Sinsing Senior High School · Central Park Shopping Area',rightFace);
  sign(-18.66,-32.1,2.86,5.5,.515,'1 出口   中央公園   →','EXIT 1    Central Park',leftFace);
  sign(-4,-26.7,2.86,3.76,.515,'↑  往月台','Platforms',Math.PI);
  board(-11.04,-34.89,2.86,2.22,'← 廁所','Toilets');
  board(-4,-26.8,2.86,3.8,'↑ 1 出口   中央公園','EXIT 1    Central Park');
  // The machine on the left and shop on the right share the same corridor.
  const vend=(x,s,brand)=>{
    box(x,s,1.06,1,1.25,2.12,0xe9e6dd,'stone',true);
    box(x+.508,s,1.25,.025,1.07,1.28,0x43515a);
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      box(x+.544,s-.425+i*.17,.82+j*.283,.046,.116,.21,
        [0x6bb9cc,0xc86f4d,0xc0dc92,0xd3ac65,0xf2eada][(i+j)%5]);
    }
    for(let i=0;i<5;i++)box(x+.572,s,.68+i*.287,.045,1.09,.033,0xeffdff,'glow');
    box(x+.525,s,.39,.045,.74,.18,0x293034);
    if(brand){
      for(const [i,ink] of [0xd64a32,0xec9743,0x189c6e].entries())
        box(x,s,2.15-i*.05,1.11,1.34,.046,ink,'glow');
      sign(x+.53,s,1.99,1.15,.155,'7-ELEVEN','',rightFace,'#fdfbf3','#007154');
      sign(x,s+.64,1.54,.88,.35,'7-ELEVEN','',Math.PI,'#fafaf5','#00805d');
    }
  };
  vend(-14.29,-35.51,true);
  // Filmed turn to the ATM, 00:50–01:02. Keep the gap between vending
  // machines and the light-box; it is not an extra bank of machines.
  for(const s of [-37.7,-35.48]){
    vend(-28.9,s,false);
    box(-28.87,s+.62,1.06,.98,.052,2.1,0xc12f52,'metal');
    box(-28.35,s,2.09,.04,1.2,.08,0x97beff,'glow');
    box(-28.343,s-.48,.5,.06,.18,.29,0x454747);
    box(-28.30,s-.48,.55,.03,.13,.044,0x8ccfff,'glow');
  }
  box(-29.55,-31.21,1.38,.61,3.42,2.76,0xe3e2de,'stone',true);
  for(const ds of [-1.72,-.47,1.72]){
    box(-29,-31.21+ds,1.32,1.26,.18,2.64,0xd3d5d4,'stone',true);
    box(-28.363,-31.21+ds,1.36,.036,.2,2.72,0xb4bbbc,'metal');
  }
  const atm=-30.59;
  box(-29,atm,1.03,.56,1.28,2.06,0x595957,'metal',true);
  box(-28.697,atm,1.33,.06,.89,.62,0x303745);
  box(-28.653,atm,1.36,.032,.61,.4,0xaedbe9,'glow');
  box(-28.58,atm,.96,.39,1.19,.09,0x888d8a,'metal');
  box(-28.65,atm,.73,.14,.54,.07,0x313137);
  for(const side of [-1,1])box(-28.78,atm+side*.72,1.14,.98,.13,2.26,0xf3f3ee);
  box(-28.66,atm,2.14,.84,1.57,.39,0xffffff,'glow');
  sign(-28.21,atm,2.13,1.56,.3,'ATM','',rightFace,'#00c4d7','#ffffff');
  box(-29.1,-32.27,1.02,.44,.95,2.04,0x434547,'metal',true);
  for(let i=0;i<7;i++)box(-28.86,-32.27,.37+i*.23,.06,.91,.048,0xe4e6e7,'glow');
  sign(-28.31,-31.21,2.66,3.77,.54,'聯邦銀行   ATM','',rightFace,'#00bed2','#ffffff');
  // R9 film 1, 00:56–01:00. Recess between the ATM and the glazed shop.
  // Stop at the threshold. The film does not show the cubicles.
  wall(-19.69,-27.78,13.38,true);
  wall(-29.51,-27.78,.98,true);
  for(const x of [-29.04,-26.37]){
    wall(x,-26.66,3.65);
    box(x,-28.77,1.44,.15,.18,2.88,steel,'metal',true);
  }
  wall(-27.7,-24.85,2.67,true);
  // Bound the preview at the entrance, with a recessed, shadowed reveal.
  box(-27.7,-24.72,1.53,2.46,.26,3.05,0x484a4a);
  for(const x of [-28.91,-26.55])box(x,-26.62,1.37,.16,2.27,2.74,0xc7c3ba);
  box(-27.7,-26.86,.009,2.3,3.7,.012,0x858078);
  box(-27.7,-28.08,3.18,2.63,1.61,.67,panel,'stone',true);
  box(-27.7,-28.94,2.78,2.38,.19,.44,0x333942,'metal');
  sign(-27.7,-29.04,2.78,2.36,.42,'廁所    Toilets','',0,'#343b43','#ffffff');
  box(-27.7,-26.73,3.43,1.7,.35,.08,0xfff4da,'glow');
  wall(-29.22,-28.25,2.8);
  sign(-29.10,-28.45,1.62,.59,.42,'廁所 →','Toilets',rightFace,'#f9f9f8','#25354d');
  sign(-29.10,-28.45,1.97,.59,.28,'WC','',rightFace,'#245693','#ffffff');
  sign(-27.63,-25.02,1.61,1.48,.46,'廁所    WC','',0,'#384555','#f7fafb');
  for(const s of [-28.9,-28.84])box(-27.71,s,.005,2.53,.028,.009,steel);
  for(let i=0;i<21;i++)box(-15.95,-28.15,.17+i*.126,4.79,.15,.119,0x94928d,'metal',true);
  // Illuminated shelves behind the glass; avoid painting a guessed logo.
  const cartons=texture('shop display',768,384,(c,w,h)=>{
    c.fillStyle='#ac8964';c.fillRect(0,0,w,h);
    for(let i=0;i<5;i++)for(let j=0;j<28;j++){
      const k=(i*13+j*17)%31;
      c.fillStyle=['#f6e7be','#d48953','#deb366','#f2eee6','#605147','#ae674a','#c2cac0'][k%7];
      const y=65+77*i;
      c.fillRect(2+27.4*j,y-36-k*.86,25,36+k*.86);
      c.fillStyle='#f7ebd4';c.fillRect(6+27.4*j,y-29,16,15);
      c.fillStyle='#ffedba';c.fillRect(27.4*j,y,28,6);
      c.fillStyle='#775844';c.fillRect(27.4*j,y+6,28,6);
    }
  });
  for(let j=0;j<5;j++){
    const x=-19.63-j*1.43;
    box(x,-29.07,1.36,1.4,.048,2.68,glass,'glass',true);
    box(x-.7,-29.07,1.34,.052,.07,2.68,steel,'metal',true);
    box(x,-28.33,1.04,1.41,.36,2.08,0xe1d0aa);
    poster(x,-28.52,1.04,1.4,2.06,cartons);
    for(let i=0;i<=5;i++)box(x,-28.56,.05+.404*i,1.42,.16,.036,0xf9e4c6);
    box(x,-28.59,2.52,1.2,.12,.042,0xfff4d1,'glow');
  }
  box(-22.47,-29.1,2.91,7.26,.12,.39,0x43484a);
  box(-22.47,-29.1,2.683,7.19,.1,.04,0xffe8c8,'glow');
  // Ticket centre between two gate banks. No simulated queue or event props.
  box(0,-36.3,.62,5.62,3.28,1.24,0x819491,'metal',true);
  box(0,-36.3,1.22,5.85,3.51,.12,steel,'metal');
  box(0,-36.3,2.01,5.54,3.14,1.58,glass,'glass',true);
  box(0,-36.3,2.87,5.93,3.61,.22,0x536463);
  for(const x of [-2.76,0,2.76])for(const s of [-37.84,-34.74])
    box(x,s,1.98,.072,.072,1.65,steel,'metal');
  sign(0,-34.46,2.8,3.04,.38,'詢問處   Information','',Math.PI,'#384953','#ffffff');
  for(const x of [-17,-8,8,17])for(const s of [-26.09,-25.86])
    box(x,s,.011,3.36,.045,.016,0xcacfcb);
  if(!linked)return fareGates(m);
  // R9-406: both sides of the paid island have two gate banks.
  const park=fareGates(m,true),city=fareGates(m,true,-56.575);
  for(const side of [-1,1]){
    for(const x of [16.76,25.5]){
      box(x*side,-41.6,.59,.06,9.2,1.17,glass,'glass',true);
      beam([x*side,-37,1.18],[x*side,-46.2,1.18],.046,steel);
    }
    box(side*21.13,-37,1.84,8.72,.22,3.68,panel,'stone',true);
    for(let j=0;j<3;j++){
      const x=side*(19+j*1.8);
      box(x,-36.76,1.23,1.71,.37,2.46,steel,'metal',true);
      box(x,-36.558,1.34,1.6,.06,1.9,0x343c45);
      box(x,-36.52,1.51,.68,.032,.49,0x5387a5,'glow');
      box(x,-36.46,.95,.96,.24,.11,0x8d9296);
    }
    sign(side*20.8,-36.82,2.83,5.51,.51,'售票・加值','Tickets   /   Add Value',Math.PI);
    // The glazed return ends before the paid cross-aisle to both
    // platform stairheads. The old third panel ran across the guide.
    for(const s of [-55.85]){
      box(16.76*side,s,.57,.064,1.26,1.14,glass,'glass',true);
      beam([16.76*side,s-.63,1.14],[16.76*side,s+.63,1.14],.036,steel);
    }
    sign(side*19.5,-61.96,2.75,5.55,.53,'←  3 出口    2 出口  →','Exits   3  /  2',Math.PI);
  }
  box(0,-56.58,.555,5.62,1.86,1.11,0x748487,'metal',true);
  box(0,-56.58,1.155,5.82,2.04,.09,steel,'metal');
  for(const x of [-2.78,0,2.78])box(x,-57.54,1.93,.065,.065,1.49,steel,'metal');
  box(0,-56.58,2.69,5.82,2,.13,0x536463);
  box(0,-56.58,1.96,5.66,1.91,1.34,glass,'glass');
  sign(0,-57.59,2.47,3.45,.43,'服務台','Information');
  // The original tiled pier is visible throughout the approach and return.
  for(const s of [-44.98,-43.74,-42.50,-41.26])
    box(-5.029,s,1.94,.016,.009,2.42,0x858788,'metal');
  box(-15.88,-28.31,2.94,4.9,.066,.35,0xc7adba);
  for(let i=0;i<12;i++)box(-25.52+i*.55,-29.18,2.9,.27,.04,.185,i%2?0xe0baac:0xe5d4ba,'glow');
  for(const x of [-22.85,-21.43,-20.01,-18.59,-24.27,-25.69])
    box(x,-29.12,1.32,.042,.07,2.56,steel,'metal');
  // Recessed passage signs and low ceiling adjoining the bright outdoor court.
  sign(-7.58,-34.54,3.01,3.75,.35,'↑  1 出口   中央公園','',0,'#1e2729','#fc5246');
  sign(9,-28.14,2.91,4.24,.48,'↑ 1 出口   電梯 ↗','Exit 1   Elevator');
  return edge=>{park(edge);city(edge);};
}

function platformRailings({box,beam,sign}){
  // Keep the purple lift trim clear of the moving car's east door.
  for(const x of [-1.68,1.68]){
    for(const s of [-50.99,-48.01])box(x,s,1.68,.11,.13,3.36,0x725089,'metal');
    box(x,-49.5,1.65,.05,3.08,3.3,0x928dc4,'glass');
  }
  box(0,-49.5,3.28,3.54,3.15,.12,0x6f5686);
  for(const side of [-1,1]){
    for(const s of [-46.37,-52.63]){
      box(side*20.92,s,.54,9.89,.072,1.08,glass,'glass',true);
      beam([16*side,s,1.1],[25.86*side,s,1.1],.046,steel);
      for(let x=16;x<26;x+=1.22)beam([x*side,s,.01],[x*side,s,1.08],.032,steel);
    }
    box(16*side,-49.5,.55,.063,6.14,1.1,glass,'glass',true);
    beam([side*16,-52.57,1.1],[side*16,-46.43,1.1],.048,steel);
    sign(side*21,-46.32,2.86,3.2,.49,'↓  往月台','Platforms',Math.PI);
  }
}
function fareGates({box,mesh,sign,texture,poster,beam},linked=false,gateS=-37){
  const display=texture('reader',384,224,(c,w,h)=>{
    c.fillStyle='#123777';c.fillRect(0,0,w,h);
    c.fillStyle='#ffe379';c.textAlign='center';c.font='bold 43px sans-serif';
    c.fillText('請感應票卡',w/2,93);c.font='bold 27px sans-serif';c.fillText('Tap ticket or card',w/2,155);
  });
  const flaps=[];
  for(const side of [-1,1]){
    // The park-side banks have different lengths. Seen from Exit 1 the
    // single wider lane is on the left and the group of three on the right.
    const [first,last]=!linked?[-3,3]:gateS!==-37?[-2,2]:side>0?[-1,0]:[-2,1];
    if(linked){
      const rail=(a,b)=>{
        box(side*(a+b)*.5,gateS,.58,b-a,.073,1.15,glass,'glass',true);
        beam([side*a,gateS,1.15],[side*b,gateS,1.15],.044,steel);
        for(let x=a+.14;x<b;x+=1.65)box(side*x,gateS,.58,.052,.08,1.16,steel,'metal');
      };
      rail(2.93,-gateX+.8+first*1.6-.238);
      rail(-gateX+.8+last*1.6+.238,16.73);
    }
    for(let i=first;i<=last;i++){
      const x=side*(-gateX+.8+i*1.6);
      box(x,gateS,.52,.44,1.96,1.04,0x858e93,'metal',true);
      box(x,gateS,.065,.45,1.975,.13,0x38434b,'metal');
      for(const end of [-1,1]){
        box(x,gateS+end*.965,.47,.364,.056,.58,0x737f84,'metal');
        box(x,gateS+end*.972,.93,.46,.095,.036,0x58636a,'metal');
      }
      box(x,gateS,1.075,.464,1.32,.086,steel,'metal');
      box(x,gateS-.854,.975,.447,.5,.092,0x464e56,'metal',false,.55);
      box(x,gateS-.873,1.034,.305,.29,.014,0x24639c,'glow',false,.55);
      box(x,gateS-.436,1.132,.27,.17,.019,0xa3d4d2,'glow');
      for(const end of [-1,1]){
        box(x+.194,gateS+end*.82,.43,.014,.3,.65,0xa5a9a2,'metal');
        box(x,gateS+end*.688,1.134,.42,.047,.029,0x424c54,'metal');
        for(let k=-1;k<=1;k++)box(x+k*.09,gateS+end*.688,1.152,.049,.029,.018,
          [0xe94832,0xf2cc4e,0x8bcc80][k+1],'glow');
      }
      // The user approaches the same working lane from either side.
      if(i===0||i===-1){
        for(const end of [-1,1]){
          if(end>0)box(x,gateS+.854,.975,.447,.5,.092,0x464e56,'metal',false,-.55);
          const face=poster(x,gateS+end*.9,1.041,.302,.227,display);
          face.rotation.set(-Math.PI/2+.55,end>0?Math.PI:0,0,'YXZ');
        }
      }
      const openLane=(linked||side===-1)&&i===0;
      sign(x,gateS-1.002,.7,.28,.188,openLane?'→':'×','',0,'#11201d',openLane?'#52ff99':'#fa4139');
      box(x,gateS+.99,.82,.32,.033,.128,0x414847);
      sign(x,gateS+1.009,.82,.31,.121,openLane?'←':'×','',Math.PI,'#122020',openLane?'#52ff99':'#fa4139');
      if(i===last)continue;
      const mid=x+side*.8;
      box(mid,gateS-1.18,.008,1.04,.102,.014,0xf6bd2a);
      if(Math.abs(mid-(linked?side*7.6:gateX))<.01){
        for(const d of [-1,1]){
          const flap=mesh(new THREE.BoxGeometry(.55,.51,.084),new THREE.MeshLambertMaterial({color:new THREE.Color(0xc6263f).convertSRGBToLinear()}));
          flap.position.set(mid+d*.29,.7,-gateS);
          flaps.push({flap,d,mid,id:(side<0?'S':'N')+(gateS===-37?'west':'east')});
        }
      }else box(mid,gateS,.7,1.134,.087,.51,0xab2035,'stone',true);
    }
  }
  box(0,gateS+2.59,.006,23.88,.12,.011,0xe7ae23);
  return progress=>{
    for(const {flap,d,mid,id} of flaps){
      const open=linked?Number(progress?.b?.id===id):progress;
      flap.scale.x=1-open*.97;
      flap.position.x=mid+d*(.29+.27*open);
    }
  };
}
