// R8 entrance 2 outside FE21. The roof and forecourt stay inside OSM way
// 611752696. June 2026 street views from the north, south and opposite the
// glass wall show the rising bays, dark tiled plinth and southern steps.
// Their heights are scene approximations. The running path stays outside.
export const sanduoStationFootprint='1489,-366';
const length=Math.hypot(6.5,21.05),dx=6.5/length,dz=21.05/length;
const at=(m,east=0)=>[1492.35+dx*m+dz*east,-367+dz*m-dx*east];

export function sanduoStationShell({nearby,key,panel,beam,P}){
  if(!nearby.has(key(...at(10))))return;
  const band=(a,b,side,y,h,width,color)=>panel(at(a,side),at(b,side),y,h,width,color);
  const across=(d,west,east,y,h,t,color)=>panel(at(d,west),at(d,east),y,h,t,color);
  const dark=0x36383a,silver=0xc8ccc5,glass=0x446c64,half=3.23;
  const glassStart=6.7,glassEnd=18.8,bay=(glassEnd-glassStart)/6;
  for(const side of [-half,half]){
    band(.1,glassEnd+.12,side,.42,.70,.18,dark);
    band(3.7,glassEnd+.12,side,.88,.28,.18,silver);
  }
  for(let d=4.5;d<glassEnd;d+=1.65)
    beam(P(at(d,half+.08),.89),P(at(d,half+.13),.89),.10,0x585d59);
  // Northern equipment bay and planted break before the six glazed bays.
  band(.12,3.76,0,.43,.70,2*half,dark);
  band(.25,3.65,0,1.49,1.62,2*half-.16,0xd1d0c6);
  for(const s of [-half,half]){
    band(.43,1.16,s,1.51,1.51,.13,glass);
    for(let h=.96;h<2.26;h+=.36)band(.43,1.16,s,h,.07,.16,silver);
  }
  band(.10,3.80,0,2.40,.26,2*half+.13,silver);
  band(3.95,6.45,0,.98,.45,half*1.7,0x626e48);
  for(let i=0;i<6;i++){
    const start=glassStart+i*bay,end=start+bay,height=1.91+i*.34;
    for(const side of [-half,half]){
      band(start,end,side,(height+1)/2,height-1,.11,glass);
      band(start+.01,start+.09,side,(height+1)/2,height-1,.18,silver);
      for(let h=1.32;h<height-.1;h+=.45)band(start,end,side,h,.045,.15,0x90aaa0);
    }
    band(start-.03,end+.04,0,height+.15,.31,2*half+.12,silver);
    if(i>0)across(start,-half,half,height-.17,.35,.11,0xc4c9c1);
  }
  // Open approach looking into the highest end. There is no scene path through it.
  const mouth=glassEnd+.2;
  across(mouth,-half,half,3.48,.39,.19,silver);
  for(let i=0;i<5;i++){
    const end=length-i*.47,begin=end-.47,level=.075+(i+1)*.136;
    band(begin,end,0,level/2,level,2*half-.28,0xa39a8e);
    across(end-.022,-half+.20,half-.20,level+.004,.016,.049,0xc6beb0);
  }
  band(glassEnd-1.7,length-2.35,0,.3775,.755,2*half-.28,0xa39a8e);
  for(const s of [-half+.16,half-.16]){
    const rail=[P(at(length-.08,s),1.05),P(at(length-2.36,s),1.73),P(at(mouth-1.48,s),1.73)];
    beam(rail[0],rail[1],.045,0xc7c9c1);beam(rail[1],rail[2],.045,0xc7c9c1);
    beam(P(at(length-.08,s),.15),rail[0],.038,silver);beam(P(at(length-2.36,s),.75),rail[1],.038,silver);
  }
}
