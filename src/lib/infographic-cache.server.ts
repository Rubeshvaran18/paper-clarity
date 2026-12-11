// Best-effort single-flight protection within one server instance. Durable saved
// visuals are still read with the caller's authenticated client on every run.
const pending = new Map<string, Promise<unknown>>();

export async function reuseInfographicRequest<T>(userId: string, paperId: string, generate: () => Promise<T>): Promise<T> {
  const key = `${userId}:${paperId}`;
  const existing = pending.get(key);
  if (existing) return existing as Promise<T>;
  const task = Promise.resolve().then(generate);
  pending.set(key, task);
  try {
    return await task;
  } finally {
    if (pending.get(key) === task) pending.delete(key);
  }
}