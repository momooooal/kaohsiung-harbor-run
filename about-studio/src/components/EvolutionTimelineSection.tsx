import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { LINKS } from '../data/programData';

interface StageItem {
  id: 'v1' | 'v2' | 'hub' | 'v3' | 'map';
  year: string;
  shortTitle: string;
  roleLabel: string;
  statusLine: string;
  title: string;
  description: string;
  accentColor: string;
  accentSoft: string;
  metrics: { label: string; value: string }[];
  cta?: { label: string; href: string };
}

const STAGES: StageItem[] = [
  {
    id: 'v1',
    year: '2024',
    shortTitle: '走跑高雄 1.0',
    roleLabel: '趣味破冰期',
    statusLine: '2024.03 – 2025.03 · Walkii APP 計步打卡',
    title: '走跑高雄 1.0：跟著任務認識高雄',
    description:
      '精選愛河亞灣、駁二西子灣、澄清湖、柴山、衛武營與蓮池潭等 12 處經典場域，透過定點打卡解鎖任務與累積步數獎勵，輕鬆帶動市民踏出戶外運動的第一步。',
    accentColor: '#138b89',
    accentSoft: '#e6f5f3',
    metrics: [
      { label: '註冊會員', value: '7,000+ 人' },
      { label: '運動紀錄', value: '12 萬筆' },
      { label: '累積步數', value: '8.04 億步' },
      { label: '經典熱點', value: '12 處場域' },
    ],
  },
  {
    id: 'v2',
    year: '2025',
    shortTitle: '走跑高雄 2.0',
    roleLabel: '數據升級期',
    statusLine: '2025.02 – 2025.12 · 馬拉松世界 APP × GPS 軌跡',
    title: '走跑高雄 2.0：精準軌跡紀錄大爆發',
    description:
      '升級串聯手機與運動手錶，完整紀錄配速、心率與 GPS 路線軌跡；運動熱點倍增至 24 處並延伸至馬拉松賽道與山徑，全年度市民合力跑出相當於繞地球 181 圈的驚人里程。',
    accentColor: '#1570a6',
    accentSoft: '#e6f2fa',
    metrics: [
      { label: '參與人數', value: '7,525 人' },
      { label: '運動紀錄', value: '141.9 萬筆' },
      { label: '累積里程', value: '728.1 萬 km' },
      { label: '運動熱點', value: '24 處場域' },
    ],
  },
  {
    id: 'hub',
    year: '2025',
    shortTitle: '跑者驛站揪團',
    roleLabel: '社群共創期',
    statusLine: '公民科技共創 · 全民免費練跑揪團平台',
    title: '跑者驛站：找伴練跑、自主開團免費共享',
    description:
      '入選數位發展部公民科技試驗場域，與在地跑者深度討論共創免費練跑揪團網。一個人跑容易倦怠？上平台找同配速跑伴或自己開團，讓線上紀錄走向真實線下相聚。',
    accentColor: '#0f7673',
    accentSoft: '#e4f5f4',
    metrics: [
      { label: '使用費用', value: '完全免費' },
      { label: '跑團規律率', value: '71.6% 週跑 3 次+' },
      { label: '核心功能', value: '揪團・找伴・分享' },
      { label: '共創力量', value: '在地跑者共創' },
    ],
    cta: { label: '去跑者驛站揪團跑', href: LINKS.runMeetupHub },
  },
  {
    id: 'v3',
    year: '2026',
    shortTitle: '走跑高雄 3.0',
    roleLabel: '38 區永續期',
    statusLine: '2026.04 – 2026.12 · 全市 38 區 × 一卡通綠點',
    title: '走跑高雄 3.0：38 區全覆蓋與低碳綠點回饋',
    description:
      '場域大幅擴張至全高雄 38 個行政區（70 處運動熱點＋8 處登山景點），導入 GPS 打卡與漸進式成就勳章，更首創結合「一卡通綠點」讓運動里程直接折抵低碳生活消費。',
    accentColor: '#e85d2a',
    accentSoft: '#fdeee7',
    metrics: [
      { label: '參與人數', value: '8,900 人' },
      { label: '累積步數', value: '157.5 億步' },
      { label: '累積里程', value: '669.8 萬 km' },
      { label: '覆蓋範圍', value: '38 區 78 處' },
    ],
    cta: { label: '前往走跑高雄 3.0', href: LINKS.runKaohsiung3 },
  },
  {
    id: 'map',
    year: '2026',
    shortTitle: '高雄友善跑步地圖',
    roleLabel: '公民共創',
    statusLine: '現在進行中 · 公民問卷 × 在地座談 × 友善店家',
    title: '高雄友善跑步地圖：從活動走進日常',
    description:
      '為了讓「隨時想跑就能安心出門」，我們盤點 494 位跑者與 25 家在地店家的需求，把沿途廁所、補水站、夜間照明、交通接駁與友善店家整合成出發前查得到的友善地圖。',
    accentColor: '#0b3451',
    accentSoft: '#e6f5f3',
    metrics: [
      { label: '蒐集心聲', value: '519 份（跑者＋店家）' },
      { label: '首要需求', value: '廁所 76.3% / 飲水 71.5%' },
      { label: '店家合作意願', value: '84.0% 願意加入' },
      { label: '改路線意願', value: '84.6% 願為友善店繞路' },
    ],
    cta: { label: '立即查看友善地圖', href: LINKS.map },
  },
];

const TRACK_PATH =
  'M 36 162 C 145 158, 210 138, 292 130 C 385 120, 435 112, 495 102 C 580 90, 635 76, 695 66 C 785 52, 845 46, 938 38';

const NODE_COORDS = [
  { x: 92, y: 156 },
  { x: 292, y: 130 },
  { x: 495, y: 102 },
  { x: 695, y: 66 },
  { x: 888, y: 42 },
];

const PROGRESS_LENGTHS = [0.08, 0.3, 0.52, 0.74, 0.96];

interface CompareMetric {
  id: string;
  tabLabel: string;
  heading: string;
  badge: string;
  rows: { phase: string; value: number; display: string; muted?: boolean }[];
}

const THREE_YEAR_METRICS: CompareMetric[] = [
  {
    id: 'steps',
    tabLabel: '累積步數',
    heading: '累積運動步數（億步）',
    badge: '成長近 20 倍',
    rows: [
      { phase: '2024 · 走跑高雄 1.0', value: 8.04, display: '8.04 億步' },
      { phase: '2025 · 走跑高雄 2.0', value: 92.19, display: '92.19 億步' },
      { phase: '2026 · 走跑高雄 3.0', value: 157.53, display: '157.53 億步' },
    ],
  },
  {
    id: 'records',
    tabLabel: '運動紀錄',
    heading: '運動紀錄筆數（萬筆）',
    badge: '成長逾 11 倍',
    rows: [
      { phase: '2024 · 走跑高雄 1.0', value: 12, display: '12 萬筆' },
      { phase: '2025 · 走跑高雄 2.0', value: 141.95, display: '141.95 萬筆' },
      { phase: '2026 · 走跑高雄 3.0', value: 141.77, display: '141.77 萬筆' },
    ],
  },
  {
    id: 'hotspots',
    tabLabel: '熱點數量',
    heading: '智慧運動場域（處）',
    badge: '成長逾 6.5 倍',
    rows: [
      { phase: '2024 · 走跑高雄 1.0', value: 12, display: '12 處經典熱點' },
      { phase: '2025 · 走跑高雄 2.0', value: 24, display: '24 處運動熱點' },
      { phase: '2026 · 走跑高雄 3.0', value: 78, display: '78 處（全高雄 38 區）' },
    ],
  },
  {
    id: 'people',
    tabLabel: '參與人數',
    heading: '累計參與人數（人）',
    badge: '三期累計破 2.3 萬',
    rows: [
      { phase: '2024 · 走跑高雄 1.0', value: 7000, display: '7,000+ 人' },
      { phase: '2025 · 走跑高雄 2.0', value: 7525, display: '7,525 人' },
      { phase: '2026 · 走跑高雄 3.0', value: 8900, display: '8,900 人' },
    ],
  },
  {
    id: 'distance',
    tabLabel: '累積里程',
    heading: '累積總運動里程（萬公里）',
    badge: '合計繞地球 348 圈',
    rows: [
      { phase: '2024 · 走跑高雄 1.0', value: 0, display: '以步數計算', muted: true },
      { phase: '2025 · 走跑高雄 2.0', value: 728.15, display: '728.15 萬公里' },
      { phase: '2026 · 走跑高雄 3.0', value: 669.84, display: '669.84 萬公里' },
    ],
  },
];

function StageArtwork({ stageId }: { stageId: StageItem['id'] }) {
  return (
    <div className="flex h-full min-h-[190px] items-center justify-center rounded-2xl bg-[#e7f4f3] p-6">
      <svg
        viewBox="0 0 240 130"
        className="h-32 w-full max-w-[230px]"
        aria-hidden="true"
      >
        {stageId === 'v1' && (
          <>
            <path
              d="M 24 94 Q 72 68 118 82 T 212 42"
              fill="none"
              stroke="#0b3451"
              strokeWidth="4"
              strokeDasharray="7 7"
              strokeLinecap="round"
            />
            <circle cx="48" cy="82" r="12" fill="#18a29c" />
            <circle cx="124" cy="80" r="12" fill="#f09b4b" />
            <circle cx="204" cy="46" r="14" fill="#0b3451" />
          </>
        )}
        {stageId === 'v2' && (
          <>
            <path
              d="M 20 82 L 56 82 L 74 44 L 96 100 L 122 30 L 146 86 L 168 62 L 220 62"
              fill="none"
              stroke="#1570a6"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="122" cy="30" r="9" fill="#f09b4b" />
            <circle cx="212" cy="62" r="9" fill="#0b3451" />
          </>
        )}
        {stageId === 'hub' && (
          <>
            <path
              d="M 46 88 C 85 44, 155 44, 194 88"
              fill="none"
              stroke="#0f7673"
              strokeWidth="4"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            <circle cx="46" cy="88" r="15" fill="#18a29c" />
            <circle cx="120" cy="52" r="17" fill="#0b3451" />
            <circle cx="194" cy="88" r="15" fill="#f09b4b" />
          </>
        )}
        {stageId === 'v3' && (
          <>
            <circle cx="120" cy="65" r="44" fill="none" stroke="#18a29c" strokeWidth="3" strokeDasharray="6 6" />
            <circle cx="120" cy="65" r="24" fill="#0b3451" />
            <circle cx="76" cy="54" r="9" fill="#18a29c" />
            <circle cx="164" cy="54" r="9" fill="#f09b4b" />
            <circle cx="120" cy="108" r="9" fill="#e85d2a" />
            <text x="120" y="70" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800">
              38區
            </text>
          </>
        )}
        {stageId === 'map' && (
          <>
            <path
              d="M 28 96 C 58 60, 96 58, 128 70 C 160 80, 188 58, 212 36"
              fill="none"
              stroke="#0b3451"
              strokeWidth="4.5"
              strokeDasharray="7 7"
              strokeLinecap="round"
            />
            <circle cx="58" cy="66" r="13" fill="#18a29c" />
            <circle cx="132" cy="70" r="13" fill="#f09b4b" />
            <circle cx="204" cy="40" r="14" fill="#0b3451" />
          </>
        )}
      </svg>
    </div>
  );
}

export function EvolutionTimelineSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(4);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeMetricId, setActiveMetricId] = useState<string>('steps');

  const selectedStage = selectedIndex !== null ? STAGES[selectedIndex] : null;
  const visualIndex = selectedIndex ?? 4;

  const metric =
    THREE_YEAR_METRICS.find((m) => m.id === activeMetricId) ??
    THREE_YEAR_METRICS[0];
  const maxMetricVal = Math.max(...metric.rows.map((r) => r.value), 1);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => {
        if (prev === null) return 0;
        if (prev >= STAGES.length - 1) {
          setIsPlaying(false);
          return STAGES.length - 1;
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setSelectedIndex(0);
      setIsPlaying(true);
    }
  };

  const handleNodeClick = (idx: number) => {
    setIsPlaying(false);
    setSelectedIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="evolution-timeline"
      className="border-t border-[#e4eeec] bg-[#f6f9f8] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Header Row matching Stitch Screenshot 2 + Play Control */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#1570a6] sm:text-sm">
              推動歷程時間軸
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b3451] sm:text-3xl">
              從「走跑高雄」一路走到「友善跑步地圖」
            </h2>
            <p className="mt-1.5 text-sm text-[#5a707c] sm:text-base">
              點選下方賽道節點，看看三年來高雄如何從趣味打卡進化成全區智慧跑步生態圈
            </p>
          </div>

          <button
            type="button"
            onClick={handleTogglePlay}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#138b89] sm:text-sm ${
              isPlaying
                ? 'border-[#e85d2a] bg-[#e85d2a] text-white'
                : 'border-[#d0dedc] bg-white text-[#0b3451] hover:border-[#138b89] hover:bg-[#edf6f5]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>暫停演進</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>播放演進動畫</span>
              </>
            )}
          </button>
        </div>

        {/* OUR KINETIC LIGHT ARROW TIMELINE placed right here! */}
        <div className="mt-6 hidden md:block">
          <svg
            viewBox="0 0 980 220"
            className="h-52 w-full select-none overflow-visible"
            role="img"
            aria-label="從走跑高雄 1.0 到高雄友善跑步地圖的互動箭頭時間軸"
          >
            <defs>
              <linearGradient id="stitchArrowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#138b89" />
                <stop offset="40%" stopColor="#1570a6" />
                <stop offset="72%" stopColor="#e85d2a" />
                <stop offset="100%" stopColor="#0b3451" />
              </linearGradient>
            </defs>

            {/* Soft track base */}
            <path
              d={TRACK_PATH}
              fill="none"
              stroke="#dbe6e4"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Animated active gradient arrow */}
            <motion.path
              d={TRACK_PATH}
              fill="none"
              stroke="url(#stitchArrowGrad)"
              strokeWidth="7"
              strokeLinecap="round"
              initial={false}
              animate={{
                pathLength:
                  selectedIndex !== null ? PROGRESS_LENGTHS[selectedIndex] : 0.99,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Flowing kinetic pace dashes */}
            <path
              d={TRACK_PATH}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-track-flow"
              opacity="0.7"
            />

            {/* Arrowhead */}
            <path
              d="M 926 28 L 948 37 L 929 49"
              fill="none"
              stroke="#0b3451"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* 5 Interactive Checkpoints with Phase Labels Right Beside Each Dot */}
            {STAGES.map((item, idx) => {
              const pt = NODE_COORDS[idx];
              const isSelected = selectedIndex === idx;
              return (
                <g
                  key={item.id}
                  onClick={() => handleNodeClick(idx)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-expanded={isSelected}
                  aria-label={`${item.year} ${item.shortTitle}（${item.roleLabel}）`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleNodeClick(idx);
                    }
                  }}
                >
                  <circle cx={pt.x} cy={pt.y} r="36" fill="transparent" />

                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 20 : 13}
                    fill={isSelected ? item.accentSoft : '#ffffff'}
                    stroke={item.accentColor}
                    strokeWidth={isSelected ? 4 : 3}
                  />

                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 6.5 : 5}
                    fill={item.accentColor}
                  />

                  <text
                    x={pt.x}
                    y={pt.y - 26}
                    textAnchor="middle"
                    fill={isSelected ? '#0b3451' : '#264152'}
                    fontSize={isSelected ? '14' : '13'}
                    fontWeight="800"
                  >
                    {item.shortTitle}
                  </text>

                  <text
                    x={pt.x}
                    y={pt.y + 34}
                    textAnchor="middle"
                    fill={isSelected ? item.accentColor : '#5a707c'}
                    fontSize="12"
                    fontWeight="700"
                    className="tabular-nums"
                  >
                    {item.year} · {item.roleLabel}
                  </text>
                </g>
              );
            })}

            {/* Gliding Runner Beacon */}
            <motion.g
              initial={false}
              animate={{
                x: NODE_COORDS[visualIndex].x,
                y: NODE_COORDS[visualIndex].y,
              }}
              transition={{ type: 'spring', stiffness: 210, damping: 24 }}
              style={{ pointerEvents: 'none' }}
            >
              <circle
                cx="0"
                cy="0"
                r="14"
                fill={STAGES[visualIndex].accentColor}
              />
              <g
                transform="translate(-7, -7) scale(0.58)"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="15" cy="4" r="2.2" fill="#ffffff" stroke="none" />
                <path d="M9 10l4-2 4 3 3-1" />
                <path d="M13 8l-2 6 4 3 1 5" />
                <path d="M11 14l-5 4" />
              </g>
            </motion.g>
          </svg>
        </div>

        {/* Mobile Vertical Arrow Track */}
        <div className="mt-6 md:hidden">
          <ol className="relative space-y-2.5 pl-7 before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-[3px] before:rounded-full before:bg-gradient-to-b before:from-[#138b89] before:via-[#e85d2a] before:to-[#0b3451]">
            {STAGES.map((item, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => handleNodeClick(idx)}
                    aria-expanded={isSelected}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#0b3451] bg-white'
                        : 'border-transparent bg-white/80 hover:border-[#d6e2e0]'
                    }`}
                  >
                    <span
                      className="absolute top-1/2 -left-[22px] h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-white"
                      style={{ backgroundColor: item.accentColor }}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-[var(--font-mono)] text-xs font-bold text-[#5a707c] tabular-nums">
                        {item.year}
                      </span>
                      <span className="text-sm font-extrabold text-[#0b3451]">
                        {item.shortTitle}
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: item.accentColor }}
                      >
                        {item.roleLabel}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#5a707c] shrink-0">
                      {isSelected ? '收合' : '查看'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Synchronized Stage Detail Card (Faithful to Stitch Screenshot 2 Card Layout!) */}
        <AnimatePresence mode="wait">
          {selectedStage ? (
            <motion.div
              key={selectedStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 rounded-3xl border border-[#dce7e5] bg-white p-6 sm:p-8"
            >
              <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-4">
                  <StageArtwork stageId={selectedStage.id} />
                </div>

                <div className="lg:col-span-8">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#5a707c] tabular-nums">
                        <span style={{ color: selectedStage.accentColor }}>
                          {selectedStage.roleLabel}
                        </span>
                        <span className="mx-2 text-[#c3d4d7]" aria-hidden="true">
                          ·
                        </span>
                        <span>{selectedStage.statusLine}</span>
                      </p>
                      <h3 className="mt-2 text-xl font-extrabold text-[#0b3451] sm:text-2xl">
                        {selectedStage.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setSelectedIndex(null);
                      }}
                      aria-label="收合階段說明"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e3eceb] text-[#5a707c] transition-colors hover:bg-[#f2f7f6] hover:text-[#0b3451]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#485e6b]">
                    {selectedStage.description}
                  </p>

                  {/* 4 Clean Metric Boxes matching Stitch Screenshot 2 */}
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {selectedStage.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-[#e6efee] bg-[#f8fbfa] px-3.5 py-3"
                      >
                        <p className="text-xs font-medium text-[#647b85]">
                          {m.label}
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-[#0b3451] tabular-nums">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {selectedStage.cta && (
                    <div className="mt-5">
                      <a
                        href={selectedStage.cta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#0b3451] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#138b89] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#138b89]"
                      >
                        <span>{selectedStage.cta.label}</span>
                        {selectedStage.id === 'map' ? (
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <p className="mt-3 text-center text-xs font-medium text-[#647b85]">
              點選上方時間軸任一節點，展開該階段的故事與成果
            </p>
          )}
        </AnimatePresence>

        {/* Bottom Card: 三年走跑高雄數據一覽 (Exact Match to Stitch Screenshot 2!) */}
        <div className="mt-6 rounded-3xl border border-[#dce7e5] bg-white p-6 sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Controls */}
            <div className="lg:col-span-5">
              <h3 className="text-xl font-extrabold text-[#0b3451]">
                三年走跑高雄數據一覽
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a707c]">
                切換下方指標，直觀比較 1.0 到 3.0 期間市民參與熱度與場域規模的躍升幅度。
              </p>

              <div
                role="tablist"
                aria-label="切換走跑三年指標"
                className="mt-5 flex flex-wrap gap-2"
              >
                {THREE_YEAR_METRICS.map((item) => {
                  const active = item.id === activeMetricId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveMetricId(item.id)}
                      className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#138b89] sm:text-sm ${
                        active
                          ? 'border-[#0b3451] bg-[#0b3451] text-white'
                          : 'border-[#d6e2e0] bg-white text-[#485e6b] hover:border-[#138b89] hover:text-[#0b3451]'
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Animated 3-Year Horizontal Bars */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-base font-extrabold text-[#0b3451]">
                  {metric.heading}
                </h4>
                <span className="text-xs font-bold text-[#d47b2c] sm:text-sm">
                  {metric.badge}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {metric.rows.map((row, idx) => {
                  const pct = row.muted
                    ? 8
                    : Math.max(Math.round((row.value / maxMetricVal) * 100), 8);
                  const barColor = row.muted
                    ? '#c6d4d6'
                    : idx === 0
                    ? '#85949c'
                    : idx === 1
                    ? '#18a29c'
                    : '#0b3451';

                  return (
                    <div key={`${metric.id}-${row.phase}`}>
                      <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm tabular-nums">
                        <span className="font-semibold text-[#485e6b]">
                          {row.phase}
                        </span>
                        <span className="font-extrabold text-[#0b3451]">
                          {row.display}
                        </span>
                      </div>
                      <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#edf3f2]">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: pct / 100 }}
                          transition={{
                            duration: 0.48,
                            delay: idx * 0.06,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="h-full origin-left rounded-full"
                          style={{ backgroundColor: barColor }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
