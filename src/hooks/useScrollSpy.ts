// EXPORTS: useScrollSpy
import { useEffect, useState } from 'react';

/** 单页锚点导航的当前区块判定：命中视口中带即视为当前区块 */
export function useScrollSpy(ids: string[]): string {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const resolve = () => {
      const probe = window.innerHeight * 0.42;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe) {
          current = id;
        }
      }
      setActiveId(current);
    };

    resolve();
    window.addEventListener('scroll', resolve, { passive: true });
    window.addEventListener('resize', resolve);
    return () => {
      window.removeEventListener('scroll', resolve);
      window.removeEventListener('resize', resolve);
    };
  }, [ids]);

  return activeId;
}
