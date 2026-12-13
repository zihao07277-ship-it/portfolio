import type { PointerEvent as ReactPointerEvent } from 'react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import {
  ADVANTAGES,
  AWARDS,
  CERTS,
  EDUCATION,
  EXPERIENCES,
  INTRO,
  PROFILE,
  STATS,
} from '@/data/profile';

/** 光标位置写入 CSS 变量，供卡片的 spotlight 描边使用 */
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

const BASIC_INFO = [
  { label: '姓名', value: `${PROFILE.name} / ${PROFILE.nameEn}` },
  { label: '所在城市', value: `${PROFILE.city} · 可到岗` },
  { label: '年龄', value: `${PROFILE.age} 岁` },
  { label: '从业年限', value: `${PROFILE.years} 互联网视觉` },
  { label: '求职意向', value: PROFILE.target },
  { label: '期望薪资', value: PROFILE.salary },
];

export default function AboutSection() {
  return (
    <PageSection id="about" className="panel-rise relative -mt-6 overflow-hidden">
      <span aria-hidden className="giant-word block text-center text-[clamp(64px,11.4vw,178px)]">
        ABOUT
      </span>

      <div className="relative -mt-[0.18em]">
        {/* 标题 */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4">
              <span className="ds-label text-primary/80">02</span>
              <span className="h-3 w-px bg-border" />
              <span className="ds-label text-muted-foreground/60">ABOUT ME / 个人简介</span>
            </div>
            <h2 className="mt-5 max-w-[860px] text-[clamp(28px,3.1vw,50px)] leading-[1.2] tracking-[-0.02em] text-foreground">
              三年互联网视觉，
              <br />
              <span className="text-foreground/40">一路从执行做到主视觉负责人。</span>
            </h2>
          </div>
          <p className="max-w-[320px] text-[12.5px] leading-[1.95] text-muted-foreground">
            个人陈述、优势、工作经历、教育与证书都收在这一屏里，不再拆成多个板块。
          </p>
        </div>

        {/* 陈述 + 基本信息 */}
        <div className="mt-14 grid gap-12 border-t border-border/70 pt-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="ds-label text-muted-foreground/60">STATEMENT / 个人陈述</p>
            <div className="mt-6 space-y-5">
              {INTRO.map((paragraph, index) => (
                <Reveal key={paragraph} delay={index * 60}>
                  <p
                    className={
                      index === 0
                        ? 'text-[clamp(15px,1.25vw,19px)] leading-[1.95] text-foreground/90'
                        : 'text-[13px] leading-[2.05] text-muted-foreground'
                    }
                  >
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="ds-label text-muted-foreground/60">BASIC INFO / 基本信息</p>
            <dl className="mt-6 border-t border-border/70">
              {BASIC_INFO.map((item) => (
                <div key={item.label} className="flex items-baseline justify-between gap-6 border-b border-border/70 py-3.5">
                  <dt className="text-[12px] tracking-[0.04em] text-muted-foreground">{item.label}</dt>
                  <dd className="text-right text-[13px] text-foreground/90">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* 数据 */}
        <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-border/70 bg-border/60 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-background px-6 py-7">
              <p className="ds-display metal text-[clamp(30px,2.9vw,44px)] leading-none">
                {stat.value}
                <span className="ml-1 text-[0.42em] tracking-[0.08em] text-foreground/50">{stat.unit}</span>
              </p>
              <p className="mt-3 text-[12px] text-foreground/80">{stat.label}</p>
              <p className="mt-1 text-[11px] text-muted-foreground/70">{stat.note}</p>
            </div>
          ))}
        </div>

        {/* 优势 */}
        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="ds-label text-muted-foreground/60">STRENGTHS / 个人优势</p>
            <p className="ds-label text-muted-foreground/35">06 POINTS</p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ADVANTAGES.map((item, index) => (
              <Reveal key={item.title} delay={index * 40}>
                <div
                  onPointerMove={trackSpotlight}
                  onPointerEnter={enterSpotlight}
                  onPointerLeave={leaveSpotlight}
                  className="spot-card group relative h-full rounded-[20px] border border-border/80 bg-card/40 p-6 transition-colors duration-300 hover:border-border"
                >
                  <div className="flex items-start justify-between">
                    <span className="ds-display text-[20px] leading-none text-foreground/25">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <item.icon className="h-4 w-4 text-primary/75" strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-7 text-[15px] tracking-[0.01em] text-foreground">{item.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-[1.95] text-muted-foreground">{item.desc}</p>
                  <span className="mt-6 block h-px w-8 bg-border transition-all duration-500 group-hover:w-16 group-hover:bg-primary" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 工作经历 */}
        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="ds-label text-muted-foreground/60">EXPERIENCE / 工作经历</p>
            <p className="ds-label text-muted-foreground/35">2021 — 2026</p>
          </div>

          <div className="mt-6 border-t border-border/70">
            {EXPERIENCES.map((item, index) => (
              <Reveal key={item.org + item.period} delay={index * 40}>
                <div className="grid gap-4 border-b border-border/70 py-7 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-3">
                    <p className="ds-label text-primary/75">{item.period}</p>
                  </div>
                  <div className="lg:col-span-4">
                    <p className="text-[15px] text-foreground/95">{item.org}</p>
                    <p className="mt-1 text-[12px] tracking-[0.04em] text-muted-foreground">{item.role}</p>
                  </div>
                  <ul className="space-y-2 lg:col-span-5">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="relative pl-4 text-[12.5px] leading-[1.9] text-muted-foreground before:absolute before:top-[0.72em] before:left-0 before:h-px before:w-2 before:bg-border"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 教育 / 奖项 / 证书 */}
        <div className="mt-16 grid gap-10 border-t border-border/70 pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="ds-label text-muted-foreground/60">EDUCATION / 教育</p>
            <p className="mt-5 text-[15px] text-foreground/95">{EDUCATION.org}</p>
            <p className="mt-1 text-[12px] tracking-[0.04em] text-muted-foreground">
              {EDUCATION.role} · {EDUCATION.period}
            </p>
            <p className="mt-4 text-[12px] leading-[1.9] text-muted-foreground">
              {EDUCATION.points[0]}
            </p>
          </div>

          <div className="lg:col-span-5">
            <p className="ds-label text-muted-foreground/60">AWARDS / 获奖</p>
            <ul className="mt-5 space-y-2.5">
              {AWARDS.map((award) => (
                <li
                  key={award}
                  className="relative pl-4 text-[12.5px] leading-[1.8] text-muted-foreground before:absolute before:top-[0.7em] before:left-0 before:h-px before:w-2 before:bg-border"
                >
                  {award}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="ds-label text-muted-foreground/60">CERTS / 证书</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {CERTS.map((cert) => (
                <span
                  key={cert.label}
                  className="rounded-full border border-border/80 px-3.5 py-1.5 text-[11px] tracking-[0.06em] text-muted-foreground"
                >
                  {cert.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageSection>
  );
}