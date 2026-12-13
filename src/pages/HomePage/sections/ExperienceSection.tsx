import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import {
  AWARDS,
  CERTS,
  CONTACTS,
  EDUCATION,
  EXPERIENCES,
  INTRO,
  type IExperienceItem,
} from '@/data/profile';

interface TimelineRowProps {
  item: IExperienceItem;
}

function TimelineRow({ item }: TimelineRowProps) {
  return (
    <div className="grid gap-5 border-b border-border py-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
      <div className="lg:col-span-3">
        <p className="ds-display text-[clamp(24px,2vw,32px)] leading-none text-foreground/90">
          {item.period.slice(0, 4)}
        </p>
        <p className="ds-label mt-2.5 text-muted-foreground/60">{item.period}</p>
      </div>

      <div className="lg:col-span-3">
        <p className="text-[16px] leading-[1.5] tracking-[-0.01em] text-foreground">{item.org}</p>
        <p className="mt-1.5 text-[12px] tracking-[0.06em] text-primary">{item.role}</p>
      </div>

      <ul className="space-y-2.5 lg:col-span-6">
        {item.points.map((point) => (
          <li key={point} className="text-[12.5px] leading-[1.95] text-muted-foreground">
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ExperienceSection() {
  const [copied, setCopied] = useState(false);

  const copyWechat = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PageSection id="experience">
      <Reveal>
        <SectionHeading
          index="01"
          label="ABOUT / 个人经历"
          title="三年设计，一直在离交付最近的那一侧"
          description="环境艺术设计出身，做过电商界面、大促主视觉、品牌 IP，也做过 AIGC 讲师。"
        />
      </Reveal>

      {/* 基本信息索引 */}
      <Reveal delay={50}>
        <div className="grid gap-px border-y border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {CONTACTS.map((item) => (
            <div key={item.label} className="bg-background px-6 py-6">
              <p className="ds-label text-muted-foreground/70">{item.label}</p>
              <div className="mt-3 flex items-center gap-2">
                {item.href ? (
                  <a
                    href={item.href}
                    className="text-[15px] tracking-[0.02em] text-foreground transition-colors hover:text-primary"
                  >
                    {item.value}
                  </a>
                ) : (
                  <span
                    className={
                      item.label === '求职意向'
                        ? 'text-[15px] tracking-[0.02em] text-primary'
                        : 'text-[15px] tracking-[0.02em] text-foreground'
                    }
                  >
                    {item.value}
                  </span>
                )}
                {item.copyable ? (
                  <button
                    type="button"
                    onClick={() => copyWechat(item.value)}
                    aria-label="复制微信号"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* 自我介绍 + 右侧荣誉/证书 */}
      <div className="mt-20 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7">
          <div className="space-y-6">
            <p className="text-[clamp(17px,1.35vw,20px)] leading-[1.85] text-foreground/85">
              {INTRO[0]}
            </p>
            {INTRO.slice(1).map((paragraph) => (
              <p
                key={paragraph.slice(0, 10)}
                className="text-[14px] leading-[2] text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal delay={60} className="lg:col-span-5">
          <div className="lg:border-l lg:border-border lg:pl-10">
            <p className="ds-label text-muted-foreground/70">HONORS / 荣誉</p>
            <ul className="mt-5 space-y-3.5">
              {AWARDS.map((award) => (
                <li
                  key={award}
                  className="border-b border-border/50 pb-3.5 text-[12.5px] leading-[1.8] text-foreground/70"
                >
                  {award}
                </li>
              ))}
            </ul>

            <p className="ds-label mt-9 text-muted-foreground/70">CERTIFICATES / 资格证书</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CERTS.map((cert) => (
                <span
                  key={cert.label}
                  className="border border-border px-2.5 py-1 text-[11px] tracking-[0.04em] text-foreground/65"
                >
                  {cert.label}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* 年号时间线 */}
      <div className="mt-24">
        <Reveal>
          <div className="flex items-end justify-between pb-4">
            <p className="ds-label text-muted-foreground/70">TIMELINE / 工作与教育</p>
            <p className="ds-label text-muted-foreground/45">2021 — 2026</p>
          </div>
        </Reveal>

        {EXPERIENCES.map((item, index) => (
          <Reveal key={item.org} delay={index * 40}>
            <TimelineRow item={item} />
          </Reveal>
        ))}
        <Reveal>
          <TimelineRow item={EDUCATION} />
        </Reveal>
      </div>
    </PageSection>
  );
}
