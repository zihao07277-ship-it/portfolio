import { ArrowUpRight } from 'lucide-react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import TiltCard from '@/components/TiltCard';
import { PROJECTS, type IProject } from '@/data/profile';

function ProjectImage({ project }: { project: IProject }) {
  return (
    <div className="relative h-[clamp(300px,30vw,500px)] overflow-hidden rounded-[18px] border border-border/70 bg-background">
      <div className="grid-plate absolute inset-0 opacity-40" />
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(8,9,10,0.05)_0%,rgba(8,9,10,0.4)_60%,rgba(8,9,10,0.88)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_10%,rgba(79,125,243,0.16),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <span className="ds-label absolute top-5 left-6 text-muted-foreground/40">IMAGE PLACEHOLDER</span>

      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
        <span className="text-[clamp(15px,1.05vw,17px)] leading-[1.5] text-foreground/85">
          {project.subtitle}
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/80 text-foreground/60 transition-colors duration-300 group-hover:border-primary group-hover:text-primary">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </span>
    </div>
  );
}

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="ds-label text-muted-foreground/45">{label}</p>
      <p className="mt-2 text-[13px] leading-[1.6] text-foreground/85">{value}</p>
    </div>
  );
}

function ProjectCard({ project, index }: { project: IProject; index: number }) {
  return (
    <Reveal delay={index * 50}>
      <article className="group relative overflow-hidden rounded-[26px] border border-border/80 bg-card/25 p-6 transition-colors duration-500 hover:border-border lg:p-9">
        {/* 卡头：序号 + 标题 + 指标胶囊 */}
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-5">
            <span className="ds-display metal shrink-0 text-[clamp(38px,3.4vw,58px)] leading-[0.8]">
              {project.no}
            </span>
            <div className="pt-1">
              <h3 className="text-[clamp(20px,1.7vw,27px)] leading-[1.3] tracking-[-0.01em] text-foreground">
                {project.title}
              </h3>
              <p className="mt-2 text-[12.5px] text-muted-foreground">{project.subtitle}</p>
            </div>
          </div>

          <span className="rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-[11.5px] tracking-[0.04em] text-primary/90">
            {project.metric}
          </span>
        </div>

        {/* 客户 / 角色 / 时间 */}
        <div className="mt-7 grid gap-5 border-t border-border/60 pt-5 sm:grid-cols-3">
          <MetaCell label="CLIENT / 公司" value={project.company} />
          <MetaCell label="ROLE / 角色" value={project.role} />
          <MetaCell label="YEAR / 时间" value={project.period} />
        </div>

        {/* 要点 */}
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {project.points.map((point) => (
            <li
              key={point}
              className="relative pl-4 text-[12.5px] leading-[1.9] text-muted-foreground before:absolute before:top-[0.72em] before:left-0 before:h-px before:w-2 before:bg-border"
            >
              {point}
            </li>
          ))}
        </ul>

        {/* 宽幅图 */}
        <div className="mt-7">
          <TiltCard>
            <ProjectImage project={project} />
          </TiltCard>
        </div>

        {/* 标签 */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border/70 px-3.5 py-1.5 text-[11px] tracking-[0.06em] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </article>
    </Reveal>
  );
}

export default function WorksSection() {
  return (
    <PageSection id="work" className="panel-rise relative -mt-6 overflow-hidden">
      <span aria-hidden className="giant-word block text-center text-[clamp(72px,12.6vw,196px)]">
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
            每张卡上写清客户、角色和时间，宽幅图放在卡底。完整的经历在下一板块。
          </p>
        </div>

        <div className="mt-12 space-y-5">
          {PROJECTS.map((project, index) => (
            <ProjectCard key={project.no} project={project} index={index} />
          ))}
        </div>
      </div>
    </PageSection>
  );
}