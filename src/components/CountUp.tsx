import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  to: number;
  duration?: number;
  className?: string;
  /** 非数字时的原始文本 */
  fallback?: string;
}

/**
 * 数字滚动：进入视口后按 easeOutExpo 从 0 计到目标值，只执行一次。
 * 参考 React Bits Count Up。
 */
export default function CountUp({ to, duration = 1500, className, fallback }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0,
  );
  const played = useRef(false);

  useEffect(() => {
    if (!Number.isFinite(to)) return;
    const el = ref.current;
    if (!el) return;

    // 减少动效偏好：直接显示终值，不做动画
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || played.current) return;
        played.current = true;
        const start = performance.now();

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = progress === 1 ? 1 : 1 - 2 ** (-10 * progress);
          setValue(Math.round(to * eased));
          if (progress < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  if (!Number.isFinite(to)) {
    return <span className={className}>{fallback}</span>;
  }

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
