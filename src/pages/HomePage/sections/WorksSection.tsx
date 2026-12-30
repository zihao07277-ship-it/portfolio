import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { MousePointer2, MoveDown } from 'lucide-react';
import PageSection from '@/components/PageSection';
import Reveal from '@/components/Reveal';

// three.js 单独分包，滑到作品板块再加载，手机首屏更轻
const FolderScene = lazy(() => import('@/components/FolderScene'));

function LazyFolderScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          setReady(true);
          io.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ready]);

  return (
    <div ref={ref} className="h-full w-full">
      {ready ? (
        <Suspense fallback={null}>
          <FolderScene />
        </Suspense>
      ) : null}
    </div>
  );
}

const META = [
  { label: '项目 / PROJECT', value: 'AiMoYu · 设计作品集档案袋' },
  { label: '角色 / ROLE', value: '视觉设计 · 3D 呈现' },
  { label: '年份 / YEAR', value: '2026' },
];

const TAGS = ['电商设计', 'IP 设计', 'AIGC 设计', '档案袋视觉', 'Three.js'];

export default function WorksSection() {
  return (
    <PageSection id="work" className="panel-rise relative -mt-6 overflow-hidden">
      <span aria-hidden className="giant-word block text-center text-[clamp(72px,12.6vw,196px)]">
        WORKS
      </span>

      <div className="relative -mt-[0.18em]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4">
              <span className="ds-label text-primary/80">01</span>
              <span className="h-3 w-px bg-border" />
              <span className="ds-label text-muted-foreground/60">SELECTED WORKS / 精选作品</span>
            </div>
            <h2 className="mt-5 max-w-[820px] text-[clamp(28px,3.1vw,50px)] leading-[1.2] tracking-[-0.02em] text-foreground">
              打开我的档案袋，
              <br />
              <span className="text-foreground/40">里面装着做过的每一类设计。</span>
            </h2>
          </div>
          <p className="max-w-[320px] text-[12.5px] leading-[1.95] text-muted-foreground">
            一只牛皮纸档案袋，当作整个作品集的封装。它可以翻过来，把封口打开。
          </p>
        </div>

        {/* 3D 展台 */}
        <Reveal>
          <div className="relative mt-8 lg:mt-10">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(58%_52%_at_50%_44%,rgba(255,197,124,0.13),transparent_72%)]"
            />
            <div className="relative mx-auto h-[clamp(360px,52vh,720px)] w-full max-w-[1240px] sm:h-[clamp(420px,58vh,720px)]">
              <LazyFolderScene />

              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between">
                <span className="ds-label text-muted-foreground/45">OBJECT 001 / 档案袋</span>
                <span className="ds-label hidden text-muted-foreground/45 sm:block">
                  WEBGL · 60FPS
                </span>
              </div>
            </div>

            {/* 操作提示：手机上放到展台下方，避免压住袋子 */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:gap-x-6">
              <span className="flex items-center gap-2 text-[11.5px] tracking-[0.04em] text-muted-foreground/70">
                <MousePointer2 className="h-3.5 w-3.5" />
                <span className="hidden [@media(hover:hover)]:inline">悬停放大 · 点击翻面</span>
                <span className="[@media(hover:hover)]:hidden">点白色标签翻面</span>
              </span>
              <span className="flex items-center gap-2 text-[11.5px] tracking-[0.04em] text-muted-foreground/70">
                <MoveDown className="h-3.5 w-3.5" />
                <span className="hidden [@media(hover:hover)]:inline">滑动切换正反面</span>
                <span className="[@media(hover:hover)]:hidden">按住拖动旋转查看</span>
              </span>
              <span className="[@media(hover:hover)]:hidden text-[11.5px] tracking-[0.04em] text-primary/70">
                背面点击：解开封口线 · 点纸页回正面
              </span>
              <span className="hidden [@media(hover:hover)]:inline text-[11.5px] tracking-[0.04em] text-primary/70">
                背面点击：晃动 + 解开封口线
              </span>
            </div>
          </div>
        </Reveal>

        {/* 信息条 */}
        <div className="mt-4 grid gap-5 border-t border-border/60 pt-6 sm:grid-cols-3">
          {META.map((m) => (
            <div key={m.label}>
              <p className="ds-label text-muted-foreground/45">{m.label}</p>
              <p className="mt-2 text-[13px] leading-[1.6] text-foreground/85">{m.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {TAGS.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border/70 px-3.5 py-1.5 text-[11px] tracking-[0.06em] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </PageSection>
  );
}