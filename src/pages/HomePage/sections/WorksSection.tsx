import { ArrowUpRight } from 'lucide-react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import TiltCard from '@/components/TiltCard';
import { EDUCATION, EXPERIENCES, PROJECTS, type IProject } from '@/data/profile';
import { cn } from '@/lib/utils';

function ProjectImage({ project }: { project: IProject }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] border border-border/80 bg-card">
      <div className="grid-plate absolute inset-0 opacity-40" />
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(8,9,10,0.05)_0%,rgba(8,9,10,0.45)_60%,rgba(8,9,10,0.9)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_10%,rgba(79,125,243,0.16),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <span className="ds-label absolute top-5 left-6 text-muted-foreground/45">
        {project.period}
      </span>
      <span className="ds-label absolute top-5 right-6 text-primary/70">{project.metric}</span>

      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
        <span className="text-[clamp(15px,1.05vw,17px)] leading-[1.5] text-foreground/85">
          {project.subtitle}
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/80 text-foreground/60 transition-colors duration-300 group-hover:border-primary group-hover:text-primary">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </span>

      <span className="ds-label absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/20">
        IMAGE PLACEHOLDER
      </span>
    </div>
  );
}

function ProjectRow({ project, index }: { project: IProject; index: number }) {
  const flipped = index % 2 === 1;

  return (
    <Reveal delay={index * 40}>
      <article className="group grid items-start gap-8 border-t border-border/70 py-12 lg:grid-cols-12 lg:gap-12 lg:py-14">
        {/* 序号 + 文案 */}
        <div className={cn('lg:col-span-6', flipped && 'lg:order-2')}>
          <div className="flex items-start gap-5">
            <span className="ds-display metal shrink-0 text-[clamp(40px,3.6vw,62px)] leading-[0.8]">
              {project.no}
            </span>
            <div className="pt-1">
              <h3 className="text-[clamp(21px,1.75vw,28px)] leading-[1.3] tracking-[-0.01em] text-foreground">
                {project.title}
              </h3>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                <span className="text-primary/85">{project.role}</span>
                <span className="h-3 w-px bg-border" />
                <span>{project.company}</span>
                <span className="h-3 w-px bg-border" />
                <span>{project.period}</span>
              </p>
            </div>
          </div>

          <ul className="mt-6 space-y-2.5">
            {project.points.map((point) => (
              <li
                key={point}
                className="relative pl-4 text-[12.5px] leading-[1.95] text-muted-foreground before:absolute before:top-[0.72em] before:left-0 before:h-px before:w-2 before:bg-border"
              >
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/80 px-3.5 py-1.5 text-[11px] tracking-[0.06em] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* 大图 */}
        <div className={cn('lg:col-span-6', flipped && 'lg:order-1')}>
          <TiltCard>
            <ProjectImage project={project} />
          </TiltCard>
        </div>
      </article>
    </Reveal>
  );
}

/** 履历：并进作品模块尾部，只留时间和角色，不重复作品内容 */
function ResumeStrip() {
  return (
    <div className="border-t border-border/70 pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="ds-label text-muted-foreground/70">RESUME / 履历</p>
        <p className="ds-label text-muted-foreground/40">2021 — 2026</p>
      </div>

      <div className="mt-6 divide-y divide-border/60 border-y border-border/60">
        {EXPERIENCES.map((item) => (
          <div
            key={item.org + item.period}
            className="grid gap-1.5 py-4 lg:grid-cols-12 lg:items-baseline lg:gap-6"
          >
            <span className="ds-label text-muted-foreground/55 lg:col-span-3">{item.period}</span>
            <span className="text-[14px] text-foreground/90 lg:col-span-6">{item.org}</span>
            <span className="text-[12px] tracking-[0.06em] text-primary/80 lg:col-span-3 lg:text-right">
              {item.role}
            </span>
          </div>
        ))}
        <div className="grid gap-1.5 py-4 lg:grid-cols-12 lg:items-baseline lg:gap-6">
          <span className="ds-label text-muted-foreground/55 lg:col-span-3">{EDUCATION.period}</span>
          <span className="text-[14px] text-foreground/90 lg:col-span-6">{EDUCATION.org}</span>
          <span className="text-[12px] tracking-[0.06em] text-muted-foreground lg:col-span-3 lg:text-right">
            {EDUCATION.role}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function WorksSection() {
  return (
    <PageSection id="work" className="relative overflow-hidden">
      <span
        aria-hidden
        className="giant-word block text-center text-[clamp(72px,12.6vw,196px)]"
      >
        WORKS
      </span>

      <div className="relative -mt-[0.18em]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4">
              <span className="ds-label text-primary/80">01</span>
              <span className="h-3 w-px bg-border" />
              <span className="ds-label text-muted-foreground/60">SELECTED WORKS / 精选作品</span>
            </div>
            <h2 className="mt-5 max-w-[820px] text-[clamp(28px,3.1vw,50px)] leading-[1.2] tracking-[-0.02em] text-foreground">
              四件真正落地的东西，
              <br />
              <span className="text-foreground/40">每一件都带着它的背景。</span>
            </h2>
          </div>
          <p className="max-w-[320px] text-[12.5px] leading-[1.95] text-muted-foreground">
            作品按时间倒序排，每张卡上直接写清它在哪家公司、什么角色、什么时候做的——经历不单开一页。
          </p>
        </div>

        <div className="mt-10">
          {PROJECTS.map((project, index) => (
            <ProjectRow key={project.no} project={project} index={index} />
          ))}
        </div>

        <div className="mt-4">
          <ResumeStrip />
        </div>
      </div>
    </PageSection>
  );
}