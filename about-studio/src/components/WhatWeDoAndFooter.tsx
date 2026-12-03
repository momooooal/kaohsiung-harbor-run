import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  CupSoda,
  Map,
  Moon,
  Users,
} from 'lucide-react';
import { LINKS } from '../data/programData';

const GOALS = [
  {
    title: '女性夜跑與安全動線',
    description:
      '超過六成女性跑者在傍晚後運動，特別在意夜間照明、遮陽與休息座位。地圖優先標註明亮路段與超商等安全求助點，讓夜跑更安心。',
    icon: Moon,
    iconBg: '#fdf0e2',
    iconColor: '#d47b2c',
  },
  {
    title: '高齡與無障礙陪跑支持',
    description:
      '考量清晨運動的高齡跑者與視障／聽障陪跑團體需求，盤點平坦封閉的操場與公園環線，標示公廁、AED 急救點與大眾運輸接駁。',
    icon: Accessibility,
    iconBg: '#e6f5f3',
    iconColor: '#0f7673',
  },
  {
    title: '在地友善店家串聯',
    description:
      '串聯願意提供免費飲水、借用廁所與跑友專屬折扣的運動用品店、咖啡館、超商與早餐店，讓補給與人情味成為跑步的風景。',
    icon: CupSoda,
    iconBg: '#edf2f6',
    iconColor: '#0b3451',
  },
];

export function WhatWeDoAndFooter() {
  return (
    <>
      {/* Section: 這張地圖想為高雄多做些什麼？ (Exact Match to Stitch Screenshot 3) */}
      <section
        id="what-we-do"
        className="border-t border-[#e4eeec] bg-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0b3451] sm:text-3xl">
              這張地圖想為高雄多做些什麼？
            </h2>
            <p className="mt-1.5 text-sm text-[#5a707c] sm:text-base">
              把跑者的需求、店家的熱情與不同族群的安心運動條件，通通放進地圖裡
            </p>
          </div>

          {/* 3 Clean White Cards */}
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {GOALS.map((goal) => {
              const Icon = goal.icon;
              return (
                <article
                  key={goal.title}
                  className="rounded-3xl border border-[#dce7e5] bg-white p-6 sm:p-7"
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: goal.iconBg,
                      color: goal.iconColor,
                    }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-[#0b3451]">
                    {goal.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5a707c]">
                    {goal.description}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Deep Harbor Navy CTA Banner (Exact Match to Stitch Screenshot 3!) */}
          <div className="mt-9 flex flex-col justify-between gap-6 rounded-3xl bg-[#0b3451] px-6 py-7 text-white sm:px-9 sm:py-8 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                準備好出發了嗎？
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#cfe3eb]">
                出發前先上友善地圖查補給、到跑者驛站揪團練跑，或回顧公民共創的討論故事。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={LINKS.map}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#f09b4b] px-5 py-2.5 text-sm font-extrabold text-[#0b3451] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#e88e3a] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Map className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>開啟友善地圖</span>
              </a>

              <a
                href={LINKS.runMeetupHub}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#138b89] px-5 py-2.5 text-sm font-bold text-white transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#179e9c] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>去揪團練跑</span>
              </a>

              <a
                href={LINKS.community}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#3a6885] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:border-[#7fe0db] hover:bg-[#114263] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>看公民共創</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Harbor Navy Site Footer (Exact Match to Stitch Screenshot 3!) */}

    </>
  );
}
