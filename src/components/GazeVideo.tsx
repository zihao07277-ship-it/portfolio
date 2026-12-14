import { useEffect, useRef } from 'react';
import { assetUrl } from '@/lib/asset';

/**
 * 首屏主视觉：人物眼球跟随光标做 360° 自由转动。
 *
 * 做法：视频只当「定格底图」（暂停在一帧，不自动播放、不出声），
 * 眼睛部分用离线合成好的三张图叠加实时渲染：
 *   - plate-*.png  干净眼白（把素材里所有帧的虹膜抹掉）
 *   - iris-*.png   虹膜圆盘
 *   - mask-*.png   眼白形状遮罩（羽化），保证虹膜不会跑到眼皮外面
 * 滚动时只做 2 次小图 drawImage，所以任何方向都是连续的、不会卡顿换帧。
 */

const VIDEO_W = 1280;
const VIDEO_H = 720;

type EyeDef = {
  key: 'right' | 'left';
  box: { x: number; y: number; w: number; h: number };
  /** 虹膜在这张 iris-*.png 里的圆心（素材像素） */
  iris: { cx: number; cy: number; r: number };
  /** 眼白中心：视线回正时虹膜停在这里 */
  home: { x: number; y: number };
  /** 满偏时的位移上限（素材像素） */
  travel: { x: number; y: number };
};

// 坐标都是在 1280×720 素材里的像素值，由离线脚本量出来
const EYES: EyeDef[] = [
  {
    key: 'right',
    box: { x: 560, y: 180, w: 120, h: 110 },
    iris: { cx: 53.35, cy: 66.4, r: 15.25 },
    home: { x: 58, y: 61 },
    travel: { x: 8.5, y: 5.5 },
  },
  {
    key: 'left',
    box: { x: 460, y: 250, w: 120, h: 110 },
    iris: { cx: 68.56, cy: 52.69, r: 15 },
    home: { x: 69, y: 48 },
    travel: { x: 10, y: 6 },
  },
];

/** 两只眼睛在素材坐标里的共同锚点（光标方向的圆心） */
const ANCHOR = {
  x: (560 + 53.35 + 460 + 68.56) / 2,
  y: (180 + 66.4 + 250 + 52.69) / 2,
};

/** 跟随的时间常数（秒），越小越跟手，越大越绵 */
const FOLLOW_TAU = 0.085;
/** 光标离眼球多远算「满偏」 */
const PULL_MIN = 240;
const PULL_RATIO = 0.34;

type Props = {
  src: string;
  poster: string;
  className?: string;
};

type Layers = {
  def: EyeDef;
  plate: HTMLCanvasElement; // 已带遮罩
  iris: HTMLImageElement;
  mask: HTMLImageElement;
  size: number; // 虹膜图边长（素材像素）
};

export default function GazeVideo({ src, poster, className = '' }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    if (!video || !panel || !canvas) return;

    // 网页端彻底安静：静音、音量归零、永不自动播放
    video.muted = true;
    video.volume = 0;
    video.autoplay = false;
    video.pause();

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let layers: Layers[] = [];
    let disposed = false;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    // 画面在容器里的实际位置（桌面铺满 cover / 窄屏 contain）
    const fit = { scale: 1, ox: 0, oy: 0, w: 0, h: 0 };

    // 当前 / 目标视线（单位圆内的向量）
    let gx = 0;
    let gy = 0;
    let tx = 0;
    let ty = 0;

    let pointerAt = 0;
    let idlePhase = 0;
    const scratch = document.createElement('canvas');
    const sctx = scratch.getContext('2d');

    const layout = () => {
      const r = panel.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      canvas.style.width = `${r.width}px`;
      canvas.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 桌面端铺满整屏（cover），窄屏保持 16:9 完整画面（contain）
      const cover = window.matchMedia('(min-width: 1024px)').matches;
      video.style.objectFit = cover ? 'cover' : 'contain';
      const scale = cover
        ? Math.max(r.width / VIDEO_W, r.height / VIDEO_H)
        : Math.min(r.width / VIDEO_W, r.height / VIDEO_H);
      fit.scale = scale;
      fit.w = r.width;
      fit.h = r.height;
      fit.ox = (r.width - VIDEO_W * scale) / 2;
      fit.oy = (r.height - VIDEO_H * scale) / 2;
    };

    const loadImage = (url: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });

    const build = async () => {
      const built: Layers[] = [];
      for (const def of EYES) {
        const base = `/assets/eyes`;
        const [plate, iris, mask] = await Promise.all([
          loadImage(assetUrl(`${base}/plate-${def.key}.png`)),
          loadImage(assetUrl(`${base}/iris-${def.key}.png`)),
          loadImage(assetUrl(`${base}/mask-${def.key}.png`)),
        ]);
        if (disposed) return;

        const pc = document.createElement('canvas');
        pc.width = def.box.w;
        pc.height = def.box.h;
        const pctx = pc.getContext('2d');
        if (pctx) {
          pctx.drawImage(plate, 0, 0, def.box.w, def.box.h);
          pctx.globalCompositeOperation = 'destination-in';
          pctx.drawImage(mask, 0, 0, def.box.w, def.box.h);
        }
        built.push({ def, plate: pc, iris, mask, size: iris.width });
      }
      layers = built;
      layout();
    };

    void build().catch(() => {
      // 素材缺失时退化成静态主视觉，不阻塞页面
      layers = [];
    });

    const drawEye = (L: Layers, dx: number, dy: number) => {
      const { def } = L;
      const s = fit.scale;
      const ex = fit.ox + def.box.x * s;
      const ey = fit.oy + def.box.y * s;
      const ew = def.box.w * s;
      const eh = def.box.h * s;

      // 1. 干净眼白
      ctx.drawImage(L.plate, ex, ey, ew, eh);

      // 2. 虹膜（按遮罩裁到眼白形状内）
      if (scratch.width !== def.box.w || scratch.height !== def.box.h) {
        scratch.width = def.box.w;
        scratch.height = def.box.h;
      }
      if (!sctx) return;
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, def.box.w, def.box.h);
      sctx.globalCompositeOperation = 'source-over';
      sctx.drawImage(
        L.iris,
        def.home.x - L.size / 2 + dx,
        def.home.y - L.size / 2 + dy,
        L.size,
        L.size,
      );
      sctx.globalCompositeOperation = 'destination-in';
      sctx.drawImage(L.mask, 0, 0, def.box.w, def.box.h);
      sctx.globalCompositeOperation = 'source-over';

      ctx.drawImage(scratch, ex, ey, ew, eh);
    };

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!visible) return;

      // 空闲时眼睛自己轻轻扫视，别像死图
      if (!reduce && now - pointerAt > 2200) {
        idlePhase += dt;
        tx = Math.sin(idlePhase * 0.72) * 0.42;
        ty = Math.sin(idlePhase * 0.53 + 1.1) * 0.3;
      }

      const k = 1 - Math.exp(-dt / FOLLOW_TAU);
      gx += (tx - gx) * k;
      gy += (ty - gy) * k;

      ctx.clearRect(0, 0, fit.w, fit.h);
      if (!layers.length) return;
      for (const L of layers) {
        // 两只眼睛共用同一视线方向；远处的眼睛幅度略小，更像真实透视
        const shrink = L.def.key === 'left' ? 0.94 : 1;
        drawEye(L, gx * L.def.travel.x * shrink, gy * L.def.travel.y * shrink);
      }
    };

    const onPointer = (e: PointerEvent) => {
      const r = panel.getBoundingClientRect();
      if (!r.width) return;
      const scale = fit.scale || Math.min(r.width / VIDEO_W, r.height / VIDEO_H);
      const ax = r.left + fit.ox + ANCHOR.x * scale;
      const ay = r.top + fit.oy + ANCHOR.y * scale;

      const reach = Math.max(PULL_MIN, r.width * PULL_RATIO);
      let vx = (e.clientX - ax) / reach;
      let vy = (e.clientY - ay) / reach;
      const len = Math.hypot(vx, vy);
      if (len > 1) {
        vx /= len;
        vy /= len;
      }
      // 光标正好压在眼睛上时不抖
      if (len < 0.06) {
        vx = 0;
        vy = 0;
      }
      tx = vx;
      ty = vy;
      pointerAt = performance.now();

      panel.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      panel.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      panel.style.setProperty('--spot', '1');
    };

    const onLeave = () => {
      panel.style.setProperty('--spot', '0');
    };

    const ro = new ResizeObserver(() => layout());
    ro.observe(panel);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((en) => en.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(panel);

    const onVisibility = () => {
      if (document.hidden) visible = false;
    };

    const onLoaded = () => {
      video.pause();
      // 定格一帧当底图；眼睛部分完全由 canvas 接管
      if (video.readyState >= 2) {
        video.currentTime = 0.05;
      }
    };

    video.addEventListener('loadeddata', onLoaded);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    layout();
    if (video.readyState >= 2) onLoaded();
    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      video.removeEventListener('loadeddata', onLoaded);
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
        className="h-full w-full object-cover"
        src={src}
        poster={poster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden />
      {/* 光标光斑：只在画面内部提亮一点，不改构图 */}
      <div className="gaze-spot pointer-events-none absolute inset-0" aria-hidden />
    </div>
  );
}