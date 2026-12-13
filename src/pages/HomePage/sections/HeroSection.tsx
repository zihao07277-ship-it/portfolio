import { ArrowDown, ArrowUpRight } from 'lucide-react';
import CountUp from '@/components/CountUp';
import { HERO, PROFILE, STATS } from '@/data/profile';
import { assetUrl } from '@/lib/asset';
import { cn } from '@/lib/utils';

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function HeroSection() {
  return (
    <section id="hero" className="relative bg-background">
      <h1 className="sr-only">VISUAL DESIGNER — 王子豪，视觉设计师 / AIGC 视觉</h1>

      <div className="flex min-h-[100svh] flex-col">
        {/* 画面舞台：整张海报完整显示，人物在最前、不被遮挡 */}
        <div className="relative flex-1 overflow-hidden">
          {/* 底层：同图虚化铺满，补足留白边缘 */}
          <div className="absolute inset-0">
            <img
              src={assetUrl(PROFILE.heroImageSm)}
              alt=""
              aria-hidden
              className="h-full w-full scale-110 object-cover blur-[30px]"
            />
            <div className="absolute inset-0 bg-background/88" />
          </div>

          <div className="absolute inset-0 flex items-center justify-center p-3 lg:p-6">
            <img
              src={assetUrl(PROFILE.heroImage)}
              srcSet={`${assetUrl(PROFILE.heroImageSm)} 1440w, ${assetUrl(PROFILE.heroImage)} 2048w`}
              sizes="100vw"
              alt="3D 角色视觉稿：DESIGN 主题海报（AIGC 视觉研究）"
              className="max-h-full w-auto max-w-full object-contain "
            />
          </div>

          <div className="grain-layer pointer-events-none absolute inset-0 opacity-30" />

          {/* 页头可读性压暗 */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[16%] bg-[linear-gradient(180deg,rgba(8,9,10,0.78)_0%,rgba(8,9,10,0.34)_55%,rgba(8,9,10,0)_100%)]" />
        </div>

        {/* 信息条：所有文案与按钮都在海报之外 */}
        <div className="relative border-t border-border bg-background">
          <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-5 px-6 py-5 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-6">
            <div className="max-w-[560px]">
              <p className="text-[13px] leading-[1.8] text-foreground/75">{HERO.claim}</p>
              <p className="mt-1.5 text-[11px] tracking-[0.08em] text-foreground/45">
                {HERO.titleCn} · {PROFILE.heroMeta}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={() => scrollToSection('work')}
                className="group flex items-center gap-3"
              >
                <span className="ds-label text-foreground/65 transition-colors group-hover:text-primary">
                  {HERO.primaryCta}
                </span>
                <span className="block h-px w-14 bg-foreground/25 transition-all duration-300 group-hover:w-20 group-hover:bg-primary" />
                <ArrowDown className="h-3.5 w-3.5 text-foreground/50 transition-colors group-hover:text-primary" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="group flex items-center gap-2"
              >
                <span className="ds-label text-foreground/65 transition-colors group-hover:text-primary">
                  {HERO.secondaryCta}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-foreground/50 transition-colors group-hover:text-primary" />
              </button>
              <span className="ds-label hidden text-foreground/35 xl:block">
                {PROFILE.heroCaption} · 01 / 04
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 数据条 */}
      <div className="relative border-b border-border bg-background">
        <div className="mx-auto w-full max-w-[1700px] px-6 lg:px-10">
          <div className="grid grid-cols-2 border-t border-border/60 lg:grid-cols-4">
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={cn(
                  'border-border/60 py-7',
                  i > 0 && 'border-t lg:border-t-0 lg:border-l lg:pl-8',
                  i > 1 && 'border-t lg:border-t-0',
                )}
              >
                <div className="flex items-baseline gap-1.5">
                  <CountUp
                    to={Number(stat.value)}
                    fallback={stat.value}
                    className="ds-display text-[34px] leading-none tracking-[-0.03em] text-foreground tabular-nums"
                  />
                  <span className="ds-label text-primary">{stat.unit}</span>
                </div>
                <p className="mt-3 text-[12px] tracking-[0.02em] text-foreground/85">
                  {stat.label}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
