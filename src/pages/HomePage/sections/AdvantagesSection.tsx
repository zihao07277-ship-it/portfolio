import type { PointerEvent as ReactPointerEvent } from 'react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import { ADVANTAGES } from '@/data/profile';

/** 把光标位置写进 CSS 变量，供 spotlight 边框使用 */
function trackSpotlight(event: ReactPointerEvent<HTMLDivElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
}

function enterSpotlight(event: ReactPointerEvent<HTMLDivElement>) {
  event.currentTarget.style.setProperty('--spot-on', '1');
  trackSpotlight(event);
}

function leaveSpotlight(event: ReactPointerEvent<HTMLDivElement>) {
  event.currentTarget.style.setProperty('--spot-on', '0');
}

export default function AdvantagesSection() {
  return (
    <PageSection id="advantages" className="relative overflow-hidden">
      <span
        aria-hidden
        className="giant-word block text-center text-[clamp(56px,10.4vw,164px)] whitespace-nowrap"
      >
        STRENGTHS
      </span>

      <div className="relative -mt-[0.16em]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4">
              <span className="ds-label text-primary/80">02</span>
              <span className="h-3 w-px bg-border" />
              <span className="ds-label text-muted-foreground/60">STRENGTHS / 个人优势</span>
            </div>
            <h2 className="mt-5 max-w-[680px] text-[clamp(26px,2.9vw,46px)] leading-[1.18] tracking-[-0.02em] text-foreground">
              三年里真正带得走的东西
            </h2>
          </div>
          <p className="max-w-[300px] text-[12.5px] leading-[1.95] text-muted-foreground">
            听得懂需求、排得开节点、盯得住落地、复盘得清结果——这些比风格更早决定一次交付的成败。
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ADVANTAGES.map((item, index) => (
            <Reveal key={item.title} delay={index * 40}>
              <div
                onPointerMove={trackSpotlight}
                onPointerEnter={enterSpotlight}
                onPointerLeave={leaveSpotlight}
                className="spot-card group relative h-full rounded-[22px] border border-border/80 bg-card/40 p-7 transition-colors duration-300 hover:border-border"
              >
                <div className="flex items-start justify-between">
                  <span className="ds-display text-[clamp(18px,1.5vw,24px)] leading-none text-foreground/25">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <item.icon className="h-4 w-4 text-primary/75" strokeWidth={1.5} />
                </div>

                <h3 className="mt-9 text-[16px] tracking-[0.01em] text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[12.5px] leading-[1.95] text-muted-foreground">
                  {item.desc}
                </p>

                <span className="mt-7 block h-px w-8 bg-border transition-all duration-500 group-hover:w-16 group-hover:bg-primary" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </PageSection>
  );
}