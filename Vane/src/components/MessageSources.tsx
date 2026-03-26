/* eslint-disable @next/next/no-img-element */
'use client';

import { File } from 'lucide-react';
import { Chunk } from '@/lib/types';
import { useSourcesPanel } from '@/lib/context/SourcesPanelContext';

/**
 * Perplexity-style sources pill button.
 *
 * Shows first 3 source favicons overlapping (clear, no border), then "N sources" text.
 * Clicking opens the right-side SourcesPanel (not a modal).
 */
const MessageSources = ({
  sources,
  query,
}: {
  sources: Chunk[];
  query?: string;
}) => {
  const { openPanel, isOpen, sources: panelSources, closePanel } = useSourcesPanel();

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?sz=128&domain=${domain}`;
    } catch {
      return null;
    }
  };

  if (sources.length === 0) return null;

  const displaySources = sources.slice(0, 3);

  // Is this specific pill currently powering the open panel?
  const isActive = isOpen && panelSources === sources;

  const handleClick = () => {
    if (isActive) {
      closePanel();
    } else {
      openPanel(sources, query);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm
        transition-all duration-300 ease-out
        active:scale-[0.97] active:duration-150
        cursor-pointer select-none
        ${isActive
          ? 'bg-light-200/80 dark:bg-dark-200/80 text-black dark:text-white'
          : 'hover:bg-light-200/60 dark:hover:bg-dark-200/60'
        }`}
    >
      {/* Overlapping favicons — clear, no ring/border */}
      <div className="flex items-center -space-x-[5px]">
        {displaySources.map((source, i) => (
          <div
            key={i}
            className="relative inline-flex shrink-0 overflow-hidden rounded-full"
            style={{
              width: 14,
              height: 14,
              zIndex: displaySources.length - i,
            }}
          >
            {source.metadata.url.includes('file_id://') ? (
              <div className="w-full h-full bg-dark-200 flex items-center justify-center rounded-full">
                <File size={7} className="text-white/70" />
              </div>
            ) : (
              <img
                src={getFaviconUrl(source.metadata.url) || ''}
                width={14}
                height={14}
                alt=""
                className="block w-full h-full object-cover rounded-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Source count label */}
      <span
        className={`transition-colors duration-300 text-xs font-normal whitespace-nowrap
          ${isActive
            ? 'text-black/80 dark:text-white/80'
            : 'text-black/50 dark:text-white/50 group-hover:text-black/80 dark:group-hover:text-white/80'
          }`}
      >
        {sources.length} {sources.length === 1 ? 'source' : 'sources'}
      </span>
    </button>
  );
};

export default MessageSources;
