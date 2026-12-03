import { useState } from 'react';
import { motion } from 'motion/react';
import { Moon, Route, Trees } from 'lucide-react';

type NeedsMode = 'route' | 'map';

interface BarRow {
  label: string;
  percent: number;
  color: string;
  note: string;
}

const ROUTE_NEEDS: BarRow[] = [
  {
    label: '廁所',
    percent: 76.3,
    color: '#0b3451',
    note: '地圖優先盤點公園公廁與可借用廁所的友善店家，並標註開放時段。',
  },
  {
    label: '飲水補給',
    percent: 71.5,
    color: '#18a29c',
    note: '串聯公共飲水機與 76% 願提供免費飲水的合作店家，出門補水更安心。',
  },
  {
    label: '跑步路線資訊',
    percent: 37.9,
    color: '#0f7673',
    note: '整理經典路線公里數與起終點，搭配 3D 探索出發前先預覽沿途風景。',
  },
  {
    label: '夜間照明',
    percent: 34.4,
    color: '#f09b4b',
    note: '回應 65.8% 傍晚及夜間開跑需求，優先標註明亮路段與夜間求助點。',
  },
  {
    label: '遮陽空間',
    percent: 31.2,
    color: '#7d8990',
    note: '標示林蔭步道與休憩空間，讓南台灣的清晨與傍晚跑步更舒適。',
  },
];

const MAP_WISHES: BarRow[] = [
  {
    label: '廁所位置',
    percent: 78.5,
    color: '#0b3451',
    note: '高達近八成跑者將廁所列為地圖第一名必備圖層。',
  },
  {
    label: '補水站',
    percent: 76.9,
    color: '#18a29c',
    note: '隨查即得的飲水機與友善補水點，解決熱天跑步最大痛點。',
  },
  {
    label: '跑步路線（含距離）',
    percent: 70.9,
    color: '#0f7673',
    note: '清楚標示每條路線長度，方便依當日體能或課表挑選。',
  },
  {
    label: '標註友善合作店家',
    percent: 63.4,
    color: '#f09b4b',
    note: '在地合作店家直接在地圖上看得見，成為跑友的補給好鄰居。',
  },
  {
    label: '合作店家服務項目',
    percent: 48.2,
    color: '#7d8990',
    note: '一眼看懂每家店是否提供飲水、廁所、寄物或跑友專屬折扣。',
  },
];

export function RunnerNeedsSection() {
  const [mode, setMode] = useState<NeedsMode>('route');
  const [activeBar, setActiveBar] = useState<string | null>(null);

  const rows = mode === 'route' ? ROUTE_NEEDS : MAP_WISHES;
  const activeNote = rows.find((r) => r.label === activeBar)?.note ?? null;

  const handleModeChange = (next: NeedsMode) => {
    setMode(next);
    setActiveBar(null);
  };

  return (
    <section
      id="runner-needs"
      className="bg-[#f6f9f8] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div>
          <p className="text-xs font-semibold text-[#d47b2c] sm:text-sm">
            來自 519 份市民與店家的真實心聲
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b3451] sm:text-3xl">
            跑者出門最在意什麼？
          </h2>
          <p className="mt-1.5 text-sm text-[#5a707c] sm:text-base">
            我們先問了高雄的跑者與周邊店家，把大家最在意的痛點直接做成地圖核心功能
          </p>
        </div>

        {/* 12-Col Split matching Stitch Screenshot 1 Bottom */}
        <div className="mt-7 grid items-stretch gap-5 lg:grid-cols-12">
          {/* Left Card: Animated Horizontal Progress Bars + Toggle */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#dce7e5] bg-white p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-extrabold text-[#0b3451]">
                  {mode === 'route'
                    ? '跑步途中最希望有的服務'
                    : '希望友善跑步地圖提供的資訊'}
                </h3>

                {/* Segmented Control */}
                <div
                  role="tablist"
                  aria-label="切換途中需求或地圖資訊"
                  className="inline-flex rounded-full bg-[#eef4f3] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'route'}
                    onClick={() => handleModeChange('route')}
                    className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#138b89] ${
                      mode === 'route'
                        ? 'bg-[#0b3451] text-white'
                        : 'text-[#5a707c] hover:text-[#0b3451]'
                    }`}
                  >
                    途中最需要
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'map'}
                    onClick={() => handleModeChange('map')}
                    className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#138b89] ${
                      mode === 'map'
                        ? 'bg-[#0b3451] text-white'
                        : 'text-[#5a707c] hover:text-[#0b3451]'
                    }`}
                  >
                    地圖最想查
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#5a707c]">
                {mode === 'route'
                  ? '「廁所」與「飲水補給」是壓倒性的前兩大需求，遠高於其他設施；夜間照明與遮陽空間也有超過三成跑者重視。'
                  : '跑者打開地圖時，最想第一眼看到沿途「廁所」、「補水站」與「含距離路線」，更有超過六成期待標註友善合作店家。'}
              </p>

              {/* 5 Clean Interactive Progress Bars */}
              <div className="mt-6 space-y-4">
                {rows.map((row, idx) => {
                  const isSelected = activeBar === row.label;
                  return (
                    <button
                      key={`${mode}-${row.label}`}
                      type="button"
                      onClick={() =>
                        setActiveBar((prev) =>
                          prev === row.label ? null : row.label
                        )
                      }
                      className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#138b89]"
                    >
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-bold text-[#0b3451] group-hover:text-[#138b89]">
                          {row.label}
                        </span>
                        <span className="font-[var(--font-mono)] text-sm font-bold text-[#0b3451] tabular-nums">
                          {row.percent}%
                        </span>
                      </div>
                      <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#edf3f2]">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: row.percent / 100 }}
                          transition={{
                            duration: 0.48,
                            delay: idx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="h-full origin-left rounded-full"
                          style={{ backgroundColor: row.color }}
                        />
                      </div>
                      {isSelected && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#138b89]">
                          {row.note}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {!activeNote && (
              <p className="mt-5 text-xs text-[#8096a0]">
                點選任一長條項目，查看地圖對應規劃
              </p>
            )}
          </div>

          {/* Right Column: 3 Stacked Highlight Cards (Exact Match to Stitch Screenshot 1) */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            {/* Card 1: 65.8% Evening & Night */}
            <div className="flex flex-1 items-start gap-4 rounded-3xl border border-[#dce7e5] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0b3451] text-[#f09b4b]">
                <Moon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="flex flex-wrap items-baseline gap-2">
                  <span className="font-[var(--font-display)] text-3xl font-extrabold text-[#0b3451] tabular-nums">
                    65.8%
                  </span>
                  <span className="text-base font-extrabold text-[#0b3451]">
                    傍晚與夜間開跑
                  </span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5a707c]">
                  下班後 17:00–20:00 是最熱門時段，另有 27.9% 習慣清晨出門，因此地圖特別標出照明與營業時段。
                </p>
              </div>
            </div>

            {/* Card 2: 75.9% Parks & Riverbanks */}
            <div className="flex flex-1 items-start gap-4 rounded-3xl border border-[#dce7e5] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e6f5f3] text-[#138b89]">
                <Trees className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="flex flex-wrap items-baseline gap-2">
                  <span className="font-[var(--font-display)] text-3xl font-extrabold text-[#0b3451] tabular-nums">
                    75.9%
                  </span>
                  <span className="text-base font-extrabold text-[#0b3451]">
                    最愛公園與河堤
                  </span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5a707c]">
                  其次為學校操場（61.3%），熱門路線集中在愛河駁二、美術館凹子底、衛武營與蓮池潭。
                </p>
              </div>
            </div>

            {/* Card 3: 84.6% Dark Harbor Accent Card */}
            <div className="flex flex-1 items-start gap-4 rounded-3xl bg-[#0b3451] p-6 text-white">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#138b89]/30 text-[#f09b4b]">
                <Route className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="flex flex-wrap items-baseline gap-2">
                  <span className="font-[var(--font-display)] text-3xl font-extrabold text-[#f09b4b] tabular-nums">
                    84.6%
                  </span>
                  <span className="text-base font-extrabold text-white">
                    願為友善店家改路線
                  </span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#cfe3eb]">
                  只要沿途有能借廁所、裝水或享跑友折扣的友善店家，跑者非常願意繞過去支持在地小店！
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
