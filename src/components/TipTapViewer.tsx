import React from 'react';

interface TipTapViewerProps {
  content: string;
  className?: string;
  fallbackText?: string;
}

export const TipTapViewer: React.FC<TipTapViewerProps> = ({ content, className = '', fallbackText }) => {
  if (!content || content === '<p></p>' || content.trim() === '') {
    if (fallbackText) {
      return (
        <div className="text-[#8C827A] italic text-sm py-2">
          {fallbackText}
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={`ProseMirror font-serif leading-relaxed text-[#2C2623] text-[16px] ${className}`}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};
