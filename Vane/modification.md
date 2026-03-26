import { cn } from '@/lib/utils';
import { Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import Attach from './MessageInputActions/Attach';
import CopilotToggle from './MessageInputActions/Copilot';
import ModelSelector from './MessageInputActions/ChatModelSelector';
// Focus and Optimization are now inside Attach card
import { useChat } from '@/lib/hooks/useChat';
import { ArrowUpIcon, MicIcon } from './icons';
import { useSpeechToText } from '@/lib/hooks/useSpeechToText';

const MessageInput = () => {
  const { loading, sendMessage, stopGeneration } = useChat();

  const [copilotEnabled, setCopilotEnabled] = useState(false);
  const [message, setMessage] = useState('');
  const [textareaRows, setTextareaRows] = useState(1);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Speech to text hook
  const { isListening, isSupported, transcript, toggleListening } = useSpeechToText({
    onResult: (text) => {
      setMessage((prev) => {
        const newMessage = prev ? `${prev} ${text}` : text;
        return newMessage;
      });
      // Focus input after transcription
      setTimeout(() => inputRef.current?.focus(), 100);
    },
    onError: (error) => {
      console.error('Speech to text error:', error);
    },
    autoStopDelay: 1000, // 1 second after user stops speaking
  });

  // Update message with live transcript while listening
  // Live transcript update removed as hook handles final result via onResult
  /*
  useEffect(() => {
    if (isListening && transcript) {
      setMessage((prev) => {
        const baseMessage = prev.replace(/\s*\[listening...\]$/, '');
        return baseMessage ? `${baseMessage} ${transcript}` : transcript;
      });
    }
  }, [transcript, isListening]);
  */

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;

      const isInputFocused =
        activeElement?.tagName === 'INPUT' ||
        activeElement?.tagName === 'TEXTAREA' ||
        activeElement?.hasAttribute('contenteditable');

      if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (loading || message.trim().length === 0) return;
    sendMessage(message);
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !loading) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleStopClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    stopGeneration();
  };

  const handleMicClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleListening();
  };

  const renderActionButton = () => {
    if (loading) {
      return (
        <button
          type="button"
          onClick={handleStopClick}
          className="bg-button-clr-bg hover:bg-cyan-700 text-inverse text-s, transition-all duration-200 rounded-lg h-8 aspect-[9/8] flex items-center justify-center active:scale-95"
          aria-label="Stop generating"
        >
          <Square size={16} fill="currentColor" />
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={handleSubmit}
        disabled={message.trim().length === 0 || loading}
        className={cn(
          "reset select-none outline-none font-medium transition-all duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap bg-button-clr-bg border border-transparent text-inverse h-8 text-sm cursor-pointer origin-center active:scale-[0.95] active:duration-150 inline-flex aspect-[9/8] hover:opacity-80 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed",
          message.trim().length === 0
            ? "bg-button-clr-bg text-inverse cursor-default disabled:opacity-50"
            : "bg-button-clr-bg hover:bg-cyan-700 text-inverse cursor-pointer"
        )}
        aria-label="Submit"
      >
        <ArrowUpIcon size={16} />
      </button>
    );
  };

  const renderMicButton = () => {
    return (
      <button
        type="button"
        onClick={handleMicClick}
        className={cn(
          "h-8 w-8 flex items-center justify-center rounded-full transition-all duration-200 active:scale-95",
          isListening
            ? "mic-active text-red-500"
            : "text-quiet hover:text-gray-700 dark:hover:text-gray-200"
        )}
        aria-label={isListening ? 'Stop listening' : 'Start voice input'}
      >
        <MicIcon size={20} />
      </button>
    );
  };

  return (
    <div className="w-full">
      <div className="relative rounded-2xl bg-base" data-ask-input-container="true">
        {/* Main container with Perplexity-style shadow */}
        <div className="shadow-[0_1px_8px_2px_oklch(var(--foreground-color)/0.05),0_36px_16px_36px_oklch(var(--background-base-color))] dark:shadow-[0_4px_12px_rgba(0,0,0,0.12),0_32px_16px_36px_oklch(var(--dark-background-base-color))] relative rounded-2xl bg-base ring-0">
          <div>
            <span className="grow block">
              <div className="relative rounded-2xl">
                <div className="bg-raised w-full outline-none border rounded-2xl duration-75 transition-all border-subtle shadow-sm dark:shadow-md shadow-super/10 dark:shadow-black/10 px-0 pt-3 pb-3 gap-y-3 grid items-center">
                  {/* Grid layout */}
                  <div className="px-3.5 grid grid-rows-[1fr_auto] grid-cols-3 w-full">
                    {/* Textarea container */}
                    <div className="overflow-hidden relative flex h-full w-full col-start-1 col-end-4 pb-3">
                      <div className="w-full relative" style={{ minHeight: '' }}>
                        <TextareaAutosize
                          ref={inputRef}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onKeyDown={handleKeyDown}
                          onHeightChange={(height, props) => {
                            setTextareaRows(Math.ceil(height / props.rowHeight));
                          }}
                          className="overflow-auto max-h-[45vh] lg:max-h-[40vh] sm:max-h-[25vh] outline-none font-sans resize-none bg-transparent w-full text-gray-900 dark:text-gray-100 placeholder:text-quiter"
                          placeholder={isListening ? "Listening..." : "Ask a follow-up"}
                          style={{
                            userSelect: 'text',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word'
                          }}
                        />
                      </div>
                    </div>

                    {/* Bottom controls - left side (empty for now, can add mode toggles) */}
                    <div className="gap-2 flex col-start-1 row-start-2 -ml-1">
                      <div className="gap-1 flex items-center">
                        <Attach />
                        {/* Add your search/research/labs toggle here if needed */}
                      </div>
                    </div>

                    {/* Bottom controls - right side */}
                    <div className="flex items-center justify-self-end col-start-3 row-start-2 gap-2">
                      <div className="flex flex-row items-center space-x-1">
                        <ModelSelector />
                      </div>
                      {renderMicButton()}
                      {renderActionButton()}
                    </div>
                  </div>
                </div>
              </div>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;










'use client';

/* eslint-disable @next/next/no-img-element */
import React, { MutableRefObject } from 'react';
import { cn } from '@/lib/utils';
import {
  Disc3,
  ThumbsUp,
  ThumbsDown,
  CornerDownRight,
} from 'lucide-react';
import { MemoizedReactMarkdown } from './markdown';
import rehypeRaw from 'rehype-raw';
import Copy from './MessageActions/Copy';
import Download from './MessageActions/Download';
import ReadSourcesButton from './ReadSourcesButton';
import MoreActionsMenu from './MessageActions/MoreActionsMenu';
import SearchMedia from './SearchMedia';
import { useSpeech } from 'react-text-to-speech';
import ThinkBox from './ThinkBox';
import { useChat, Section } from '@/lib/hooks/useChat';
import Citation from './Citation';
import SearchSteps from './SearchSteps';
import ProductCards from './ProductCards';

const ThinkTagProcessor = ({
  children,
  thinkingEnded,
}: {
  children?: React.ReactNode; // made optional to satisfy types if needed
  thinkingEnded: boolean;
}) => {
  return (
    <ThinkBox content={children} thinkingEnded={thinkingEnded} />
  );
};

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
  const { loading, chatTurns, sendMessage, rewrite } = useChat();

  let parsedMessage = section.parsedAssistantMessage || '';
  // Merge adjacent citations to enable grouped display (e.g. "Domain +3")
  // Handle cases like: </citation> <citation>, </citation>. <citation>, </citation> . <citation>
  // Regex updated to handle attributes in citation tag (e.g. href)
  parsedMessage = parsedMessage.replace(/(<\/citation>)[\s.,;:]*(<citation[^>]*>)/g, ', ');

  const speechMessage = section.speechMessage || '';
  const thinkingEnded = section.thinkingEnded;

  const { speechStatus, start, stop } = useSpeech({ text: speechMessage });

  return (
    <div className="w-full max-w-[720px] mx-auto px-4 md:px-2">
      {/* User Message - Perplexity style - right aligned */}
      <div className="w-full pt-10 flex justify-end">
        <div className="flex min-w-[48px] items-center justify-center text-justify bg-subtler text-text-100 rounded-2xl px-2.5 py-2.5 text-base font-apple select-none max-w-[308px] md:max-w-[380px] -mx-2 md:mx-0">
          <MemoizedReactMarkdown
            className="prose dark:prose-invert inline leading-relaxed break-words min-w-0 [word-break:break-word] prose-strong:font-bold [&_>*:first-child]:mt-0 [&_>*:last-child]:mb-0 text-black dark:text-white"
            remarkPlugins={[]}
            components={{
              p: ({ children }) => <span className="mb-0">{children}</span>, // Override p to span or remove margin for user message bubble compactness
            }}
          >
            {section.userMessage.content}
          </MemoizedReactMarkdown>
        </div>
      </div>

      {/* Search Steps - shown between user message and answer */}
      <div className="w-full mt-4">
        <SearchSteps
          steps={section.steps ?? []}
          searchQueries={section.searchQueries ?? []}
          sources={section.sourceMessage?.sources}
          isLoading={isLast && loading}
          queryDescription={section.queryDescription}
          stepsFinished={section.stepsFinished ?? false}
        />
      </div>

      {/* Answer Section */}
      <div ref={dividerRef} className="w-full mt-6">
        {/* Auto-loaded Videos & Images - Single Carousel (Perplexity style) */}
        {section.assistantMessage && (
          <SearchMedia
            chatHistory={chatTurns.slice(0, sectionIndex * 2)}
            query={section.userMessage.content}
            messageId={section.assistantMessage.messageId}
          />
        )}

        {/* Answer Header */}
        {section.sourceMessage && (
          <div className="flex flex-row items-center justify-between mb-4">
            <div className="flex flex-row items-center space-x-2">
              <Disc3
                className={cn(
                  'text-black dark:text-white',
                  isLast && loading ? 'animate-spin' : 'animate-none',
                )}
                size={20}
              />
              <h3 className="text-black dark:text-white font-medium text-xl">
                Answer
              </h3>
            </div>
          </div>
        )}

        {/* Assistant Message Content */}
        {section.assistantMessage && (
          <>
            <MemoizedReactMarkdown
              className="prose dark:prose-invert inline leading-relaxed break-words min-w-0 [word-break:break-word] prose-strong:font-bold [&_>*:first-child]:mt-0 [&_>*:last-child]:mb-0 text-black dark:text-white"
              rehypePlugins={[rehypeRaw]}
              components={{
                // @ts-expect-error - custom element processed by rehype-raw
                think: ({ children }: { children?: React.ReactNode }) => (
                  <ThinkTagProcessor thinkingEnded={thinkingEnded}>
                    {children}
                  </ThinkTagProcessor>
                ),
                citation: ({ node, ...props }: any) => (
                  <Citation {...props} sources={section.sourceMessage?.sources} />
                ),
              }}
            >
              {parsedMessage}
            </MemoizedReactMarkdown>

            {/* Product Cards — starts fetching immediately on mount, independent of streaming */}
            <ProductCards
              query={section.userMessage.content}
              messageId={section.assistantMessage.messageId}
            />

            {loading && isLast ? null : (
              <div className="flex flex-row items-center justify-between w-full text-black dark:text-white py-4 gap-y-2">
                <div className="flex flex-row items-center gap-0.5 md:gap-2">
                  <Copy
                    initialMessage={section.assistantMessage.content}
                    section={section}
                  />
                  <Download
                    initialMessage={section.assistantMessage.content}
                    section={section}
                  />
                  {section.sourceMessage &&
                    section.sourceMessage.sources.length > 0 && (
                      <ReadSourcesButton
                        sources={section.sourceMessage.sources}
                      />
                    )}
                </div>
                <div className="flex flex-row items-center gap-0.5 md:gap-2">
                  <button className="p-1 md:p-2 text-black/70 dark:text-white/70 rounded-xl hover:bg-light-secondary dark:hover:bg-dark-secondary transition duration-200 hover:text-black dark:hover:text-white">
                    <ThumbsUp size={16} />
                  </button>
                  <button className="p-1 md:p-2 text-black/70 dark:text-white/70 rounded-xl hover:bg-light-secondary dark:hover:bg-dark-secondary transition duration-200 hover:text-black dark:hover:text-white">
                    <ThumbsDown size={16} />
                  </button>
                  {/* More Actions Menu with Rewrite and Speech */}
                  <MoreActionsMenu
                    rewrite={rewrite}
                    messageId={section.assistantMessage.messageId}
                    speechStatus={speechStatus}
                    onStartSpeech={start}
                    onStopSpeech={stop}
                  />
                </div>
              </div>
            )}

            {/* Related Suggestions - Perplexity Style */}
            {isLast &&
              section.suggestions &&
              section.suggestions.length > 0 &&
              section.assistantMessage &&
              !loading && (
                <div className="mt-8 animate-in fade-in duration-200 ease-out">
                  {/* Header */}
                  <div className="mb-3">
                    <h4 className="font-display text-lg font-medium text-black dark:text-white">
                      Related
                    </h4>
                  </div>

                  {/* Suggestions List */}
                  <div className="divide-y divide-black/5 dark:divide-white/10 border-t border-black/5 dark:border-white/10">
                    {section.suggestions.map((suggestion, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => sendMessage(suggestion)}
                        className="group flex w-full items-start gap-3 py-3 text-left transition-colors duration-150 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          <CornerDownRight
                            size={16}
                            className="text-black/40 dark:text-white/40 group-hover:text-super transition-colors duration-150"
                          />
                        </div>
                        <span className="text-sm md:text-base text-black/80 dark:text-white/80 group-hover:text-super transition-colors duration-150 leading-relaxed">
                          {suggestion}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
};

export default MessageBox;















import { ArrowUpIcon, MicIcon } from './icons';
import { useEffect, useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
// import Focus from './MessageInputActions/Focus';
// Optimization is now inside Attach card
import Attach from './MessageInputActions/Attach';
import { useChat } from '@/lib/hooks/useChat';
import ModelSelector from './MessageInputActions/ChatModelSelector';
import { Square } from 'lucide-react';
import { useSpeechToText } from '@/lib/hooks/useSpeechToText';

const EmptyChatMessageInput = () => {
  const { sendMessage, loading, stopGeneration } = useChat();

  /* const [copilotEnabled, setCopilotEnabled] = useState(false); */
  const [message, setMessage] = useState('');

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Speech to text hook
  const { isListening, isSupported, transcript, toggleListening } = useSpeechToText({
    onResult: (text) => {
      setMessage((prev) => {
        const newMessage = prev ? `${prev} ${text}` : text;
        return newMessage;
      });
      // Focus input after transcription
      setTimeout(() => inputRef.current?.focus(), 100);
    },
    onError: (error) => {
      console.error('Speech to text error:', error);
    },
    autoStopDelay: 1000, // 1 second after user stops speaking
  });

  // Update message with live transcript while listening
  // Live transcript update removed as hook handles final result via onResult
  /*
  useEffect(() => {
    if (isListening && transcript) {
      setMessage((prev) => {
        const baseMessage = prev.replace(/\s*\[listening...\]$/, '');
        return baseMessage ? `${baseMessage} ${transcript}` : transcript;
      });
    }
  }, [transcript, isListening]);
  */

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;

      const isInputFocused =
        activeElement?.tagName === 'INPUT' ||
        activeElement?.tagName === 'TEXTAREA' ||
        activeElement?.hasAttribute('contenteditable');

      if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    inputRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    sendMessage(message);
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !loading) {
      e.preventDefault();
      sendMessage(message);
      setMessage('');
    }
  };

  const handleStopClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    stopGeneration();
  };

  const handleMicClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleListening();
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      className="w-full"
    >
      <div className="relative rounded-2xl bg-base">
        <div className="w-full outline-none bg-base flex ring-subtlest divide-subtlest items-center rounded-2xl duration-75 transition-all shadow-sm dark:shadow-md shadow-super/10 dark:shadow-black/10">
          <div className="bg-raised w-full rounded-2xl px-0 pt-3 pb-3 duration-75 transition-all outline-none grid border border-subtle border-solid">
            <div className="px-3.5 grid-rows-[1fr_auto] grid grid-cols-3 w-full">
              {/* Textarea Row */}
              <div className="overflow-hidden relative flex h-full w-full col-start-1 col-end-4 pb-3">
                <div className="w-full" style={{ minHeight: '2.5em' }}>
                  <TextareaAutosize
                    ref={inputRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    minRows={1}
                    className="overflow-auto max-h-[45vh] lg:max-h-[40vh] sm:max-h-[25vh] outline-none font-sans resize-none caret-super selection:bg-super/30 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super bg-transparent placeholder:select-none size-full placeholder:text-quiter"
                    placeholder={isListening ? "Listening..." : "Ask anything..."}
                  />
                </div>
              </div>

              {/* Left Side - Optimization Segmented Control */}
              <div className="gap-2 flex col-start-1 row-start-2 -ml-0.5">
                <div className="gap-1 flex items-center">
                  {/* Attach Button */}
                  <Attach />
                </div>
              </div>

              {/* Right Side - Action Buttons */}
              <div className="flex items-center justify-self-end col-start-3 row-start-2 gap-0.5">
                {/* Focus/Sources Button - Moved to Attach Menu */}
                {/* <Focus /> */}

                {/* Model Selector Button */}
                <ModelSelector />

                {/* Mic Button */}
                <div className="ml-1 relative flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleMicClick}
                    className={`reset select-none outline-none font-medium transition-all duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap h-8 w-8 text-sm cursor-pointer origin-center inline-flex rounded-full
                      ${isListening
                        ? 'mic-active text-red-500'
                        : 'text-quiet hover:text-gray-700 dark:hover:text-gray-200'
                      }`}
                    aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                  >
                    <MicIcon size={20} />
                  </button>
                </div>

                {/* Send/Stop Button */}
                <div className="ml-1">
                  {loading ? (
                    <button
                      type="button"
                      onClick={handleStopClick}
                      className="reset select-none outline-none font-medium transition-all duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap bg-button-clr-bg border border-transparent text-inverse h-8 text-sm cursor-pointer origin-center active:scale-[0.95] active:duration-150 inline-flex aspect-[9/8] hover:bg-red-600 rounded-lg animate-pulse"
                      aria-label="Stop generating"
                    >
                      <div className="relative flex items-center justify-center">
                        <Square size={16} fill="currentColor" />
                      </div>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={message.trim().length === 0}
                      className="reset select-none outline-none font-medium transition-all duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap bg-button-clr-bg border border-transparent text-inverse h-8 text-sm cursor-pointer origin-center active:scale-[0.95] active:duration-150 inline-flex aspect-[9/8] hover:opacity-80 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Send message"
                    >
                      <div className="relative flex items-center justify-center">
                        <ArrowUpIcon />
                      </div>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default EmptyChatMessageInput;











'use client';

import { ChevronDown, Check, Loader2, X, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from '@headlessui/react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { MinimalProvider } from '@/lib/models/types';
import { useChat } from '@/lib/hooks/useChat';
import { GPTIcon, GeminiIcon, DeepSeekIcon, GrokIcon, AnthropicIcon, KimiIcon } from '@/components/ModelIcon';

// ... (existing constants remain unchanged)
// Model badges configuration
const MODEL_BADGES: Record<string, { text: string; color: string }> = {
  'claude-opus-4-1': { text: 'max', color: 'text-amber-500' },
  'gemini-3-flash': { text: 'new', color: 'text-cyan-400' },
  'gpt-5': { text: 'new', color: 'text-cyan-400' },
};

// Model subtitles
const MODEL_SUBTITLES: Record<string, string> = {
  'kimi-k2': 'Hosted in the US',
};

const DefaultIcon = Cpu;

// Provider Icons Mapping
const PROVIDER_ICONS: Record<string, React.ElementType> = {
  'openai': GPTIcon,
  'anthropic': AnthropicIcon,
  'google': GeminiIcon,
  'groq': GrokIcon,
  'deepseek': DeepSeekIcon,
  'xai': GrokIcon,
  'moonshot': KimiIcon,
};

interface ModelSelectorProps {
  compact?: boolean;
}

const ModelSelector = ({ compact = false }: ModelSelectorProps) => {
  const [providers, setProviders] = useState<MinimalProvider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { setChatModelProvider, chatModelProvider } = useChat();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ... (useEffect for loading providers and Memo hooks remain unchanged)
  useEffect(() => {
    const loadProviders = async () => {
      try {
        setIsLoading(true);
        const res = await fetch('/api/providers');

        if (!res.ok) {
          throw new Error('Failed to fetch providers');
        }

        const data: { providers: MinimalProvider[] } = await res.json();
        setProviders(data.providers);
      } catch (error) {
        console.error('Error loading providers:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProviders();
  }, []);

  // Flatten all models from all providers
  const allModels = useMemo(() => {
    const models = new Map<string, {
      key: string;
      name: string;
      providerId: string;
      providerName: string;
    }>();

    providers.forEach((provider) => {
      provider.chatModels.forEach((model) => {
        if (!models.has(model.name)) {
          models.set(model.name, {
            key: model.key,
            name: model.name,
            providerId: provider.id,
            providerName: provider.name,
          });
        }
      });
    });

    return Array.from(models.values());
  }, [providers]);

  // Get icon component for a provider ID or model name
  const getProviderIcon = (providerId: string, modelName?: string, modelKey?: string) => {
    const providerIdLower = providerId.toLowerCase();
    const modelNameLower = modelName?.toLowerCase() || '';
    const modelKeyLower = modelKey?.toLowerCase() || '';

    // Check provider ID first
    if (PROVIDER_ICONS[providerIdLower]) {
      return PROVIDER_ICONS[providerIdLower];
    }

    // Check model name and key for keywords
    if (modelNameLower.includes('gpt') || modelKeyLower.includes('gpt') ||
      modelNameLower.includes('openai') || modelKeyLower.includes('openai')) {
      return GPTIcon;
    }

    if (modelNameLower.includes('claude') || modelKeyLower.includes('claude') ||
      modelNameLower.includes('anthropic') || modelKeyLower.includes('anthropic')) {
      return AnthropicIcon;
    }

    if (modelNameLower.includes('gemini') || modelKeyLower.includes('gemini')) {
      return GeminiIcon;
    }

    if (modelNameLower.includes('deepseek') || modelKeyLower.includes('deepseek')) {
      return DeepSeekIcon;
    }

    if (modelNameLower.includes('grok') || modelKeyLower.includes('grok') ||
      modelNameLower.includes('xai') || modelKeyLower.includes('xai')) {
      return GrokIcon;
    }

    if (modelNameLower.includes('kimi') || modelKeyLower.includes('kimi') ||
      modelNameLower.includes('moonshot') || modelKeyLower.includes('moonshot')) {
      return KimiIcon;
    }

    return DefaultIcon;
  };

  // Get current model name
  const currentModelName = useMemo(() => {
    if (!chatModelProvider?.key || !chatModelProvider?.providerId) {
      return 'Model';
    }
    const model = allModels.find(
      (m) =>
        m.providerId === chatModelProvider.providerId &&
        m.key === chatModelProvider.key
    );
    return model?.name || 'Model';
  }, [allModels, chatModelProvider]);

  // Get current model for icon
  const currentModel = useMemo(() => {
    const model = allModels.find(
      (m) =>
        m.providerId === chatModelProvider?.providerId &&
        m.key === chatModelProvider?.key
    );
    return model;
  }, [allModels, chatModelProvider]);

  const handleModelSelect = (providerId: string, modelKey: string) => {
    setChatModelProvider({ providerId, key: modelKey });
    localStorage.setItem('chatModelProviderId', providerId);
    localStorage.setItem('chatModelKey', modelKey);
    setIsOpen(false);
  };

  // Get badge for a model
  const getModelBadge = (modelKey: string) => {
    const keyLower = modelKey.toLowerCase();
    for (const [key, badge] of Object.entries(MODEL_BADGES)) {
      if (keyLower.includes(key)) {
        return badge;
      }
    }
    return null;
  };

  // Get subtitle for a model
  const getModelSubtitle = (modelKey: string) => {
    const keyLower = modelKey.toLowerCase();
    for (const [key, subtitle] of Object.entries(MODEL_SUBTITLES)) {
      if (keyLower.includes(key)) {
        return subtitle;
      }
    }
    return null;
  };

  const ModelList = () => (
    <div className="py-2">
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-black/40 dark:text-white/40" size={24} />
        </div>
      ) : allModels.length === 0 ? (
        <div className="text-center py-12 px-4 text-black/60 dark:text-white/60 text-sm">
          No chat models configured
        </div>
      ) : (
        <div className="flex flex-col">
          {/* Best/Auto option at top */}
          <button
            onClick={() => {
              if (allModels.length > 0) {
                handleModelSelect(allModels[0].providerId, allModels[0].key);
              }
            }}
            type="button"
            className="px-4 py-3 flex items-center justify-between hover:bg-light-100 dark:hover:bg-dark-100 transition-colors duration-150"
          >
            <span className="text-[15px] font-medium text-cyan-500">Best</span>
            {chatModelProvider?.key === allModels[0]?.key && (
              <Check size={18} className="text-cyan-500" />
            )}
          </button>

          <div className="h-px bg-bg-300 mx-4 my-1" />

          {/* All models */}
          {allModels.map((model) => {
            const badge = getModelBadge(model.key);
            const subtitle = getModelSubtitle(model.key);
            const isSelected =
              chatModelProvider?.providerId === model.providerId &&
              chatModelProvider?.key === model.key;
            const ProviderIcon = getProviderIcon(model.providerId, model.name, model.key);

            return (
              <button
                key={`${model.providerId}-${model.key}`}
                onClick={() => handleModelSelect(model.providerId, model.key)}
                type="button"
                className={cn(
                  'px-4 py-2 flex items-center justify-between hover:bg-light-100 dark:hover:bg-dark-100 transition-colors duration-150 text-left',
                  isSelected && 'bg-light-100/50 dark:bg-dark-100/50'
                )}
              >
                <div className="flex items-center gap-2">
                  <ProviderIcon className="size-4 flex-shrink-0 text-quiet" />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-[12px]',
                          isSelected
                            ? 'text-cyan-500 font-medium'
                            : 'text-black dark:text-white'
                        )}
                      >
                        {model.name}
                      </span>
                      {badge && (
                        <span
                          className={cn(
                            'text-[10px] font-semibold px-1.5 py-0.5 rounded border',
                            badge.color,
                            badge.color.includes('amber')
                              ? 'border-amber-500/30 bg-amber-500/10'
                              : 'border-cyan-400/30 bg-cyan-400/10'
                          )}
                        >
                          {badge.text}
                        </span>
                      )}
                    </div>
                    {subtitle && (
                      <span className="text-xs text-black/40 dark:text-white/40 mt-0.5">
                        {subtitle}
                      </span>
                    )}
                  </div>
                </div>
                {isSelected && <Check size={18} className="text-cyan-500 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative">
      {compact ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "transition-all duration-200 select-none outline-none focus:outline-none focus:ring-0",
            "flex items-center justify-center aspect-[9/8] h-8 rounded-lg",
            isOpen
              ? "text-cyan-500 bg-cyan-500/10"
              : "text-black/50 dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 hover:text-black dark:hover:text-white"
          )}
        >
          <Cpu size={18} />
        </button>
      ) : (
        <div style={{ position: 'relative', transform: 'translateY(0px)', opacity: 1 }}>
          <span className="inline-flex">
            <button
              aria-label="Choose a model"
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              data-state={isOpen ? 'open' : 'closed'}
              className="reset interactable select-none [-webkit-user-drag:none] outline-none font-medium transition-[background-color,border-color,transform,color,opacity] duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap data-[state=open]:text-foreground data-[state=open]:bg-subtle text-quiet h-8 text-sm cursor-pointer origin-center active:scale-[0.97] active:duration-150 active:ease-out inline-flex rounded-full hover:text-foreground hover:bg-subtle px-3 relative"
            >

              <span className="text-box-trim-both pr-1" style={{ opacity: 1, transition: 'opacity 150ms 150ms' }}>
                {currentModelName}
              </span>
              <div className="flex items-center -mr-0.5" style={{ opacity: 1, transition: 'opacity 150ms 150ms' }}>
                <ChevronDown size={16} className="inline-flex shrink-0" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center" style={{ opacity: 0, transition: 'opacity 150ms' }} />
            </button>
          </span>
        </div>
      )}

      {/* Desktop Dropdown */}
      {/* Desktop Dropdown */}
      {!isMobile && (
        <>
          {isOpen && (
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
          )}
          <Transition
            show={isOpen}
            as={Fragment}
            enter="transition duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] origin-bottom-right transform-gpu"
            enterFrom="opacity-0 scale-95 translate-y-2"
            enterTo="opacity-100 scale-100 translate-y-0"
            leave="transition duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] origin-bottom-right transform-gpu"
            leaveFrom="opacity-100 scale-100 translate-y-0"
            leaveTo="opacity-0 scale-95 translate-y-2"
          >
            <div className="absolute bottom-full right-0 mb-2 w-56 z-50 bg-base border border-light-200 dark:border-dark-200 rounded-xl shadow-xl ring-1 ring-black/5 overflow-hidden flex flex-col will-change-[transform,opacity]">
              <div className="max-h-[80vh] max-w-[250px] overflow-y-auto py-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-scrollbar-bubble-token">
                <ModelList />
              </div>
            </div>
          </Transition>
        </>
      )}

      {/* Mobile Modal/Dropdown */}
      <Transition show={isMobile && isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setIsOpen(false)}>
          {/* Backdrop */}
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          </TransitionChild>

          {/* Panel Container */}
          <div className="fixed inset-0 flex items-end justify-center">
            <TransitionChild
              as={Fragment}
              enter="transform transition ease-out duration-300"
              enterFrom="translate-y-full"
              enterTo="translate-y-0"
              leave="transform transition ease-in duration-200"
              leaveFrom="translate-y-0"
              leaveTo="translate-y-full"
            >
              <DialogPanel className="bg-throne overflow-hidden w-full max-h-[70vh] rounded-t-3xl">
                {/* Mobile drag handle */}
                <div className="flex justify-center pt-3 pb-1">
                  <div className="w-12 h-1.5 bg-light-300 dark:bg-dark-300 rounded-full" />
                </div>

                {/* Header with close button */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-light-200/50 dark:border-dark-200/50">
                  <h3 className="text-sm font-medium text-quiet">
                    Select Model
                  </h3>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 hover:bg-light-100 dark:hover:bg-dark-100 rounded-lg transition-colors"
                  >
                    <X size={16} className="text-quiet" />
                  </button>
                </div>

                {/* Scrollable model list */}
                <div className="overflow-y-auto max-h-[60vh]">
                  <ModelList />
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default ModelSelector;





import React from 'react';

export const GPTIcon = ({ className = "size-4" }: { className?: string }) => (
    <svg
        fill="currentColor"
        fillRule="evenodd"
        height="1em"
        viewBox="0 0 24 24"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ flex: '0 0 auto', lineHeight: 1 }}
    >
        <title>ChatGPT</title>
        <path d="M21.55 10.004a5.416 5.416 0 00-.478-4.501c-1.217-2.09-3.662-3.166-6.05-2.66A5.59 5.59 0 0010.831 1C8.39.995 6.224 2.546 5.473 4.838A5.553 5.553 0 001.76 7.496a5.487 5.487 0 00.691 6.5 5.416 5.416 0 00.477 4.502c1.217 2.09 3.662 3.165 6.05 2.66A5.586 5.586 0 0013.168 23c2.443.006 4.61-1.546 5.361-3.84a5.553 5.553 0 003.715-2.66 5.488 5.488 0 00-.693-6.497v.001zm-8.381 11.558a4.199 4.199 0 01-2.675-.954c.034-.018.093-.05.132-.074l4.44-2.53a.71.71 0 00.364-.623v-6.176l1.877 1.069c.02.01.033.029.036.05v5.115c-.003 2.274-1.87 4.118-4.174 4.123zM4.192 17.78a4.059 4.059 0 01-.498-2.763c.032.02.09.055.131.078l4.44 2.53c.225.13.504.13.73 0l5.42-3.088v2.138a.068.068 0 01-.027.057L9.9 19.288c-1.999 1.136-4.552.46-5.707-1.51h-.001zM3.023 8.216A4.15 4.15 0 015.198 6.41l-.002.151v5.06a.711.711 0 00.364.624l5.42 3.087-1.876 1.07a.067.067 0 01-.063.005l-4.489-2.559c-1.995-1.14-2.679-3.658-1.53-5.63h.001zm15.417 3.54l-5.42-3.088L14.896 7.6a.067.067 0 01.063-.006l4.489 2.557c1.998 1.14 2.683 3.662 1.529 5.633a4.163 4.163 0 01-2.174 1.807V12.38a.71.71 0 00-.363-.623zm1.867-2.773a6.04 6.04 0 00-.132-.078l-4.44-2.53a.731.731 0 00-.729 0l-5.42 3.088V7.325a.068.068 0 01.027-.057L14.1 4.713c2-1.137 4.555-.46 5.707 1.513.487.833.664 1.809.499 2.757h.001zm-11.741 3.81l-1.877-1.068a.065.065 0 01-.036-.051V6.559c.001-2.277 1.873-4.122 4.181-4.12.976 0 1.92.338 2.671.954-.034.018-.092.05-.131.073l-4.44 2.53a.71.71 0 00-.365.623l-.003 6.173v.002zm1.02-2.168L12 9.25l2.414 1.375v2.75L12 14.75l-2.415-1.375v-2.75z"></path>
    </svg>
);

export const GoogleIcon = ({ className = "size-4" }: { className?: string }) => (
    <svg
        height="1em"
        viewBox="0 0 24 24"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ flex: '0 0 auto', lineHeight: 1 }}
    >
        <title>Google</title>
        <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
        />
        <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
        />
        <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
        />
        <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
        />
    </svg>
);

// Alias for backward compatibility
export const GeminiIcon = GoogleIcon;

export const DeepSeekIcon = ({ className = "size-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" fillRule="evenodd" height="1em" className={className} style={{ flex: 'none', lineHeight: 1 }} viewBox="0 0 24 24" width="1em"><title>DeepSeek</title><path d="M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z" /></svg>
);

export const AnthropicIcon = ({ className = "size-4" }: { className?: string }) => (
    <svg
        height="22.26"
        viewBox="0 0 35 24"
        fill="none"
        className={className}
        style={{ flex: '0 0 auto', lineHeight: 1 }}
    >
        <title>Anthropic</title>
        <path
            d="M24.5475 0H19.3384L28.8374 24H34.0465L24.5475 0Z"
            fill="currentColor"
        />
        <path
            d="M9.49897 0L0 24H5.31125L7.25395 18.96H17.1914L19.1341 24H24.4454L14.9464 0H9.49897ZM8.97193 14.5029L12.2227 6.06857L15.4735 14.5029H8.97193Z"
            fill="currentColor"
        />
    </svg>
);

export const GrokIcon = ({ className = "size-4" }: { className?: string }) => (
    <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ flex: '0 0 auto', lineHeight: 1 }}
    >
        <title>Grok</title>
        <path
            d="M2.30047 8.77631L12.0474 23H16.3799L6.63183 8.77631H2.30047ZM6.6285 16.6762L2.29492 23H6.63072L8.79584 19.8387L6.6285 16.6762ZM17.3709 1L9.88007 11.9308L12.0474 15.0944L21.7067 1H17.3709ZM18.1555 7.76374V23H21.7067V2.5818L18.1555 7.76374Z"
            fill="currentColor"
        />
    </svg>
);

export const KimiIcon = ({ className = "size-4" }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        fillRule="evenodd"
        height="1em"
        style={{ flex: 'none', lineHeight: 1 }}
        viewBox="0 0 24 24"
        width="1em"
        className={className}
    >
        <title>Kimi</title>
        <path d="M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z" />
        <path d="M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z" />
    </svg>
);


