import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageSectionProps {
  id: string;
  children: ReactNode;
  className?: string;
}

/** 版心容器：1700px 上限，桌面端为主 */
export default function PageSection({ id, children, className }: PageSectionProps) {
  return (
    <section
      id={id}
      className={cn('relative scroll-mt-[64px] border-t border-border/70 lg:scroll-mt-[72px]', className)}
    >
      <div className="mx-auto w-full max-w-[1700px] px-5 py-20 sm:px-6 lg:px-10 lg:py-32">
        {children}
      </div>
    </section>
  );
}
