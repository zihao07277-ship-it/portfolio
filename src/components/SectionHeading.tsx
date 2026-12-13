import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  className?: string;
}

/** 章节眉标：大号序号 + 细标签 + 标题，右侧接一句说明 */
export default function SectionHeading({
  index,
  label,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <header className={cn('mb-14 lg:mb-24', className)}>
      <div className="flex items-center gap-5">
        <span className="ds-display text-[clamp(30px,2.6vw,46px)] leading-[0.78] text-foreground">
          {index}
        </span>
        <span className="h-6 w-px bg-border" />
        <span className="ds-label text-muted-foreground">{label}</span>
        <span className="ml-auto hidden h-px flex-1 bg-border/60 lg:block" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <h2 className="max-w-[19em] text-[clamp(26px,2.5vw,42px)] leading-[1.2] font-medium tracking-[-0.025em] text-foreground lg:col-span-7">
          {title}
        </h2>
        {description ? (
          <p className="max-w-[360px] text-[13px] leading-[1.95] text-muted-foreground lg:col-span-5 lg:justify-self-end">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}
