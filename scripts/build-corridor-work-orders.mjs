import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';

const docs = new URL('../docs/', import.meta.url);
const read = file => JSON.parse(readFileSync(new URL(file, docs), 'utf8'));
const ledger = read('corridor-ledger.json');
const cursors = read('continuous-street-cursors.json').segments;
const review = read('continuous-street-review.json');
const cameras = new Map(review.chains.flatMap(chain =>
  chain.steps.map(step => [`${chain.id}#${step.index}`, step])));
const sectionChecks = read('corridor-section-checks.json').checks;
const supplementalIntervals = new Map();
const register = (key, interval) => {
  if (!supplementalIntervals.has(key)) supplementalIntervals.set(key, []);
  supplementalIntervals.get(key).push(interval);
};
function addSideChain(id, steps) {
  for (const [i,s] of steps.entries()) {
    const prev=steps[i-1];
    const key=`${id}#${i}`;
    cameras.set(key,{segment:s.segment,localM:s.segmentM,captured:s.capture,link:s.link,view:'side'});
    if(!i || !prev.fourViewsInspected || !s.fourViewsInspected || s.segment !== prev.segment ||
        s.capture !== prev.capture || s.capture < '2023-12' ||
        Math.abs(s.segmentM-prev.segmentM)>25 || !s.previousAction ||
        Math.hypot((s.camera[0]-prev.camera[0])*110750,(s.camera[1]-prev.camera[1])*102820)>35) continue;
    const m=[s.segmentM,prev.segmentM].sort((a,b)=>a-b);
    if(m[0]!==m[1]) register(s.segment,{m,kind:'side',refs:[`${id}#${i-1}`,key]});
  }
}
const reverseLane = read('minsheng-corner-panorama.json').attempts.find(a=>a.chain==='s36return-reverse-lane');
addSideChain(reverseLane.chain,reverseLane.steps.map(s=>({...s,segment:'S36',previousAction:s.from})));
for (const a of read('chenggong-terminal-side-views.json').attempts) {
  if(a.id!=='terminal-corner') addSideChain(a.id,a.steps);
}
const shared = [
  ['S11','S30'], ['S47','S83'], ['S48','S82'], ['S50','S80'], ['S51','S79'],
  ['S52','S78'], ['S53','S77'], ['S54','S76'], ['S55','S75'], ['S56','S74'],
  ['S57','S73'], ['S58','S72'], ['S59','S71'], ['S60','S70'], ['S61','S69'], ['S62','S68'],
];
const shareKey = new Map(shared.flatMap(pair=>pair.map(s=>[s,pair[0]])));
const originalById = new Map(), common = new Map();
const pointKey = p=>p.join(',');
function sharedKey(c) {
  return shareKey.get(c.parent)+'/'+c.geo.map(pointKey).sort().join(':');
}
for(const r of ledger.routes) {
  for(const c of r.cells) {
    const sr=cursors.find(t=>t.route===r.id && t.segment===c.parent);
    const sc=sr.cells.find(t=>t.id===c.id);
    assert.equal(sr.version,r.version);
    const intervals=(sc.arrowIntervals||[]).filter(i=>i.kind!=='directOlder'&&i.refs.every(ref=>cameras.get(ref)?.withinThreeYears));
    for(const i of supplementalIntervals.get(c.parent)||[]) {
      const m=[Math.max(sc.localM[0],i.m[0]), Math.min(sc.localM[1],i.m[1])];
      if(m[1]>m[0]) intervals.push({...i,m});
    }
    const original={cell:c,localM:sc.localM,intervals};
    originalById.set(c.id,original);
    if(!shareKey.has(c.parent)) continue;
    const k=sharedKey(c);
    if(!common.has(k)) common.set(k,[]);
    common.get(k).push(original);
  }
}
function recentIntervals(c) {
  const self=originalById.get(c.id);
  const out=[...self.intervals];
  for(const other of common.get(sharedKey(c))||[]) {
    if(other.cell.parent===c.parent) continue;
    const reverse=pointKey(other.cell.geo[0])!==pointKey(c.geo[0]);
    const length=other.localM[1]-other.localM[0];
    if(length<=0) continue;
    for(const i of other.intervals) {
      const m=i.m.map(v=>(v-other.localM[0])/length)
        .map(t=>self.localM[0]+(reverse?1-t:t)*(self.localM[1]-self.localM[0])).sort((a,b)=>a-b);
      out.push({...i,m});
    }
  }
  return out;
}
const questions = {
  S05:'已停止沿兩段縱向車道導引；東側路外步道、路緣與三個街口是否連通',
  S35:'河岸階梯或坡道與正式折返位置的銜接；尚未採用取消折返的候選',
  S43:'原線在車道，可對照路側固定建物；候選人行帶的連接、自行車可走位置需另查',
  S44:'三多路口過街與路緣坡道；從商圈人行帶如何與原線銜接',
  S53:'入口禁騎及牽行標誌、坡度與扶手；定位支段維持採用',
  S58:'園方標示公廁含無障礙廁所；從主線至門口的門檻、坡度與淨寬',
  S63:'車道中心線仍在採用資料；另查候選北側河岸路徑兩端的接點',
  S72:'盤花公園公廁回程接點與入口高差；園方無障礙廁所標示僅及於設施',
  S77:'橋頭標示、定位支段及與地面坡道的銜接；尚未採用取消折返的候選'
};

function unionLength(intervals) {
  let total = 0, end = -Infinity;
  for (const [a, b] of intervals.toSorted((x, y) => x[0] - y[0])) {
    total += Math.max(0, b - Math.max(a, end));
    end = Math.max(end, b);
  }
  return total;
}

function groups(rows, category) {
  const out = [];
  for (const row of rows) {
    const kind = category(row);
    if (!kind) continue;
    const last = out.at(-1);
    if (last?.kind === kind && last.end === row.cell.m[0]) {
      last.end = row.cell.m[1];
      last.rows.push(row);
    } else {
      out.push({kind, end:row.cell.m[1], start:row.cell.m[0], rows:[row]});
    }
  }
  return out.sort((a, b) => (b.end - b.start) - (a.end - a.start));
}

function bearing(a,b) {
  const dx=(b[1]-a[1])*102820, dy=(b[0]-a[0])*110750;
  return Math.round((Math.atan2(dx,dy)*180/Math.PI+360)%360)%360;
}

const meters = n => n.toFixed(1);
const coords = p => p.map(x=>x.toFixed(6)).join(',');
function formatGroup(group, available) {
  if (!group) return '—';
  const first = group.rows[0].cell, last = group.rows.at(-1).cell;
  const lo = first.id.split('/')[1], hi = last.id.split('/')[1];
  const range = `${lo === hi ? lo : lo + '–' + hi} · ${meters(group.start)}–${meters(group.end)} m`;
  let endpoints = `${coords(first.geo[0])} → ${coords(last.geo[1])}，入段 ${bearing(...first.geo)}°`;
  const distance = p=>Math.hypot((p[0]-first.geo[0][0])*110750,(p[1]-first.geo[0][1])*102820);
  if(group.end-group.start>8 && distance(last.geo[1])<4) {
    const far=group.rows.map(r=>r.cell.geo[1]).sort((a,b)=>distance(b)-distance(a))[0];
    endpoints+=`，途中最遠處 ${coords(far)}`;
  }
  let ref;
  if (group.kind === '缺近期連續取景') {
    // Select the closest actual view *in this parent*. A previous single camera,
    // even inside this interval, does not certify the intervening ground.
    ref = available.toSorted((a,b)=>Math.abs(a.localM-group.rows[0].from)-Math.abs(b.localM-group.rows[0].from))[0];
  } else {
    ref = cameras.get(group.rows[0][group.kind][0].refs[0]);
  }
  const link = ref ? `[回到${ref.captured}相機](${ref.link})（${ref.segment} 段內 ${meters(ref.localM)} m，${ref.view==='direct'?'原路段':'側看'}）` : '從本格起點及另一端分別找街景';
  return `${range}<br>${endpoints}<br>${group.kind} · ${link}`;
}

const lines = [
  '# 三條路線逐段回訪工單', '',
  '2026-12-02。里程採地理路線方向，格號可回查完整的小格資料。每個正式段各取兩個施工目的不同的最長連續區間。路段很短或已校正處仍可能需要現場量測。去回共用的區域各列在其有向位置，長度不可相加成實體覆蓋。', '',
  '- **可續修模型**：所列每一格至少九成投影長度有同月、相鄰的近期實際取景，且格內尚無逐格場景校正標記。已登錄的局部模型比對位置前後 30 m 暫不重列。側看只供校正當時真正可見的固定物。施工前先開現有順逆畫面比對，整格不等於沒有模型。',
  '- **需先補近期影像**：合併當格沒有任何近期、相鄰、有效直接或側看相機區間的相連小格。單張相機、較舊影像或可辨識的官方照片仍可存在。回訪連結是同段最接近區間起點的已知相機，未必能看見目標。沒有工單只表示未符合該欄選取條件。',
  '- 鯨魚堤岸的兩線共用地面與愛河之心同線去回，只有路層相同且格的兩端座標完全重合才轉用相機覆蓋；反向依距離換算。分格無法對齊時仍須核圖。另讀入民生二路及成功二路 12 月 2 日的街景補查，維持相機實際側看的範圍。',
  '- 地面接續、門檻、坡度、層級及車道行向另查。其餘較短區間、單張相機及已建模型，可從每列的正式段連結查看。', '',
];
let segments = 0, totalCells = 0;
for (const route of ledger.routes) {
  lines.push(`## ${route.name}`, '', `地理版本 \`${route.version}\`。人物版本 \`${route.actorVersion}\`。`, '',
    '| 正式段／具體待查條件 | 可據近期影像續修模型 | 須補近期連續取景 |',
    '| --- | --- | --- |');
  for (const [parent, check] of Object.entries(route.checks)) {
    const cursor = cursors.find(x=>x.segment===parent && x.route===route.id);
    assert.equal(cursor.version,route.version,`採用線已改動：${parent}`);
    const cells = route.cells.filter(c=>c.parent === parent);
    assert.equal(cursor.cells.length,cells.length);
    const shots = review.chains.filter(c=>c.route===route.id && c.segment===parent).flatMap(c=>c.steps)
      .filter(s=>s.segment===parent && ['direct','side'].includes(s.view) && s.link && Number.isFinite(s.localM));
    const photos = sectionChecks.filter(c=>c.route===route.id && c.parent===parent && c.geometry===route.version).map(c=>c.pair?.actorM).filter(Number.isFinite);
    const rows = cells.map((cell,i)=>{
      const record = cursor.cells[i];
      assert.equal(record.id,cell.id);
      const recent = recentIntervals(cell);
      const length = record.localM[1]-record.localM[0];
      const row = {cell, from:record.localM[0], hasRecent:recent.length>0};
      const room = photos.every(n=>n < cell.actorM[0]-30 || n > cell.actorM[1]+30);
      if (cell.scene==='baseline' && room && length>0) {
        for (const [kind,key] of [['directRecent','近期原線'],['side','近期側看']]) {
          const matching = recent.filter(x=>x.kind===kind);
          if (matching.length && unionLength(matching.map(x=>x.m))>=length*0.9) {
            row.ready = key;
            row[key] = matching;
            break;
          }
        }
      }
      return row;
    });
    totalCells += rows.length;
    segments++;
    const ready = groups(rows,r=>r.ready)[0];
    const gap = groups(rows,r=>!r.hasRecent && '缺近期連續取景')[0];
    const issue = questions[parent]||cursor.fieldQuestions.slice(0,2).join('、');
    const link = `[\`${parent}\` ${check.name}](corridor-ledger.html?route=${route.id}&section=${parent})`;
    lines.push(`| ${link}<br>${issue} | ${formatGroup(ready,shots)} | ${formatGroup(gap,shots)} |`);
  }
  lines.push('');
}
assert.equal(segments,cursors.length);
assert.equal(totalCells,ledger.routes.flatMap(r=>r.cells).length);
lines.push(`本表逐格比對 ${segments} 個正式段、${totalCells} 格。底稿為 [完整施工清單](corridor-ledger.json)、[逐相機查核](continuous-street-review.json)與[相鄰取景投影區間](continuous-street-cursors.json)。執行 \`node scripts/build-corridor-work-orders.mjs\` 可依現有幾何重建。`, '');
writeFileSync(new URL('corridor-work-orders.md',docs),lines.join('\n'));
