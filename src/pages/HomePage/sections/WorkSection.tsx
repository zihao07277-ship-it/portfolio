import { ArrowUpRight } from 'lucide-react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import TiltCard from '@/components/TiltCard';
import {
  EDUCATION,
  PROJECTS,
  WORK_MODULES,
  type IProject,
  type IWorkModule,
} from '@/data/profile';

const PROJECT_MAP = new Map(PROJECTS.map((project) => [project.no, project]));

function ProjectTile({ project }: { project: IProject }) {
  return (
    <TiltCard className="group block">
      <div className="relative overflow-hidden border border-border bg-card transition-colors duration-300 group-hover:border-primary/35">
        <div className="relative aspect-[16/10]">
          <div className="grid-plate absolute inset-0 opacity-45" />
          <div className="absolute inset-0 bg-[linear-gradient(172deg,rgba(8,9,10,0.02)_0%,rgba(8,9,10,0.5)_58%,rgba(8,9,10,0.94)_100%)]" />

          <span className="ds-display absolute top-4 left-5 text-[clamp(22px,1.9vw,30px)] leading-none text-foreground/22">
            {project.no}
          </span>
          <span className="ds-label absolute top-4 right-5 text-muted-foreground/45">
            {project.period}
          </span>

          <span className="absolute inset-x-5 bottom-4">
            <span className="flex items-end justify-between gap-4">
              <span className="text-[clamp(15px,1.15vw,18px)] leading-[1.45] text-foreground/90">
                {project.title}
              </span>
              <span className="ds-label shrink-0 text-primary/75">{project.metric}</span>
            </span>
            <span className="mt-1.5 block text-[11.5px] text-muted-foreground/70">
              {project.subtitle}
            </span>
          </span>

          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] tracking-[0.2em] text-muted-foreground/25">
            IMAGE PLACEHOLDER
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-border/70 px-4 py-3">
          <span className="ds-label text-muted-foreground/60">{project.role}</span>
          <span className="flex items-center gap-1.5 text-[10.5px] tracking-[0.14em] text-foreground/50 transition-colors duration-300 group-hover:text-primary">
            CASE {project.no}
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </TiltCard>
  );
}

function WorkModule({ module, index }: { module: IWorkModule; index: number }) {
  const projects = module.projectNos
    .map((no) => PROJECT_MAP.get(no))
    .filter((project): project is IProject => Boolean(project));
  const [first, second] = projects;

  return (
    <div className="grid gap-8 border-t border-border py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
      <div className="lg:col-span-2">
        <p className="ds-label text-muted-foreground/40">
          MODULE {String(index + 1).padStart(2, '0')}
        </p>
        <p className="ds-display mt-3 text-[clamp(30px,2.4vw,44px)] leading-none text-foreground/90">
          {module.period.slice(0, 4)}
        </p>
        <p className="ds-label mt-3 text-muted-foreground/55">{module.period}</p>
      </div>

      <div className="lg:col-span-5">
        <p className="text-[clamp(16px,1.3vw,19px)] leading-[1.5] text-foreground">
          {module.org}
        </p>
        <p className="mt-1.5 text-[12px] tracking-[0.06em] text-primary">{module.role}</p>

        <ul className="mt-5 space-y-2.5">
          {module.points.map((point) => (
            <li
              key={point}
              className="relative pl-4 text-[12.5px] leading-[1.95] text-muted-foreground before:absolute before:top-[0.65em] before:left-0 before:h-px before:w-2 before:bg-border"
            >
              {point}
            </li>
          ))}
        </ul>

        {second ? (
          <div className="mt-8 hidden lg:block">
            <ProjectTile project={second} />
          </div>
        ) : null}
      </div>

      <div className="lg:col-span-5">
        {first ? (
          <>
            <ProjectTile project={first} />
            {second ? (
              <div className="mt-4 lg:hidden">
                <ProjectTile project={second} />
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex h-full min-h-[132px] items-center border border-dashed border-border/70 px-6 py-6">
            <p className="text-[12.5px] leading-[1.95] text-muted-foreground">{module.note}</p>
          </div>
        )}
      </div>
    </div>
  );
}


export default function WorkSection() {
  return (
    <PageSection id="work">
      <Reveal>
        <SectionHeading
          index="01"
          label="WORK / 经历与项目"
          title="每一段经历，都接上它真正交付的东西"
          description="两年服役、三年互联网与 AIGC 视觉。下面按时间排列，每段经历旁边是它产出的项目。作品图待补，卡片按真实案例留位。"
        />
      </Reveal>

      <div className="mt-2 flex items-center justify-between pb-4">
        <p className="ds-label text-muted-foreground/70">TIMELINE × CASE</p>
        <p className="ds-label text-muted-foreground/40">2021 — 2026</p>
      </div>

      {WORK_MODULES.map((module, index) => (
        <Reveal key={module.org + module.period} delay={index * 40}>
          <WorkModule module={module} index={index} />
        </Reveal>
      ))}

      {/* 教育：作为时间线尾段，不带项目 */}
      <Reveal>
        <div className="grid gap-6 border-t border-b border-border py-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-2">
            <p className="ds-display text-[clamp(24px,1.9vw,32px)] leading-none text-foreground/70">
              {EDUCATION.period.slice(0, 4)}
            </p>
            <p className="ds-label mt-2.5 text-muted-foreground/55">{EDUCATION.period}</p>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[16px] text-foreground">{EDUCATION.org}</p>
            <p className="mt-1.5 text-[12px] tracking-[0.06em] text-muted-foreground">
              {EDUCATION.role}
            </p>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[12.5px] leading-[1.95] text-muted-foreground">
              {EDUCATION.points.join(' · ')}
            </p>
          </div>
        </div>
      </Reveal>
    </PageSection>
  );
}
