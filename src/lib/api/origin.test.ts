import { describe, expect, it } from 'vitest'
import { originOf } from './origin'

describe('originOf', () => {
  it('keeps only the origin, for <link rel="preconnect">', () => {
    expect(originOf('https://api.example.com/v1/')).toBe('https://api.example.com')
    expect(originOf('http://localhost:8000')).toBe('http://localhost:8000')
  })

  it('returns undefined for something that is not a URL instead of throwing in the layout', () => {
    expect(originOf('not a url')).toBeUndefined()
    expect(originOf(undefined)).toBeUndefined()
  })
})
