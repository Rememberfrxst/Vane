'use client';

import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Switch,
} from '@headlessui/react';
import {
  GlobeIcon,
  GraduationCapIcon,
  NetworkIcon,
} from '@phosphor-icons/react';
import {
  File,
  LoaderCircle,
  Lock,
  Paperclip,
  Plug,
  Plus,
  Trash,
  ChevronRight,
  Telescope
} from 'lucide-react';
import { useRef, useState } from 'react';
import { useChat } from '@/lib/hooks/useChat';
import { AnimatePresence, motion } from 'motion/react';

const sourcesList = [
  {
    name: 'Web',
    key: 'web',
    icon: <GlobeIcon className="h-[16px] w-auto" />,
  },
  {
    name: 'Academic',
    key: 'academic',
    icon: <GraduationCapIcon className="h-[16px] w-auto" />,
  },
  {
    name: 'Social',
    key: 'discussions',
    icon: <NetworkIcon className="h-[16px] w-auto" />,
  },
];

const Attach = () => {
  const { files, setFiles, setFileIds, fileIds, sources, setSources, optimizationMode, setOptimizationMode } = useChat();
  const [loading, setLoading] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoading(true);
    const data = new FormData();

    for (let i = 0; i < e.target.files!.length; i++) {
      data.append('files', e.target.files![i]);
    }

    const embeddingModelProvider = localStorage.getItem('embeddingModelProviderId');
    const embeddingModel = localStorage.getItem('embeddingModelKey');

    data.append('embedding_model_provider_id', embeddingModelProvider!);
    data.append('embedding_model_key', embeddingModel!);

    try {
      const res = await fetch(`/api/uploads`, {
        method: 'POST',
        body: data,
      });

      const resData = await res.json();
      setFiles([...files, ...resData.files]);
      setFileIds([...fileIds, ...resData.files.map((file: any) => file.fileId)]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Popover className="relative z-50">
      {({ open, close }) => (
        <>
          <PopoverButton
            type="button"
            className={cn(
              "flex items-center justify-center bg-base hover:bg-light-200 dark:hover:bg-dark-200 p-2 rounded-full border border-subtlest focus:outline-none transition-all duration-200",
              open ? "text-black dark:text-white" : "text-black/50 dark:text-white/50",
              loading && "opacity-50 pointer-events-none"
            )}
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle size={18} className="text-sky-500 animate-spin" />
            ) : (
              <Plus size={18} />
            )}
          </PopoverButton>

          <AnimatePresence>
            {open && (
              <PopoverPanel
                className="absolute z-50 bottom-full left-0 mb-2 w-[240px]"
                static
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="origin-bottom-left bg-raised border border-subtlest rounded-xl shadow-xl p-1.5 flex flex-col relative"
                >
                  <input
                    type="file"
                    onChange={(e) => {
                      handleChange(e);
                      close();
                    }}
                    ref={fileInputRef}
                    accept=".pdf,.docx,.txt"
                    multiple
                    hidden
                  />

                  {files.length > 0 && (
                    <div className="mb-2">
                      <div className="flex flex-row items-center justify-between px-3 py-1.5">
                        <h4 className="text-black/50 dark:text-white/50 text-[10px] font-semibold uppercase tracking-wider">
                          Attached
                        </h4>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setFiles([]);
                            setFileIds([]);
                          }}
                          className="flex flex-row items-center gap-1 text-black/40 dark:text-white/40 hover:text-red-500 transition duration-200 text-[9px] uppercase font-bold"
                        >
                          <Trash size={10} />
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-col gap-0.5 px-0.5 max-h-[150px] overflow-y-auto">
                        {files.map((file, i) => (
                          <div
                            key={i}
                            className="flex flex-row items-center justify-start w-full gap-2.5 px-2 py-1.5 rounded-lg bg-light-200/50 dark:bg-dark-200/50"
                          >
                            <div className="bg-light-300 dark:bg-dark-300 flex items-center justify-center w-5 h-5 rounded-md flex-shrink-0">
                              <File
                                size={12}
                                className="text-black/70 dark:text-white/70"
                              />
                            </div>
                            <p className="text-black/80 dark:text-white/80 text-[11px] font-medium truncate flex-1 leading-none" title={file.fileName}>
                              {file.fileName}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="h-px bg-light-200 dark:bg-dark-200 mt-2 mx-1" />
                    </div>
                  )}

                  <div className="flex flex-col gap-0.5">
                    {/* Upload files or images */}
                    <div
                      role="menuitem"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-w-full w-full flex select-none items-center font-sans focus:outline-none focus-visible:outline-none hover:bg-light-100 dark:hover:bg-dark-100 cursor-pointer rounded-lg gap-2 text-sm p-2 transition-colors group"
                      tabIndex={0}
                    >
                      <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-y-0.5 items-center">
                        <div className="empty:hidden flex shrink-0 items-center mr-2 text-black/70 dark:text-white/70">
                          <Paperclip size={16} className="inline-flex shrink-0" />
                        </div>
                        <div className="col-start-2 min-w-0">
                          <div className="flex items-center gap-1">
                            <div className="min-w-0 text-[14px] font-medium text-black/80 dark:text-white/80 whitespace-nowrap overflow-hidden text-ellipsis">
                              Upload files or images
                            </div>
                          </div>
                        </div>
                        <div className="col-start-3 ml-2">
                          <div className="empty:hidden flex shrink-0 items-center text-[10px] text-black/40 dark:text-white/40 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                            Ctrl+U
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Connectors and sources (Hover Sub-menu) */}
                    <div
                      className="relative"
                      onMouseEnter={() => setShowSources(true)}
                      onMouseLeave={() => setShowSources(false)}
                    >
                      <div
                        role="menuitem"
                        className={cn(
                          "min-w-full w-full flex select-none items-center font-sans focus:outline-none focus-visible:outline-none hover:bg-light-100 dark:hover:bg-dark-100 cursor-pointer rounded-lg gap-2 text-sm p-2 transition-colors group",
                          showSources && "bg-base"
                        )}
                        tabIndex={0}
                      >
                        <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-y-0.5 items-center">
                          <div className="empty:hidden flex shrink-0 items-center mr-2 text-black/70 dark:text-white/70">
                            <Plug size={18} className="inline-flex shrink-0" />
                          </div>
                          <div className="col-start-2 min-w-0">
                            <div className="flex items-center gap-1">
                              <div className="min-w-0 text-[14px] font-medium text-black/80 dark:text-white/80 whitespace-nowrap overflow-hidden text-ellipsis">
                                Connectors and sources
                              </div>
                            </div>
                          </div>
                          <div className="col-start-3 ml-2">
                            <div className="empty:hidden flex shrink-0 items-center text-black/30 dark:text-white/30">
                              <ChevronRight size={14} className={cn("inline-flex shrink-0 transition-opacity", showSources ? "opacity-100" : "opacity-0 group-hover:opacity-100")} />
                            </div>
                          </div>
                        </div>
                      </div>

                      <AnimatePresence>
                        {showSources && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.96, x: -8 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.96, x: -8 }}
                            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute z-50 top-0 left-[102%] w-56 bg-light-primary dark:bg-dark-primary border border-light-200 dark:border-dark-200 rounded-xl shadow-xl p-1.5 flex flex-col"
                          >
                            {sourcesList.map((source, i) => (
                              <div
                                key={i}
                                className="flex flex-row justify-between items-center hover:bg-light-100 dark:hover:bg-dark-100 rounded-lg py-2.5 px-3 cursor-pointer transition-colors"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (!sources.includes(source.key)) {
                                    setSources([...sources, source.key]);
                                  } else {
                                    setSources(sources.filter((s) => s !== source.key));
                                  }
                                }}
                              >
                                <div className="flex items-center gap-2.5 text-black/80 dark:text-white/80">
                                  {source.icon}
                                  <span className="text-[14px] font-medium">{source.name}</span>
                                </div>
                                <Switch
                                  checked={sources.includes(source.key)}
                                  className="group relative flex h-4 w-7 shrink-0 cursor-pointer rounded-full bg-light-200 dark:bg-white/10 p-0.5 transition-colors duration-200 ease-in-out focus:outline-none data-[checked]:bg-sky-500"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none inline-block size-3 translate-x-0 group-data-[checked]:translate-x-3 rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                                  />
                                </Switch>
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="border-t border-light-200 dark:border-dark-200 my-1 mx-2" />

                    {/* Deep research */}
                    <div
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOptimizationMode(optimizationMode === 'quality' ? 'balanced' : 'quality');
                        close();
                      }}
                      className={cn(
                        "min-w-full w-full flex select-none items-center font-sans focus:outline-none focus-visible:outline-none hover:bg-light-100 dark:hover:bg-dark-100 cursor-pointer rounded-lg gap-2 text-sm p-2 transition-colors group",
                        optimizationMode === 'quality' && "bg-light-100 dark:bg-dark-100"
                      )}
                      tabIndex={0}
                    >
                      <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-y-0.5 items-center">
                        <div className="empty:hidden flex shrink-0 items-center mr-2 text-black/70 dark:text-white/70">
                          <Telescope size={16} className={cn("inline-flex shrink-0", optimizationMode === 'quality' && "text-sky-500")} />
                        </div>
                        <div className="col-start-2 min-w-0">
                          <div className="flex items-center gap-1">
                            <div className={cn(
                              "min-w-0 text-[14px] font-medium transition-colors whitespace-nowrap overflow-hidden text-ellipsis",
                              optimizationMode === 'quality'
                                ? "text-sky-500"
                                : "text-black/80 dark:text-white/80"
                            )}>
                              Deep research
                            </div>
                          </div>
                        </div>
                        <div className="col-start-3 ml-2">
                        </div>
                      </div>
                    </div>

                  </div>
                </motion.div>
              </PopoverPanel>
            )}
          </AnimatePresence>
        </>
      )}
    </Popover>
  );
};

export default Attach;
