/* eslint-disable @next/next/no-img-element */
'use client';

import { X } from 'lucide-react';
import { useSourcesPanel } from '@/lib/context/SourcesPanelContext';
import { Chunk } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const getFaviconUrl = (url: string) => {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?sz=128&domain=${domain}`;
  } catch {
    return null;
  }
};

const getDomainName = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const SourcesPanel = () => {
  const { isOpen, sources, query, closePanel } = useSourcesPanel();

  // Detect desktop for the right animation path
  const [isDesktop, setIsDesktop] = useState(true); // default true for SSR
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <motion.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/50 lg:hidden backdrop-blur-sm"
            onClick={closePanel}
          />

          <motion.div
            key="sources-panel"
            // Spring animation config
            initial={isDesktop ? { x: '100%' } : { y: '100%' }}
            animate={isDesktop ? { x: 0, y: 0 } : { y: 0, x: 0 }}
            exit={isDesktop ? { x: '100%' } : { y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed z-[100] flex flex-col bg-subtler overflow-hidden
              /* Mobile: Bottom Sheet */
              left-0 right-0 bottom-0 h-[85vh] w-full rounded-t-2xl shadow-[0_-20px_40px_rgba(0,0,0,0.2)]
              /* Desktop (lg+): Right Side Drawer */
              lg:top-0 lg:bottom-0 lg:left-auto lg:right-0 lg:h-full lg:w-[450px] lg:rounded-none lg:shadow-none
            "
          >
            {/* Left border line (Desktop only) */}
            <div className="hidden lg:block absolute inset-y-0 left-0 z-10">
              <div className="absolute inset-y-0 left-0 h-full w-px bg-subtlest" />
            </div>

            {/* Mobile handle/pill indicator */}
            <div className="flex justify-center pt-3 pb-1 lg:hidden bg-subtler relative z-20 cursor-grab active:cursor-grabbing">
              <div className="w-10 h-1.5 rounded-full bg-black/15 dark:bg-white/15" />
            </div>

            <div dir="ltr" className="flex-1 min-h-0 bg-subtler w-full flex flex-col shadow-2xl lg:shadow-none isolate relative">
              <div className="flex h-full min-h-0 flex-1 flex-col isolate relative">

            {/* Header */}
            <div className="h-[54px] lg:px-5 px-4 sticky top-0 flex items-center gap-3 bg-subtler z-10">
              <div className="gap-3 flex min-w-0 flex-1 items-center">
                <div className="min-w-0 font-sans text-base font-medium text-black dark:text-white truncate">
                  {sources.length} sources
                </div>
              </div>
              <div className="ml-auto">
                <button
                  onClick={closePanel}
                  aria-label="Close"
                  type="button"
                  className="flex items-center justify-center p-2 rounded-full text-black/50 dark:text-white/50 hover:bg-light-200 dark:hover:bg-dark-200 transition-colors duration-200 cursor-pointer active:scale-95"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="div-native h-px bg-subtlest lg:block hidden" />

            {/* Scrollable body */}
            <div className="relative isolate h-0 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
              <div className="px-5 py-5 flex flex-col items-start gap-5">

                {/* Query Header Text */}
                {query && (
                  <div className="font-sans text-sm text-black/50 dark:text-white/50 line-clamp-2">
                    Sources for <span className="font-medium text-black/80 dark:text-white/80">{query}</span>
                  </div>
                )}

                {/* Sources list */}
                <div className="flex flex-col gap-5 w-full">
                  {sources.map((source: Chunk, i: number) => {
                    const isFile = source.metadata.url.includes('file_id://');
                    const domain = isFile ? null : getDomainName(source.metadata.url);
                    const favicon = isFile ? null : getFaviconUrl(source.metadata.url);

                    return (
                      <a
                        key={i}
                        href={isFile ? undefined : source.metadata.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gap-3 flex select-none rounded-xl font-sans -m-2 p-2 hover:bg-light-100/50 dark:hover:bg-dark-100/50 transition-colors duration-200 group"
                      >
                        <div className="flex text-sm gap-2.5 flex-1 min-w-0">
                          {/* Favicon container with exact styling */}
                          <div style={{ transform: 'translateY(2px)' }}>
                            <div
                              className="relative shrink-0 overflow-hidden flex items-center justify-center rounded-full bg-light-200/50 dark:bg-dark-200/50"
                              style={{ width: '16px', height: '16px' }}
                            >
                              {!isFile && favicon && (
                                <img
                                  className="relative block"
                                  alt={`${domain} favicon`}
                                  width={16}
                                  height={16}
                                  src={favicon}
                                  style={{ width: '16px', height: '16px' }}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                              )}
                              <div className="absolute inset-0 ring-1 ring-inset ring-black/10 dark:ring-transparent rounded-full" />
                            </div>
                          </div>

                          {/* Source Details */}
                          <div className="gap-1 flex flex-col flex-1 min-w-0">
                            <div className="flex flex-col text-sm min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-black/40 dark:text-white/40 text-xs line-clamp-1 lowercase">
                                  {isFile ? 'uploaded file' : domain}
                                </span>
                              </div>
                              <span className="font-medium text-black dark:text-white line-clamp-2 group-hover:text-sky-500 transition-colors duration-200 mt-0.5">
                                {source.metadata.title || (isFile ? 'Uploaded File' : domain)}
                              </span>
                              {source.content && (
                                <span className="text-black/50 dark:text-white/50 line-clamp-4 text-xs mt-1 leading-relaxed">
                                  {source.content.slice(0, 250)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SourcesPanel;
