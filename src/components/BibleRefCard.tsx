import React from 'react';
import { BookOpen, ExternalLink, Trash2 } from 'lucide-react';
import { BibleReference } from '../types';
import { getBibleComUrl, formatBibleReference } from '../lib/bibleBooks';

interface BibleRefCardProps {
  reference: BibleReference;
  isEditMode?: boolean;
  onDelete?: (id: string) => void;
}

export const BibleRefCard: React.FC<BibleRefCardProps> = ({
  reference,
  isEditMode = false,
  onDelete,
}) => {
  const bibleUrl = getBibleComUrl(
    reference.bookCode,
    reference.chapter,
    reference.verseStart,
    reference.verseEnd
  );

  const formattedRef = formatBibleReference(
    reference.book,
    reference.chapter,
    reference.verseStart,
    reference.verseEnd
  );

  return (
    <div className="group relative border border-neutral-200/80 bg-white/85 backdrop-blur-md rounded-2xl p-4 sm:p-5 transition-all hover:border-[#6B171E]/40 hover:shadow-[0_6px_20px_rgba(107,23,30,0.06)] font-ui shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6B171E] to-[#8E1C27] text-white flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(107,23,30,0.3)]">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="font-serif font-bold text-neutral-900 text-base sm:text-lg">
            {formattedRef}
          </h3>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#6B171E] font-semibold tracking-wide">
            ARA
          </span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <a
            href={bibleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B171E] hover:text-[#541217] bg-white/80 hover:bg-white border border-[#6B171E]/20 px-3 py-1.5 rounded-xl shadow-2xs transition cursor-pointer min-h-[36px]"
            title="Abrir passagem no YouVersion (bible.com)"
          >
            <span>Ver na Bíblia</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          {isEditMode && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(reference.id)}
              className="p-1.5 text-neutral-400 hover:text-red-700 transition rounded-xl hover:bg-red-50/80 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
              title="Eliminar referência"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {reference.verseTextARA && (
        <blockquote className="my-3 pl-4 border-l-3 border-[#6B171E] text-neutral-800 font-serif text-[15px] sm:text-[16px] italic leading-relaxed bg-white/60 backdrop-blur-xs py-2.5 pr-4 rounded-r-xl">
          "{reference.verseTextARA}"
        </blockquote>
      )}

      {reference.note && (
        <p className="mt-2.5 text-xs text-neutral-700 bg-amber-50/50 backdrop-blur-xs p-3 rounded-xl border border-amber-200/60 leading-relaxed">
          <span className="font-semibold text-amber-900">Nota exegética: </span>
          {reference.note}
        </p>
      )}
    </div>
  );
};
