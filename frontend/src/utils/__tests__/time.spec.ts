import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withMinDuration } from '@/utils/time'

describe('withMinDuration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits at least the minimum duration for fast work', async () => {
    let settled = false
    const promise = withMinDuration(async () => 'done', 300).then((value) => {
      settled = true
      return value
    })

    await vi.advanceTimersByTimeAsync(299)
    expect(settled).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toBe(true)
    await expect(promise).resolves.toBe('done')
  })

  it('does not add extra delay when the work is slow', async () => {
    const start = Date.now()
    const promise = withMinDuration(async () => {
      await vi.advanceTimersByTimeAsync(1000)
      return 'done'
    }, 300)

    await expect(promise).resolves.toBe('done')
    expect(Date.now() - start).toBeGreaterThanOrEqual(1000)
  })

  it('still waits the minimum duration when the work rejects', async () => {
    let settled = false
    let rejection: unknown
    const promise = withMinDuration(async () => {
      throw new Error('boom')
    }, 300)
    promise.catch((err: unknown) => {
      settled = true
      rejection = err
    })

    await vi.advanceTimersByTimeAsync(299)
    expect(settled).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toBe(true)
    expect(rejection).toBeInstanceOf(Error)
  })
})
