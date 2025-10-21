import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ContentView } from './components/ContentView';
import { Chatbot } from './components/Chatbot';
import { modules } from './constants/chapters';
import type { Chapter } from './types';
import { MenuIcon } from './constants/icons';

const READ_CHAPTERS_KEY = 'cryptoTraderReadChapters';

export default function App() {
  const [selectedChapter, setSelectedChapter] = useState<Chapter>(modules[0].chapters[0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [readChapters, setReadChapters] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(READ_CHAPTERS_KEY);
      // Initialize with the first chapter marked as read by default
      const initialSet = new Set([modules[0].chapters[0].id]);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
            parsed.forEach(id => initialSet.add(id));
        }
      }
      return initialSet;
    } catch (error) {
      console.error("Failed to load read chapters from localStorage", error);
      return new Set([modules[0].chapters[0].id]);
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(READ_CHAPTERS_KEY, JSON.stringify(Array.from(readChapters)));
    } catch (error) {
      console.error("Failed to save read chapters to localStorage", error);
    }
  }, [readChapters]);

  const handleSelectChapter = (chapter: Chapter) => {
    setSelectedChapter(chapter);
    setReadChapters(prev => new Set(prev).add(chapter.id));
    setIsSidebarOpen(false); // Close sidebar on mobile after selection
  };

  const findModuleIdForChapter = (chapterId: string): string | undefined => {
    for (const module of modules) {
      if (module.chapters.some(c => c.id === chapterId)) {
        return module.id;
      }
    }
    return undefined;
  };

  // If the selected chapter is the initial welcome chapter, don't pass a module ID
  // so the chatbot shows the default welcome FAQs.
  const currentModuleId = selectedChapter.id === 'm1-intro' 
    ? undefined 
    : findModuleIdForChapter(selectedChapter.id);

  return (
    <div className="h-screen bg-primary text-text-primary font-sans flex overflow-hidden">
      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:w-1/4 xl:w-1/5 bg-secondary border-r border-border-color flex-shrink-0">
        <Sidebar 
          modules={modules} 
          selectedChapter={selectedChapter}
          onSelectChapter={handleSelectChapter} 
          readChapters={readChapters}
        />
      </div>

      {/* Sidebar for Mobile (Off-canvas) */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 w-4/5 max-w-sm transform transition-transform duration-300 ease-in-out bg-secondary border-r border-border-color md:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sidebar-title"
      >
        <Sidebar 
          modules={modules} 
          selectedChapter={selectedChapter}
          onSelectChapter={handleSelectChapter} 
          readChapters={readChapters}
          isMobile={true}
          onClose={() => setIsSidebarOpen(false)}
        />
      </div>
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        ></div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Mobile Header */}
        <header className="flex md:hidden items-center justify-between p-4 border-b border-border-color bg-secondary flex-shrink-0 z-10">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-text-secondary"
            aria-label="Open menu"
          >
            <MenuIcon />
          </button>
           <h1 className="text-lg font-bold bg-gradient-to-r from-brand-yellow to-brand-cyan text-transparent bg-clip-text">Crypto Handbook</h1>
           <div className="w-8 h-6"></div> {/* Spacer to balance the header */}
        </header>
        
        <main className="flex-1 flex flex-col xl:flex-row overflow-hidden">
          <div className="w-full xl:w-2/3 flex-grow min-h-0 overflow-y-auto p-6 md:p-10">
            <ContentView chapter={selectedChapter} />
          </div>
          <div className="w-full xl:w-1/3 h-2/5 xl:h-full bg-secondary/50 border-l border-border-color flex flex-col flex-shrink-0">
            <Chatbot key={currentModuleId || 'default'} moduleId={currentModuleId} />
          </div>
        </main>
      </div>
    </div>
  );
}