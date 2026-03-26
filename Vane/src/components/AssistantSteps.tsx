'use client';

/* eslint-disable @next/next/no-img-element */
import {
  ChevronRight,
  Search,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useRef } from 'react';
import { ResearchBlock, ResearchBlockSubStep, Chunk } from '@/lib/types';
import { useChat } from '@/lib/hooks/useChat';

// ─── Helper: Get a step's description text ───────────────────────
const getStepDescription = (step: ResearchBlockSubStep): string => {
  if (step.type === 'reasoning') {
    return step.reasoning || 'Analyzing the query and planning research approach';
  }
  if (step.type === 'searching') {
    return `Searching the web for ${step.searching.length} ${step.searching.length === 1 ? 'query' : 'queries'}`;
  }
  if (step.type === 'search_results' || step.type === 'reading') {
    return `Reviewing sources`;
  }
  if (step.type === 'upload_searching') {
    return 'Scanning your uploaded documents';
  }
  if (step.type === 'upload_search_results') {
    return `Reading ${step.results.length} ${step.results.length === 1 ? 'document' : 'documents'}`;
  }
  return 'Processing';
};

// ─── Sub-component: Search query pills ──────────────────────────
const SearchPills = ({ queries }: { queries: string[] }) => {
  if (!queries || queries.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {queries.map((query, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: idx * 0.05 }}
          className="inline-flex"
        >
          <div className="py-1 inline-block rounded-lg px-2 bg-subtle/50">
            <div className="gap-x-1 flex items-center text-xs text-nero">
              <Search className="w-3.5 h-3.5 shrink-0 opacity-60" />
              <p className="px-0.5">{query}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// ─── Sub-component: Sources card ────────────────────────────────
const SourcesCard = ({ sources }: { sources: Chunk[] }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="relative isolate overflow-hidden rounded-xl border shadow-sm border-subtlest bg-raised flex flex-col"
    >
      <div className="flex min-w-0 grow flex-col">
        <div className="relative">
          <div
            className="flex-col pb-2 relative flex overflow-y-auto pl-3 pr-1 pt-2"
            style={{ maxHeight: '250px', maskImage: 'linear-gradient(to bottom, black calc(100% - 16px), transparent)' }}
          >
            <div className="flex flex-col gap-px">
              {sources.map((source, idx) => {
                const url = source.metadata?.url || '';
                const title = source.metadata?.title || 'Untitled';
                let domain = '';
                let faviconUrl = '';

                try {
                  if (url) {
                    const parsedUrl = new URL(url);
                    domain = parsedUrl.hostname.replace('www.', '');
                    const parts = domain.split('.');
                    if (parts.length > 2) {
                      domain = parts.slice(-2).join('.');
                    }
                    faviconUrl = `https://www.google.com/s2/favicons?sz=128&domain=${parsedUrl.hostname}`;
                  }
                } catch {
                  domain = '';
                }

                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15, delay: idx * 0.03 }}
                    className="w-full"
                  >
                    <a
                      className="-ml-1 block"
                      rel="noopener nofollow"
                      target="_blank"
                      href={url || '#'}
                    >
                      <div className="hover:bg-subtle relative flex min-w-0 cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 transition-colors duration-150">
                        {/* Favicon */}
                        <div className="mt-0.5 shrink-0 text-sm">
                          <div className="flex size-4 items-center justify-center">
                            <div
                              className="relative shrink-0 overflow-hidden rounded-full"
                              style={{ width: 16, height: 16 }}
                            >
                              {faviconUrl ? (
                                <>
                                  <div className="rounded-full absolute inset-0 bg-white" />
                                  <img
                                    aria-hidden="true"
                                    className="relative block"
                                    alt=""
                                    width={16}
                                    height={16}
                                    src={faviconUrl}
                                    style={{ width: 16, height: 16 }}
                                    onError={(e) => {
                                      (e.currentTarget.parentNode as HTMLElement).innerHTML = `
                                        <div class="w-4 h-4 rounded-full bg-subtle flex items-center justify-center">
                                          <svg class="w-3 h-3 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <circle cx="12" cy="12" r="10"/>
                                            <line x1="2" y1="12" x2="22" y2="12"/>
                                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                                          </svg>
                                        </div>
                                      `;
                                    }}
                                  />
                                  <div className="rounded-full absolute inset-0 border border-black/10 dark:border-transparent" />
                                </>
                              ) : (
                                <div className="w-4 h-4 rounded-full bg-subtle flex items-center justify-center">
                                  <svg className="w-3 h-3 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="2" y1="12" x2="22" y2="12" />
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Title + Domain */}
                        <div className="gap-1.5 flex min-w-0 flex-1 items-start">
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="min-w-0 shrink truncate break-words text-sm text-nero">
                              {title}
                            </span>
                          </div>
                          <span className="mt-px break-words text-right lowercase text-xs text-quiet whitespace-nowrap">
                            {domain}
                          </span>
                        </div>
                      </div>
                    </a>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Sub-component: Single timeline step ────────────────────────
const TimelineStep = ({
  step,
  isFirst,
  isLast,
  isStreaming,
}: {
  step: ResearchBlockSubStep;
  isFirst: boolean;
  isLast: boolean;
  isStreaming: boolean;
}) => {
  const description = getStepDescription(step);

  const searchQueries =
    step.type === 'searching'
      ? step.searching
      : step.type === 'upload_searching'
        ? step.queries
        : [];

  const sources =
    step.type === 'search_results' || step.type === 'reading'
      ? step.reading
      : step.type === 'upload_search_results'
        ? step.results
        : [];

  return (
    <div
      className="group/goal relative flex overflow-hidden gap-[7px]"
      role="listitem"
    >
      {/* Timeline indicator (dot + line) */}
      <div className="flex">
        <span className="relative flex w-[15px] shrink-0 flex-col items-center">
          {/* Top line segment */}
          <span
            className={`w-px border-l border-subtlest h-[11px] ${isFirst ? 'opacity-0' : ''}`}
          />
          {/* Dot */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            <div className="bg-base">
              <div className="relative">
                <div
                  className={`shrink-0 rounded-full border border-transparent ${isStreaming
                      ? 'bg-super animate-pulse'
                      : 'bg-nero/25 dark:bg-nero/20'
                    }`}
                  style={{
                    width: 7,
                    height: 7,
                    backfaceVisibility: 'hidden',
                  }}
                />
              </div>
            </div>
          </motion.div>
          {/* Bottom line segment */}
          {!isLast && (
            <span className="w-px border-l border-subtlest grow" />
          )}
        </span>
      </div>

      {/* Content */}
      <div className="min-w-0 grow">
        <div className="flex flex-col">
          {/* Description — shimmer only on actively streaming step */}
          <span className="flex grow">
            <span className="pr-2 block text-base font-alte">
              <div>
                <p className={`my-1 ${isStreaming ? 'shimmer-text-quiet' : 'text-quiet'}`}>
                  {description}
                  {isStreaming && !description && (
                    <span className="inline-flex gap-1 ml-2">
                      <span className="w-1 h-1 rounded-full bg-quiet animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-1 rounded-full bg-quiet animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-1 rounded-full bg-quiet animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  )}
                </p>
              </div>
            </span>
          </span>

          {/* Step details (search pills, sources) */}
          <div className={`pb-3 gap-y-2 flex w-full flex-col ${isLast ? 'pb-0' : ''}`}>
            {step.type === 'searching' && searchQueries.length > 0 && (
              <div className="mt-1.5">
                <SearchPills queries={searchQueries} />
              </div>
            )}

            {step.type === 'upload_searching' && searchQueries.length > 0 && (
              <div className="mt-1.5">
                <SearchPills queries={searchQueries} />
              </div>
            )}

            {(step.type === 'search_results' || step.type === 'reading') &&
              sources.length > 0 && (
                <div className="mt-1.5">
                  <SourcesCard sources={sources} />
                </div>
              )}

            {step.type === 'upload_search_results' && sources.length > 0 && (
              <div className="mt-1.5">
                <SourcesCard sources={sources} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Sub-component: Source ticker (cycles through sources one by one) ─────────
// Shows in the COLLAPSED header when the current step is reading/reviewing
const SourceTicker = ({ sources }: { sources: Chunk[] }) => {
  const display = sources.slice(0, 7);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (display.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % display.length);
    }, 450); // fast cycling — ~450ms per source
    return () => clearInterval(timer);
  }, [display.length]);

  const current = display[idx];
  if (!current) return null;

  const url = current.metadata?.url || '';
  const title = current.metadata?.title || '';
  let domain = '';
  let faviconUrl = '';

  try {
    if (url) {
      const parsed = new URL(url);
      domain = parsed.hostname.replace('www.', '');
      faviconUrl = `https://www.google.com/s2/favicons?sz=128&domain=${parsed.hostname}`;
    }
  } catch {
    domain = '';
  }

  // Prefer a short title; fall back to domain
  const label = title && title.length < 50 ? title : domain;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={idx}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.14, ease: 'easeOut' }}
        className="inline-flex items-center gap-1.5 shimmer-text-quiet text-base font-alte max-w-[320px]"
      >
        {faviconUrl && (
          <img
            src={faviconUrl}
            width={14}
            height={14}
            alt=""
            className="rounded-full flex-shrink-0 opacity-80"
            style={{ width: 14, height: 14 }}
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
        )}
        <span className="truncate">{label}</span>
      </motion.span>
    </AnimatePresence>
  );
};

// ─── Helper: derive the single cycling label for the collapsed header ────
const getCollapsedLabel = (
  block: ResearchBlock,
  isFinished: boolean,
  isCurrentlyStreaming: boolean,
): { text: string; key: string; shimmer: boolean } => {
  const stepsCount = block.data.subSteps.length;

  // When done — plain text, no shimmer
  if (isFinished) {
    return {
      text: `${stepsCount} ${stepsCount === 1 ? 'step' : 'steps'} completed`,
      key: 'completed',
      shimmer: false,
    };
  }

  // While streaming — derive from the current (last) step
  if (isCurrentlyStreaming && stepsCount > 0) {
    const lastStep = block.data.subSteps[stepsCount - 1];

    if (
      lastStep.type === 'searching' ||
      lastStep.type === 'upload_searching'
    ) {
      const desc = getStepDescription(lastStep);
      return { text: desc, key: `searching-${stepsCount}`, shimmer: true };
    }
    // Note: search_results / reading handled separately via SourceTicker
  }

  // Default / reasoning / not yet streaming
  return { text: 'Thinking...', key: 'thinking', shimmer: true };
};

// ════════════════════════════════════════════════════════════════
// MAIN: AssistantSteps (Perplexity-style Research Progress)
// ════════════════════════════════════════════════════════════════
const AssistantSteps = ({
  block,
  status,
  isLast,
}: {
  block: ResearchBlock;
  status: 'answering' | 'completed' | 'error';
  isLast: boolean;
}) => {
  // Always start collapsed — user must click to expand
  const [isExpanded, setIsExpanded] = useState(false);
  const { researchEnded, loading } = useChat();
  const contentRef = useRef<HTMLDivElement>(null);

  // Auto-collapse when research finishes, but never auto-expand
  useEffect(() => {
    if (researchEnded && isLast) {
      setIsExpanded(false);
    }
  }, [researchEnded, isLast]);

  // Auto-scroll the timeline when new steps appear (only if expanded)
  useEffect(() => {
    if (isExpanded && contentRef.current) {
      const el = contentRef.current;
      el.scrollTop = el.scrollHeight;
    }
  }, [block.data.subSteps.length, isExpanded]);

  if (!block || block.data.subSteps.length === 0) return null;

  const stepsCount = block.data.subSteps.length;
  const isFinished = researchEnded || status === 'completed';
  const isCurrentlyStreaming = loading && isLast && !researchEnded;

  // ── Detect reviewing state: show SourceTicker instead of text ──
  const lastStep = block.data.subSteps[stepsCount - 1];
  const isReviewingStep =
    isCurrentlyStreaming &&
    lastStep &&
    (lastStep.type === 'search_results' ||
      lastStep.type === 'reading' ||
      lastStep.type === 'upload_search_results');
  const reviewingSources: Chunk[] = isReviewingStep
    ? lastStep.type === 'upload_search_results'
      ? lastStep.results
      : (lastStep as { type: 'search_results' | 'reading'; reading: Chunk[] }).reading
    : [];

  // ── Text label for all other states ──────────────────────────────
  const label = getCollapsedLabel(block, isFinished, isCurrentlyStreaming);

  return (
    <div className="flex flex-col gap-0">
      {/* ── Single-spot cycling toggle button ─────────────────────── */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="reset select-none inline-flex items-center gap-x-1.5 self-start hover:opacity-75 duration-200 rounded-md transition-opacity overflow-hidden max-w-full"
      >
        {/* Reviewing: show source ticker — otherwise show text label */}
        {isReviewingStep && reviewingSources.length > 0 ? (
          <SourceTicker sources={reviewingSources} />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={label.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className={`text-[1rem] font-alte inline-block ${label.shimmer ? 'shimmer-text-quiet' : 'text-quiet'
                }`}
            >
              {label.text}
            </motion.span>
          </AnimatePresence>
        )}

        <span
          className={`duration-200 transition-transform ease-in-out text-quiet inline-flex flex-shrink-0 ${isExpanded ? 'rotate-90' : 'rotate-0'
            }`}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* ── Timeline content ───────────────────────────── */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden mt-2"
          >
            <div
              ref={contentRef}
              className="relative pl-px flex flex-col"
            >
              {block.data.subSteps.map((step, index) => {
                const isLastStep = index === stepsCount - 1;
                const isStreamingStep =
                  loading && isLastStep && !researchEnded;

                return (
                  <TimelineStep
                    key={step.id}
                    step={step}
                    isFirst={index === 0}
                    isLast={isFinished && isLastStep}
                    isStreaming={isStreamingStep}
                  />
                );
              })}

              {/* "Finished" marker – shown when research is done */}
              {isFinished && (
                <div
                  className="group/goal relative flex overflow-hidden gap-[7px]"
                  role="listitem"
                >
                  <div className="flex">
                    <span className="relative flex w-[15px] shrink-0 flex-col items-center">
                      <span className="w-px border-l border-subtlest h-[11px]" />
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      >
                        <div className="bg-base">
                          <div className="relative">
                            <div
                              className="shrink-0 rounded-full border border-transparent bg-nero/25 dark:bg-nero/20"
                              style={{
                                width: 7,
                                height: 7,
                                backfaceVisibility: 'hidden',
                              }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    </span>
                  </div>
                  <div className="min-w-0 grow">
                    <div className="flex flex-col">
                      <span className="flex grow">
                        <span className="pr-2 block text-sm text-quiet">
                          <div>
                            <p className="my-1">Finished</p>
                          </div>
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom fade gradient while still streaming */}
              {!isFinished && (
                <div className="-mx-4 from-base to-transparent absolute bottom-0 z-20 h-3 w-full bg-gradient-to-t pointer-events-none" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AssistantSteps;
