export async function withMinDuration<T>(fn: () => Promise<T>, minMs = 300): Promise<T> {
  const start = Date.now()
  try {
    return await fn()
  } finally {
    const elapsed = Date.now() - start
    if (elapsed < minMs) {
      await new Promise((r) => setTimeout(r, minMs - elapsed))
    }
  }
}
