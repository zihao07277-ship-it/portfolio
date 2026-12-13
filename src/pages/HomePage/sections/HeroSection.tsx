import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HERO, HERO_TICKER, PROFILE } from '@/data/profile';
import { assetUrl } from '@/lib/asset';

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function HeroSection() {
  const stageRef = useRef<HTMLDivElement>(null);

  // 滚动视差：大字慢、角色略快，形成前后层次
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const apply = () => {
      const y = Math.min(window.scrollY, 900);
      el.style.setProperty('--type-y', `${y * 0.14}px`);
      el.style.setProperty('--fig-y', `${y * 0.26}px`);
      el.style.setProperty('--stage-fade', `${Math.max(0, 1 - y / 760)}`);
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

      {/* 舞台：超大字 + 角色 */}
      <div
        ref={stageRef}
        className="relative flex h-[calc(100svh-172px)] min-h-[560px] items-end justify-center overflow-hidden"
        style={{ opacity: 'var(--stage-fade, 1)' }}
      >
        {/* 背景光场 */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-[34%] left-1/2 h-[58vw] w-[58vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(79,125,243,0.20)_0%,rgba(46,230,240,0.08)_38%,transparent_68%)] blur-[6px]" />
          <div className="grid-plate absolute inset-0 opacity-[0.20]" />
          <div className="grain-layer absolute inset-0 opacity-25" />
        </div>

        {/* 超大金属字，压在角色后面 */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[13%] z-10 text-center select-none"
          style={{ transform: 'translate3d(0, var(--type-y, 0), 0)' }}
        >
          <div className="overflow-hidden">
            <p className="ds-display metal ds-line text-[clamp(58px,12.4vw,214px)]">
              {HERO.titleEnTop}
            </p>
          </div>
          <div className="overflow-hidden">
            <p
              className="ds-display metal ds-line -mt-[0.03em] text-[clamp(58px,12.4vw,214px)]"
              style={{ animationDelay: '0.1s' }}
            >
              {HERO.titleEnBottom}
            </p>
          </div>
        </div>

        {/* 角色：底部裁切，压在字前面 */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-full items-end justify-center"
          style={{ transform: 'translate3d(0, var(--fig-y, 0), 0)' }}
        >
          <img
            src={assetUrl(PROFILE.heroCharacter)}
            alt="3D 角色视觉稿：抱笔手绘的卡通角色（AIGC 视觉研究）"
            className="hero-figure h-[84%] w-auto max-w-none translate-y-[7%] object-contain drop-shadow-[0_30px_70px_rgba(0,0,0,0.6)]"
          />
        </div>

        {/* 顶部与底部的暗场，保证文字可读 */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-[linear-gradient(180deg,rgba(8,9,10,0.86)_0%,rgba(8,9,10,0.34)_58%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] bg-[linear-gradient(0deg,rgba(8,9,10,0.92)_0%,rgba(8,9,10,0.4)_54%,transparent_100%)]" />

        {/* 左下：主张 */}
        <div className="absolute bottom-8 left-6 z-30 max-w-[430px] lg:bottom-10 lg:left-10">
          <p className="ds-label text-primary/80">{PROFILE.heroCaption}</p>
          <p className="mt-3 text-[clamp(15px,1.15vw,18px)] leading-[1.7] text-foreground/90">
            {HERO.claim}
          </p>
        </div>

        {/* 右下：CTA */}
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
      </div>

      {/* 作品索引条：横向滚动，接片头那一排缩略卡 */}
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
          <span className="ds-label ml-auto shrink-0 text-muted-foreground/40">
            {HERO.scrollHint}
          </span>
        </div>
      </div>
    </section>
  );
}