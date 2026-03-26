'use client';

import { cn } from '@/lib/utils';
import {
    BookOpenText,
    Home,
    Settings,
    Plus,
} from 'lucide-react';
import { useSelectedLayoutSegments, useRouter } from 'next/navigation';
import React, { useState, useEffect, createContext, useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import SettingsDialogue from './Settings/SettingsDialogue';
import { AnimatePresence } from 'framer-motion';
import { SearchIcon, CardsIcon, DeeptorchIcon, DeeptorchlunIcon } from './icons';

// Context for sidebar state management
interface SidebarContextType {
    isOpen: boolean;
    openSidebar: () => void;
    closeSidebar: () => void;
    toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | null>(null);

export const useMobileSidebar = () => {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error('useMobileSidebar must be used within MobileSidebarProvider');
    }
    return context;
};

export const MobileSidebarProvider = ({ children }: { children: ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);

    const openSidebar = () => setIsOpen(true);
    const closeSidebar = () => setIsOpen(false);
    const toggleSidebar = () => setIsOpen(prev => !prev);

    return (
        <SidebarContext.Provider value={{ isOpen, openSidebar, closeSidebar, toggleSidebar }}>
            {children}
            <MobileSidebarDrawer isOpen={isOpen} onClose={closeSidebar} />
        </SidebarContext.Provider>
    );
};

interface MobileSidebarDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

const MobileSidebarDrawer = ({ isOpen, onClose }: MobileSidebarDrawerProps) => {
    const segments = useSelectedLayoutSegments();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const navLinks = [
        {
            icon: Home,
            href: '/',
            active: segments.length === 0 || segments.includes('c'),
            label: 'Home',
        },
        {
            icon: CardsIcon,
            href: '/discover',
            active: segments.includes('discover'),
            label: 'Discover',
        },
        {
            icon: BookOpenText,
            href: '/library',
            active: segments.includes('library'),
            label: 'Library',
        },
    ];

    // Fast navigation handler
    const handleNavigation = (href: string) => {
        onClose();
        router.push(href);
    };

    // Open settings modal
    const handleOpenSettings = () => {
        onClose();
        // Small delay to let sidebar close animation complete
        setTimeout(() => {
            setSettingsOpen(true);
        }, 300); // Increased slightly for smoother transition
    };

    if (!mounted) return null;

    const sidebarContent = (
        <>
            {/* Backdrop */}
            <div
                className={cn(
                    'fixed inset-0 bg-black/50 dark:bg-black/60 backdrop-blur-sm z-[100] transition-opacity duration-300 lg:hidden',
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                )}
                onClick={onClose}
            />

            {/* Sidebar */}
            <div
                className={cn(
                    'fixed top-0 left-0 h-full w-[280px] bg-subtler z-[101] transform transition-transform duration-300 ease-in-out flex flex-col lg:hidden border-r border-light-200/50 dark:border-dark-200/50 shadow-2xl',
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-5 border-b border-light-200/50 dark:border-dark-200/50">
                    <div className="flex items-center gap-3">
                        <div className="text-[#20B8CD]">
                            <DeeptorchlunIcon size={28} />
                        </div>
                        <span className="font-semibold text-lg tracking-tight text-black dark:text-white">deepltorch</span>
                    </div>
                    <button
                        onClick={() => {
                            onClose();
                            router.push('/');
                        }}
                        className="p-2.5 rounded-full bg-light-200/80 dark:bg-dark-200/80 hover:bg-light-200 dark:hover:bg-dark-200 transition-colors duration-200 flex items-center justify-center shrink-0 shadow-sm"
                        aria-label="New Chat"
                    >
                        <Plus size={18} className="text-black/80 dark:text-white/80" />
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 py-6 px-4 overflow-y-auto">
                    <div className="space-y-1.5">
                        {navLinks.map((link, i) => (
                            <button
                                key={i}
                                onClick={() => handleNavigation(link.href)}
                                className={cn(
                                    'flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-200 group w-full text-left',
                                    link.active
                                        ? 'bg-[#20B8CD]/10 text-black dark:text-white font-medium'
                                        : 'text-black/70 dark:text-white/70 hover:bg-light-200/70 dark:hover:bg-dark-200/70 hover:text-black dark:hover:text-white'
                                )}
                            >
                                <link.icon
                                    size={20}
                                    className={cn(
                                        'transition-colors duration-200 shrink-0',
                                        link.active ? 'text-[#20B8CD]' : 'text-black/50 dark:text-white/50 group-hover:text-black/80 dark:group-hover:text-white/80'
                                    )}
                                />
                                <span className={cn('text-[15px]', link.active ? 'font-semibold' : 'font-medium')}>{link.label}</span>
                                {link.active && (
                                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#20B8CD] shadow-[0_0_8px_rgba(32,184,205,0.6)]" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Divider */}
                    <div className="my-6 border-t border-light-200/50 dark:border-dark-200/50" />

                    {/* Settings Button */}
                    <button
                        onClick={handleOpenSettings}
                        className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-black/70 dark:text-white/70 hover:bg-light-200/70 dark:hover:bg-dark-200/70 hover:text-black dark:hover:text-white transition-all duration-200 group w-full text-left"
                    >
                        <Settings
                            size={20}
                            className="text-black/50 dark:text-white/50 group-hover:text-black/80 dark:group-hover:text-white/80 transition-colors duration-200 shrink-0"
                        />
                        <span className="text-[15px] font-medium">Settings</span>
                    </button>
                </nav>

                {/* Footer - Auth Buttons */}
                <div className="p-5 border-t border-light-200/50 dark:border-dark-200/50 bg-light-secondary/30 dark:bg-dark-secondary/30">
                    <div className="flex flex-col gap-3">
                        <button className="w-full py-3.5 px-4 bg-[#20B8CD] hover:bg-[#1CA8BC] text-white font-semibold rounded-2xl transition-all duration-200 shadow-md shadow-[#20B8CD]/20 hover:shadow-lg hover:shadow-[#20B8CD]/30 active:scale-[0.98]">
                            Sign Up
                        </button>
                        <button className="w-full py-3.5 px-4 bg-transparent border-2 border-light-200 dark:border-dark-200 hover:border-light-200/80 dark:hover:border-dark-200/80 hover:bg-light-200/50 dark:hover:bg-dark-200/50 text-black/80 dark:text-white/80 hover:text-black dark:hover:text-white font-semibold rounded-2xl transition-all duration-200 active:scale-[0.98]">
                            Log in
                        </button>
                    </div>
                </div>
            </div>

            {/* Settings Modal */}
            <AnimatePresence>
                {settingsOpen && (
                    <SettingsDialogue isOpen={settingsOpen} setIsOpen={setSettingsOpen} />
                )}
            </AnimatePresence>
        </>
    );

    return createPortal(sidebarContent, document.body);
};

export default MobileSidebarDrawer;
