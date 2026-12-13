import { cn } from '@/lib/utils';

interface MarqueeProps {
  items: string[];
  className?: string;
}

/** 能力词条慢速横移，鼠标悬停暂停。参考 React Bits Marquee。 */
export default function Marquee({ items, className }: MarqueeProps) {
  const row = (duplicate: boolean) => (
    <div
      key={duplicate ? 'b' : 'a'}
      className="flex shrink-0 items-center"
      aria-hidden={duplicate || undefined}
    >
      {items.map((item) => (
        <span key={item} className="flex items-center">
          <span className="ds-display px-5 text-[clamp(24px,2.1vw,36px)] whitespace-nowrap text-foreground/30">
            {item}
          </span>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/45" />
        </span>
      ))}
    </div>
  );

  return (
    <div className={cn('marquee', className)}>
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
