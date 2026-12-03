import { ArrowDownRight, Store, TrendingUp, Users } from 'lucide-react';

const JUMP_LINKS = [
  { label: '519 份跑者與店家心聲', href: '#runner-needs', icon: Users },
  { label: '走跑高雄 1.0–3.0 歷程', href: '#evolution-timeline', icon: TrendingUp },
  { label: '友善店家與包容設計', href: '#what-we-do', icon: Store },
];

export function IntroHeaderSection() {
  return (
    <section
      id="top"
      className="border-b border-[#e4eeec] bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#5a707c] sm:text-sm">
              <span className="font-bold text-[#138b89]">計畫介紹</span>
              <span className="mx-2 text-[#c3d4d7]" aria-hidden="true">
                ·
              </span>
              <span>主辦單位｜高雄市政府運動發展局</span>
            </p>

            <h1
              className="mt-3 font-extrabold tracking-tight text-[#0b3451]"
              style={{
                fontSize: 'clamp(2rem, 3.8vw, 3.1rem)',
                lineHeight: 1.18,
              }}
            >
              高雄友善跑步地圖怎麼來的？
            </h1>

            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#485e6b]">
              從三年「走跑高雄 1.0～3.0」累積的城市運動能量出發，我們蒐集了 519 位跑者與在地店家的真實聲音，把大家跑步時最需要的廁所、補水站、照明與友善店家，整理成這張出發前就能查的友善跑步地圖。
            </p>

            {/* 3 Functional Smooth-Scroll Anchor Controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {JUMP_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#d6e2e0] bg-[#f8fbfa] px-3.5 py-2 text-xs font-semibold text-[#264152] transition-colors duration-150 hover:border-[#138b89] hover:bg-[#edf6f5] hover:text-[#0b3451] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#138b89] sm:text-sm"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#138b89] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    <ArrowDownRight className="h-3.5 w-3.5 text-[#7e98a3] shrink-0" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Right Illustrated Route Preview Card (Faithful to Stitch Screenshot 1) */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#dce7e5] bg-[#f6f9f8] p-4 sm:p-5">
              <div className="overflow-hidden rounded-2xl bg-gradient-to-b from-[#f8fbfb] to-[#eaf5f4] p-4 sm:p-5">
                <svg
                  viewBox="0 0 400 185"
                  className="h-44 w-full select-none"
                  role="img"
                  aria-label="友善跑步地圖核心元素：沿途補水站、公廁與照明、友善合作店家"
                >
                  {/* Warm rising sun accent */}
                  <circle cx="348" cy="40" r="24" fill="#f09b4b" opacity="0.22" />
                  <circle cx="348" cy="40" r="14" fill="#f09b4b" />

                  {/* Subtle wave backdrop */}
                  <path
                    d="M 10 162 Q 110 142 200 156 T 390 145 L 390 185 L 10 185 Z"
                    fill="#d7eeec"
                    opacity="0.5"
                  />

                  {/* Flowing dashed running path */}
                  <path
                    id="intro-route-curve"
                    d="M 28 136 C 65 78, 128 118, 188 92 C 242 68, 286 52, 366 86"
                    fill="none"
                    stroke="#0b3451"
                    strokeWidth="3.5"
                    strokeDasharray="7 7"
                    strokeLinecap="round"
                  />

                  {/* Moving runner pulse dot along the dashed path */}
                  <circle r="4.5" fill="#18a29c">
                    <animateMotion
                      dur="5.2s"
                      repeatCount="indefinite"
                      path="M 28 136 C 65 78, 128 118, 188 92 C 242 68, 286 52, 366 86"
                    />
                  </circle>

                  {/* Node 1: 沿途補水站 */}
                  <g transform="translate(76, 102)">
                    <circle cx="0" cy="0" r="18" fill="#0b3451" />
                    <path
                      d="M 0 -8 C -4.5 -2, -6 1.5, -6 4.5 A 6 6 0 0 0 6 4.5 C 6 1.5, 4.5 -2, 0 -8 Z"
                      fill="#ffffff"
                    />
                    <rect
                      x="-44"
                      y="24"
                      width="88"
                      height="24"
                      rx="12"
                      fill="#ffffff"
                      stroke="#dce7e5"
                    />
                    <text
                      x="0"
                      y="40"
                      textAnchor="middle"
                      fill="#0b3451"
                      fontSize="11"
                      fontWeight="700"
                    >
                      沿途補水站
                    </text>
                  </g>

                  {/* Node 2: 公廁 × 照明 */}
                  <g transform="translate(200, 88)">
                    <circle cx="0" cy="0" r="18" fill="#18a29c" />
                    <rect x="-6.5" y="-6.5" width="13" height="13" rx="3" fill="#ffffff" />
                    <rect
                      x="-44"
                      y="24"
                      width="88"
                      height="24"
                      rx="12"
                      fill="#ffffff"
                      stroke="#dce7e5"
                    />
                    <text
                      x="0"
                      y="40"
                      textAnchor="middle"
                      fill="#0b3451"
                      fontSize="11"
                      fontWeight="700"
                    >
                      公廁 × 照明
                    </text>
                  </g>

                  {/* Node 3: 友善合作店家 */}
                  <g transform="translate(318, 86)">
                    <circle cx="0" cy="0" r="18" fill="#f09b4b" />
                    <path
                      d="M -7 -1 L -5 -6 L 5 -6 L 7 -1 Z M -5 -1 L -5 6 L 5 6 L 5 -1"
                      fill="none"
                      stroke="#0b3451"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="-46"
                      y="24"
                      width="92"
                      height="24"
                      rx="12"
                      fill="#ffffff"
                      stroke="#dce7e5"
                    />
                    <text
                      x="0"
                      y="40"
                      textAnchor="middle"
                      fill="#0b3451"
                      fontSize="11"
                      fontWeight="700"
                    >
                      友善合作店家
                    </text>
                  </g>
                </svg>

                {/* Bottom Dark Harbor Banner */}
                <div className="mt-2 rounded-full bg-[#0b3451] px-4 py-2.5 text-center text-xs font-bold tracking-wide text-white tabular-nums sm:text-sm">
                  494 位跑者 + 25 家在地店家共同盤點需求
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
