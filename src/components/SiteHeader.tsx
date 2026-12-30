import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '@/data/profile';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { cn } from '@/lib/utils';

const NAV_IDS = NAV_ITEMS.map((item) => item.id);

function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const activeId = useScrollSpy(NAV_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b pt-[env(safe-area-inset-top)] transition-colors duration-300',
        scrolled
          ? 'border-border bg-background/92 backdrop-blur-md'
          : 'border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-[64px] w-full max-w-[1700px] items-center justify-between px-5 sm:px-6 lg:h-[72px] lg:px-10">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex items-baseline gap-3"
        >
          <span className="text-[15px] font-medium tracking-tight text-foreground">
            {PROFILE.name}
          </span>
          <span className="ds-label hidden text-muted-foreground transition-colors group-hover:text-primary sm:inline">
            {PROFILE.nameEn}
          </span>
        </button>

        <nav className="hidden items-center lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative px-5 py-3 text-[13px] tracking-[0.06em] transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
                <span
                  className={cn(
                    'absolute inset-x-5 bottom-1 h-px origin-left bg-primary transition-transform duration-300',
                    isActive ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 lg:gap-4">
          <span className="ds-label hidden text-muted-foreground xl:block">
            AVAILABLE — {PROFILE.city}
          </span>

          {/* 手机端：三个入口直接铺在顶栏，省掉汉堡菜单 */}
          <nav className="flex items-center gap-1 lg:hidden">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'rounded-full px-3 py-2 text-[12.5px] tracking-[0.04em] transition-colors',
                    isActive ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => jumpTo('contact')}
            className="group hidden items-center gap-2 border border-border px-5 py-2.5 text-[13px] tracking-[0.04em] text-foreground transition-colors hover:border-primary hover:text-primary lg:flex"
          >
            联系我
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
