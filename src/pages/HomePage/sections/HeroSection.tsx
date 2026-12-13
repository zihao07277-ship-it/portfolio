import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HERO, HERO_TICKER, PROFILE } from '@/data/profile';
import { assetUrl } from '@/lib/asset';

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const DOODLE_PATHS = {
  star: <path d="M14 2.5 17.2 10.6 25.6 11.2 19.2 16.7 21.2 25 14 20.4 6.8 25 8.8 16.7 2.4 11.2 10.8 10.6Z" />,
  x: (
    <>
      <path d="M4 4 22 22" />
      <path d="M22 4 4 22" />
    </>
  ),
  box: <rect x="5" y="5" width="16" height="16" rx="1.5" />,
  spark: <path d="M14 1.5 15.6 8.6 22.5 10.2 15.6 11.8 14 19 12.4 11.8 5.5 10.2 12.4 8.6Z" />,
} as const;

/** 手绘涂鸦：星星 / 叉 / 方框 / 闪光，对应封面图上的白色线稿 */
function Doodle({
  shape,
  className,
  delay,
}: {
  shape: keyof typeof DOODLE_PATHS;
  className: string;
  delay?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`doodle pointer-events-none absolute fill-none stroke-white/35 ${className}`}
      style={delay ? { animationDelay: delay } : undefined}
      aria-hidden
    >
      <g strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {DOODLE_PATHS[shape]}
      </g>
    </svg>
  );
}

/** 悬浮的软件图标，呼应封面上的 Ai / Ps / Pr */
function AppChip({
  label,
  bg,
  color,
  className,
  delay,
}: {
  label: string;
  bg: string;
  color: string;
  className: string;
  delay?: string;
}) {
  return (
    <span
      className={`chip-float pointer-events-none absolute grid place-items-center rounded-[10px] border text-[15px] font-semibold tracking-[-0.02em] select-none ${className}`}
      style={{ backgroundColor: bg, color, borderColor: `${color}44`, animationDelay: delay }}
      aria-hidden
    >
      {label}
    </span>
  );
}

export default function HeroSection() {
  const stageRef = useRef<HTMLDivElement>(null);

  // 滚动视差：文案与角色位移不同步，保留悬浮层次
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const apply = () => {
      const y = Math.min(window.scrollY, 900);
      el.style.setProperty('--type-y', `${y * 0.1}px`);
      el.style.setProperty('--fig-y', `${y * 0.2}px`);
      el.style.setProperty('--stage-fade', `${Math.max(0, 1 - y / 780)}`);
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="hero" className="relative bg-background">
      <h1 className="sr-only">
        {HERO.titleEnTop} {HERO.titleEnBottom} — 王子豪，视觉设计师 / AIGC 视觉
      </h1>

      <div
        ref={stageRef}
        className="relative h-[calc(100svh-172px)] min-h-[620px] overflow-hidden"
        style={{ opacity: 'var(--stage-fade, 1)' }}
      >
        {/* 背景光场 */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-[42%] right-[10%] h-[50vw] w-[50vw] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(79,125,243,0.20)_0%,rgba(46,230,240,0.07)_42%,transparent_70%)] blur-[8px]" />
          <div className="grid-plate absolute inset-0 opacity-[0.16]" />
          <div className="grain-layer absolute inset-0 opacity-25" />
        </div>

        {/* 涂鸦层 */}
        <Doodle shape="star" className="top-[16%] left-[6%] h-7 w-7" />
        <Doodle shape="x" className="top-[30%] left-[39%] h-5 w-5" delay="1.4s" />
        <Doodle shape="box" className="top-[11%] left-[29%] h-6 w-6" delay="2.2s" />
        <Doodle shape="spark" className="top-[60%] left-[31%] h-5 w-5" delay="0.8s" />
        <Doodle shape="x" className="top-[76%] right-[9%] h-6 w-6" delay="1.9s" />
        <Doodle shape="star" className="top-[9%] right-[8%] h-8 w-8" delay="3s" />
        <Doodle shape="spark" className="top-[40%] right-[4%] h-4 w-4" delay="2.6s" />

        <div className="relative mx-auto grid h-full w-full max-w-[1700px] grid-cols-1 items-center px-6 lg:grid-cols-12 lg:px-10">
          {/* 左：文案与入口 */}
          <div
            className="relative z-20 pt-16 lg:col-span-5 lg:pt-0"
            style={{ transform: 'translate3d(0, var(--type-y, 0), 0)' }}
          >
            <p className="ds-label text-primary/80">{HERO.eyebrow}</p>

            <div className="mt-6 overflow-hidden">
              <p className="ds-display metal ds-line text-[clamp(44px,6.2vw,108px)] leading-[0.92]">VISUAL</p>
            </div>
            <div className="overflow-hidden">
              <p
                className="ds-display metal ds-line -mt-[0.04em] text-[clamp(44px,6.2vw,108px)] leading-[0.92]"
                style={{ animationDelay: '0.1s' }}
              >
                DESIGNER
              </p>
            </div>

            <p className="mt-7 max-w-[420px] text-[clamp(15px,1.15vw,18px)] leading-[1.75] text-foreground/90">
              {HERO.claim}
            </p>
            <p className="mt-3 max-w-[400px] text-[12.5px] leading-[1.95] text-muted-foreground">
              {HERO.desc}
            </p>

            <div className="mt-8 flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection('work')}
                className="pill-gradient group inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-[13px] font-medium tracking-[0.06em] text-white transition-transform duration-300 hover:-translate-y-0.5"
              >
                {HERO.primaryCta}
                <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="group inline-flex items-center gap-2 text-[12px] tracking-[0.08em] text-foreground/60 transition-colors hover:text-foreground"
              >
                {HERO.secondaryCta}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 右：完整角色悬浮 + 白色贴纸描边 */}
          <div className="relative h-full lg:col-span-7">
            <div
              className="absolute inset-0 flex items-end justify-center"
              style={{ transform: 'translate3d(0, var(--fig-y, 0), 0)' }}
            >
              <img
                src={assetUrl(PROFILE.heroCharacter)}
                alt="3D 角色形象：抱笔手绘的卡通角色与小猫（AIGC 视觉研究）"
                className="hero-figure sticker pointer-events-none h-[84%] w-auto max-w-none object-contain"
              />
            </div>

            <AppChip label="Ai" bg="#3b1400" color="#ff9a00" className="top-[24%] left-[6%] h-11 w-11" delay="0.4s" />
            <AppChip label="Ps" bg="#001e36" color="#31a8ff" className="bottom-[28%] left-[1%] h-12 w-12" delay="1.6s" />
            <AppChip label="Pr" bg="#2a0634" color="#ea77ff" className="right-[3%] bottom-[22%] h-11 w-11" delay="2.4s" />
          </div>
        </div>

        {/* 上下暗场 */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[16%] bg-[linear-gradient(180deg,rgba(8,9,10,0.8)_0%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%] bg-[linear-gradient(0deg,rgba(8,9,10,0.9)_0%,transparent_100%)]" />
      </div>

      {/* 作品索引条 */}
      <div className="relative border-y border-border/70 bg-background">
        <div className="mx-auto flex w-full max-w-[1700px] items-center gap-6 px-6 lg:px-10">
          <span className="ds-label shrink-0 py-5 text-muted-foreground/55">WORKS INDEX</span>
          <div className="no-scrollbar hidden min-w-0 flex-1 items-center overflow-hidden md:flex">
            {HERO_TICKER.map((item) => (
              <button
                key={item.no}
                type="button"
                onClick={() => scrollToSection('work')}
                className="group flex shrink-0 items-baseline gap-2.5 border-l border-border/60 px-6 py-5 text-left transition-colors hover:border-primary/50"
              >
                <span className="ds-label text-primary/70">{item.no}</span>
                <span className="text-[13px] whitespace-nowrap text-foreground/80 transition-colors group-hover:text-foreground">
                  {item.title}
                </span>
                <span className="ds-label text-muted-foreground/40">{item.year}</span>
              </button>
            ))}
          </div>
          <span className="ds-label ml-auto shrink-0 text-muted-foreground/40">{HERO.scrollHint}</span>
        </div>
      </div>
    </section>
  );
}