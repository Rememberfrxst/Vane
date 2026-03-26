'use client';

import { useEffect, useState, useRef } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils'; // Optional if they want markdown inside later, but right now we render text. I'll stick to text formatting.

interface ThinkBoxProps {
  content: string;
  thinkingEnded: boolean;
  children?: React.ReactNode;
}

const ThinkBox = ({ content, thinkingEnded, children }: ThinkBoxProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (thinkingEnded) {
      setIsExpanded(false);
    } else {
      setIsExpanded(true);
    }
  }, [thinkingEnded]);



  // Auto-scroll while thinking is active
  useEffect(() => {
    if (isExpanded && contentRef.current && !thinkingEnded) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [content, isExpanded, thinkingEnded]);

  const displayContent = content || '';
  const lines = displayContent.split('\n').filter((l) => l.trim());
  const previewLines = lines.slice(0, 2).join('\n');
  const hasMore = lines.length > 2;

  return (
    <div className="my-4 group/think">
      {/* Header button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-left group/btn transition-colors duration-150"
        type="button"
      >
        <div className="relative flex items-center justify-center">
          <Lightbulb
            size={16}
            className={cn(
              'transition-all duration-300',
              thinkingEnded
                ? 'text-super/60'
                : 'text-super animate-pulse',
            )}
          />
          {!thinkingEnded && (
            <div className="absolute inset-0 rounded-full bg-super/20 animate-ping" />
          )}
        </div>
        <span
          className={cn(
            'text-[0.925rem] font-alte transition-colors duration-150',
            thinkingEnded
              ? 'text-black/50 dark:text-white/50'
              : 'text-super',
          )}
        >
          {thinkingEnded ? 'Thought' : 'Thinking'}
        </span>
        {thinkingEnded && (
          <ChevronDown
            size={14}
            className={cn(
              'text-black/40 dark:text-white/40 transition-transform duration-300',
              isExpanded && 'rotate-180',
            )}
          />
        )}
        {!thinkingEnded && (
          <div className="flex gap-[3px] items-center ml-0.5">
            <div className="w-[3px] h-[3px] rounded-full bg-super animate-bounce [animation-delay:0ms]" />
            <div className="w-[3px] h-[3px] rounded-full bg-super animate-bounce [animation-delay:150ms]" />
            <div className="w-[3px] h-[3px] rounded-full bg-super animate-bounce [animation-delay:300ms]" />
          </div>
        )}
      </button>

      {/* Content area */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
          isExpanded ? 'opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0',
        )}
      >
        <div className="relative pl-5 border-l-2 border-super">
          {/* Content wrapping */}
          <div
            ref={contentRef}
            className={cn(
              'text-[0.925rem] leading-[1.7] text-black/55 dark:text-white/55 whitespace-pre-wrap font-neno',
              '[&_*]:text-inherit [&_p]:text-[0.925rem] [&_p]:m-0 [&_p]:mb-1.5 [&_h1]:text-[1rem] [&_h2]:text-[1rem] [&_h3]:text-[0.95rem] [&_ul]:my-1 [&_ol]:my-1 [&_li]:text-[0.925rem] [&_li]:leading-[1.7] [&_code]:text-inherit',
              'overflow-y-auto max-h-[60vh] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-black/10 dark:scrollbar-thumb-white/10',
            )}
          >
            {children || displayContent}
          </div>
        </div>
      </div>

      {/* Collapsed preview — show 2 lines when thinking ended and collapsed */}
      {thinkingEnded && !isExpanded && hasMore && (
        <button
          onClick={() => setIsExpanded(true)}
          className="mt-1.5 pl-5 border-l-2 border-super/40 block text-left w-full group/preview"
          type="button"
        >
          <div className="relative">
            <p className="text-[12px] leading-[1.6] text-black/40 dark:text-white/40 line-clamp-2 font-neno">
              {previewLines}
            </p>
            <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-light-primary dark:from-dark-primary to-transparent" />
          </div>
          <span className="text-[11px] text-super/80 group-hover/preview:text-super transition-colors duration-150 mt-0.5 inline-block">
            Show thinking
          </span>
        </button>
      )}
    </div>
  );
};

export default ThinkBox;
