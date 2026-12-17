import { dehydrate } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { queryKeys } from '@/lib/query/keys'
import { makeQueryClient } from '@/lib/query/client'
import { prefetchDashboard } from './server'

const api = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('@/lib/api/server', () => ({ createServerApiClient: async () => api }))

const payload = {
  display_name: 'Ana',
  timezone: 'America/Mexico_City',
  today: '2026-12-04',
  today_seconds: 0,
  today_sessions: 0,
  goal_seconds: null,
  week_start: '2026-11-30',
  week_seconds: 0,
  streak: {
    current: 0,
    longest: 0,
    longest_end: null,
    last_practice_date: null,
    status: 'none',
    practiced_today: false,
  },
  days: ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((date) => ({
    date,
    sessions_count: 0,
    total_seconds: 0,
    counts_for_streak: false,
    sessions: [],
  })),
  recent: [],
  heatmap: { start: '2026-09-14', end: '2026-12-04', cells: [] },
  has_sessions: false,
}

beforeEach(() => {
  api.get.mockReset()
})

describe('prefetchDashboard', () => {
  it('starts the request without blocking the render and streams it as a pending query', async () => {
    api.get.mockReturnValue(new Promise(() => {})) // the API has not answered yet
    const queryClient = makeQueryClient()
    prefetchDashboard(queryClient) // returns synchronously: the page shell is not held back
    const [query] = dehydrate(queryClient).queries
    expect(query?.queryKey).toEqual(queryKeys.dashboard)
    expect(query?.state.status).toBe('pending')
    await vi.waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/v1/dashboard', expect.objectContaining({ signal: expect.anything() })),
    )
  })

  it('hydrates the same validated shape the client fetch produces', async () => {
    api.get.mockResolvedValue(payload)
    const queryClient = makeQueryClient()
    prefetchDashboard(queryClient)
    await vi.waitFor(() => expect(queryClient.getQueryState(queryKeys.dashboard)?.status).toBe('success'))
    const data = queryClient.getQueryData<{ displayName: string; hasSessions: boolean }>(queryKeys.dashboard)
    expect(data).toMatchObject({ displayName: 'Ana', hasSessions: false })
  })

  it('never leaks a failure into the page: a failed prefetch is left for the client to retry', async () => {
    api.get.mockRejectedValue(new Error('boom'))
    const queryClient = makeQueryClient()
    expect(() => prefetchDashboard(queryClient)).not.toThrow()
    await vi.waitFor(() => expect(queryClient.getQueryState(queryKeys.dashboard)?.status).toBe('error'))
    expect(api.get).toHaveBeenCalledTimes(1) // no server-side retries holding the stream open
    expect(dehydrate(queryClient).queries).toEqual([]) // errors are not shipped to the browser
  })
})
