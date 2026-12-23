import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'

/** Page frame for the password pages, matching sign in and sign up. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <main className="w-full max-w-[400px]">
        <Link href="/" aria-label="Datiz home" className="mb-8 inline-flex min-h-12 items-center">
          <Logo />
        </Link>
        {children}
      </main>
    </div>
  )
}
