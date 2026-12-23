'use client'
import { useSignOut } from '@/components/nav/useSignOut'
import { Button } from '@/components/ui/Button'

export function SignOutButton() {
  const { signOut, signingOut } = useSignOut()
  return (
    <Button type="button" variant="outline" onClick={signOut} disabled={signingOut}>
      {signingOut ? 'Signing out' : 'Sign out'}
    </Button>
  )
}
