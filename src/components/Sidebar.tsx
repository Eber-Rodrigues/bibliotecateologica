import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  HardDriveDownload,
  ChevronDown,
  ChevronRight,
  FileText,
  Lock,
  Unlock,
  Plus,
  X,
  FolderPlus,
} from 'lucide-react';
import { Category, Question } from '../types';
import { Logo, LogoWordmark } from './Logo';

interface SidebarProps {
  categories: Category[];
  questions: Question[];
  activeView: string;
  activeCategoryId?: string;
  activeQuestionId?: string;
  onNavigate: (view: string, params?: { categoryId?: string; questionId?: string }) => void;
  isEditMode: boolean;
  onOpenEditModal: () => void;
  onLockEditMode: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenCategoryManager?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  categories,
  questions,
  activeView,
  activeCategoryId,
  activeQuestionId,
  onNavigate,
  isEditMode,
  onOpenEditModal,
  onLockEditMode,
  isOpenMobile,
  onCloseMobile,
  onOpenCategoryManager,
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'cat-1': true,
    'cat-2': true,
  });

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const getQuestionsByCat = (catId: string) => {
    return questions.filter((q) => q.categoryId === catId);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/80 backdrop-blur-xl border-r border-neutral-200/80 w-72 shrink-0 select-none font-ui">
      {/* Sidebar Header / Brand */}
      <div className="p-4 border-b border-neutral-200/70 flex items-center justify-between bg-white/60 backdrop-blur-md">
        <button
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className="flex items-center text-left group transition min-h-[44px]"
          aria-label="Ir para o Painel Principal"
        >
          <Logo variant="full" size="md" />
        </button>

        <button
          onClick={onCloseMobile}
          className="md:hidden p-2.5 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100/80 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          aria-label="Fechar menu de navegação"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Action: New Question (or Unlock Edit Mode) */}
      <div className="px-4 py-3 border-b border-neutral-200/70 bg-white/40">
        {isEditMode ? (
          <button
            onClick={() => {
              onNavigate('new-question');
              onCloseMobile();
            }}
            className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-gradient-to-r from-[#6B171E] to-[#881D26] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:from-[#541217] hover:to-[#6B171E] transition shadow-[0_3px_10px_rgba(107,23,30,0.25)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Pergunta</span>
          </button>
        ) : (
          <button
            onClick={onOpenEditModal}
            className="w-full min-h-[42px] py-2 px-3 rounded-xl border border-neutral-200/80 bg-white/80 hover:bg-white text-neutral-700 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
          >
            <Lock className="w-3.5 h-3.5 text-neutral-400" />
            <span>Ativar Modo de Edição</span>
          </button>
        )}
      </div>

      {/* Primary Navigation Links */}
      <nav className="p-3 border-b border-neutral-200/70 space-y-1 bg-transparent">
        <button
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
            activeView === 'dashboard'
              ? 'bg-[#6B171E] text-white font-semibold shadow-[0_2px_8px_rgba(107,23,30,0.25)]'
              : 'text-neutral-700 hover:bg-white/80 hover:text-neutral-900 font-medium'
          }`}
        >
          <LayoutDashboard className={`w-4 h-4 shrink-0 ${activeView === 'dashboard' ? 'text-white' : 'text-[#6B171E]'}`} />
          <span>Painel de Controlo</span>
        </button>

        <button
          onClick={() => {
            onNavigate('questions');
            onCloseMobile();
          }}
          className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
            activeView === 'questions' && !activeCategoryId
              ? 'bg-[#6B171E] text-white font-semibold shadow-[0_2px_8px_rgba(107,23,30,0.25)]'
              : 'text-neutral-700 hover:bg-white/80 hover:text-neutral-900 font-medium'
          }`}
        >
          <BookOpen className={`w-4 h-4 shrink-0 ${activeView === 'questions' && !activeCategoryId ? 'text-white' : 'text-emerald-700'}`} />
          <span className="flex-1 text-left">Todas as Questões</span>
          <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
            activeView === 'questions' && !activeCategoryId
              ? 'bg-white/20 text-white'
              : 'bg-neutral-100 text-neutral-600'
          }`}>
            {questions.length}
          </span>
        </button>

        <button
          onClick={() => {
            onNavigate('sources');
            onCloseMobile();
          }}
          className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
            activeView === 'sources'
              ? 'bg-[#6B171E] text-white font-semibold shadow-[0_2px_8px_rgba(107,23,30,0.25)]'
              : 'text-neutral-700 hover:bg-white/80 hover:text-neutral-900 font-medium'
          }`}
        >
          <Bookmark className={`w-4 h-4 shrink-0 ${activeView === 'sources' ? 'text-white' : 'text-blue-600'}`} />
          <span>Fontes de Consulta</span>
        </button>

        <button
          onClick={() => {
            onNavigate('export');
            onCloseMobile();
          }}
          className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
            activeView === 'export'
              ? 'bg-[#6B171E] text-white font-semibold shadow-[0_2px_8px_rgba(107,23,30,0.25)]'
              : 'text-neutral-700 hover:bg-white/80 hover:text-neutral-900 font-medium'
          }`}
        >
          <HardDriveDownload className={`w-4 h-4 shrink-0 ${activeView === 'export' ? 'text-white' : 'text-amber-600'}`} />
          <span>Exportar & Salvaguarda</span>
        </button>
      </nav>

      {/* Digital Library Index: Categories Tree */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
          <span>Índice de Categorias ({categories.length})</span>
          {onOpenCategoryManager && (
            <button
              onClick={() => {
                onOpenCategoryManager();
                onCloseMobile();
              }}
              className="text-[#6B171E] hover:underline font-semibold flex items-center gap-1 normal-case tracking-normal text-[11px] p-1 cursor-pointer"
              title="Gerir, reordenar ou criar categorias"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Gerir</span>
            </button>
          )}
        </div>

        {categories
          .sort((a, b) => a.order - b.order)
          .map((cat) => {
            const catQuestions = getQuestionsByCat(cat.id);
            const isExpanded = !!expandedCategories[cat.id];
            const isSelectedCat = activeCategoryId === cat.id;

            return (
              <div key={cat.id} className="space-y-0.5">
                <div
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition group ${
                    isSelectedCat
                      ? 'bg-neutral-100 text-[#6B171E] font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-100/70'
                  }`}
                >
                  <button
                    onClick={() => {
                      onNavigate('questions', { categoryId: cat.id });
                      onCloseMobile();
                    }}
                    className="flex-1 text-left truncate pr-1 hover:text-[#6B171E] transition flex items-center min-h-[32px] cursor-pointer"
                    title={cat.name}
                  >
                    <span className="text-neutral-400 text-[10px] mr-1.5 font-mono">
                      {String(cat.order).padStart(2, '0')}.
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 font-mono">
                      {catQuestions.length}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCategory(cat.id);
                      }}
                      className="p-1 text-neutral-400 hover:text-neutral-800 rounded min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer"
                      aria-label={`Expandir categoria ${cat.name}`}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Question Items Inside Category */}
                {isExpanded && catQuestions.length > 0 && (
                  <div className="pl-4 pr-1 py-0.5 space-y-0.5 border-l border-neutral-200 ml-3 my-0.5">
                    {catQuestions.map((q) => {
                      const isSelectedQ = activeQuestionId === q.id;
                      return (
                        <button
                          key={q.id}
                          onClick={() => {
                            onNavigate('question-detail', { questionId: q.id });
                            onCloseMobile();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded text-[11px] truncate flex items-center gap-1.5 transition cursor-pointer min-h-[28px] ${
                            isSelectedQ
                              ? 'bg-[#6B171E] text-white font-medium'
                              : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                          }`}
                          title={q.title}
                        >
                          <FileText className={`w-3 h-3 shrink-0 ${isSelectedQ ? 'text-white' : 'text-neutral-400'}`} />
                          <span className="truncate">{q.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Footer / Lock Status */}
      <div className="p-3 border-t border-neutral-200/80 bg-[#F8F9FA] flex items-center justify-between text-xs text-neutral-600">
        <div className="flex items-center gap-2">
          {isEditMode ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <Unlock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Modo Edição</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-neutral-500">
              <Lock className="w-3.5 h-3.5 text-neutral-400" />
              <span>Modo Leitura</span>
            </span>
          )}
        </div>

        {isEditMode && (
          <button
            onClick={onLockEditMode}
            className="text-[11px] text-neutral-500 hover:text-[#6B171E] underline cursor-pointer p-1"
          >
            Bloquear
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block h-screen sticky top-0 z-20 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full max-w-[290px] w-full bg-white shadow-xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
