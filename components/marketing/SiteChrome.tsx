import Link from 'next/link'
import { CONTACT_EMAIL } from '@/lib/site'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-(--color-border) bg-[rgba(28,28,28,0.92)] backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-(family-name:--font-mono) text-[16px] font-medium tracking-[0.06em] text-(--color-gold)">
          Datiz
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          <Link href="/#try" className="hidden px-3 py-2 text-[13px] text-(--color-text-muted) hover:text-(--color-text) sm:inline">
            Try it
          </Link>
          <Link href="/login" className="px-3 py-2 text-[13px] text-(--color-text-muted) hover:text-(--color-text)">
            Sign in
          </Link>
          <Link
            href="/#early-access"
            className="rounded-(--radius-card) bg-(--color-gold) px-4 py-2 text-[13px] font-medium text-(--color-bg) hover:opacity-85"
          >
            Early access
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-(--color-border)">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-4 py-8 text-[13px] text-(--color-text-muted) sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span className="font-(family-name:--font-mono) text-(--color-gold)">Datiz</span>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/privacy" className="hover:text-(--color-text)">Privacy</Link>
          <Link href="/terms" className="hover:text-(--color-text)">Terms</Link>
          <Link href="/contact" className="hover:text-(--color-text)">Contact</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-(--color-text)">{CONTACT_EMAIL}</a>
        </nav>
        <span>© {new Date().getFullYear()} Datiz</span>
      </div>
    </footer>
  )
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-[720px] px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="mb-2 font-(family-name:--font-serif) text-[34px] leading-tight">{title}</h1>
        <p className="mb-10 font-(family-name:--font-mono) text-[12px] text-(--color-text-muted)">Last updated {updated}</p>
        <div className="legal space-y-5 text-[15px] leading-relaxed text-(--color-text-accent)">{children}</div>
      </main>
      <SiteFooter />
    </div>
  )
}
