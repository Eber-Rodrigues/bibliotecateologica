import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Star,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  X,
  Plus,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import Fuse from 'fuse.js';
import { Category, Question, QuestionStatus } from '../types';

interface QuestionListViewProps {
  categories: Category[];
  questions: Question[];
  initialCategoryId?: string;
  initialStatusFilter?: string;
  initialSearchQuery?: string;
  onNavigate: (view: string, params?: { questionId?: string; categoryId?: string }) => void;
  onToggleFavorite: (questionId: string, currentStatus: boolean) => void;
  isEditMode: boolean;
}

export const QuestionListView: React.FC<QuestionListViewProps> = ({
  categories,
  questions,
  initialCategoryId = '',
  initialStatusFilter = '',
  initialSearchQuery = '',
  onNavigate,
  onToggleFavorite,
  isEditMode,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryId);
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatusFilter);
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);

  // Fuse.js setup for full-text search
  const fuse = useMemo(() => {
    return new Fuse(questions, {
      keys: [
        { name: 'title', weight: 0.5 },
        { name: 'answer', weight: 0.3 },
        { name: 'conclusion', weight: 0.1 },
        { name: 'personalNotes', weight: 0.1 },
      ],
      threshold: 0.35,
    });
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    let list = questions;

    // Search query filter
    if (searchQuery.trim()) {
      const results = fuse.search(searchQuery.trim());
      list = results.map((res) => res.item);
    }

    // Category filter
    if (selectedCategory) {
      list = list.filter((q) => q.categoryId === selectedCategory);
    }

    // Status filter
    if (selectedStatus) {
      list = list.filter((q) => q.status === selectedStatus);
    }

    // Favorites filter
    if (onlyFavorites) {
      list = list.filter((q) => q.isFavorite);
    }

    return list;
  }, [questions, searchQuery, selectedCategory, selectedStatus, onlyFavorites, fuse]);

  const getCategoryName = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : 'Geral';
  };

  const getCategoryColor = (catId: string) => {
    const idx = categories.findIndex((c) => c.id === catId);
    if (idx === -1) return 'bg-neutral-100 text-neutral-700 border-neutral-200';
    const styles = [
      'bg-rose-50/90 text-[#6B171E] border-rose-200/80',
      'bg-amber-50/90 text-amber-800 border-amber-200/80',
      'bg-blue-50/90 text-blue-800 border-blue-200/80',
      'bg-emerald-50/90 text-emerald-800 border-emerald-200/80',
      'bg-purple-50/90 text-purple-800 border-purple-200/80',
      'bg-orange-50/90 text-orange-800 border-orange-200/80',
      'bg-teal-50/90 text-teal-800 border-teal-200/80',
      'bg-indigo-50/90 text-indigo-800 border-indigo-200/80',
    ];
    return styles[idx % styles.length];
  };

  const getStatusBadge = (status: QuestionStatus) => {
    switch (status) {
      case 'estudado':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Estudada
          </span>
        );
      case 'em_progresso':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Em Progresso
          </span>
        );
      case 'precisa_pesquisa':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-[#6B171E] border border-rose-200/80 shadow-2xs">
            <HelpCircle className="w-3.5 h-3.5 text-[#6B171E]" />
            Precisa Pesquisa
          </span>
        );
    }
  };

  const hasActiveFilters = !!(selectedCategory || selectedStatus || onlyFavorites || searchQuery);

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedStatus('');
    setOnlyFavorites(false);
    setSearchQuery('');
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200 font-ui">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200/70">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-neutral-900 font-bold tracking-tight">
            Todas as Questões Teológicas
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            A mostrar <span className="font-semibold text-neutral-800">{filteredQuestions.length}</span> de <span className="font-semibold text-neutral-800">{questions.length}</span> questões catalogadas na biblioteca.
          </p>
        </div>

        {isEditMode && (
          <button
            onClick={() => onNavigate('new-question')}
            className="self-start sm:self-auto py-2 px-4 rounded-xl bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-[0_4px_12px_rgba(107,23,30,0.25)] transition cursor-pointer min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Questão</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar with Apple Glass */}
      <div className="apple-glass rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por título, conceitos teológicos ou texto bíblico..."
            className="w-full bg-white/90 backdrop-blur-md border border-neutral-300/80 focus:border-[#6B171E] focus:ring-3 focus:ring-[#6B171E]/15 rounded-xl pl-9 pr-9 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition shadow-2xs"
          />
          <Search className="w-4 h-4 text-amber-600/70 absolute left-3 top-3.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
              aria-label="Limpar pesquisa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-600 flex items-center gap-1.5 mr-1 font-semibold text-[11px] uppercase tracking-wider">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B171E]" />
              Filtrar:
            </span>

            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white/90 backdrop-blur-md border border-neutral-300/80 text-neutral-800 rounded-xl px-3 py-1.5 outline-none focus:border-[#6B171E] text-xs font-medium cursor-pointer min-h-[36px] shadow-2xs"
            >
              <option value="">Todas as Categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.order}. {cat.name}
                </option>
              ))}
            </select>

            {/* Status Dropdown */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white/90 backdrop-blur-md border border-neutral-300/80 text-neutral-800 rounded-xl px-3 py-1.5 outline-none focus:border-[#6B171E] text-xs font-medium cursor-pointer min-h-[36px] shadow-2xs"
            >
              <option value="">Todos os Estados</option>
              <option value="estudado">Estudada</option>
              <option value="em_progresso">Em Progresso</option>
              <option value="precisa_pesquisa">Precisa de Pesquisa</option>
            </select>

            {/* Favorites Toggle */}
            <button
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`px-3.5 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer min-h-[36px] shadow-2xs backdrop-blur-md ${
                onlyFavorites
                  ? 'bg-amber-50/90 border-amber-300 text-amber-900 font-semibold'
                  : 'bg-white/80 border-neutral-300/80 text-neutral-700 hover:bg-white'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-500 text-amber-500' : 'text-neutral-400'}`} />
              <span>Marcadas</span>
            </button>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-[#6B171E] hover:underline font-semibold cursor-pointer py-1"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* Questions Card List */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-16 apple-glass rounded-2xl p-6">
            <BookOpen className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <h3 className="font-display text-lg text-neutral-900 font-bold">
              Nenhuma questão encontrada
            </h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-md mx-auto leading-relaxed">
              Não existem perguntas correspondentes aos termos de pesquisa ou filtros selecionados.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-[#6B171E] text-white text-xs font-semibold rounded-xl hover:bg-[#541217] transition cursor-pointer shadow-xs"
              >
                Limpar Todos os Filtros
              </button>
            )}
          </div>
        ) : (
          filteredQuestions.map((q) => (
            <div
              key={q.id}
              className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-4 sm:p-5 hover:border-[#6B171E]/50 hover:shadow-[0_8px_24px_rgba(107,23,30,0.06)] transition-all duration-200 group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div
                onClick={() => onNavigate('question-detail', { questionId: q.id })}
                className="flex-1 cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`text-[11px] font-semibold border px-2.5 py-0.5 rounded-full ${getCategoryColor(q.categoryId)}`}>
                    {getCategoryName(q.categoryId)}
                  </span>
                  {getStatusBadge(q.status)}
                </div>

                <h2 className="font-serif font-bold text-base sm:text-lg text-neutral-900 group-hover:text-[#6B171E] transition leading-snug">
                  {q.title}
                </h2>

                {q.answer && (
                  <p className="text-xs text-neutral-600 mt-1.5 line-clamp-2 leading-relaxed font-reading">
                    {q.answer.replace(/<[^>]*>?/gm, '')}
                  </p>
                )}
              </div>

              {/* Card Actions */}
              <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-neutral-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(q.id, q.isFavorite);
                  }}
                  className={`p-2.5 rounded-xl border transition min-h-[42px] min-w-[42px] flex items-center justify-center cursor-pointer ${
                    q.isFavorite
                      ? 'bg-amber-50/90 border-amber-300 text-amber-500 shadow-2xs'
                      : 'border-neutral-200/80 text-neutral-400 hover:text-amber-500 hover:bg-neutral-50/80'
                  }`}
                  aria-label={q.isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                >
                  <Star className={`w-4 h-4 ${q.isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
                </button>

                <button
                  onClick={() => onNavigate('question-detail', { questionId: q.id })}
                  className="px-4 py-2 bg-white/80 border border-neutral-200/80 hover:bg-[#6B171E] hover:text-white hover:border-[#6B171E] text-neutral-700 text-xs font-semibold rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer min-h-[42px] shadow-2xs"
                >
                  <span>Abrir Estudo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
