import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HERO, HERO_TICKER, PROFILE } from '@/data/profile';
import { assetUrl } from '@/lib/asset';
import GazeVideo from '@/components/GazeVideo';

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
      el.style.setProperty('--stage-y', `${y * 0.06}px`);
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
        className="relative flex flex-col overflow-hidden bg-black pt-[72px] lg:block lg:h-[calc(100svh-172px)] lg:min-h-[560px] lg:pt-0"
        style={{ opacity: 'var(--stage-fade, 1)' }}
      >
        {/* 主视觉：16:9 素材，居中铺满主体区域，不裁不拉伸 */}
        <div
          className="relative aspect-video w-full lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
          style={{ transform: 'translate3d(0, var(--stage-y, 0), 0)' }}
        >
          <GazeVideo
            src={assetUrl(PROFILE.heroVideo)}
            poster={assetUrl(PROFILE.heroPoster)}
            className="select-none"
          />
        </div>

        {/* 四周往里压暗，让画面边缘融进底色（桌面端文字压在画面上时才需要） */}
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(122%_106%_at_50%_44%,transparent_50%,rgba(6,7,8,0.8)_100%)] lg:block" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[10%] bg-[linear-gradient(90deg,#060708_0%,rgba(6,7,8,0.86)_38%,rgba(6,7,8,0.3)_70%,transparent_100%)] lg:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[10%] bg-[linear-gradient(270deg,#060708_0%,rgba(6,7,8,0.86)_38%,rgba(6,7,8,0.3)_70%,transparent_100%)] lg:block" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[16%] bg-[linear-gradient(180deg,rgba(6,7,8,0.7)_0%,transparent_100%)] lg:bg-[linear-gradient(180deg,rgba(6,7,8,0.85)_0%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[36%] bg-[linear-gradient(0deg,rgba(6,7,8,0.96)_0%,rgba(6,7,8,0.72)_38%,transparent_100%)] lg:block" />

        {/* 四角信息 */}
        <div className="relative z-20 px-6 pt-6 pb-2 lg:absolute lg:bottom-10 lg:left-10 lg:max-w-[360px] lg:p-0">
          <p className="ds-label text-primary/80">{HERO.eyebrow}</p>
          <p className="mt-4 text-[clamp(14px,1.05vw,17px)] leading-[1.7] text-foreground/90">
            {HERO.claim}
          </p>
          <p className="ds-label mt-3 text-muted-foreground/50">{PROFILE.heroMeta}</p>
          <p className="ds-label mt-6 inline-flex items-center gap-2.5 text-foreground/55">
            <span className="gaze-dot h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="hidden lg:inline">移动鼠标 · 眼睛会跟着你</span>
            <span className="lg:hidden">滑动屏幕 · 眼睛会跟着你</span>
          </p>
        </div>

        <div className="relative z-20 flex items-center gap-5 px-6 pt-2 pb-8 lg:absolute lg:right-10 lg:bottom-10 lg:flex-col lg:items-end lg:gap-3 lg:p-0">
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