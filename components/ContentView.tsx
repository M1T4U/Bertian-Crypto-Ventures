import React from 'react';
import type { Chapter } from '../types';

interface ContentViewProps {
  chapter: Chapter;
}

export const ContentView: React.FC<ContentViewProps> = ({ chapter }) => {
  return (
    <div className="h-full prose prose-invert lg:prose-xl max-w-none">
      {chapter.content}
    </div>
  );
};