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

/** 手绘涂鸦：星星 / 叉 / 方框 / 闪光 */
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

/** 悬浮的软件图标 */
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

  // 视差：巨字慢、角色略快，形成前后层次
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const apply = () => {
      const y = Math.min(window.scrollY, 900);
      el.style.setProperty('--type-y', `${y * 0.12}px`);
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
        {/* 背景光场：底子不变，只在角色身后提亮 */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-[46%] left-1/2 h-[54vw] w-[54vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(79,125,243,0.18)_0%,rgba(46,230,240,0.06)_40%,transparent_70%)] blur-[8px]" />
          <div className="grid-plate absolute inset-0 opacity-[0.16]" />
          <div className="grain-layer absolute inset-0 opacity-25" />
        </div>

        {/* 涂鸦层 */}
        <Doodle shape="star" className="top-[18%] left-[7%] h-7 w-7" />
        <Doodle shape="x" className="top-[34%] left-[16%] h-5 w-5" delay="1.4s" />
        <Doodle shape="box" className="top-[13%] left-[26%] h-6 w-6" delay="2.2s" />
        <Doodle shape="spark" className="top-[62%] left-[10%] h-5 w-5" delay="0.8s" />
        <Doodle shape="star" className="top-[10%] right-[26%] h-8 w-8" delay="3s" />
        <Doodle shape="x" className="top-[30%] right-[12%] h-6 w-6" delay="1.9s" />
        <Doodle shape="spark" className="top-[56%] right-[7%] h-5 w-5" delay="2.6s" />

        {/* 一行巨字：压在角色身后，只被挡住下半部分 */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[12%] z-10 overflow-hidden"
          style={{ transform: 'translate3d(0, var(--type-y, 0), 0)' }}
        >
          <p className="ds-display metal ds-line mx-auto w-full max-w-[1700px] px-6 text-center text-[clamp(26px,8.4vw,148px)] leading-[0.92] whitespace-nowrap lg:px-10">
            VISUAL DESIGNER
          </p>
        </div>

        {/* 角色：居中悬浮，完整不裁切 */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[2%] z-20 flex h-full items-end justify-center"
          style={{ transform: 'translate3d(0, var(--fig-y, 0), 0)' }}
        >
          <img
            src={assetUrl(PROFILE.heroCharacter)}
            alt="3D 角色形象：抱笔手绘的卡通角色与小猫（AIGC 视觉研究）"
            className="hero-figure sticker h-[80%] w-auto max-w-none object-contain"
          />
        </div>

        {/* 软件图标，贴在角色两侧 */}
        <AppChip label="Ai" bg="#3b1400" color="#ff9a00" className="top-[27%] left-[29%] z-30 h-11 w-11" delay="0.4s" />
        <AppChip label="Ps" bg="#001e36" color="#31a8ff" className="bottom-[32%] left-[22%] z-30 h-12 w-12" delay="1.6s" />
        <AppChip label="Pr" bg="#2a0634" color="#ea77ff" className="right-[23%] bottom-[28%] z-30 h-11 w-11" delay="2.4s" />

        {/* 四角信息，中间留干净 */}
        <div className="absolute bottom-8 left-6 z-30 max-w-[360px] lg:bottom-10 lg:left-10">
          <p className="ds-label text-primary/80">{HERO.eyebrow}</p>
          <p className="mt-4 text-[clamp(14px,1.05vw,17px)] leading-[1.7] text-foreground/90">{HERO.claim}</p>
          <p className="ds-label mt-3 text-muted-foreground/50">{PROFILE.heroMeta}</p>
        </div>

        <div className="absolute right-6 bottom-8 z-30 flex flex-col items-end gap-3 lg:right-10 lg:bottom-10">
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

        {/* 上下暗场 */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[14%] bg-[linear-gradient(180deg,rgba(8,9,10,0.75)_0%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-[linear-gradient(0deg,rgba(8,9,10,0.85)_0%,transparent_100%)]" />
      </div>

      {/* 作品索引条：对应视频里的缩略卡带 */}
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