'use client';

import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { Chunk } from '@/lib/types';

interface SourcesPanelContextType {
  isOpen: boolean;
  sources: Chunk[];
  query: string;
  openPanel: (sources: Chunk[], query?: string) => void;
  closePanel: () => void;
}

const SourcesPanelContext = createContext<SourcesPanelContextType | null>(null);

export const useSourcesPanel = () => {
  const ctx = useContext(SourcesPanelContext);
  if (!ctx) throw new Error('useSourcesPanel must be used within SourcesPanelProvider');
  return ctx;
};

export const SourcesPanelProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [sources, setSources] = useState<Chunk[]>([]);
  const [query, setQuery] = useState('');

  const openPanel = (newSources: Chunk[], newQuery = '') => {
    setSources(newSources);
    setQuery(newQuery);
    setIsOpen(true);
  };

  const closePanel = () => {
    setIsOpen(false);
  };

  return (
    <SourcesPanelContext.Provider value={{ isOpen, sources, query, openPanel, closePanel }}>
      {children}
    </SourcesPanelContext.Provider>
  );
};
