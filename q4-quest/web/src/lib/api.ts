// All paths are relative so the app works behind Home Assistant Ingress.

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`./api/${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export async function post(path: string): Promise<Response> {
  return fetch(`./api/${path}`, { method: 'POST' });
}

/**
 * Listen for "new data" pushes from the server. Also fires when the page
 * becomes visible again. Returns a function that stops listening.
 */
export function onLiveUpdate(callback: () => void): () => void {
  let source: EventSource | null = null;
  try {
    source = new EventSource('./api/events');
    source.addEventListener('update', callback);
  } catch {
    // No live updates; the visibility refresh below still works.
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') callback();
  };
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    source?.close();
    document.removeEventListener('visibilitychange', onVisible);
  };
}

export async function postJson(path: string, body: unknown): Promise<Response> {
  return fetch(`./api/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function putJson(path: string, body: unknown): Promise<Response> {
  return fetch(`./api/${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/**
 * "Seen" marks for the reveal are sent in the background, one after another,
 * so tapping "Verder" never waits for the server. Before asking for new reveal
 * items, wait for the marks still on their way (seenSettled).
 */
let seenQueue: Promise<unknown> = Promise.resolve();

export function markSeenInBackground(keys: string[]): void {
  if (!keys.length) return;
  seenQueue = seenQueue.then(() => postJson('seen', { keys })).catch(() => {});
}

export function seenSettled(): Promise<unknown> {
  return seenQueue;
}
