import { getApiBaseUrl } from './storage';

export type StreamEvent = {
  type: string;
  data?: any;
  block?: any;
  blockId?: string;
  patch?: any;
};

export async function streamChat(
  body: Record<string, any>,
  onEvent: (event: StreamEvent) => void,
  onDone?: () => void,
): Promise<ReadableStreamDefaultReader | null> {
  const baseUrl = getApiBaseUrl();

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!res.body) throw new Error('No response body');

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let partial = '';

  (async () => {
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        partial += decoder.decode(value, { stream: true });
        const lines = partial.split('\n');
        partial = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            onEvent(event);
          } catch {}
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.warn('Stream error:', e);
      }
    } finally {
      onDone?.();
    }
  })();

  return reader;
}
