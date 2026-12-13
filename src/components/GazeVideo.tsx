import { useEffect, useRef } from 'react';

type Pose = { t: number; x: number; y: number };

/**
 * 从素材里逐帧量出来的瞳孔状态（t = 画面时间点，x/y = 瞳孔偏移方向，右为 +x，上为 -y）。
 * 眼睛转向不靠重绘，而是把视频拖到「瞳孔朝着那个方向」的那一帧，
 * 所以画面质量永远是素材原样，不会糊、不会变形。
 */
const POSES: Pose[] = [
  { t: 1.34, x: -0.36, y: -0.18 }, // 向左
  { t: 2.08, x: -0.54, y: -0.9 }, // 左上方
  { t: 2.94, x: -0.28, y: -1 }, // 向上
  { t: 3.2, x: 0.34, y: -0.78 }, // 右上方
];

/** 正前方（素材里的基准帧） */
const NEUTRAL_T = 0.34;

/** 方向死区：光标落在眼睛正下方时不要乱动 */
const DEAD_ZONE = 0.2;
/** 眼睛附近的小范围不响应，避免手一抖就换向 */
const DEAD_RADIUS = 0.07;
/** 缓动系数，越小越顺滑 */
const EASE = 0.18;
/** 单帧最小位移，太小就跳过，避免狂发 seek */
const MIN_DELTA = 0.012;

const UNIT = POSES.map((p) => {
  const len = Math.hypot(p.x, p.y) || 1;
  return { t: p.t, x: p.x / len, y: p.y / len };
});

/** 把光标方向换算成目标时间点：取与光标方向最贴合的几帧做加权平均 */
function timeForGaze(gx: number, gy: number) {
  let sum = 0;
  let acc = 0;
  for (const p of UNIT) {
    const dot = gx * p.x + gy * p.y;
    if (dot <= DEAD_ZONE) continue;
    const w = (dot - DEAD_ZONE) ** 2;
    sum += w;
    acc += w * p.t;
  }
  return sum > 1e-4 ? acc / sum : NEUTRAL_T;
}

type Props = {
  src: string;
  poster: string;
  className?: string;
};

export default function GazeVideo({ src, poster, className = '' }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const panel = panelRef.current;
    if (!video || !panel) return;

    // 网页端不出任何声音：静音 + 永不自动播放
    video.muted = true;
    video.volume = 0;
    video.pause();

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let target = NEUTRAL_T;
    let current = NEUTRAL_T;
    let applied = -1;
    let seeking = false;
    let raf = 0;
    let idleTimer = 0;
    let idleStep = 0;
    let hidden = false;

    const seek = (t: number) => {
      if (!video || video.readyState < 2) return;
      seeking = true;
      applied = t;
      video.currentTime = t;
    };

    const onSeeked = () => {
      seeking = false;
    };

    const onLoaded = () => {
      video.pause();
      if (applied < 0) seek(NEUTRAL_T);
    };

    const loop = () => {
      current += (target - current) * EASE;
      if (!seeking && Math.abs(current - applied) > MIN_DELTA) seek(current);
      raf = requestAnimationFrame(loop);
    };

    // 空闲时眼睛轻轻换向，别像一张死图
    const idleLook = () => {
      if (reduce) return;
      idleStep = (idleStep + 1) % 2;
      target = idleStep ? NEUTRAL_T : POSES[0].t;
      if (idleStep === 0) idleTimer = window.setTimeout(idleLook, 2600);
    };

    const armIdle = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        target = NEUTRAL_T;
        idleTimer = window.setTimeout(idleLook, 2400);
      }, 2400);
    };

    const onPointer = (e: PointerEvent) => {
      if (!panel || hidden) return;
      const r = panel.getBoundingClientRect();
      if (e.clientY < r.top - 240 || e.clientY > r.bottom + 240) return;

      // 眼睛在画面里的位置（按素材量的：约在 46.8% / 34.5% 处）
      const eyeX = r.left + r.width * 0.468;
      const eyeY = r.top + r.height * 0.345;

      const gx = (e.clientX - eyeX) / (r.width * 0.5);
      const gy = (e.clientY - eyeY) / (r.height * 0.5);
      const len = Math.hypot(gx, gy);

      // 只看方向，不看远近：光标在画面任何角落都能把眼睛带过去
      if (len < DEAD_RADIUS) {
        target = NEUTRAL_T;
      } else {
        target = timeForGaze(gx / len, gy / len);
      }

      // 光斑跟着光标走，作为「我看得到你」的反馈
      panel.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      panel.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      panel.style.setProperty('--spot', '1');
      armIdle();
    };

    const onLeave = () => {
      target = NEUTRAL_T;
      panel.style.setProperty('--spot', '0');
    };

    const onVisibility = () => {
      hidden = document.hidden;
    };

    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('seeked', onSeeked);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    if (video.readyState >= 2) onLoaded();
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idleTimer);
      video.removeEventListener('loadeddata', onLoaded);
      video.removeEventListener('seeked', onSeeked);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      ref={panelRef}
      className={`gaze-panel relative h-full w-full ${className}`}
      style={{ '--mx': '50%', '--my': '40%', '--spot': '0' } as React.CSSProperties}
    >
      <video
        ref={videoRef}
        className="h-full w-full object-contain"
        src={src}
        poster={poster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
      />
      {/* 光标光斑：只在画面内部提亮一点，不改构图 */}
      <div className="gaze-spot pointer-events-none absolute inset-0" aria-hidden />
    </div>
  );
}