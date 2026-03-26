'use client';

/* eslint-disable @next/next/no-img-element */
import React, { MutableRefObject, useState } from 'react';

import {
  Volume2,
  StopCircle,
  Layers3,
  Plus,
  CornerDownRight,
  Pencil,
  ClipboardList,
  Check,
} from 'lucide-react';
import MessageBubbleMarkdown from './MessageRenderer/MessageBubbleMarkdown';
import Copy from './MessageActions/Copy';
import Download from './MessageActions/Download';
import Rewrite from './MessageActions/Rewrite';
import MessageSources from './MessageSources';
import MediaSection from './MediaSection';
import { useSpeech } from 'react-text-to-speech';
import { useChat, Section } from '@/lib/hooks/useChat';
import AssistantSteps from './AssistantSteps';
import { ResearchBlock } from '@/lib/types';
import Renderer from './Widgets/Renderer';


const MessageBox = ({
  section,
  sectionIndex,
  dividerRef,
  isLast,
}: {
  section: Section;
  sectionIndex: number;
  dividerRef?: MutableRefObject<HTMLDivElement | null>;
  isLast: boolean;
}) => {
  const {
    loading,
    sendMessage,
    rewrite,
    messages,
    researchEnded,
    chatHistory,
  } = useChat();

  const parsedMessage = section.parsedTextBlocks.join('\n\n');
  const speechMessage = section.speechMessage || '';
  const thinkingEnded = section.thinkingEnded;

  const sourceBlocks = section.message.responseBlocks.filter(
    (block): block is typeof block & { type: 'source' } =>
      block.type === 'source',
  );

  const sources = sourceBlocks.flatMap((block) => block.data);

  const hasContent = section.parsedTextBlocks.length > 0;

  const { speechStatus, start, stop } = useSpeech({ text: speechMessage });

  const [queryCopied, setQueryCopied] = useState(false);

  const handleCopyQuery = () => {
    navigator.clipboard.writeText(section.message.query);
    setQueryCopied(true);
    setTimeout(() => setQueryCopied(false), 1000);
  };

  return (
    <div className="w-full max-w-[720px] mx-auto px-0 md:px-2">
      {/* User Query — Perplexity-style right-aligned bubble */}
      <div className="pt-8">
        <div className="relative z-10">
          <div className="group relative flex items-end gap-0.5">
            {/* Right-aligned container */}
            <div className="relative min-w-0 flex-1 flex justify-end">
              <div className="flex items-start gap-2">
                {/* Hover action buttons — appear on hover */}
                <div
                  className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity duration-150 sticky top-1 py-1 pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100"
                  aria-hidden="false"
                >
                  <button
                    aria-label="Copy Query"
                    type="button"
                    onClick={handleCopyQuery}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-quiet hover:text-nero hover:bg-subtle transition-all duration-200 cursor-pointer active:scale-95"
                  >
                    <div className="relative flex items-center justify-center">
                      {queryCopied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <ClipboardList className="w-4 h-4" />
                      )}
                    </div>
                  </button>
                </div>

                {/* Message bubble */}
                <div className="relative inline-flex flex-col">
                  <div>
                    <h1 className="relative whitespace-pre-line break-words [word-break:break-word] font-sans text-base text-nero">
                      <div
                        className="min-w-[48px] select-none p-3 bg-subtle rounded-2xl flex items-center justify-center"
                        style={{ maxWidth: 600 }}
                      >
                        <span className="min-w-0 font-sans text-base text-nero font-normal select-text break-words">
                          {section.message.query}
                        </span>
                      </div>
                    </h1>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content — single column, centered */}
      <div className="flex flex-col space-y-6 mt-6">
        <div
          ref={dividerRef}
          className="flex flex-col space-y-6 w-full"
        >


          {section.message.responseBlocks
            .filter(
              (block): block is ResearchBlock =>
                block.type === 'research' && block.data.subSteps.length > 0,
            )
            .map((researchBlock) => (
              <div key={researchBlock.id} className="flex flex-col space-y-2">
                <AssistantSteps
                  block={researchBlock}
                  status={section.message.status}
                  isLast={isLast}
                />
              </div>
            ))}

          {/* ── Media strip: Videos then Images, one unified row ── */}
          {(!isLast || !loading || researchEnded) && hasContent && (
            <MediaSection
              query={section.message.query}
              chatHistory={chatHistory}
              messageId={section.message.messageId}
            />
          )}

          {isLast &&
            loading &&
            !researchEnded &&
            !section.message.responseBlocks.some(
              (b) => b.type === 'research' && b.data.subSteps.length > 0,
            ) && (
              <div className="flex items-center gap-2">
                <span className="shimmer-text-quiet text-[1rem] font-medium">
                  Thinking...
                </span>
              </div>
            )}

          {section.widgets.length > 0 && <Renderer widgets={section.widgets} />}

          <div className="flex flex-col space-y-2">

            {hasContent && (
              <>
                <MessageBubbleMarkdown
                  content={parsedMessage}
                  thinkingEnded={thinkingEnded}
                />

                {loading && isLast ? null : (
                  <div className="flex flex-row items-center justify-between w-full text-black dark:text-white py-4">
                    <div className="flex flex-row items-center -ml-2">
                      <Rewrite
                        rewrite={rewrite}
                        messageId={section.message.messageId}
                      />
                      {sources.length > 0 && (
                        <MessageSources sources={sources} query={section.message.query} />
                      )}
                    </div>
                    <div className="flex flex-row items-center -mr-2">
                      <Copy initialMessage={parsedMessage} section={section} />
                      <Download initialMessage={parsedMessage} section={section} />
                      <button
                        onClick={() => {
                          if (speechStatus === 'started') {
                            stop();
                          } else {
                            start();
                          }
                        }}
                        className="p-2 text-black/70 dark:text-white/70 rounded-full hover:bg-light-secondary dark:hover:bg-dark-secondary transition duration-200 hover:text-black dark:hover:text-white"
                      >
                        {speechStatus === 'started' ? (
                          <StopCircle size={16} />
                        ) : (
                          <Volume2 size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                )}


                {/* Related Suggestions */}
                {isLast &&
                  section.suggestions &&
                  section.suggestions.length > 0 &&
                  hasContent &&
                  !loading && (
                    <div className="mt-6">
                      <div className="flex flex-row items-center space-x-2 mb-4">
                        <Layers3
                          className="text-black dark:text-white"
                          size={20}
                        />
                        <h3 className="text-black dark:text-white font-medium text-xl">
                          Related
                        </h3>
                      </div>
                      <div className="space-y-0">
                        {section.suggestions.map(
                          (suggestion: string, i: number) => (
                            <div key={i}>
                              <div className="h-px bg-light-200/40 dark:bg-dark-200/40" />
                              <button
                                onClick={() => sendMessage(suggestion)}
                                className="group w-full py-4 text-left transition-colors duration-200"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex flex-row space-x-3 items-center">
                                    <CornerDownRight
                                      size={15}
                                      className="group-hover:text-sky-400 transition-colors duration-200 flex-shrink-0"
                                    />
                                    <p className="text-sm text-black/70 dark:text-white/70 group-hover:text-sky-400 transition-colors duration-200 leading-relaxed">
                                      {suggestion}
                                    </p>
                                  </div>
                                  <Plus
                                    size={16}
                                    className="text-black/40 dark:text-white/40 group-hover:text-sky-400 transition-colors duration-200 flex-shrink-0"
                                  />
                                </div>
                              </button>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBox;
