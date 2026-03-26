'use client';

import { ChevronDown, Check, X, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from '@headlessui/react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useChat } from '@/lib/hooks/useChat';
import { GPTIcon, GeminiIcon, DeepSeekIcon, AnthropicIcon, KimiIcon } from '@/components/ModelIcon';

// ─── Hardcoded latest models — one per provider, no Groq ─────────────────────

interface StaticModel {
  key: string;
  name: string;
  providerId: string;
  providerName: string;
  badge?: { text: string; color: string };
  subtitle?: string;
}

const STATIC_MODELS: StaticModel[] = [
  {
    key: 'gpt-5.2',
    name: 'GPT 5.2',
    providerId: 'openai',
    providerName: 'OpenAI',
    badge: { text: 'new', color: 'text-cyan-400' },
  },
  {
    key: 'models/gemini-1.5-pro',
    name: 'Gemini 3',
    providerId: 'gemini',
    providerName: 'Google',
  },
  {
    key: 'claude-opus-4-5-20251101',
    name: 'Claude 4.5 Opus',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    badge: { text: 'max', color: 'text-amber-500' },
  },
  {
    key: 'claude-sonnet-4-5-20250929',
    name: 'Claude 4.5 Sonnet',
    providerId: 'anthropic',
    providerName: 'Anthropic',
  },
  {
    key: 'deepseek-chat',
    name: 'DeepSeek V3.2',
    providerId: 'deepseek',
    providerName: 'DeepSeek',
  },
  {
    key: 'kimi-k2.5',
    name: 'Kimi K2.5',
    providerId: 'moonshot',
    providerName: 'Moonshot AI',
    subtitle: 'Long-context model',
  },
];

// ─── Provider icon mapping ───────────────────────────────────────────────────

const DefaultIcon = Cpu;

const PROVIDER_ICONS: Record<string, React.ElementType> = {
  'openai': GPTIcon,
  'anthropic': AnthropicIcon,
  'gemini': GeminiIcon,
  'google': GeminiIcon,
  'deepseek': DeepSeekIcon,
  'moonshot': KimiIcon,
};

const getProviderIcon = (providerId: string, modelName?: string, modelKey?: string): React.ElementType => {
  const providerIdLower = providerId.toLowerCase();
  const modelNameLower = modelName?.toLowerCase() || '';
  const modelKeyLower = modelKey?.toLowerCase() || '';

  if (PROVIDER_ICONS[providerIdLower]) {
    return PROVIDER_ICONS[providerIdLower];
  }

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

  if (modelNameLower.includes('kimi') || modelKeyLower.includes('kimi') ||
    modelNameLower.includes('moonshot') || modelKeyLower.includes('moonshot')) {
    return KimiIcon;
  }

  return DefaultIcon;
};

// ─── Main component ──────────────────────────────────────────────────────────

interface ModelSelectorProps {
  compact?: boolean;
  openUpwards?: boolean;
}

const ModelSelector = ({ compact = false, openUpwards = false }: ModelSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { setChatModelProvider, chatModelProvider, thinking, setThinking } = useChat();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get current model name
  const currentModelName = useMemo(() => {
    if (!chatModelProvider?.key || !chatModelProvider?.providerId) {
      return 'Model';
    }
    const model = STATIC_MODELS.find(
      (m) =>
        m.providerId === chatModelProvider.providerId &&
        m.key === chatModelProvider.key,
    );
    return model?.name || 'Model';
  }, [chatModelProvider]);

  const handleModelSelect = (providerId: string, modelKey: string) => {
    setChatModelProvider({ providerId, key: modelKey });
    localStorage.setItem('chatModelProviderId', providerId);
    localStorage.setItem('chatModelKey', modelKey);
    setIsOpen(false);
  };

  // Check if current model supports thinking
  const currentModelSupportsThinking = useMemo(() => {
    if (!chatModelProvider?.key) return false;
    return chatModelProvider.key === 'kimi-k2.5' || chatModelProvider.key === 'kimi-k2';
  }, [chatModelProvider]);

  // ─── Model list ────────────────────────────────────────────────────────────

  const ModelList = () => (
    <div className="py-2 px-1.5">
      <div className="flex flex-col">
        {/* All models */}
        {STATIC_MODELS.map((model) => {
          const isSelected =
            chatModelProvider?.providerId === model.providerId &&
            chatModelProvider?.key === model.key;
          const isThinkingModel =
            model.key === 'kimi-k2.5' || model.key === 'kimi-k2';
          const ProviderIcon = getProviderIcon(model.providerId, model.name, model.key);

          const modelButton = (
            <button
              onClick={() => handleModelSelect(model.providerId, model.key)}
              type="button"
              className={cn(
                'w-full px-1.5 py-2.5 flex items-center justify-between hover:bg-light-100 dark:hover:bg-dark-100 transition-colors duration-150 text-left rounded-lg',
                isSelected && !isThinkingModel && 'bg-subtler',
              )}
            >
              <div className="flex items-center gap-2.5">
                <ProviderIcon className="size-4 flex-shrink-0 text-quiet" />
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'text-[13px]',
                        isSelected
                          ? 'text-cyan-500 font-medium'
                          : 'text-black dark:text-white',
                      )}
                    >
                      {model.name}
                    </span>
                    {model.badge && (
                      <span
                        className={cn(
                          'text-[10px] font-semibold px-1.5 py-0.5 rounded border',
                          model.badge.color,
                          model.badge.color.includes('amber')
                            ? 'border-amber-500/30 bg-amber-500/10'
                            : 'border-cyan-400/30 bg-cyan-400/10',
                        )}
                      >
                        {model.badge.text}
                      </span>
                    )}
                  </div>
                  {model.subtitle && (
                    <span className="text-[11px] text-black/40 dark:text-white/40 mt-0.5">
                      {model.subtitle}
                    </span>
                  )}
                </div>
              </div>
              {isSelected && (
                <Check size={18} className="text-cyan-500 flex-shrink-0" />
              )}
            </button>
          );

          // Kimi selected — wrap model card + thinking toggle in one bg-subtler card
          if (isSelected && isThinkingModel) {
            return (
              <div key={`${model.providerId}-${model.key}`} className="bg-subtler rounded-lg">
                {modelButton}
                <div className="px-1.5 pb-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setThinking(!thinking);
                    }}
                    className="w-full py-1 flex items-center justify-between transition-colors duration-150"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="size-4 flex-shrink-0" />
                      <span className="text-[0.925rem] font-alte text-quiet">
                        Extended thinking
                      </span>
                    </div>
                    <div
                      className={cn(
                        'relative w-7 h-[16px] rounded-full transition-colors duration-200 flex-shrink-0',
                        thinking ? 'bg-super' : 'bg-black/15 dark:bg-white/15',
                      )}
                    >
                      <div
                        className={cn(
                          'absolute top-[2px] w-[12px] h-[12px] rounded-full bg-white shadow-sm transition-transform duration-200',
                          thinking ? 'translate-x-[13px]' : 'translate-x-[2px]',
                        )}
                      />
                    </div>
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div key={`${model.providerId}-${model.key}`}>
              {modelButton}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative">
      {compact ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'transition-all duration-200 select-none outline-none focus:outline-none focus:ring-0',
            'flex items-center justify-center aspect-[9/8] h-8 rounded-lg',
            isOpen
              ? 'text-cyan-500 bg-cyan-500/10'
              : 'text-black/50 dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 hover:text-black dark:hover:text-white',
          )}
        >
          <Cpu size={18} />
        </button>
      ) : (
        <div
          style={{
            position: 'relative',
            transform: 'translateY(0px)',
            opacity: 1,
          }}
        >
          <span className="inline-flex">
            <button
              aria-label="Choose a model"
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              data-state={isOpen ? 'open' : 'closed'}
              className="reset interactable select-none [-webkit-user-drag:none] outline-none transition-[background-color,border-color,transform,color,opacity] duration-300 ease-out font-alte text-center items-center justify-center leading-loose whitespace-nowrap data-[state=open]:text-foreground data-[state=open]:bg-subtle text-quiet h-8 text-[1rem] cursor-pointer origin-center active:scale-[0.97] active:duration-150 active:ease-out inline-flex rounded-full hover:text-foreground hover:bg-subtle px-3 relative"
            >
              <span
                className="text-box-trim-both pr-1"
                style={{ opacity: 1, transition: 'opacity 150ms 150ms' }}
              >
                {currentModelName}
              </span>
              <div
                className="flex items-center -mr-0.5"
                style={{ opacity: 1, transition: 'opacity 150ms 150ms' }}
              >
                <ChevronDown size={16} className="inline-flex shrink-0" />
              </div>
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ opacity: 0, transition: 'opacity 150ms' }}
              />
            </button>
          </span>
        </div>
      )}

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
            enter="transition duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] transform-gpu"
            enterFrom={cn('opacity-0 scale-95', openUpwards ? 'translate-y-2' : '-translate-y-2')}
            enterTo="opacity-100 scale-100 translate-y-0"
            leave="transition duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] transform-gpu"
            leaveFrom="opacity-100 scale-100 translate-y-0"
            leaveTo={cn('opacity-0 scale-95', openUpwards ? 'translate-y-2' : '-translate-y-2')}
          >
            <div className={cn(
              'absolute right-0 w-56 z-50 bg-base border border-light-200 dark:border-dark-200 rounded-xl shadow-xl ring-1 ring-black/5 overflow-hidden flex flex-col will-change-[transform,opacity]',
              openUpwards ? 'bottom-full mb-2' : 'top-full mt-2',
            )}>
              <div className="max-h-[80vh] max-w-[250px] overflow-y-auto py-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-scrollbar-bubble-token">
                <ModelList />
              </div>
            </div>
          </Transition>
        </>
      )}

      {/* Mobile Bottom Sheet */}
      <Transition show={isMobile && isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setIsOpen(false)}
        >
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
