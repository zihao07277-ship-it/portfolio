import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Phone } from 'lucide-react';
import RegistrationMarks from '@/components/RegistrationMarks';
import { CONTACT_COPY, CONTACTS, PROFILE } from '@/data/profile';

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
      className="relative flex min-h-[100svh] scroll-mt-[72px] flex-col justify-between overflow-hidden border-t border-border pt-[72px]"
    >
      <div className="grid-plate absolute inset-0 opacity-30" />
      <div className="vignette absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-[1700px] flex-1 items-center px-6 py-24 lg:px-10 lg:py-28">
        <RegistrationMarks className="hidden lg:block" />

        <div className="grid w-full gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <span className="ds-display text-[clamp(22px,1.8vw,28px)] leading-none text-foreground/35">
                03
              </span>
              <span className="h-5 w-px bg-border" />
              <span className="ds-label text-muted-foreground">CONTACT / 联系方式</span>
            </div>

            <h2 className="ds-display mt-9 text-[clamp(44px,6.4vw,116px)] leading-[0.92] text-foreground">
              LET&apos;S TALK
            </h2>

            <p className="mt-8 max-w-[560px] text-[clamp(18px,1.5vw,23px)] leading-[1.6] tracking-[-0.01em] text-foreground/80">
              {CONTACT_COPY.lead}
              <span className="text-primary">{CONTACT_COPY.title}</span>
            </p>

            <p className="mt-5 max-w-[480px] text-[13px] leading-[2] text-muted-foreground">
              {CONTACT_COPY.desc}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${CONTACTS[0].value}`}
                className="group inline-flex items-center gap-2.5 bg-foreground px-8 py-4 text-[13px] tracking-[0.05em] text-background transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Phone className="h-3.5 w-3.5" />
                拨打电话
              </a>
              <button
                type="button"
                onClick={() => copyWechat(CONTACTS[1].value)}
                className="group relative inline-flex items-center gap-2.5 border border-border px-8 py-4 text-[13px] tracking-[0.05em] text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <span className="beam" aria-hidden />
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '微信号已复制' : '复制微信号'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 lg:self-end">
            <div className="flex items-center justify-between">
              <p className="ds-label text-muted-foreground/70">REACH ME / 联系信息</p>
              <p className="ds-label text-muted-foreground/40">{PROFILE.city}</p>
            </div>

            <div className="mt-5 border-t border-border">
              {CONTACTS.map((item) => (
                <div
                  key={item.label}
                  className="group flex items-center justify-between gap-6 border-b border-border py-4"
                >
                  <span className="ds-label text-muted-foreground/75">{item.label}</span>
                  <span className="flex items-center gap-2 text-[14px] tracking-[0.02em] text-foreground/85 transition-colors group-hover:text-primary">
                    {item.value}
                    {item.href ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <footer className="relative border-t border-border/60">
        <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-2 px-6 py-6 text-[11px] tracking-[0.1em] text-muted-foreground lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <span>© 2026 {PROFILE.name} · 个人作品集（占位版本）</span>
          <span>React + Vite · 内容与作品持续补充中</span>
        </div>
      </footer>
    </section>
  );
}
