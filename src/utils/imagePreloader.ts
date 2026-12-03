const preloadedUrls = new Set<string>();

function preloadSingle(url: string): Promise<void> {
  return new Promise((resolve) => {
    if (!url || preloadedUrls.has(url)) {
      resolve();
      return;
    }
    preloadedUrls.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

export function warmImageCache(urls: string[], concurrency = 6): void {
  const queue = Array.from(new Set(urls.filter((u) => Boolean(u && !preloadedUrls.has(u)))));
  if (queue.length === 0) return;

  let index = 0;
  const runWorker = async () => {
    while (index < queue.length) {
      const current = queue[index++];
      if (current) {
        await preloadSingle(current);
      }
    }
  };

  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, () => runWorker());
  void Promise.all(workers);
}
