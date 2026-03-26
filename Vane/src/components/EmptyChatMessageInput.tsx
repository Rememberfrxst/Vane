import { ArrowUpIcon, MicIcon } from './icons';
import { useEffect, useRef, useState } from 'react';
import Optimization from './MessageInputActions/Optimization';
import Attach from './MessageInputActions/Attach';
import { useChat } from '@/lib/hooks/useChat';
import ModelSelector from './MessageInputActions/ChatModelSelector';
import { Square } from 'lucide-react';
import { useSpeechToText } from '@/lib/hooks/useSpeechToText';
import { EmptyChatSuggestions } from './EmptyChatSuggestions';

const EmptyChatMessageInput = () => {
  const { sendMessage, loading, stopGeneration } = useChat();

  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLDivElement | null>(null);

  const setInputMessage = (text: string) => {
    setMessage(text);
    if (inputRef.current) {
      inputRef.current.innerText = text;
      inputRef.current.focus();
      
      const range = document.createRange();
      const sel = window.getSelection();
      if (sel) {
        range.selectNodeContents(inputRef.current);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  };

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

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full relative"
    >
      <div className="relative">
        <div className="bg-base rounded-2xl" data-ask-input-container="true">
          <div className="relative rounded-2xl border-subtlest ring-subtlest divide-subtlest bg-base">
            <div className="">
              <span className="grow block">
                <div className="relative rounded-2xl">
                  <div className="bg-raised w-full outline-none grid items-center border rounded-2xl duration-75 transition-all border-subtle shadow-sm dark:shadow-md shadow-super/10 dark:shadow-black/10 px-0 pt-3 pb-3 gap-y-md">
                    <div className="px-3.5 grid-rows-[1fr_auto] grid grid-cols-3 w-full">
                      {/* Textarea Row */}
                      <div className="overflow-hidden relative flex h-full w-full col-start-1 col-end-4 pb-3">
                        <div className="w-full relative font-alte" style={{ minHeight: '2em' }}>
                          <div
                            ref={inputRef}
                            contentEditable={true}
                            role="textbox"
                            spellCheck={true}
                            id="ask-input"
                            className="overflow-auto max-h-[45vh] lg:max-h-[40vh] sm:max-h-[25vh] outline-none resize-none caret-super selection:bg-super/30 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super text-foreground bg-transparent scrollbar-subtle size-full placeholder:text-quiter"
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
                              <div className="absolute inset-0 pointer-events-none select-none text-quiter">
                                {isListening ? "Listening..." : "Ask anything..."}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Left Side - Attach */}
                      <div className="gap-sm flex col-start-1 row-start-2 -ml-two">
                        <div className="gap-sm flex items-center">
                          <Attach />
                        </div>
                      </div>

                      {/* Right Side - Model, Mic, Submit */}
                      <div className="flex items-center justify-self-end gap-[8px] col-start-3 row-start-2">
                        <ModelSelector />

                        {/* Mic Button */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={handleMicClick}
                            className={`reset interactable select-none [-webkit-user-drag:none] outline-none font-semimedium transition-[background-color,border-color,transform,color,opacity] duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap h-8 text-sm cursor-pointer origin-center active:scale-[0.97] active:duration-150 active:ease-outExpo inline-flex rounded-full aspect-square p-0 
                              ${isListening
                                ? 'mic-active text-red-500 bg-quiet'
                                : 'text-quiet hover:text-foreground hover:bg-quiet'
                              }`}
                            aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                          >
                            <div className="relative flex items-center justify-center">
                              <div className="inline-flex" style={{ opacity: 1, transition: 'opacity 150ms 150ms' }}>
                                <MicIcon size={16} />
                              </div>
                            </div>
                          </button>
                        </div>

                        {/* Send/Stop Button */}
                        <button
                          type={loading ? "button" : "submit"}
                          onClick={loading ? handleStopClick : undefined}
                          disabled={!loading && message.trim().length === 0}
                          className="reset interactable select-none [-webkit-user-drag:none] outline-none font-semimedium transition-[background-color,border-color,transform,color,opacity] duration-300 ease-out font-sans text-center items-center justify-center leading-loose whitespace-nowrap data-[state=open]:opacity-80 text-inverse border border-transparent bg-button-clr-bg h-8 text-sm cursor-pointer origin-center active:scale-[0.97] active:duration-150 active:ease-outExpo inline-flex rounded-full aspect-square p-0 hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label={loading ? "Stop generating" : "Send message"}
                        >
                          <div className="relative flex items-center justify-center">
                            <div className="inline-flex" style={{ opacity: 1, transition: 'opacity 150ms 150ms' }}>
                              {loading ? (
                                <Square size={16} fill="currentColor" />
                              ) : (
                                <ArrowUpIcon />
                              )}
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div data-type="portal"></div>
                  </div>
                </div>
              </span>
            </div>
          </div>
        </div>
        <div className="mt-md absolute top-full inset-x-0 hidden md:block"></div>
      </div>
      <EmptyChatSuggestions setInputMessage={setInputMessage} />
    </form>
  );
};

export default EmptyChatMessageInput;
