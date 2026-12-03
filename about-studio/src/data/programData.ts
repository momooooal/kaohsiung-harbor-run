export const LINKS = {
  home: 'https://momooooal.github.io/kaohsiung-harbor-run/#/',
  map: 'https://momooooal.github.io/kaohsiung-harbor-run/#/map',
  explore: 'https://momooooal.github.io/kaohsiung-harbor-run/#/explore',
  community: 'https://momooooal.github.io/kaohsiung-harbor-run/#/community',
  runKaohsiung3: 'https://www.marathonsworld.com/ExploreKaohsiung/3.0/index.php',
  runMeetupHub: 'https://www.marathonsworld.com/run-meetup-hub',
} as const;

export interface EvolutionStage {
  id: 'v1' | 'v2' | 'hub' | 'v3' | 'map';
  stepNumber: string;
  year: string;
  period: string;
  shortTitle: string;
  roleLabel: string;
  headline: string;
  summary: string;
  platform: string;
  accentColor: string;
  accentSoft: string;
  kpis: {
    label: string;
    value: string;
    note: string;
    barPercent: number;
  }[];
  highlights: string[];
  cta?: {
    label: string;
    href: string;
    external?: boolean;
  };
  trackPoint: { x: number; y: number };
}

export const EVOLUTION_STAGES: EvolutionStage[] = [
  {
    id: 'v1',
    stepNumber: '01',
    year: '2024',
    period: '2024.03 — 2025.03',
    shortTitle: '走跑高雄 1.0',
    roleLabel: '趣味破冰期',
    headline: '用遊戲打卡，帶市民走出戶外愛上健走',
    summary:
      '攜手 Walkii APP 精選愛河亞灣、駁二西子灣、澄清湖、柴山與衛武營等 12 處經典熱點，以定點打卡與里程任務吸引超過 7,000 名市民踏出第一步。',
    platform: 'Walkii 線上運動會 APP · 計步打卡',
    accentColor: '#159a97',
    accentSoft: '#e3f4f3',
    kpis: [
      { label: '註冊會員', value: '7,000+ 人', note: '首期熱烈響應', barPercent: 78 },
      { label: '運動紀錄', value: '12 萬筆', note: '開啟日常走跑', barPercent: 12 },
      { label: '累積步數', value: '8.04 億步', note: '城市健走起點', barPercent: 8 },
      { label: '覆蓋熱點', value: '12 處', note: '經典觀光運動場域', barPercent: 16 },
    ],
    highlights: [
      '串聯港灣、湖畔、藝文園區與郊山等 12 處代表場域',
      '以趣味任務降低門檻，讓散步也能像城市尋寶',
    ],
    trackPoint: { x: 85, y: 152 },
  },
  {
    id: 'v2',
    stepNumber: '02',
    year: '2025',
    period: '2025.02 — 2025.12',
    shortTitle: '走跑高雄 2.0',
    roleLabel: '數據升級期',
    headline: '串聯穿戴裝置與 GPS 軌跡，合力跑出繞地球 181 圈',
    summary:
      '轉與「馬拉松世界」APP 合作，完整記錄配速、心率與 GPS 路線，場域倍增至 24 處並串聯馬拉松與登山路線，運動紀錄一舉爆發超過 11 倍。',
    platform: '馬拉松世界 APP · 穿戴裝置與 GPS',
    accentColor: '#2a85c2',
    accentSoft: '#e4f1fa',
    kpis: [
      { label: '參與人數', value: '7,525 人', note: '活躍跑友穩健增加', barPercent: 85 },
      { label: '運動紀錄', value: '141.9 萬筆', note: '較 1.0 躍升逾 11 倍', barPercent: 100 },
      { label: '活動時數', value: '148.4 萬小時', note: '養成規律運動習慣', barPercent: 100 },
      { label: '總里程', value: '728.1 萬 km', note: '相當繞行地球 181 圈', barPercent: 100 },
    ],
    highlights: [
      '支援手機與運動手錶自動同步，配速與心率完整留存',
      '熱點倍增至 24 處，累積步數衝破 92.1 億步',
    ],
    trackPoint: { x: 285, y: 132 },
  },
  {
    id: 'hub',
    stepNumber: '03',
    year: '2025',
    period: '公民科技共創・免費開放',
    shortTitle: '跑者驛站揪團',
    roleLabel: '社群共創期',
    headline: '與在地跑者共創免費揪團平台，找伴練跑更有動力',
    summary:
      '入選數位發展部公民科技試驗場域，集結在地跑者真實想法打造免費練跑揪團網。不管是找同配速跑伴或自己開團當團長，讓線上紀錄走向線下相聚。',
    platform: '跑者驛站揪團平台 · 全民免費共享',
    accentColor: '#0e7c7b',
    accentSoft: '#e1f4f3',
    kpis: [
      { label: '使用門檻', value: '完全免費', note: '全民開放共享資訊', barPercent: 100 },
      { label: '跑團黏著度', value: '71.6%', note: '加跑團者每週跑 3 次以上', barPercent: 72 },
      { label: '社群功能', value: '自主開團', note: '找路線・找配速・揪練跑', barPercent: 92 },
      { label: '共創基礎', value: '市民參與', note: '奠定後續共創地圖能量', barPercent: 95 },
    ],
    highlights: [
      '解決個人跑者孤軍奮戰痛點，隨時加入高雄在地團練',
      '從本次調查也證實：加入跑團的跑友規律跑步比例幾乎翻倍',
    ],
    cta: {
      label: '去跑者驛站揪團跑',
      href: LINKS.runMeetupHub,
      external: true,
    },
    trackPoint: { x: 495, y: 108 },
  },
  {
    id: 'v3',
    stepNumber: '04',
    year: '2026',
    period: '2026.04 — 2026.12',
    shortTitle: '走跑高雄 3.0',
    roleLabel: '38 區永續期',
    headline: '全高雄 38 區 78 處開跑，流汗里程換一卡通綠點',
    summary:
      '將運動熱點擴展至全高雄 38 行政區（70 處運動熱點＋8 處登山景點），導入 GPS 定位與成就勳章，更首創結合「一卡通綠點」折抵低碳綠生活消費。',
    platform: '走跑高雄 3.0 · GPS 場域 × 一卡通綠點',
    accentColor: '#e85d2a',
    accentSoft: '#fdece5',
    kpis: [
      { label: '參與人數', value: '8,900 人', note: '創三期參與新高', barPercent: 100 },
      { label: '累積步數', value: '157.5 億步', note: '較 1.0 成長近 20 倍', barPercent: 100 },
      { label: '累積里程', value: '669.8 萬 km', note: '2.0+3.0 合計繞地球 348 圈', barPercent: 92 },
      { label: '全區場域', value: '38 區 78 處', note: '較 1.0 擴張逾 6.5 倍', barPercent: 100 },
    ],
    highlights: [
      '70 處運動熱點加上 8 處登山景點，走出家門就有認證場域',
      '汗水轉化為一卡通綠點，串起健康促進與低碳永續生活',
    ],
    cta: {
      label: '前往走跑高雄 3.0',
      href: LINKS.runKaohsiung3,
      external: true,
    },
    trackPoint: { x: 705, y: 80 },
  },
  {
    id: 'map',
    stepNumber: '05',
    year: '2026',
    period: '現在進行中・本次計畫主角',
    shortTitle: '高雄友善跑步地圖',
    roleLabel: '公民共創地圖',
    headline: '傾聽 519 份跑者與店家心聲，把沿途需求畫成友善地圖',
    summary:
      '當全城都在走跑 3.0，我們進一步詢問 494 位跑友與 25 家周邊店家：跑步途中最缺什麼？透過問卷、座談與實地踩線，把廁所、補水、照明、路線距離與友善店家整合在這張地圖裡。',
    platform: '本網站核心計畫 · 公民參與 × 友善店家網絡',
    accentColor: '#f59e0b',
    accentSoft: '#fef4df',
    kpis: [
      { label: '收集真實心聲', value: '519 份', note: '494 位跑者＋25 家周邊店家', barPercent: 100 },
      { label: '願意改道找好店', value: '84.6%', note: '跑者願為友善店家調整路線', barPercent: 85 },
      { label: '店家加入意願', value: '84.0%', note: '21/25 家表態願成友善夥伴', barPercent: 84 },
      { label: '共創踩線夥伴', value: '151 位', note: '報名參與座談與實地踏查', barPercent: 76 },
    ],
    highlights: [
      '回應跑者最迫切的兩大需求：沿途廁所（78.5%）與補水站（76.9%）',
      '同步串聯友善合作店家、3D 路線預覽與早晚安全運動資訊',
    ],
    cta: {
      label: '往下看 519 份市民調查亮點',
      href: '#survey-insights',
      external: false,
    },
    trackPoint: { x: 905, y: 46 },
  },
];

export interface HistoricalMetric {
  id: string;
  label: string;
  growthBadge: string;
  summary: string;
  bars: {
    phase: string;
    year: string;
    value: number;
    display: string;
    muted?: boolean;
  }[];
}

export const HISTORICAL_METRICS: HistoricalMetric[] = [
  {
    id: 'steps',
    label: '累積步數',
    growthBadge: '成長近 20 倍',
    summary: '從 1.0 的 8.04 億步躍升至 3.0 的 157.5 億步，三期合計突破 257 億步。',
    bars: [
      { phase: '走跑 1.0', year: '2024', value: 8.04, display: '8.04 億步' },
      { phase: '走跑 2.0', year: '2025', value: 92.19, display: '92.19 億步' },
      { phase: '走跑 3.0', year: '2026', value: 157.53, display: '157.53 億步' },
    ],
  },
  {
    id: 'hotspots',
    label: '覆蓋場域',
    growthBadge: '擴張逾 6.5 倍',
    summary: '從 12 處經典熱點、24 處場域，一路擴張至全高雄 38 區 78 處（70 熱點＋8 登山）。',
    bars: [
      { phase: '走跑 1.0', year: '2024', value: 12, display: '12 處' },
      { phase: '走跑 2.0', year: '2025', value: 24, display: '24 處' },
      { phase: '走跑 3.0', year: '2026', value: 78, display: '78 處（38區）' },
    ],
  },
  {
    id: 'records',
    label: '運動紀錄',
    growthBadge: '躍升逾 11 倍',
    summary: '導入穿戴裝置與 GPS 軌跡後，單期紀錄突破 141 萬筆，養成規律運動習慣。',
    bars: [
      { phase: '走跑 1.0', year: '2024', value: 12, display: '12 萬筆' },
      { phase: '走跑 2.0', year: '2025', value: 141.95, display: '141.9 萬筆' },
      { phase: '走跑 3.0', year: '2026', value: 141.77, display: '141.8 萬筆' },
    ],
  },
  {
    id: 'distance',
    label: '累積里程',
    growthBadge: '繞地球 348 圈',
    summary: '2.0 與 3.0 市民合力累積逾 1,398 萬公里，相當於用雙腳繞行地球 348 圈。',
    bars: [
      { phase: '走跑 1.0', year: '2024', value: 0, display: '以步數計算', muted: true },
      { phase: '走跑 2.0', year: '2025', value: 728.15, display: '728.1 萬 km' },
      { phase: '走跑 3.0', year: '2026', value: 669.84, display: '669.8 萬 km' },
    ],
  },
  {
    id: 'people',
    label: '參與人數',
    growthBadge: '累計逾 2.3 萬人次',
    summary: '參與人數連續三年穩定成長，從 7,000+ 人攀升至 8,900 人。',
    bars: [
      { phase: '走跑 1.0', year: '2024', value: 7000, display: '7,000+ 人' },
      { phase: '走跑 2.0', year: '2025', value: 7525, display: '7,525 人' },
      { phase: '走跑 3.0', year: '2026', value: 8900, display: '8,900 人' },
    ],
  },
];

// Survey Insights from 高雄友善跑步地圖問卷分析報告 v7 (n=494 runners, n=25 stores)
export const RUNNING_TIME_SLOTS = [
  { slot: '05:00 前', label: '拂曉前', percent: 3.4, count: 17, period: 'dawn' },
  { slot: '05:00–08:00', label: '清晨黃金期', percent: 24.5, count: 121, period: 'morning' },
  { slot: '08:00–12:00', label: '上午', percent: 2.0, count: 10, period: 'day' },
  { slot: '12:00–17:00', label: '午後', percent: 4.3, count: 21, period: 'day' },
  { slot: '17:00–20:00', label: '下班傍晚尖峰', percent: 47.4, count: 234, period: 'evening' },
  { slot: '20:00 以後', label: '夜跑時段', percent: 18.4, count: 91, period: 'night' },
];

export const RUNNING_PLACES = [
  { name: '公園 / 河堤', percent: 75.9, detail: '最受歡迎的主場域，綠蔭與水岸動線舒適' },
  { name: '學校操場', percent: 61.3, detail: '平坦封閉、無車流，入門與視障跑友最安心' },
  { name: '城市馬路', percent: 39.3, detail: '串聯街景與輕軌沿線，適合長距離探索' },
  { name: '運動中心', percent: 25.3, detail: '兼具置物、飲水與盥洗的可靠據點' },
  { name: '室內跑步機', percent: 23.5, detail: '雨天或高溫日子的替代訓練選擇' },
  { name: '登山步道', percent: 21.7, detail: '柴山、觀音山、旗尾山等山徑體驗' },
];

export const TOP_DISTRICTS = [
  { name: '鼓山區', percent: 40.3, spots: '美術館・柴山・凹子底・西子灣' },
  { name: '苓雅區', percent: 33.4, spots: '文化中心・衛武營周邊・苓雅運動園區' },
  { name: '三民區', percent: 32.0, spots: '愛河河堤・綠園道・中都濕地・科工館' },
  { name: '左營區', percent: 27.5, spots: '蓮池潭・世運主場館・半屏山' },
  { name: '鹽埕區', percent: 21.7, spots: '駁二特區・愛河灣・高流海音館' },
];

export interface WishlistItem {
  id: string;
  name: string;
  percent: number;
  response: string;
}

export const MAP_INFO_WISHLIST: WishlistItem[] = [
  {
    id: 'toilet',
    name: '沿途廁所位置與開放時間',
    percent: 78.5,
    response: '地圖最優先標示公廁與可借用廁所的友善店家，出門前就能安心規劃。',
  },
  {
    id: 'water',
    name: '免費飲水 / 補水站',
    percent: 76.9,
    response: '整合公共飲水機與免費補水友善店家，跑在熱情的港都也能隨時補充水分。',
  },
  {
    id: 'route',
    name: '含距離與起終點的跑步路線',
    percent: 70.9,
    response: '清楚標示每條經典路線公里數與沿線特色，出發前還能用 3D 先逛一圈。',
  },
  {
    id: 'stores',
    name: '標註友善合作店家',
    percent: 63.4,
    response: '在地店家化身跑者補給驛站，讓跑步路線自然串起城市生活圈。',
  },
  {
    id: 'store-services',
    name: '合作店家提供的詳細服務',
    percent: 48.2,
    response: '逐店列出補水、廁所、寄物、充電或專屬優惠，一眼看懂能幫上什麼忙。',
  },
  {
    id: 'parking',
    name: '周邊停車與交通資訊',
    percent: 33.4,
    response: '結合汽機車停車與 YouBike、捷運、輕軌站點（32.4% 需求），跨區練跑更省心。',
  },
  {
    id: 'inclusive',
    name: '多元友善與無障礙標示',
    percent: 15.6,
    response: '納入多元友善空間與平坦無障礙動線資訊，讓每個人都能自在開跑。',
  },
];

export const ON_ROUTE_NEEDS: WishlistItem[] = [
  {
    id: 'need-toilet',
    name: '廁所',
    percent: 76.3,
    response: '壓倒性第一名！成為友善地圖最核心的公共設施與店家盤點重點。',
  },
  {
    id: 'need-water',
    name: '飲水補給',
    percent: 71.5,
    response: '高雄氣候炎熱，跑友最期待沿線隨手可得的免費飲水與補水站。',
  },
  {
    id: 'need-route',
    name: '跑步路線資訊',
    percent: 37.9,
    response: '清楚的起終點、距離與路況，讓新手與跨區跑者都不迷路。',
  },
  {
    id: 'need-light',
    name: '夜間照明',
    percent: 34.4,
    response: '超過六成五民眾在傍晚後跑步，明亮路段與安全點位格外重要。',
  },
  {
    id: 'need-shade',
    name: '遮陽空間',
    percent: 31.2,
    response: '林蔭步道與可避暑的休憩空間，大幅提升南台灣跑步舒適度。',
  },
  {
    id: 'need-locker',
    name: '置物櫃 / 寄物',
    percent: 30.0,
    response: '下班直奔河堤或公園時，安心寄放隨身包包就能輕裝開跑。',
  },
  {
    id: 'need-aed',
    name: '救護用品與 AED',
    percent: 20.0,
    response: '標註沿途 AED 與簡易醫藥箱位置，多一層安心守護。',
  },
];

export interface MatchItem {
  name: string;
  runnerPercent: number;
  storePercent: number;
  status: string;
  takeaway: string;
}

export const SERVICE_MATCH_ITEMS: MatchItem[] = [
  {
    name: '免費飲水補給',
    runnerPercent: 75.3,
    storePercent: 76.0,
    status: '高度默契',
    takeaway: '跑者最需要、店家也最樂意提供！成為友善店家的核心基本服務。',
  },
  {
    name: '借用廁所',
    runnerPercent: 77.7,
    storePercent: 56.0,
    status: '公私合力補足',
    takeaway: '過半店家願意開放，再搭配公園與場館公廁圖層，一起補齊沿途所需。',
  },
  {
    name: '寄物服務',
    runnerPercent: 37.4,
    storePercent: 16.0,
    status: '進階合作重點',
    takeaway: '下班夜跑族很需要！持續與運動中心及友善店家拓展置物服務。',
  },
  {
    name: '販售運動補給品',
    runnerPercent: 27.1,
    storePercent: 32.0,
    status: '供給充足',
    takeaway: '沿途就能添購能量膠、運動飲料或裝備，補給選擇豐富。',
  },
  {
    name: '借用更衣空間',
    runnerPercent: 28.3,
    storePercent: 24.0,
    status: '供需相近',
    takeaway: '與運動場館、健身房及部分店家合作，方便跑後清爽換裝。',
  },
  {
    name: '簡易醫藥箱 / 充電',
    runnerPercent: 20.6,
    storePercent: 20.0,
    status: '貼心加分',
    takeaway: '提供基礎急救小物與手機充電，讓跑者在外更安心。',
  },
];

export const PERK_MATCH_ITEMS: MatchItem[] = [
  {
    name: '跑友 / 跑團專屬折扣',
    runnerPercent: 60.1,
    storePercent: 52.0,
    status: '最佳共識',
    takeaway: '跑者最喜歡、店家也最願意響應，成為友善店家主打的跑者福利。',
  },
  {
    name: '運動品牌合作優惠',
    runnerPercent: 54.3,
    storePercent: 24.0,
    status: '平台串聯推動',
    takeaway: '由市府與運動品牌媒合加碼，讓更多跑者享受到裝備與消費好康。',
  },
  {
    name: '跑者限定套餐',
    runnerPercent: 51.4,
    storePercent: 20.0,
    status: '結合餐飲招募',
    takeaway: '邀請早餐店、咖啡館與輕食店加入，跑完直接享用補給餐！',
  },
  {
    name: '集點送好禮活動',
    runnerPercent: 50.6,
    storePercent: 24.0,
    status: '結合走跑 3.0',
    takeaway: '串聯走跑高雄 3.0 打卡集點與一卡通綠點，跑得越勤驚喜越多。',
  },
];

export interface PersonaView {
  id: string;
  label: string;
  subtitle: string;
  headline: string;
  keyStats: { value: string; label: string }[];
  story: string;
  mapAction: string;
}

export const INCLUSIVE_PERSONAS: PersonaView[] = [
  {
    id: 'women',
    label: '女性夜跑族',
    subtitle: '佔參與問卷 56.1%',
    headline: '明亮、有樹蔭、隨時能休息，讓下班夜跑更安心',
    keyStats: [
      { value: '69.3%', label: '習慣在 17:00 後起跑' },
      { value: '39.4%', label: '高度重視夜間照明' },
      { value: '36.5%', label: '期待沿途遮陽空間' },
    ],
    story:
      '女性跑者多數獨自於傍晚至夜間運動，對沿途燈光明亮度、遮陽避暑與休息座位特別有感，也較少透過跑團找伴。',
    mapAction:
      '地圖優先標示照明充足的安心夜跑路段、沿途超商與友善補給點，同時鼓勵透過跑者驛站認識友善跑伴。',
  },
  {
    id: 'seniors',
    label: '樂齡清晨跑友',
    subtitle: '60 歲以上活力族群',
    headline: '清晨出門搭車就到，公廁開放與休息座椅不能少',
    keyStats: [
      { value: '32.4%', label: '習慣清晨 08:00 前運動' },
      { value: '37.8%', label: '重視大眾運輸接駁' },
      { value: '45.9%', label: '熱心願任座談與踩線夥伴' },
    ],
    story:
      '長輩喜歡在空氣清新的早晨散步慢跑，重視捷運輕軌與公車接駁便利性、清晨公廁開放時間，也是最熱血投入社區踩線的生力軍。',
    mapAction:
      '地圖清楚標註大眾運輸站點、清晨開放的公園公廁、休憩座位與 AED 位置，並搭配運動中心實體導覽讓閱讀更輕鬆。',
  },
  {
    id: 'adaptive',
    label: '視障／聽障與陪跑團',
    subtitle: '結伴共跑的溫暖力量',
    headline: '平坦封閉的操場與穩定動線，是安心邁步的基礎',
    keyStats: [
      { value: '100%', label: '透過跑團與陪跑員同行' },
      { value: '91.7%', label: '偏好平坦無車流的操場' },
      { value: '83.3%', label: '最需要地圖標示補水站' },
    ],
    story:
      '視障與聽障跑友仰賴固定時段的團體陪跑，最常在學校操場、美術館、衛武營與苓雅運動園區練跑，重視熟悉且平坦安全的動線。',
    mapAction:
      '以操場與大型公園為起點盤點平坦動線，標註補水站、無障礙廁所與高低差提醒，讓友善跑步真正做到一個都不漏。',
  },
  {
    id: 'regional',
    label: '山海與社區跑者',
    subtitle: '旗美、海線與原鄉行政區',
    headline: '走出市區也有補給點，把公所、學校變成友善驛站',
    keyStats: [
      { value: '86.4%', label: '最需要沿途廁所支援' },
      { value: '81.8%', label: '傍晚 17:00 後出門運動' },
      { value: '45.5%', label: '重視路線夜間照明' },
    ],
    story:
      '在旗山、美濃、路竹、海線與山城等地區，商家密度不如市中心高，公共設施成為跑者沿途最可靠的補給依靠。',
    mapAction:
      '結合區公所、活動中心、學校與在地場館打造「公共友善補給點」，並與走跑 3.0 全高雄 38 區 78 處場域緊密串聯。',
  },
];

export const COCREATION_STEPS = [
  {
    step: '01',
    title: '線上問卷廣納心聲',
    metric: '519 份真實回饋',
    desc: '2026 年 7 月至 11 月，串聯在地跑團與周邊商家，蒐集 494 位跑友與 25 家店家的真實需求。',
  },
  {
    step: '02',
    title: '世界咖啡館面對面座談',
    metric: '151 位熱血市民響應',
    desc: '邀請個人跑者、跑團、陪跑夥伴與在地店家圍桌對談，找出最實用的沿途服務清單。',
  },
  {
    step: '03',
    title: '實地踩線走過港灣',
    metric: '親身檢核路線細節',
    desc: '一起走跑示範場域，實地確認路燈照明、公廁位置、飲水補給與交通轉乘動線。',
  },
  {
    step: '04',
    title: '上線並持續擴充地圖',
    metric: '與 38 區走跑 3.0 並進',
    desc: '把出發前查得到的路線、3D 預覽與沿途友善服務整合上線，持續招募更多友善店家加入！',
  },
];
