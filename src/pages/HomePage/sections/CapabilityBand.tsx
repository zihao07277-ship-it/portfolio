import Marquee from '@/components/Marquee';

const CAPABILITIES = [
  '品牌视觉',
  '大促主视觉',
  '展会物料',
  'IP 系列视觉',
  'AIGC 工作流',
  '交付 SOP',
  '跨部门协同',
  '数据复盘',
];

/** 版块之间的能力跑马灯：一条缓慢横移的大字带 */
export default function CapabilityBand() {
  return (
    <section className="relative border-t border-border/70">
      <div className="mx-auto flex w-full max-w-[1700px] items-center gap-8 px-6 py-9 lg:px-10">
        <p className="ds-label shrink-0 text-muted-foreground/55">CAPABILITIES</p>
        <Marquee className="marquee-fade min-w-0 flex-1" items={CAPABILITIES} />
      </div>
    </section>
  );
}
