import PageSection from '@/components/PageSection';

/** 人物简介：先留出一屏位置，内容后续再填 */
export default function AboutSection() {
  return (
    <PageSection
      id="about"
      className="panel-rise relative -mt-6 flex min-h-[88svh] flex-col justify-center overflow-hidden lg:min-h-[100svh] lg:justify-start"
    >
      <span aria-hidden className="giant-word block text-center text-[clamp(64px,11.4vw,178px)]">
        ABOUT
      </span>

      <div className="relative -mt-[0.16em]">
        <div className="flex items-center gap-4">
          <span className="ds-label text-primary/80">02</span>
          <span className="h-3 w-px bg-border" />
          <span className="ds-label text-muted-foreground/60">ABOUT ME / 个人简介</span>
        </div>
      </div>
    </PageSection>
  );
}