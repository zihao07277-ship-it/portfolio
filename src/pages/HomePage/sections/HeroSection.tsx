import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HERO, HERO_TICKER, PROFILE } from '@/data/profile';
import { assetUrl } from '@/lib/asset';
import HeroPortrait from '@/components/HeroPortrait';

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function HeroSection() {
  const stageRef = useRef<HTMLDivElement>(null);

  // 轻微视差：滚动时画面淡出，给下一屏腾位置
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const apply = () => {
      const y = Math.min(window.scrollY, 900);
      el.style.setProperty('--stage-fade', `${Math.max(0, 1 - y / 820)}`);
      el.style.setProperty('--stage-y', `${y * 0.05}px`);
      el.style.setProperty('--stage-word-y', `${y * -0.12}px`);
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
        {HERO.titleEnTop} {HERO.titleEnBottom} — {HERO.titleCn}
      </h1>

      <div
        ref={stageRef}
        className="relative flex flex-col overflow-hidden bg-[#07080a] pt-[64px] lg:block lg:h-[calc(100svh-122px)] lg:min-h-[600px] lg:pt-0"
        style={{ opacity: 'var(--stage-fade, 1)' }}
      >
        {/* 人物身后的一束冷光，托住悬浮感 */}
        <div
          className="pointer-events-none absolute left-1/2 top-[46%] hidden h-[62%] w-[52%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(120,170,255,0.16),rgba(120,170,255,0.04)_55%,transparent_100%)] blur-[60px] lg:block"
          aria-hidden
        />

        {/* 人物身后的一行巨字：只被人物挡住中间一段 */}
        <div
          className="relative z-0 flex justify-center px-4 pt-10 lg:absolute lg:inset-x-0 lg:top-[13%] lg:px-0 lg:pt-0"
          style={{ transform: 'translate3d(0, var(--stage-word-y, 0), 0)' }}
        >
          <span className="metal ds-display block whitespace-nowrap text-center text-[clamp(38px,9.4vw,168px)] leading-[0.92] font-semibold tracking-[-0.03em] select-none">
            {HERO.titleEnTop} {HERO.titleEnBottom}
          </span>
        </div>

        {/* 悬浮人物 + 眼球跟随 */}
        <div
          className="relative z-10 mx-auto w-full lg:absolute lg:inset-0 lg:h-auto lg:pt-[4%] lg:pb-0"
          style={{ transform: 'translate3d(0, var(--stage-y, 0), 0)' }}
        >
          <HeroPortrait src={assetUrl(PROFILE.heroPortrait)} />
        </div>

        {/* 画面下沿压暗，让人物脚部融进底色 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[24%] bg-[linear-gradient(0deg,rgba(7,8,10,0.92)_0%,rgba(7,8,10,0.45)_45%,transparent_100%)] lg:block" />

        {/* 中等宽度（iPad 横屏）：左侧压暗，保证文案不压在人物身上 */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[15] hidden w-[58%] bg-[linear-gradient(90deg,rgba(7,8,10,0.95)_0%,rgba(7,8,10,0.78)_30%,rgba(7,8,10,0.34)_58%,transparent_100%)] lg:max-xl:block" />

        {/* 左下信息 */}
        <div className="relative z-20 px-5 pt-7 pb-2 sm:px-6 lg:absolute lg:bottom-9 lg:left-10 lg:max-w-[340px] lg:max-xl:max-w-[300px] lg:p-0">
          <p className="ds-label text-primary/80">{HERO.eyebrow}</p>
          <p className="mt-4 text-[clamp(15px,1.05vw,17px)] leading-[1.7] text-foreground/90">
            {HERO.claim}
          </p>
          <p className="ds-label mt-3 text-muted-foreground/50">{PROFILE.heroMeta}</p>
          <p className="ds-label mt-6 inline-flex items-center gap-2.5 text-foreground/55">
            <span className="gaze-dot h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="hidden [@media(hover:hover)]:inline">移动鼠标 · 眼睛会跟着你</span>
            <span className="[@media(hover:hover)]:hidden">滑动屏幕 · 眼睛会跟着你</span>
          </p>
        </div>

        {/* 右下 CTA */}
        <div className="relative z-20 flex items-center gap-5 px-5 pt-2 pb-8 sm:px-6 lg:absolute lg:right-10 lg:bottom-9 lg:flex-col lg:items-end lg:gap-3 lg:p-0">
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

      {/* 作品索引条 */}
      <div className="relative border-y border-border/70 bg-background">
        <div className="mx-auto flex w-full max-w-[1700px] items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:px-10">
          <span className="ds-label shrink-0 py-4 text-muted-foreground/55 sm:py-5">WORKS INDEX</span>
          <div className="no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto md:overflow-hidden">
            {HERO_TICKER.map((item) => (
              <button
                key={item.no}
                type="button"
                onClick={() => scrollToSection('work')}
                className="group flex shrink-0 items-baseline gap-2 border-l border-border/60 px-4 py-4 text-left transition-colors hover:border-primary/50 sm:gap-2.5 sm:px-6 sm:py-5"
              >
                <span className="ds-label text-primary/70">{item.no}</span>
                <span className="text-[13px] whitespace-nowrap text-foreground/80 transition-colors group-hover:text-foreground">
                  {item.title}
                </span>
                <span className="ds-label text-muted-foreground/40">{item.year}</span>
              </button>
            ))}
          </div>
          <span className="ds-label ml-auto hidden shrink-0 text-muted-foreground/40 md:block">
            {HERO.scrollHint}
          </span>
        </div>
      </div>
    </section>
  );
}