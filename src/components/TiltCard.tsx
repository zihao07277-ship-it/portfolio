import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** 最大倾斜角度，默认 9deg */
  strength?: number;
  /** 是否叠加全息光泽 / 眩光 / 暗角 */
  effects?: boolean;
}

/**
 * 指针跟随的倾斜卡片。
 * 手感参考 React Bits Profile Card：弹簧阻尼跟随指针、倾斜 + 光斑 + 全息箔。
 */
export default function TiltCard({
  children,
  className,
  strength = 9,
  effects = true,
}: TiltCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let visible = true;
    let entered = false;

    const clamp = (value: number, min: number, max: number) =>
      Math.min(max, Math.max(min, value));

    const write = () => {
      const style = root.style;
      style.setProperty('--tilt-x', `${(y.p * strength).toFixed(2)}deg`);
      style.setProperty('--tilt-y', `${(-x.p * strength).toFixed(2)}deg`);
      style.setProperty('--light-x', `${((x.p + 1) * 50).toFixed(2)}%`);
      style.setProperty('--light-y', `${((y.p + 1) * 50).toFixed(2)}%`);
      style.setProperty('--active', light.p.toFixed(3));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i += 1) {
        for (const axis of [x, y]) {
          axis.v += (120 * (axis.target - axis.p) - 16 * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      const tau = light.target > light.p ? 0.18 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();

      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;

      raf = moving && visible ? requestAnimationFrame(frame) : 0;
    };

    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aim = (nx: number, ny: number, on = true) => {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = on ? 1 : 0;
      wake();
    };

    const aimAt = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      aim(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
      );
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') aimAt(event);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') aimAt(event);
    };
    const onLeave = () => aim(0, 0, false);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (!visible) return;
        if (!entered) {
          // 首次进入视口：先带一点倾斜与光斑，再回正，形成模块入场
          entered = true;
          x.p = 0.55;
          y.p = -0.42;
          light.p = 0.7;
          write();
        }
        wake();
      },
      { rootMargin: '120px' },
    );
    observer.observe(root);

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    write();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return (
    <div ref={rootRef} className={cn('tilt-root', className)}>
      <div className="tilt-body">
        {children}
        {effects ? (
          <>
            <span className="tilt-shade" aria-hidden />
            <span className="tilt-foil" aria-hidden />
            <span className="tilt-glare" aria-hidden />
          </>
        ) : null}
      </div>
    </div>
  );
}
