import { getSearxngURL } from './config/serverRegistry';

interface SearxngSearchOptions {
  categories?: string[];
  engines?: string[];
  language?: string;
  pageno?: number;
}

interface SearxngSearchResult {
  title: string;
  url: string;
  img_src?: string;
  thumbnail_src?: string;
  thumbnail?: string;
  content?: string;
  author?: string;
  iframe_src?: string;
}

/**
 * Performs a single HTTP request to SearXNG with the given timeout.
 * Returns empty results on timeout instead of throwing, so callers
 * can decide whether to retry or degrade gracefully.
 */
const doSearch = async (
  url: URL,
  timeoutMs: number,
): Promise<{ results: SearxngSearchResult[]; suggestions: string[]; timedOut?: boolean }> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`SearXNG error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();

    const results: SearxngSearchResult[] = data.results ?? [];
    const suggestions: string[] = data.suggestions ?? [];

    return { results, suggestions };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      // Return timedOut flag instead of throwing — let caller decide
      console.warn(`[SearXNG] Request timed out after ${timeoutMs}ms for: ${url.searchParams.get('q')}`);
      return { results: [], suggestions: [], timedOut: true };
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const searchSearxng = async (
  query: string,
  opts?: SearxngSearchOptions,
) => {
  const searxngURL = getSearxngURL();

  const url = new URL(`${searxngURL}/search?format=json`);
  url.searchParams.append('q', query);

  if (opts) {
    Object.keys(opts).forEach((key) => {
      const value = opts[key as keyof SearxngSearchOptions];
      if (Array.isArray(value)) {
        url.searchParams.append(key, value.join(','));
        return;
      }
      url.searchParams.append(key, value as string);
    });
  }

  // First attempt: 15s timeout (fast-path)
  const firstAttempt = await doSearch(url, 15000);

  if (!firstAttempt.timedOut) {
    return firstAttempt;
  }

  // Retry once with a longer 45s timeout — SearXNG may be slow to warm up
  console.warn(`[SearXNG] First attempt timed out for "${query}", retrying with 45s timeout...`);
  const retryAttempt = await doSearch(url, 45000);

  if (!retryAttempt.timedOut) {
    return retryAttempt;
  }

  // Both attempts timed out — return empty results gracefully
  // (caller will show partial results instead of crashing the entire session)
  console.error(`[SearXNG] Both attempts timed out for "${query}". Returning empty results.`);
  return { results: [], suggestions: [] };
};
