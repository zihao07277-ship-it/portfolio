import { ArrowUpRight } from 'lucide-react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { PROJECTS, type IProject } from '@/data/profile';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: IProject;
  aspect: string;
  className?: string;
}

function ProjectCard({ project, aspect, className }: ProjectCardProps) {
  return (
    <article className={cn('group', className)}>
      <div className={cn('relative overflow-hidden border border-border bg-card', aspect)}>
        <div className="grid-plate absolute inset-0 opacity-55 transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,9,10,0.1)_0%,rgba(8,9,10,0.55)_72%,rgba(8,9,10,0.9)_100%)]" />

        {/* 内框：空位也保持画板结构 */}
        <span className="pointer-events-none absolute inset-4 border border-foreground/[0.1]" />
        <span className="pointer-events-none absolute top-4 left-1/2 h-px w-10 -translate-x-1/2 bg-foreground/10" />
        <span className="pointer-events-none absolute bottom-4 left-1/2 h-px w-10 -translate-x-1/2 bg-foreground/10" />

        <span className="ds-display absolute top-5 left-6 text-[clamp(28px,2.4vw,40px)] leading-none text-foreground/25">
          {project.no}
        </span>
        <span className="ds-label absolute top-6 right-6 text-muted-foreground/45">
          {project.period}
        </span>

        <span className="absolute bottom-1/2 left-1/2 -translate-x-1/2 translate-y-1/2 text-[11px] tracking-[0.22em] text-muted-foreground/35">
          IMAGE PLACEHOLDER
        </span>

        <span className="absolute bottom-5 left-6 flex items-center gap-2 text-[11px] tracking-[0.14em] text-foreground/45 transition-colors duration-300 group-hover:text-primary">
          CASE {project.no}
          <span className="block h-px w-6 bg-foreground/25 transition-all duration-500 group-hover:w-12 group-hover:bg-primary" />
        </span>

        <span className="absolute right-5 bottom-5 flex h-10 w-10 items-center justify-center border border-foreground/15 text-foreground/45 transition-colors duration-300 group-hover:border-primary group-hover:text-primary">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-[clamp(18px,1.4vw,23px)] tracking-[-0.01em] text-foreground">
            {project.title}
          </h3>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{project.subtitle}</p>
        </div>
        <div className="text-right">
          <p className="ds-label text-muted-foreground/70">{project.role}</p>
          <p className="mt-1.5 text-[12px] tracking-[0.02em] text-primary">{project.metric}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3.5">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="text-[10.5px] tracking-[0.12em] text-muted-foreground/70"
          >
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function ProjectsSection() {
  return (
    <PageSection id="projects">
      <Reveal>
        <SectionHeading
          index="02"
          label="SELECTED WORK / 精选项目"
          title="四个项目，各自解决一类交付问题"
          description="主视觉不只是画面：排期、物料、现场与验收一起算在内。作品图待补，版式按真实案例留位。"
        />
      </Reveal>

      {/* 缩略索引条：一眼看完四个案例 */}
      <Reveal delay={50}>
        <div className="grid grid-cols-2 gap-px border-y border-border bg-border lg:grid-cols-4">
          {PROJECTS.map((project) => (
            <div key={project.no} className="bg-background px-5 py-5">
              <div className="flex items-center justify-between">
                <span className="ds-label text-muted-foreground/60">CASE {project.no}</span>
                <span className="ds-label text-primary/60">{project.period}</span>
              </div>
              <p className="mt-3.5 text-[13px] tracking-[0.01em] text-foreground/80">
                {project.title}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* 错落陈列 */}
      <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-16 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <ProjectCard project={PROJECTS[0]} aspect="aspect-[16/11]" />
        </Reveal>
        <Reveal className="lg:col-span-5 lg:mt-24" delay={60}>
          <ProjectCard project={PROJECTS[1]} aspect="aspect-[3/4]" />
        </Reveal>
        <Reveal className="lg:col-span-5" delay={80}>
          <ProjectCard project={PROJECTS[2]} aspect="aspect-[4/3]" />
        </Reveal>
        <Reveal className="lg:col-span-7 lg:mt-16" delay={100}>
          <ProjectCard project={PROJECTS[3]} aspect="aspect-[16/9]" />
        </Reveal>
      </div>
    </PageSection>
  );
}
