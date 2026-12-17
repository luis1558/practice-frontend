import { cache } from 'react'
import { makeQueryClient } from './client'

/** One QueryClient per server request, shared by every Server Component of that request. */
export const getQueryClient = cache(makeQueryClient)
