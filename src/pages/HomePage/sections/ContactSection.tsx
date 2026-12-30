import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Phone } from 'lucide-react';
import { CLOSING, CONTACTS, PROFILE } from '@/data/profile';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const copyWechat = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="panel-rise relative -mt-10 flex min-h-[100svh] scroll-mt-[64px] flex-col justify-between overflow-hidden border-t border-border bg-background pt-16 lg:scroll-mt-[72px]"
    >
      <div className="grid-plate absolute inset-0 opacity-25" />
      <div className="vignette absolute inset-0" />
      <div className="pointer-events-none absolute -top-[18%] left-1/2 h-[46vw] w-[46vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(79,125,243,0.16)_0%,transparent_66%)] blur-[8px]" />

      <div className="relative mx-auto flex w-full max-w-[1700px] flex-1 items-center px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
        <div className="grid w-full gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <span className="ds-label text-primary/80">03</span>
              <span className="h-3 w-px bg-border" />
              <span className="ds-label text-muted-foreground/60">{CLOSING.eyebrow}</span>
            </div>

            <h2 className="ds-display metal mt-8 text-[clamp(44px,6.6vw,116px)] leading-[0.9]">
              {CLOSING.titleEnTop}
              <br />
              <span className="text-[0.56em]">{CLOSING.titleEnBottom}</span>
            </h2>

            <p className="mt-8 max-w-[560px] text-[clamp(17px,1.4vw,22px)] leading-[1.6] tracking-[-0.01em] text-foreground/85">
              {CLOSING.lead}
            </p>

            <p className="mt-4 max-w-[560px] text-[13px] leading-[2] text-muted-foreground">
              {CLOSING.desc}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${CONTACTS[0].value}`}
                className="pill-gradient group inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-[13px] font-medium tracking-[0.05em] text-white transition-transform duration-300 hover:-translate-y-0.5"
              >
                <Phone className="h-3.5 w-3.5" />
                拨打电话
              </a>
              <button
                type="button"
                onClick={() => copyWechat(CONTACTS[1].value)}
                className="group relative inline-flex items-center gap-2.5 rounded-full border border-border px-8 py-4 text-[13px] tracking-[0.05em] text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <span className="beam rounded-full" aria-hidden />
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '微信号已复制' : '复制微信号'}
              </button>
            </div>

            <p className="ds-label mt-10 text-muted-foreground/40">{CLOSING.sign}</p>
          </div>

          <div className="lg:col-span-5 lg:self-end">
            <div className="flex items-center justify-between">
              <p className="ds-label text-muted-foreground/70">REACH ME / 联系信息</p>
              <p className="ds-label text-muted-foreground/40">{PROFILE.city}</p>
            </div>

            <div className="mt-5 border-t border-border">
              {CONTACTS.map((item) => {
                const rowClass =
                  'group flex items-center justify-between gap-4 border-b border-border py-4';
                const valueClass =
                  'flex min-w-0 items-center justify-end gap-2 text-right text-[13px] leading-snug tracking-[0.02em] text-foreground/85 transition-colors group-hover:text-primary sm:text-[14px]';
                const value = (
                  <>
                    {item.value}
                    {item.href ? <ArrowUpRight className="h-3.5 w-3.5 shrink-0" /> : null}
                  </>
                );
                return item.href ? (
                  <a key={item.label} href={item.href} className={rowClass}>
                    <span className="ds-label shrink-0 text-muted-foreground/75">{item.label}</span>
                    <span className={valueClass}>{value}</span>
                  </a>
                ) : (
                  <div key={item.label} className={rowClass}>
                    <span className="ds-label shrink-0 text-muted-foreground/75">{item.label}</span>
                    <span className={valueClass}>{value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <footer className="relative border-t border-border/60 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-2 px-5 py-6 text-[11px] tracking-[0.1em] text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <span>© 2026 {PROFILE.name} · 个人作品集</span>
          <span>React + Vite · 作品图持续补充中</span>
        </div>
      </footer>
    </section>
  );
}