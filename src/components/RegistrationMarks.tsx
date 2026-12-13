import { cn } from '@/lib/utils';

interface RegistrationMarksProps {
  className?: string;
}

const CORNERS = [
  'left-0 top-0 border-l border-t',
  'right-0 top-0 border-r border-t',
  'left-0 bottom-0 border-l border-b',
  'right-0 bottom-0 border-r border-b',
];

/** 版面上的套版角标 */
export default function RegistrationMarks({ className }: RegistrationMarksProps) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0', className)}>
      {CORNERS.map((pos) => (
        <span
          key={pos}
          className={cn('absolute h-6 w-6 border-foreground/20', pos)}
        />
      ))}
    </div>
  );
}
