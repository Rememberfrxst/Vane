import { cn } from '@/lib/utils';
import { Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import Attach from './MessageInputActions/Attach';
import Optimization from './MessageInputActions/Optimization';
import ModelSelector from './MessageInputActions/ChatModelSelector';
import { useChat } from '@/lib/hooks/useChat';
import { ArrowUpIcon, MicIcon } from './icons';

import { useSpeechToText } from '@/lib/hooks/useSpeechToText';

const MessageInput = () => {
  const { loading, sendMessage, stopGeneration } = useChat();

  const [copilotEnabled, setCopilotEnabled] = useState(false);
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLDivElement | null>(null);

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
    autoStopDelay: 1000,
  });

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
    if (inputRef.current) {
      inputRef.current.innerText = '';
    }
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
          className="bg-button-clr-bg text-inverse transition-all duration-200 rounded-lg h-8 aspect-[9/8] flex items-center justify-center active:scale-95"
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
        <MicIcon size={16} />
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
                  <div className="px-3.5 grid grid-rows-[1fr_auto] grid-cols-3">
                    {/* Input container */}
                    <div className="overflow-hidden relative flex h-full w-full col-start-1 col-end-4 pb-3">
                      <div className="w-full relative font-alte resize-none" style={{ minHeight: '1.5em' }}>
                        <div
                          ref={inputRef}
                          contentEditable={true}
                          role="textbox"
                          spellCheck={true}
                          id="ask-input"
                          className="overflow-auto max-h-[45vh] lg:max-h-[40vh] sm:max-h-[25vh] outline-none font-alte resize-none caret-black dark:caret-white text-black dark:text-white bg-transparent scrollbar-subtle size-full placeholder:text-quiter"
                          style={{
                            userSelect: 'text',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                          }}
                          onInput={(e) => setMessage(e.currentTarget.innerText || '')}
                          onKeyDown={handleKeyDown}
                        />

                        {/* Custom Placeholder */}
                        {message.length === 0 && (
                          <div aria-hidden="true">
                            <div className="absolute inset-0 pointer-events-none select-none text-black/50 dark:text-white/50">
                              {isListening ? 'Listening...' : 'Ask a follow-up'}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {/* Bottom controls - left side */}
                    <div className="gap-1 flex col-start-1 row-start-2 -ml-1">
                      <div className="gap-1 flex items-center">
                        <Attach />
                      </div>
                    </div>

                    {/* Bottom controls - right side */}
                    <div className="flex items-center justify-self-end col-start-3 row-start-2 gap-[8px]">
                      <div className="flex flex-row items-center space-x-1">
                        <ModelSelector openUpwards={true} />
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
