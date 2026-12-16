import Link from 'next/link'
import { CONTACT_EMAIL } from '@/lib/site'
import { ThemeToggle } from '@/components/theme/ThemeToggle'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-(--border) bg-(--bg)/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-display text-[22px] font-bold text-accent">
          Datiz
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          <Link href="/#try" className="hidden px-3 py-2 text-[13px] text-(--muted) hover:text-(--text) sm:inline">
            Try it
          </Link>
          <Link href="/login" className="px-3 py-2 text-[13px] text-(--muted) hover:text-(--text)">
            Sign in
          </Link>
          <Link
            href="/#early-access"
            className="rounded-full bg-(--accent) px-4 py-2 text-[13px] font-medium text-(--on-accent) hover:opacity-85"
          >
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
    <footer className="border-t border-(--border)">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-4 py-8 text-[13px] text-(--muted) sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span className="font-(family-name:--font-mono) text-(--accent)">Datiz</span>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/privacy" className="hover:text-(--text)">Privacy</Link>
          <Link href="/terms" className="hover:text-(--text)">Terms</Link>
          <Link href="/contact" className="hover:text-(--text)">Contact</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-(--text)">{CONTACT_EMAIL}</a>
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
        <h1 className="mb-2 font-(family-name:--font-display) text-[34px] leading-tight">{title}</h1>
        <p className="mb-10 font-(family-name:--font-mono) text-[12px] text-(--muted)">Last updated {updated}</p>
        <div className="legal space-y-5 text-[15px] leading-relaxed text-(--text)">{children}</div>
      </main>
      <SiteFooter />
    </div>
  )
}
