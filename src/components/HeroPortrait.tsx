import { useEffect, useRef } from 'react';
import { assetUrl } from '@/lib/asset';

/**
 * 首屏主视觉：高清人物（白描边贴纸感）悬浮在画面上，眼球 360° 跟随光标。
 *
 * 素材：hero-character-hq.webp（1395×1135，从高清海报里抠出的人物，带白描边）
 * 眼睛用离线合成好的三张图实时叠加：
 *   - plate-*.png  干净眼白（把原图虹膜补掉，保留睫毛/眼窝阴影）
 *   - iris-*.png   虹膜圆盘（含高光）
 *   - mask-*.png   眼白遮罩（羽化），保证虹膜不跑到眼皮外
 * 每帧只做两张小图 drawImage，所以任意方向都是连续位移，不会有换帧跳变。
 */

const IMG_W = 1395;
const IMG_H = 1135;

type EyeDef = {
  key: 'left' | 'right';
  /** 画布在素材里的位置 */
  box: { x: number; y: number; w: number; h: number };
  /** 虹膜回正时的圆心（相对画布左上角） */
  home: { x: number; y: number };
  /** 满偏位移（素材像素） */
  travel: { x: number; y: number };
};

const EYES: EyeDef[] = [
  // 画面左眼（人物右眼）
  { key: 'left', box: { x: 225, y: 413, w: 132, h: 116 }, home: { x: 80, y: 52 }, travel: { x: 9, y: 6.5 } },
  // 画面右眼（人物左眼）
  { key: 'right', box: { x: 365, y: 317, w: 142, h: 130 }, home: { x: 63, y: 66 }, travel: { x: 9, y: 6.5 } },
];

/** 两眼中心，作为光标方向的圆心 */
const FACE = {
  x: (EYES[0].box.x + EYES[0].home.x + EYES[1].box.x + EYES[1].home.x) / 2,
  y: (EYES[0].box.y + EYES[0].home.y + EYES[1].box.y + EYES[1].home.y) / 2,
};

const FOLLOW_TAU = 0.075;
const PULL_MIN = 260;
const PULL_RATIO = 0.36;

type Props = {
  src: string;
  className?: string;
};

type Layer = {
  def: EyeDef;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  plate: HTMLCanvasElement;
  iris: HTMLImageElement;
  mask: HTMLImageElement;
  size: number;
};

export default function HeroPortrait({ src, className = '' }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});

  useEffect(() => {
    const root = rootRef.current;
    const floatEl = floatRef.current;
    if (!root || !floatEl) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvases: Layer[] = [];

    let disposed = false;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    let gx = 0;
    let gy = 0;
    let tx = 0;
    let ty = 0;
    let pointerAt = 0;
    let idlePhase = 0;

    // 视差（人物轻微跟手）
    let px = 0;
    let py = 0;
    let ptx = 0;
    let pty = 0;

    const scratch = document.createElement('canvas');
    const sctx = scratch.getContext('2d');

    const loadImage = (url: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });

    const build = async () => {
      for (const def of EYES) {
        const el = canvasRefs.current[def.key];
        const ctx = el?.getContext('2d');
        if (!el || !ctx) continue;
        el.width = def.box.w;
        el.height = def.box.h;

        const base = '/assets/eyes3';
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
        canvases.push({ def, canvas: el, ctx, plate: pc, iris, mask, size: iris.width });
      }
    };

    void build().catch(() => {
      // 素材缺失时退化成静态人物，不影响页面
    });

    const drawEye = (L: Layer, dx: number, dy: number) => {
      const { def, ctx } = L;
      ctx.clearRect(0, 0, def.box.w, def.box.h);
      ctx.drawImage(L.plate, 0, 0, def.box.w, def.box.h);

      if (!sctx) return;
      if (scratch.width !== def.box.w || scratch.height !== def.box.h) {
        scratch.width = def.box.w;
        scratch.height = def.box.h;
      }
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, def.box.w, def.box.h);
      sctx.globalCompositeOperation = 'source-over';
      sctx.drawImage(L.iris, def.home.x - L.size / 2 + dx, def.home.y - L.size / 2 + dy, L.size, L.size);
      sctx.globalCompositeOperation = 'destination-in';
      sctx.drawImage(L.mask, 0, 0, def.box.w, def.box.h);
      sctx.globalCompositeOperation = 'source-over';

      ctx.drawImage(scratch, 0, 0, def.box.w, def.box.h);
    };

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!visible) return;

      if (!reduce && now - pointerAt > 2400) {
        idlePhase += dt;
        tx = Math.sin(idlePhase * 0.7) * 0.4;
        ty = Math.sin(idlePhase * 0.52 + 1.1) * 0.28;
        ptx = Math.sin(idlePhase * 0.34) * 0.5;
        pty = Math.sin(idlePhase * 0.41 + 0.6) * 0.5;
      }

      const k = 1 - Math.exp(-dt / FOLLOW_TAU);
      gx += (tx - gx) * k;
      gy += (ty - gy) * k;

      const kp = 1 - Math.exp(-dt / 0.5);
      px += (ptx - px) * kp;
      py += (pty - py) * kp;
      floatEl.style.setProperty('--px', `${(px * 9).toFixed(2)}px`);
      floatEl.style.setProperty('--py', `${(py * 7).toFixed(2)}px`);
      floatEl.style.setProperty('--pr', `${(px * 0.5).toFixed(3)}deg`);

      for (const L of canvases) {
        const shrink = L.def.key === 'left' ? 0.92 : 1;
        drawEye(L, gx * L.def.travel.x * shrink, gy * L.def.travel.y * shrink);
      }
    };

    const onPointer = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      if (!r.width) return;
      // 素材铺在容器里（contain，等比），求人物面部在屏幕上的位置
      const s = Math.min(r.width / IMG_W, r.height / IMG_H);
      const ox = (r.width - IMG_W * s) / 2;
      const oy = (r.height - IMG_H * s) / 2;
      const ax = r.left + ox + FACE.x * s;
      const ay = r.top + oy + FACE.y * s;

      const reach = Math.max(PULL_MIN, r.width * PULL_RATIO);
      let vx = (e.clientX - ax) / reach;
      let vy = (e.clientY - ay) / reach;
      const len = Math.hypot(vx, vy);
      if (len > 1) {
        vx /= len;
        vy /= len;
      }
      if (len < 0.05) {
        vx = 0;
        vy = 0;
      }
      tx = vx;
      ty = vy;
      pointerAt = performance.now();

      // 人物轻微视差，强化"悬浮"
      if (!reduce) {
        ptx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
        pty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((en) => en.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(root);

    const onVisibility = () => {
      if (document.hidden) visible = false;
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div ref={rootRef} className={`relative h-full w-full ${className}`}>
      <div
        ref={floatRef}
        className="hero-float relative mx-auto aspect-[1395/1135] h-full max-lg:h-auto max-lg:w-full"
      >
        <div className="hero-shadow absolute inset-0">
          <img
            src={src}
            alt="王子豪 — 视觉设计师"
            className="pointer-events-none h-full w-full select-none"
            draggable={false}
          />
        </div>
        {EYES.map((def) => (
          <canvas
            key={def.key}
            ref={(el) => {
              canvasRefs.current[def.key] = el;
            }}
            aria-hidden
            className="pointer-events-none absolute"
            style={{
              left: `${(def.box.x / IMG_W) * 100}%`,
              top: `${(def.box.y / IMG_H) * 100}%`,
              width: `${(def.box.w / IMG_W) * 100}%`,
              height: `${(def.box.h / IMG_H) * 100}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}