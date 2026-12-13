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
      className={cn('relative scroll-mt-[72px] border-t border-border/70', className)}
    >
      <div className="mx-auto w-full max-w-[1700px] px-6 py-28 lg:px-10 lg:py-40">
        {children}
      </div>
    </section>
  );
}
