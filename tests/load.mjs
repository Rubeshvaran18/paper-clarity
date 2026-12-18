const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173";
const requests = Number(process.env.LOAD_REQUESTS || 100);
const concurrency = Number(process.env.LOAD_CONCURRENCY || 10);

let completed = 0;
let failures = 0;
const started = performance.now();

async function runWorker() {
  while (true) {
    const index = completed++;
    if (index >= requests) return;

    try {
      const response = await fetch(`${baseUrl}/login`);
      if (!response.ok) failures++;
      await response.arrayBuffer();
    } catch {
      failures++;
    }
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, requests) }, () => runWorker()));
const durationMs = Math.round(performance.now() - started);

if (failures) {
  throw new Error(`Load test failed: ${failures}/${requests} requests failed`);
}

console.log(`Load test passed: ${requests} requests, 0 failures, ${durationMs}ms`);
