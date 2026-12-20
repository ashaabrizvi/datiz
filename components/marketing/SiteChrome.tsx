import Link from 'next/link'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { buttonClass } from '@/components/ui/Button'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" className="inline-flex min-h-12 items-center font-display text-[22px] font-bold text-accent">
          Datiz
        </Link>
        <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
          <Link href="/today" className="hidden min-h-12 items-center px-3 text-[15px] text-muted hover:text-text sm:inline-flex">
            Today&apos;s puzzle
          </Link>
          <Link href="/login" className="inline-flex min-h-12 items-center px-2 text-[15px] text-muted hover:text-text sm:px-3">
            Sign in
          </Link>
          <Link href="/#early-access" className={buttonClass({ variant: 'outline', size: 'sm' })}>
            Early access
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-8 text-[14px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span className="font-display text-[17px] font-bold text-text">Datiz</span>
        {/* The contact email returns once the domain is owned. See docs/DECISIONS.md. */}
        <nav aria-label="Footer" className="flex flex-wrap gap-x-2">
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
