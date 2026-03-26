'use client';

import { cn } from '@/lib/utils';
import {
  BookOpenText,
  Home,
  Plus,
  ChevronRight,
  ChevronUp,
  MoreHorizontal,
  Clock,
  MoreVertical,
} from 'lucide-react';
import Link from 'next/link';
import { useSelectedLayoutSegments, useRouter } from 'next/navigation';
import React, { type ReactNode, useState, useEffect, useCallback } from 'react';
import Layout from './Layout';
import SettingsButton from './Settings/SettingsButton';
import { MobileSidebarProvider } from './MobileSidebar';
import { CardsIcon } from './icons';
import { Chat } from '@/lib/types';

const SIDEBAR_COLLAPSED_WIDTH = 56;
const SIDEBAR_EXPANDED_WIDTH = 200;

const Sidebar = ({ children }: { children: React.ReactNode }) => {
  const segments = useSelectedLayoutSegments();
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);
  const [recentChats, setRecentChats] = useState<Chat[]>([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [recentCollapsed, setRecentCollapsed] = useState(false);

  // Fetch recent chats when sidebar expands
  const fetchRecentChats = useCallback(async () => {
    if (recentChats.length > 0) return;
    setLoadingChats(true);
    try {
      const res = await fetch('/api/chats', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        setRecentChats(data.chats?.slice(0, 15) || []);
      }
    } catch (err) {
      console.error('Failed to fetch chats:', err);
    } finally {
      setLoadingChats(false);
    }
  }, [recentChats.length]);

  useEffect(() => {
    if (isExpanded) {
      fetchRecentChats();
    }
  }, [isExpanded, fetchRecentChats]);

  const toggleSidebar = () => {
    setIsExpanded((prev) => !prev);
  };

  const navLinks = [
    {
      icon: Home,
      href: '/',
      active: segments.length === 0 || segments.includes('c'),
      label: 'Home',
      key: 'home',
    },
    {
      icon: CardsIcon,
      href: '/discover',
      active: segments.includes('discover'),
      label: 'Discover',
      key: 'discover',
    },
    {
      icon: Clock,
      href: '/library',
      active: segments.includes('library'),
      label: 'History',
      key: 'history',
    },
  ];

  const handleNavigation = (href: string) => {
    router.push(href);
  };

  const sidebarWidth = isExpanded ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH;

  return (
    <MobileSidebarProvider>
      <div>
        {/* Desktop Sidebar */}
        <div
          className="hidden lg:fixed lg:inset-y-0 lg:z-[60] lg:flex border-r h-full border-snippet-border-token bg-subtler"
          style={{
            width: `${sidebarWidth}px`,
            transition: 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <div className="relative size-full bg-transparent flex flex-col">
            {/* Main Nav Section */}
            <div className="relative flex min-h-0 w-full flex-1 flex-col">
              <div className="flex min-h-0 w-full flex-1 flex-col overflow-x-hidden overflow-y-auto scrollbar-none">
                <div className="relative w-full">
                  <div className="flex flex-col items-start pt-[1.5em]">
                    {/* New Thread Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.location.pathname === '/') {
                          window.location.reload();
                        } else {
                          handleNavigation('/');
                        }
                      }}
                      className="group flex w-full justify-start items-center cursor-pointer py-[5px] relative transition-colors duration-200 hover:bg-light-200/40 dark:hover:bg-dark-200/40"
                    >
                      <div className="flex items-center w-full justify-start">
                        <div
                          className="flex items-center shrink-0 justify-center"
                          style={{ width: `${SIDEBAR_COLLAPSED_WIDTH}px` }}
                        >
                          <div className="relative size-8 place-items-center bg-transparent grid">
                            <div className="absolute inset-[-4px] duration-200 rounded-xl ease-out opacity-0 group-hover:opacity-100 bg-light-200/60 dark:bg-dark-200/60" />
                            <div className="relative inline-flex items-center justify-center">
                              <div className="rounded-full flex aspect-square items-center justify-center size-6 text-black/50 dark:text-white/50 bg-light-200 dark:bg-dark-200">
                                <Plus size={18} />
                              </div>
                            </div>
                          </div>
                        </div>
                        {/* Label */}
                        <div
                          className={cn(
                            'mr-3 -ml-1 min-w-0 flex-1 text-left font-sans text-sm font-medium text-black/80 dark:text-white/80 select-none whitespace-nowrap transition-opacity duration-200',
                            isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none w-0 overflow-hidden',
                          )}
                        >
                          New Thread
                        </div>
                      </div>
                    </button>

                    {/* Navigation Links */}
                    {navLinks.map((link, i) => (
                      <button
                        key={link.key}
                        onClick={() => handleNavigation(link.href)}
                        className={cn(
                          'group flex w-full justify-start items-center cursor-pointer py-[5px] relative transition-colors duration-200',
                          isExpanded && 'hover:bg-light-200/40 dark:hover:bg-dark-200/40',
                        )}
                      >
                        <div className="flex items-center w-full justify-start">
                          <div
                            className="flex items-center shrink-0 justify-center"
                            style={{ width: `${SIDEBAR_COLLAPSED_WIDTH}px` }}
                          >
                            <div className="relative size-8 place-items-center bg-transparent grid">
                              <div className="absolute inset-[-4px] duration-200 rounded-xl ease-out opacity-0 group-hover:opacity-100 bg-light-200/60 dark:bg-dark-200/60" />
                              <div className="relative inline-flex items-center justify-center">
                                <link.icon
                                  size={20}
                                  className={cn(
                                    'transition-colors duration-200',
                                    link.active
                                      ? 'text-[#20B8CD]'
                                      : 'text-black/50 dark:text-white/50',
                                  )}
                                />
                              </div>
                            </div>
                          </div>
                          {/* Label */}
                          <div
                            className={cn(
                              'mr-3 -ml-1 min-w-0 flex-1 text-left font-sans text-sm font-medium select-none whitespace-nowrap transition-opacity duration-200',
                              isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none w-0 overflow-hidden',
                              link.active
                                ? 'text-[#20B8CD]'
                                : 'text-black/80 dark:text-white/80',
                            )}
                          >
                            {link.label}
                          </div>
                        </div>

                        {/* Active indicator */}
                        {link.active && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#20B8CD] rounded-r-full" />
                        )}
                      </button>
                    ))}

                    {/* More button */}
                    <button
                      type="button"
                      className="group flex w-full justify-start items-center cursor-pointer py-[5px] relative transition-colors duration-200 hover:bg-light-200/40 dark:hover:bg-dark-200/40"
                    >
                      <div className="flex items-center w-full justify-start">
                        <div
                          className="flex items-center shrink-0 justify-center"
                          style={{ width: `${SIDEBAR_COLLAPSED_WIDTH}px` }}
                        >
                          <div className="relative size-8 place-items-center bg-transparent grid">
                            <div className="absolute inset-[-4px] duration-200 rounded-xl ease-out opacity-0 group-hover:opacity-100 bg-light-200/60 dark:bg-dark-200/60" />
                            <div className="relative inline-flex items-center justify-center">
                              <MoreHorizontal
                                size={20}
                                className="text-black/50 dark:text-white/50 transition-colors duration-200"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          className={cn(
                            'mr-3 -ml-1 min-w-0 flex-1 text-left font-sans text-sm font-medium text-black/80 dark:text-white/80 select-none whitespace-nowrap transition-opacity duration-200',
                            isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none w-0 overflow-hidden',
                          )}
                        >
                          More
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Recent Chats Section (only when expanded) */}
                {isExpanded && (
                  <div className="px-1.5 mt-2 flex-1">
                    <div className="border-t border-light-200/30 dark:border-dark-200/30 -mx-1" />
                    <div className="pt-2">
                      <div
                        className="-ml-1 px-[12px] pb-3 shrink-0"
                        style={{ width: `${SIDEBAR_EXPANDED_WIDTH}px` }}
                      >
                        <div className="flex flex-col min-h-0">
                          <div>
                            {/* Recent Header */}
                            <div
                              className="group/header gap-1 -mb-1 flex h-6 items-center justify-between select-none cursor-pointer pl-1"
                              role="button"
                              onClick={() => setRecentCollapsed(!recentCollapsed)}
                            >
                              <Link
                                data-testid="library-button"
                                draggable={false}
                                className="group group/label relative block no-underline"
                                href="/library" 
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="-inset-y-1 -inset-x-2 duration-200 absolute opacity-0 group-hover:opacity-100 bg-light-200/40 dark:bg-dark-200/40 rounded-md" />
                                <span className="relative flex items-center gap-0.5">
                                  <div className="group-hover/header:text-black dark:group-hover/header:text-white font-sans text-xs font-medium text-black/50 dark:text-white/50 transition-colors duration-200">
                                    Recent
                                  </div>
                                  <ChevronRight
                                    size={14}
                                    className="inline-flex shrink-0 text-black/50 dark:text-white/50 -mr-1 duration-200 opacity-0 group-hover/label:opacity-100 group-hover/header:text-black dark:group-hover/header:text-white transition-all"
                                  />
                                </span>
                              </Link>
                              <div className="inline-flex items-center gap-1">
                                <div className="duration-200 inline-flex items-center justify-center opacity-0 group-hover/header:opacity-100 focus-within:opacity-100">
                                  <button
                                    aria-label="Collapse"
                                    type="button"
                                    className="reset interactable select-none outline-none font-medium transition-all duration-300 ease-out text-center items-center justify-center h-6 text-xs cursor-pointer origin-center active:scale-[0.97] inline-flex rounded-full aspect-square p-0 text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white hover:bg-light-200/50 dark:hover:bg-dark-200/50"
                                  >
                                    <div className="relative flex items-center justify-center">
                                      <ChevronUp
                                        size={14}
                                        className={cn(
                                          'transition-transform duration-200',
                                          recentCollapsed && 'rotate-180',
                                        )}
                                      />
                                    </div>
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* History List */}
                            {!recentCollapsed && (
                              <div className="group/history mt-2">
                                <div className="mb-3 mt-1 space-y-1 relative duration-200 !m-0 !px-0 !border-0 flex flex-col gap-1.5 !mt-0">
                                  {loadingChats ? (
                                    <div className="flex items-center justify-center py-6">
                                      <div className="w-4 h-4 border-2 border-black/10 dark:border-white/10 border-t-[#20B8CD] rounded-full animate-spin" />
                                    </div>
                                  ) : recentChats.length === 0 ? (
                                    <div className="py-6 text-center text-xs text-black/30 dark:text-white/30">
                                      No recent threads
                                    </div>
                                  ) : (
                                    recentChats.map((chat) => (
                                      <div key={chat.id}>
                                        <div className="group relative block rounded-md select-none">
                                          <Link
                                            draggable={false}
                                            className="reset interactable block focus-visible:ring-offset-[6px] rounded-md no-underline"
                                            href={`/c/${chat.id}`}
                                          >
                                            <div className="-inset-y-1.5 -inset-x-2 duration-150 absolute rounded-md opacity-0 group-hover:opacity-100 bg-light-200/40 dark:bg-dark-200/40" />
                                            <div className="relative flex items-center gap-2 pl-1 font-sans text-sm text-black/80 dark:text-white/80 transition-colors">
                                              <span
                                                className="w-full overflow-hidden whitespace-nowrap"
                                                style={{
                                                  maskImage:
                                                    'linear-gradient(to right, black 85%, transparent 97%)',
                                                }}
                                              >
                                                {chat.title}
                                              </span>
                                            </div>
                                          </Link>
                                          {/* Options dots on hover with slight leftward fade using mask-image */}
                                          <span
                                            className="pl-[20px] -right-1 duration-150 absolute top-1/2 -translate-y-1/2 translate-x-2 overflow-visible opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto bg-subtler inline-flex"
                                            style={{
                                              maskImage:
                                                'linear-gradient(to left, black 60%, transparent)',
                                            }}
                                          >
                                            <button
                                              aria-haspopup="menu"
                                              aria-label="Thread actions"
                                              type="button"
                                              className="reset interactable-alt select-none outline-none transition-all duration-300 ease-out text-center items-center justify-center text-black/40 dark:text-white/40 h-6 text-xs cursor-pointer origin-center active:scale-[0.97] inline-flex aspect-[9/8] hover:text-black dark:hover:text-white hover:bg-light-200/60 dark:hover:bg-dark-200/60 rounded-md"
                                              onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                // Functionality for more horizontal
                                              }}
                                            >
                                              <div className="relative flex items-center justify-center">
                                                <MoreHorizontal size={14} />
                                              </div>
                                            </button>
                                          </span>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            )}

                            {/* View All */}
                            {!recentCollapsed && recentChats.length > 0 && (
                              <div className="mt-[12px]">
                                <span className="pl-1 font-sans text-xs font-normal text-black/50 dark:text-white/50">
                                  <Link
                                    className="reset interactable cursor-pointer decoration-1 underline-offset-1 hover:text-black dark:hover:text-white hover:underline transition-colors"
                                    href="/library"
                                  >
                                    <span className="text-box-trim-both">View All</span>
                                  </Link>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Spacer for collapsed mode - makes edge clickable */}
                {!isExpanded && (
                  <div
                    className="flex-1 size-full cursor-e-resize"
                    onClick={toggleSidebar}
                  />
                )}
              </div>
            </div>

            {/* Bottom Section - Settings */}
            <div
              className={cn(
                'mt-auto w-full min-w-0 duration-200 border-t border-light-200/20 dark:border-dark-200/20 flex flex-col items-center justify-center',
              )}
            >
              <div className="flex items-center w-[56px] justify-center py-2 mr-auto">
                <SettingsButton />
              </div>
            </div>

            {/* Edge handle for toggling */}
            <div
              className="group/edge absolute inset-y-0 translate-x-1/2 -right-px w-3 z-10"
              style={{ cursor: isExpanded ? 'w-resize' : 'e-resize' }}
              onClick={toggleSidebar}
            >
              <div className="absolute inset-y-0 left-[calc(50%_-_0.5px)] -translate-x-1/2 w-0.5 group-hover/edge:bg-[#20B8CD]/30 duration-200 ease-out group-hover/edge:delay-200">
                <div className="absolute inset-0 group-hover/edge:bg-[#20B8CD]/20 duration-200 ease-out group-hover/edge:delay-200" />
              </div>
            </div>
          </div>
        </div>

        <Layout sidebarWidth={sidebarWidth}>{children}</Layout>
      </div>
    </MobileSidebarProvider>
  );
};

export default Sidebar;
