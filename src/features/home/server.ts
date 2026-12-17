import type { QueryClient } from '@tanstack/react-query'
import { createServerApiClient } from '@/lib/api/server'
import { queryKeys } from '@/lib/query/keys'
import { dashboardSchema } from './schema'

/**
 * Starts `GET /v1/dashboard` on the server WITHOUT awaiting it, so Home no longer waits for hydration, the
 * browser token and a second round trip before it can fetch. The pending query is streamed to the client
 * (see `makeQueryClient`) and the shell is never blocked by a slow or cold API. A failed prefetch is not
 * shipped: the client then fetches as before.
 */
export function prefetchDashboard(queryClient: QueryClient): void {
  void queryClient.prefetchQuery({
    queryKey: queryKeys.dashboard,
    // No retries on the server: they would keep the streamed response open; the client retries instead.
    retry: false,
    queryFn: async ({ signal }) => {
      const api = await createServerApiClient()
      return dashboardSchema.parse(await api.get<unknown>('/v1/dashboard', { signal }))
    },
  })
}
