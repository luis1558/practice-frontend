import { redirect } from 'next/navigation'
import { preconnect } from 'react-dom'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/layout/app-shell'
import { OfflineProvider } from '@/features/offline/context'
import { originOf } from '@/lib/api/origin'
import { getPublicEnv } from '@/lib/env'
import { isOnboardingComplete } from '@/lib/onboarding/status'
import { createClient } from '@/lib/supabase/server'

/**
 * Defence in depth: `proxy.ts` already redirects anonymous users, but private pages never rely on it alone.
 * `getClaims()` verifies the JWT signature locally (JWKS), unlike `getSession()` which only reads the cookie.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  // Open the connection to the API while the shell loads: the first browser request (and every write) needs it.
  const apiOrigin = originOf(getPublicEnv().NEXT_PUBLIC_API_URL)
  if (apiOrigin) preconnect(apiOrigin, { crossOrigin: 'anonymous' })

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/login')
  // The account the offline data on this device is scoped to: the `sub` of the signature-verified JWT.
  const userId = data.claims.sub
  if (!userId) redirect('/login')
  // UX guard only (the column is user-writable): users who have not finished onboarding go to the wizard.
  if (!(await isOnboardingComplete(supabase))) redirect('/onboarding')

  return (
    <OfflineProvider userId={userId}>
      <AppShell>{children}</AppShell>
    </OfflineProvider>
  )
}
