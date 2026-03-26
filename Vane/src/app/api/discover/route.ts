import { searchSearxng } from '@/lib/searxng';

export const dynamic = 'force-dynamic';


const websitesForTopic = {
  tech: {
    query: ['technology news', 'latest tech', 'AI', 'science and innovation'],
    links: ['techcrunch.com', 'wired.com', 'theverge.com'],
  },
  finance: {
    query: ['finance news', 'economy', 'stock market', 'investing'],
    links: ['bloomberg.com', 'cnbc.com', 'marketwatch.com'],
  },
  art: {
    query: ['art news', 'culture', 'modern art', 'cultural events'],
    links: ['artnews.com', 'hyperallergic.com', 'theartnewspaper.com'],
  },
  sports: {
    query: ['sports news', 'latest sports', 'cricket football tennis'],
    links: ['espn.com', 'bbc.com/sport', 'skysports.com'],
  },
  entertainment: {
    query: ['entertainment news', 'movies', 'TV shows', 'celebrities'],
    links: ['hollywoodreporter.com', 'variety.com', 'deadline.com'],
  },
};

type Topic = keyof typeof websitesForTopic;

export const GET = async (req: Request) => {
  try {
    const params = new URL(req.url).searchParams;

    const mode: 'normal' | 'preview' =
      (params.get('mode') as 'normal' | 'preview') || 'normal';
    const topic: Topic = (params.get('topic') as Topic) || 'tech';
    // page is 1-indexed; each call fetches from a different searxng page
    const page = Math.max(1, parseInt(params.get('page') || '1', 10));

    const selectedTopic = websitesForTopic[topic];

    let data = [];

    if (mode === 'normal') {
      const seenUrls = new Set();

      // For each pagination request, rotate links & queries to maximise variety
      // Use different searxng pageno based on requested page
      const linkOffset = (page - 1) % selectedTopic.links.length;
      const rotatedLinks = [
        ...selectedTopic.links.slice(linkOffset),
        ...selectedTopic.links.slice(0, linkOffset),
      ];

      data = (
        await Promise.allSettled(
          rotatedLinks.flatMap((link) =>
            selectedTopic.query.map(async (query) => {
              try {
                return (
                  await searchSearxng(`site:${link} ${query}`, {
                    engines: ['bing news'],
                    pageno: page,
                    language: 'en',
                  })
                ).results;
              } catch (err) {
                console.warn(`[Discover] Search failed for "${query}" on ${link}:`, err);
                return [];
              }
            }),
          ),
        )
      )
        .filter((r): r is PromiseFulfilledResult<any[]> => r.status === 'fulfilled')
        .flatMap((r) => r.value)
        .filter((item) => {
          const url = item.url?.toLowerCase().trim();
          if (seenUrls.has(url)) return false;
          seenUrls.add(url);
          return true;
        })
        .sort(() => Math.random() - 0.5);
    } else {
      data = (
        await searchSearxng(
          `site:${selectedTopic.links[Math.floor(Math.random() * selectedTopic.links.length)]} ${selectedTopic.query[Math.floor(Math.random() * selectedTopic.query.length)]}`,
          {
            engines: ['bing news'],
            pageno: page,
            language: 'en',
          },
        )
      ).results;
    }

    return Response.json(
      {
        blogs: data,
        page,
        hasMore: data.length > 0,
      },
      {
        status: 200,
      },
    );
  } catch (err) {
    console.error(`An error occurred in discover route: ${err}`);
    return Response.json(
      {
        message: 'An error has occurred',
      },
      {
        status: 500,
      },
    );
  }
};
