import React, { useMemo } from 'react';

const getDomainName = (urlString: string) => {
  try {
    const url = new URL(urlString);
    let hostname = url.hostname.replace(/^www\./, '');
    const parts = hostname.split('.');
    
    // Find the longest part of the domain name that is not a common TLD
    let mainPart = parts[0];
    for (const part of parts) {
      if (
        part.length > mainPart.length &&
        !['com', 'org', 'net', 'edu', 'gov', 'co', 'io', 'us', 'uk'].includes(part)
      ) {
        mainPart = part;
      }
    }
    return mainPart;
  } catch {
    return urlString;
  }
};

const Citation = ({
  data,
  href,
  children,
}: {
  data?: string;
  href?: string;
  children?: React.ReactNode;
}) => {
  const citations = useMemo(() => {
    if (data) {
      try {
        return JSON.parse(decodeURIComponent(data)) as { url: string; number: number }[];
      } catch (e) {
        return [];
      }
    } else if (href && children) {
      return [{ url: href, number: Number(children) }];
    }
    return [];
  }, [data, href, children]);

  if (citations.length === 0) return null;

  const firstCitation = citations[0];
  const domainName = getDomainName(firstCitation.url);
  const extraCount = citations.length > 1 ? citations.length - 1 : 0;

  return (
    <span className="group/trigger inline-flex min-w-0" data-state="closed">
      <a
        href={firstCitation.url}
        target="_blank"
        rel="noopener noreferrer"
        className="citation inline no-underline"
      >
        <span className="relative -mt-px max-w-full min-w-0 whitespace-nowrap -top-px font-sans text-base text-foreground select-none selection:bg-super/50 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super">
          <span className="text-[10px] rounded-full group min-w-4 max-w-full cursor-pointer text-center align-middle font-mono tabular-nums font-normal transition-colors duration-150 inline-flex items-center py-0.5 leading-snug px-1.5 hover:bg-subtle group-data-[state=open]/trigger:bg-subtle border border-black/5 dark:border-white/5 bg-offset text-text-200">
            <span className="inline-block relative !mt-0 ![vertical-align:unset] overflow-hidden">
              {domainName}
            </span>
            {extraCount > 0 && (
              <span className="inline-block ml-1 mr-px !mt-0 ![vertical-align:unset]">
                <span className="opacity-60">+{extraCount}</span>
              </span>
            )}
          </span>
        </span>
      </a>
    </span>
  );
};

export default Citation;
