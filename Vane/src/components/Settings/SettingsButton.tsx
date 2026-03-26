'use client';

import {
  Settings,
  Sliders,
  PenTool,
  ChevronRight,
  Globe,
  HelpCircle,
} from 'lucide-react';
import { useState, Fragment } from 'react';
import SettingsDialogue from './SettingsDialogue';
import { AnimatePresence } from 'framer-motion';
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from '@headlessui/react';

const SettingsButton = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [initialSection, setInitialSection] = useState<string | undefined>(undefined);

  const openSettings = (section: string) => {
    setInitialSection(section);
    setIsOpen(true);
  };

  const menuItems = [
    { key: 'preferences', name: 'Preferences', icon: Sliders },
    { key: 'personalization', name: 'Personalization', icon: PenTool },
  ];

  return (
    <>
      <Popover className="relative">
        <PopoverButton className="focus:outline-none focus:ring-0">
          <div className="p-2.5 rounded-full text-black/70 dark:text-white/70 duration-200 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5">
            <Settings
              size={19}
              className="cursor-pointer transition-transform duration-300 hover:rotate-90"
            />
          </div>
        </PopoverButton>

        <Transition
          as={Fragment}
          enter="transition ease-out duration-150"
          enterFrom="opacity-0 translate-y-1 scale-[0.97]"
          enterTo="opacity-100 translate-y-0 scale-100"
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100 translate-y-0 scale-100"
          leaveTo="opacity-0 translate-y-1 scale-[0.97]"
        >
          <PopoverPanel className="absolute z-[100] bottom-0 left-full ml-4 min-w-[230px]">
            <div className="bg-light-primary dark:bg-dark-primary shadow-xl border border-light-200 dark:border-dark-200/50 p-1.5 rounded-xl flex flex-col ring-1 ring-black/5 dark:ring-white/5">

              {/* Main settings items */}
              <div className="flex flex-col">
                {menuItems.map((item) => (
                  <PopoverButton
                    key={item.key}
                    as="button"
                    onClick={() => openSettings(item.key)}
                    className="flex min-w-full select-none items-center font-sans text-black/80 dark:text-white/80 focus:outline-none focus-visible:outline-none hover:bg-light-200/60 dark:hover:bg-dark-200/60 cursor-pointer rounded-lg gap-2 text-sm px-2 py-2 transition-colors duration-150"
                  >
                    <div className="flex-1 grid grid-cols-[auto_1fr] gap-x-2.5 items-center">
                      <div className="flex shrink-0 items-center">
                        <item.icon size={16} className="text-black/60 dark:text-white/60" />
                      </div>
                      <div className="col-start-2 min-w-0 text-left font-medium text-sm">
                        {item.name}
                      </div>
                    </div>
                  </PopoverButton>
                ))}

                {/* All Settings */}
                <PopoverButton
                  as="button"
                  onClick={() => openSettings('preferences')}
                  className="flex min-w-full select-none items-center font-sans text-black/80 dark:text-white/80 focus:outline-none focus-visible:outline-none hover:bg-light-200/60 dark:hover:bg-dark-200/60 cursor-pointer rounded-lg gap-2 text-sm px-2 py-2 transition-colors duration-150"
                >
                  <div className="flex-1 grid grid-cols-[auto_1fr] gap-x-2.5 items-center">
                    <div className="flex shrink-0 items-center">
                      <Settings size={16} className="text-black/60 dark:text-white/60" />
                    </div>
                    <div className="col-start-2 min-w-0 text-left font-medium text-sm">
                      All settings
                    </div>
                  </div>
                </PopoverButton>
              </div>

              <div role="separator" className="border-t border-light-200 dark:border-dark-200/50 my-1 mx-1" />

              {/* Bottom items */}
              <div className="flex flex-col">
                {/* Language */}
                <button
                  type="button"
                  className="flex min-w-full select-none items-center font-sans text-black/80 dark:text-white/80 focus:outline-none focus-visible:outline-none hover:bg-light-200/60 dark:hover:bg-dark-200/60 cursor-pointer rounded-lg text-sm px-2 py-2 transition-colors duration-150"
                >
                  <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-x-2.5 items-center w-full">
                    <div className="flex shrink-0 items-center">
                      <Globe size={16} className="text-black/60 dark:text-white/60" />
                    </div>
                    <div className="col-start-2 min-w-0 text-left font-medium text-sm">
                      Language
                    </div>
                    <div className="col-start-3">
                      <ChevronRight size={14} className="text-black/30 dark:text-white/30" />
                    </div>
                  </div>
                </button>

                {/* Help */}
                <button
                  type="button"
                  className="flex min-w-full select-none items-center font-sans text-black/80 dark:text-white/80 focus:outline-none focus-visible:outline-none hover:bg-light-200/60 dark:hover:bg-dark-200/60 cursor-pointer rounded-lg text-sm px-2 py-2 transition-colors duration-150"
                >
                  <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-x-2.5 items-center w-full">
                    <div className="flex shrink-0 items-center">
                      <HelpCircle size={16} className="text-black/60 dark:text-white/60" />
                    </div>
                    <div className="col-start-2 min-w-0 text-left font-medium text-sm">
                      Help
                    </div>
                    <div className="col-start-3">
                      <ChevronRight size={14} className="text-black/30 dark:text-white/30" />
                    </div>
                  </div>
                </button>
              </div>

            </div>
          </PopoverPanel>
        </Transition>
      </Popover>

      <AnimatePresence>
        {isOpen && (
          <SettingsDialogue
            isOpen={isOpen}
            setIsOpen={setIsOpen}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default SettingsButton;
