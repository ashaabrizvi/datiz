import Link from 'next/link'
import { HeaderNav } from './HeaderNav'
import { Logo } from '@/components/brand/Logo'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" aria-label="Datiz home" className="inline-flex min-h-12 items-center">
          <Logo size={28} />
        </Link>
        <HeaderNav />
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-8 text-[14px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link href="/" aria-label="Datiz home" className="inline-flex min-h-12 items-center self-start sm:self-auto">
          <Logo size={24} />
        </Link>
        {/* The contact email returns once the domain is owned. See docs/DECISIONS.md. */}
        <nav aria-label="Footer" className="flex flex-wrap gap-x-2">
          <Link href="/past" className="inline-flex min-h-12 items-center px-2 hover:text-text">Past puzzles</Link>
          <Link href="/privacy" className="inline-flex min-h-12 items-center px-2 hover:text-text">Privacy</Link>
          <Link href="/terms" className="inline-flex min-h-12 items-center px-2 hover:text-text">Terms</Link>
          <Link href="/contact" className="inline-flex min-h-12 items-center px-2 hover:text-text">Contact</Link>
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
        <h1 className="mb-2 font-display text-[34px] leading-tight font-semibold text-text">{title}</h1>
        <p className="mb-10 text-[14px] text-muted">Last updated {updated}</p>
        <div className="legal space-y-5 text-[16px] leading-relaxed text-text">{children}</div>
      </main>
      <SiteFooter />
    </div>
  )
}
