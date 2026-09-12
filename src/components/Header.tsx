import React, { useState, useRef, useEffect } from 'react';
import { Search, Menu, Plus, Lock, Unlock, BookOpen, X } from 'lucide-react';
import Fuse from 'fuse.js';
import { Question } from '../types';
import { Logo } from './Logo';

interface HeaderProps {
  questions: Question[];
  onNavigate: (view: string, params?: { questionId?: string; searchQuery?: string }) => void;
  isEditMode: boolean;
  onOpenEditModal: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  questions,
  onNavigate,
  isEditMode,
  onOpenEditModal,
  onOpenMobileMenu,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Question[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Setup Fuse.js for fast in-browser search
  const fuseRef = useRef<Fuse<Question> | null>(null);

  useEffect(() => {
    fuseRef.current = new Fuse(questions, {
      keys: [
        { name: 'title', weight: 0.5 },
        { name: 'answer', weight: 0.25 },
        { name: 'personalNotes', weight: 0.15 },
      ],
      threshold: 0.35,
      minMatchCharLength: 2,
    });
  }, [questions]);

  useEffect(() => {
    if (!searchQuery.trim() || !fuseRef.current) {
      setSearchResults([]);
      setIsDropdownOpen(false);
      return;
    }

    const results = fuseRef.current.search(searchQuery.trim()).map((res) => res.item);
    setSearchResults(results.slice(0, 6));
    setIsDropdownOpen(true);
  }, [searchQuery]);

  // Click outside listener for search dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsDropdownOpen(false);
      onNavigate('questions', { searchQuery: searchQuery.trim() });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-neutral-200/70 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.03)] px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 font-ui">
      {/* Mobile Brand + Hamburger */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60 active:bg-neutral-200 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          aria-label="Abrir Menu de Navegação"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="md:hidden flex items-center">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center text-left py-1"
            aria-label="Ir para a página principal"
          >
            <Logo variant="compact" size="sm" />
          </button>
        </div>
      </div>

      {/* Central Search Bar with Fuse.js Instant Preview */}
      <div className="flex-1 max-w-xl relative" ref={searchRef}>
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.trim() && setIsDropdownOpen(true)}
            placeholder="Pesquisar questões, passagens bíblicas, autores..."
            className="w-full bg-white/85 backdrop-blur-md border border-neutral-300/80 focus:border-[#6B171E] focus:bg-white focus:ring-3 focus:ring-[#6B171E]/15 rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
          />
          <Search className="w-4 h-4 text-amber-600/70 absolute left-3 top-2.5 sm:top-3" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 sm:top-3 text-neutral-400 hover:text-neutral-700 p-0.5 cursor-pointer"
              aria-label="Limpar pesquisa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Instant Search Results Dropdown */}
        {isDropdownOpen && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-xl border border-white/80 rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.1)] overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 bg-neutral-50/80 border-b border-neutral-100 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#6B171E]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6B171E]" />
                Resultados Rápidos
              </span>
              <span className="font-mono text-neutral-400 font-semibold">{searchResults.length}</span>
            </div>
            <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto custom-scrollbar">
              {searchResults.map((q) => (
                <button
                  key={q.id}
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setSearchQuery('');
                    onNavigate('question-detail', { questionId: q.id });
                  }}
                  className="w-full text-left p-3 hover:bg-[#FAF2F3]/70 transition flex items-start gap-3 cursor-pointer group"
                >
                  <BookOpen className="w-4 h-4 text-[#6B171E] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-serif font-bold text-neutral-900 group-hover:text-[#6B171E] transition truncate">
                      {q.title}
                    </p>
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5 font-ui">
                      {q.answer ? q.answer.replace(/<[^>]*>?/gm, '').slice(0, 90) + '...' : 'Sem resposta registada.'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={handleSearchSubmit}
              className="w-full text-center py-2 text-xs font-semibold text-[#6B171E] bg-neutral-50/80 hover:bg-neutral-100 border-t border-neutral-200/80 transition cursor-pointer"
            >
              Ver todos os resultados na lista completa →
            </button>
          </div>
        )}
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {isEditMode ? (
          <button
            onClick={() => onNavigate('new-question')}
            className="flex items-center gap-1.5 py-2 px-3 sm:px-3.5 rounded-xl bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] text-white text-xs font-semibold shadow-[0_4px_12px_rgba(107,23,30,0.25)] transition cursor-pointer min-h-[38px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nova Pergunta</span>
            <span className="sm:hidden">Novo</span>
          </button>
        ) : (
          <button
            onClick={onOpenEditModal}
            className="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 rounded-xl border border-neutral-300/80 bg-white/80 hover:bg-white text-neutral-700 text-xs font-medium shadow-2xs hover:border-amber-500/50 hover:text-amber-900 transition cursor-pointer min-h-[38px] backdrop-blur-md"
            title="Desbloquear modo de edição com palavra-passe"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="hidden sm:inline">Modo Edição</span>
          </button>
        )}
      </div>
    </header>
  );
};
