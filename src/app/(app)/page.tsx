import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { HomeScreen } from '@/features/home/components/home-screen'
import { prefetchDashboard } from '@/features/home/server'
import { SessionSavedNotice } from '@/features/practice/components/session-saved-notice'
import { parseSavedSeconds } from '@/lib/practice/format'
import { getQueryClient } from '@/lib/query/server'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pages.home')
  return { title: t('title'), description: t('description') }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[]; pending?: string | string[] }>
}) {
  const params = await searchParams
  const saved = parseSavedSeconds(params.saved)
  const queryClient = getQueryClient()
  prefetchDashboard(queryClient)

  return (
    <>
      {saved !== null ? <SessionSavedNotice seconds={saved} pending={params.pending === '1'} /> : null}
      <HydrationBoundary state={dehydrate(queryClient)}>
        <HomeScreen />
      </HydrationBoundary>
    </>
  )
}
