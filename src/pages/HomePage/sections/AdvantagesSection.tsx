import type { PointerEvent as ReactPointerEvent } from 'react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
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
    <PageSection id="advantages">
      <Reveal>
        <SectionHeading
          index="02"
          label="STRENGTHS / 个人优势"
          title="三年里真正带得走的东西"
          description="听得懂需求、排得开节点、盯得住落地、复盘得清结果——这些比风格更早决定一次交付的成败。"
        />
      </Reveal>

      <div className="mt-4 grid gap-x-12 gap-y-14 lg:grid-cols-3">
        {ADVANTAGES.map((item, index) => (
          <Reveal key={item.title} delay={index * 40}>
            <div
              onPointerMove={trackSpotlight}
              onPointerEnter={enterSpotlight}
              onPointerLeave={leaveSpotlight}
              className="spot-card group relative border-t border-border px-4 pt-6 pb-8"
            >
              <div className="flex items-start justify-between">
                <span className="ds-display text-[clamp(20px,1.7vw,26px)] leading-none text-foreground/35">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <item.icon className="h-4 w-4 text-primary/80" strokeWidth={1.5} />
              </div>

              <h3 className="mt-7 text-[17px] tracking-[0.01em] text-foreground">{item.title}</h3>
              <p className="mt-2.5 text-[12.5px] leading-[1.95] text-muted-foreground">
                {item.desc}
              </p>

              <span className="mt-6 block h-px w-8 bg-border transition-all duration-500 group-hover:w-16 group-hover:bg-primary" />
            </div>
          </Reveal>
        ))}
      </div>
    </PageSection>
  );
}
