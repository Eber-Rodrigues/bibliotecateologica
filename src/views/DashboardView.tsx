import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Star,
  ChevronRight,
  ArrowUpRight,
  Layers,
  Sparkles,
  BookMarked,
} from 'lucide-react';
import { Category, Question } from '../types';

interface DashboardViewProps {
  categories: Category[];
  questions: Question[];
  onNavigate: (view: string, params?: { categoryId?: string; questionId?: string; statusFilter?: string }) => void;
}

const CATEGORY_PALETTES = [
  {
    border: 'hover:border-[#6B171E] hover:shadow-[0_8px_24px_rgba(107,23,30,0.08)]',
    badge: 'bg-rose-50/90 text-[#6B171E] border border-rose-200/80',
    bar: 'bg-gradient-to-r from-[#6B171E] to-[#9E2A2B]',
    hoverText: 'group-hover:text-[#6B171E]',
    num: 'text-[#6B171E]',
    accentGlow: 'from-rose-500/10',
  },
  {
    border: 'hover:border-amber-500 hover:shadow-[0_8px_24px_rgba(217,119,6,0.08)]',
    badge: 'bg-amber-50/90 text-amber-800 border border-amber-200/80',
    bar: 'bg-gradient-to-r from-amber-500 to-amber-600',
    hoverText: 'group-hover:text-amber-800',
    num: 'text-amber-700',
    accentGlow: 'from-amber-500/10',
  },
  {
    border: 'hover:border-blue-500 hover:shadow-[0_8px_24px_rgba(37,99,235,0.08)]',
    badge: 'bg-blue-50/90 text-blue-800 border border-blue-200/80',
    bar: 'bg-gradient-to-r from-blue-500 to-indigo-600',
    hoverText: 'group-hover:text-blue-800',
    num: 'text-blue-700',
    accentGlow: 'from-blue-500/10',
  },
  {
    border: 'hover:border-emerald-500 hover:shadow-[0_8px_24px_rgba(5,150,105,0.08)]',
    badge: 'bg-emerald-50/90 text-emerald-800 border border-emerald-200/80',
    bar: 'bg-gradient-to-r from-emerald-500 to-teal-600',
    hoverText: 'group-hover:text-emerald-800',
    num: 'text-emerald-700',
    accentGlow: 'from-emerald-500/10',
  },
  {
    border: 'hover:border-purple-500 hover:shadow-[0_8px_24px_rgba(147,51,234,0.08)]',
    badge: 'bg-purple-50/90 text-purple-800 border border-purple-200/80',
    bar: 'bg-gradient-to-r from-purple-500 to-fuchsia-600',
    hoverText: 'group-hover:text-purple-800',
    num: 'text-purple-700',
    accentGlow: 'from-purple-500/10',
  },
  {
    border: 'hover:border-orange-500 hover:shadow-[0_8px_24px_rgba(234,88,12,0.08)]',
    badge: 'bg-orange-50/90 text-orange-800 border border-orange-200/80',
    bar: 'bg-gradient-to-r from-orange-500 to-amber-600',
    hoverText: 'group-hover:text-orange-800',
    num: 'text-orange-700',
    accentGlow: 'from-orange-500/10',
  },
  {
    border: 'hover:border-teal-500 hover:shadow-[0_8px_24px_rgba(13,148,136,0.08)]',
    badge: 'bg-teal-50/90 text-teal-800 border border-teal-200/80',
    bar: 'bg-gradient-to-r from-teal-500 to-emerald-600',
    hoverText: 'group-hover:text-teal-800',
    num: 'text-teal-700',
    accentGlow: 'from-teal-500/10',
  },
  {
    border: 'hover:border-indigo-500 hover:shadow-[0_8px_24px_rgba(99,102,241,0.08)]',
    badge: 'bg-indigo-50/90 text-indigo-800 border border-indigo-200/80',
    bar: 'bg-gradient-to-r from-indigo-500 to-blue-600',
    hoverText: 'group-hover:text-indigo-800',
    num: 'text-indigo-700',
    accentGlow: 'from-indigo-500/10',
  },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  categories,
  questions,
  onNavigate,
}) => {
  const totalCount = questions.length;
  const studiedCount = questions.filter((q) => q.status === 'estudado').length;
  const progressCount = questions.filter((q) => q.status === 'em_progresso').length;
  const needResearchCount = questions.filter((q) => q.status === 'precisa_pesquisa').length;

  const favoriteQuestions = questions.filter((q) => q.isFavorite);
  const needResearchQuestions = questions
    .filter((q) => q.status === 'precisa_pesquisa')
    .slice(0, 5);

  const recentQuestions = [...questions]
    .sort((a, b) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  const getCategoryCount = (catId: string) => {
    return questions.filter((q) => q.categoryId === catId).length;
  };

  const getCategoryStudiedCount = (catId: string) => {
    return questions.filter((q) => q.categoryId === catId && q.status === 'estudado').length;
  };

  const overallProgress = totalCount > 0 ? Math.round((studiedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-8 pb-16 animate-in fade-in duration-200 font-ui">
      {/* Editorial Header Banner with Apple Glass & Subtle Radiant Highlights */}
      <div className="apple-glass rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.04)] relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#6B171E]/10 via-amber-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#6B171E]/12 to-amber-600/10 text-[#6B171E] border border-[#6B171E]/15 text-xs font-semibold mb-3 shadow-2xs backdrop-blur-md">
              <BookMarked className="w-3.5 h-3.5 text-[#6B171E]" />
              <span>Base Pessoal de Pesquisa Bíblica</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            </div>
            <h1 className="font-display text-2xl sm:text-4xl text-neutral-900 tracking-tight font-bold">
              Painel da Biblioteca
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
              Índice de estudos teológicos, atributos divinos, passagens bíblicas comentadas (versão ARA) e notas de pesquisa organizadas sistematicamente.
            </p>
          </div>

          {/* Quick Summary Pill with Apple Glass */}
          <div className="shrink-0 bg-white/80 backdrop-blur-xl border border-white/80 shadow-[0_6px_20px_rgba(0,0,0,0.04)] rounded-2xl p-4 sm:p-5 min-w-[210px] flex items-center justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block font-semibold">
                Progresso Geral
              </span>
              <span className="font-display text-3xl text-neutral-900 font-extrabold tracking-tight">
                {overallProgress}%
              </span>
              <span className="text-[11px] text-neutral-500 block mt-0.5">
                {studiedCount} de {totalCount} concluídas
              </span>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6B171E] to-[#8E1C27] flex flex-col items-center justify-center text-white shadow-[0_4px_12px_rgba(107,23,30,0.3)]">
              <span className="font-display text-sm font-bold leading-none">{overallProgress}%</span>
              <span className="text-[9px] uppercase tracking-widest text-rose-200 mt-0.5">ARA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Library Command Center: High-Impact Key Numbers with Bricolage Grotesque & Apple Glass */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-ui flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#6B171E]" />
            Estado da Biblioteca & Progresso de Estudo
          </h2>
          <span className="text-[11px] text-neutral-400 font-medium">Atualizado em tempo real</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Total Questions - Wine Red Glass */}
          <button
            onClick={() => onNavigate('questions')}
            className="apple-glass-wine rounded-2xl p-4 sm:p-5 text-left hover:scale-[1.01] hover:shadow-[0_12px_28px_-4px_rgba(107,23,30,0.12)] transition-all duration-200 group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-neutral-500 mb-2.5">
              <span className="text-xs font-semibold tracking-wide text-[#6B171E]">Total de Questões</span>
              <div className="w-8 h-8 rounded-xl bg-[#6B171E] text-white flex items-center justify-center shadow-[0_3px_8px_rgba(107,23,30,0.3)] group-hover:rotate-6 transition-transform">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-neutral-900 group-hover:text-[#6B171E] transition leading-none">
              {totalCount}
            </div>
            <p className="text-[11px] text-neutral-600 mt-2 font-medium">
              Distribuídas em <span className="font-semibold text-[#6B171E]">{categories.length}</span> categorias
            </p>
          </button>

          {/* Studied Questions - Emerald Sage Glass */}
          <button
            onClick={() => onNavigate('questions', { statusFilter: 'estudado' })}
            className="apple-glass-emerald rounded-2xl p-4 sm:p-5 text-left hover:scale-[1.01] hover:shadow-[0_12px_28px_-4px_rgba(5,150,105,0.12)] transition-all duration-200 group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-neutral-500 mb-2.5">
              <span className="text-xs font-semibold tracking-wide text-emerald-800">Estudadas</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-[0_3px_8px_rgba(5,150,105,0.3)] group-hover:rotate-6 transition-transform">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-neutral-900 group-hover:text-emerald-700 transition leading-none">
              {studiedCount}
            </div>
            <p className="text-[11px] text-emerald-700 mt-2 font-medium">
              {totalCount > 0 ? Math.round((studiedCount / totalCount) * 100) : 0}% da biblioteca concluída
            </p>
          </button>

          {/* In Progress - Golden Amber Glass */}
          <button
            onClick={() => onNavigate('questions', { statusFilter: 'em_progresso' })}
            className="apple-glass-amber rounded-2xl p-4 sm:p-5 text-left hover:scale-[1.01] hover:shadow-[0_12px_28px_-4px_rgba(217,119,6,0.12)] transition-all duration-200 group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-neutral-500 mb-2.5">
              <span className="text-xs font-semibold tracking-wide text-amber-900">Em Progresso</span>
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-[0_3px_8px_rgba(217,119,6,0.3)] group-hover:rotate-6 transition-transform">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-neutral-900 group-hover:text-amber-700 transition leading-none">
              {progressCount}
            </div>
            <p className="text-[11px] text-amber-800 mt-2 font-medium">
              Em leitura ou anotação ativa
            </p>
          </button>

          {/* Need Research - Sapphire Blue Glass */}
          <button
            onClick={() => onNavigate('questions', { statusFilter: 'precisa_pesquisa' })}
            className="apple-glass-sapphire rounded-2xl p-4 sm:p-5 text-left hover:scale-[1.01] hover:shadow-[0_12px_28px_-4px_rgba(37,99,235,0.12)] transition-all duration-200 group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-neutral-500 mb-2.5">
              <span className="text-xs font-semibold tracking-wide text-blue-900">Precisa Pesquisa</span>
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-[0_3px_8px_rgba(37,99,235,0.3)] group-hover:rotate-6 transition-transform">
                <HelpCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-neutral-900 group-hover:text-blue-700 transition leading-none">
              {needResearchCount}
            </div>
            <p className="text-[11px] text-blue-800 mt-2 font-medium">
              Aguardando consulta bíblica
            </p>
          </button>
        </div>
      </div>

      {/* Systematic Categories Index with Apple Glass & Vibrant Complementary Accents */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="font-display text-xl sm:text-2xl text-neutral-900 font-bold tracking-tight">
              Índice Sistemático de Categorias
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Navegue pelos ramos da teologia bíblica e sistemática
            </p>
          </div>
          <button
            onClick={() => onNavigate('questions')}
            className="text-xs font-semibold text-[#6B171E] hover:text-[#541217] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-neutral-200/80 shadow-2xs backdrop-blur-md transition cursor-pointer"
          >
            <span>Ver todas ({totalCount})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {categories.map((cat, idx) => {
            const count = getCategoryCount(cat.id);
            const studied = getCategoryStudiedCount(cat.id);
            const percent = count > 0 ? Math.round((studied / count) * 100) : 0;
            const palette = CATEGORY_PALETTES[idx % CATEGORY_PALETTES.length];

            return (
              <button
                key={cat.id}
                onClick={() => onNavigate('questions', { categoryId: cat.id })}
                className={`bg-white/85 backdrop-blur-md border border-neutral-200/80 rounded-2xl p-4 text-left ${palette.border} transition-all duration-200 group flex flex-col justify-between min-h-[118px] cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.02)] relative overflow-hidden`}
              >
                {/* Subtle glass background glow */}
                <div className={`absolute -right-8 -bottom-8 w-24 h-24 bg-gradient-to-tl ${palette.accentGlow} to-transparent rounded-full blur-xl pointer-events-none`} />

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className={`font-display text-xs font-bold ${palette.num}`}>
                      {String(cat.order).padStart(2, '0')}.
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${palette.badge}`}>
                      {count} {count === 1 ? 'questão' : 'questões'}
                    </span>
                  </div>
                  <h3 className={`font-serif font-bold text-sm text-neutral-900 ${palette.hoverText} transition line-clamp-2 leading-snug`}>
                    {cat.name}
                  </h3>
                </div>

                {/* Progress bar inside category */}
                <div className="w-full mt-3.5 pt-2.5 border-t border-neutral-100">
                  <div className="flex justify-between text-[10px] text-neutral-500 mb-1 font-medium">
                    <span>{studied} de {count} estudadas</span>
                    <span className="font-display font-semibold">{percent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-100/90 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${palette.bar} rounded-full transition-all duration-300`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 Research Panels: Recent Additions, Favorites, Focus on Research with Apple Glass */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recently Updated */}
        <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 space-y-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h3 className="font-display text-sm text-neutral-900 font-bold flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5" />
              </span>
              <span>Atualizadas Recentemente</span>
            </h3>
            <span className="text-[11px] text-blue-800 bg-blue-50 border border-blue-100 font-semibold px-2 py-0.5 rounded-full">
              Últimas 5
            </span>
          </div>
          <div className="space-y-1.5">
            {recentQuestions.map((q) => (
              <button
                key={q.id}
                onClick={() => onNavigate('question-detail', { questionId: q.id })}
                className="w-full text-left p-2.5 rounded-xl hover:bg-neutral-50/90 transition border border-transparent hover:border-neutral-200/80 group cursor-pointer"
              >
                <p className="font-serif font-bold text-xs text-neutral-900 group-hover:text-[#6B171E] transition line-clamp-2 leading-snug">
                  {q.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-[10px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-medium ${
                      q.status === 'estudado'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                        : q.status === 'em_progresso'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200/60'
                        : 'bg-rose-50 text-[#6B171E] border border-rose-200/60'
                    }`}
                  >
                    {q.status === 'estudado'
                      ? 'Estudada'
                      : q.status === 'em_progresso'
                      ? 'Em Progresso'
                      : 'Precisa Pesquisa'}
                  </span>
                  <span className="text-neutral-400">
                    {q.updatedAt ? new Date(q.updatedAt).toLocaleDateString('pt-PT') : ''}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Favorites */}
        <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 space-y-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h3 className="font-display text-sm text-neutral-900 font-bold flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              </span>
              <span>Perguntas Marcadas</span>
            </h3>
            <span className="text-xs font-display font-bold bg-amber-50 text-amber-800 border border-amber-200/60 px-2.5 py-0.5 rounded-full">
              {favoriteQuestions.length}
            </span>
          </div>
          <div className="space-y-1.5">
            {favoriteQuestions.length === 0 ? (
              <div className="text-center py-8 text-xs text-neutral-400 italic">
                Ainda não marcou nenhuma pergunta com estrela de favorito.
              </div>
            ) : (
              favoriteQuestions.slice(0, 5).map((q) => (
                <button
                  key={q.id}
                  onClick={() => onNavigate('question-detail', { questionId: q.id })}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-amber-50/40 transition border border-transparent hover:border-amber-200/60 group cursor-pointer"
                >
                  <p className="font-serif font-bold text-xs text-neutral-900 group-hover:text-amber-800 transition line-clamp-2 leading-snug">
                    {q.title}
                  </p>
                  <p className="text-[10px] text-neutral-500 mt-1 font-medium">
                    {categories.find((c) => c.id === q.categoryId)?.name || ''}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Need Research (Research Focus) */}
        <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 space-y-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h3 className="font-display text-sm text-neutral-900 font-bold flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-rose-50 text-[#6B171E] flex items-center justify-center">
                <HelpCircle className="w-3.5 h-3.5" />
              </span>
              <span>Foco de Pesquisa</span>
            </h3>
            <span className="text-xs font-display font-bold bg-rose-50 text-[#6B171E] border border-rose-200/60 px-2.5 py-0.5 rounded-full">
              {needResearchCount}
            </span>
          </div>
          <div className="space-y-1.5">
            {needResearchQuestions.length === 0 ? (
              <div className="text-center py-8 text-xs text-neutral-400 italic">
                Todas as questões possuem resposta estudada.
              </div>
            ) : (
              needResearchQuestions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => onNavigate('question-detail', { questionId: q.id })}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-rose-50/40 transition border border-transparent hover:border-rose-200/60 group flex items-start justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-serif font-bold text-xs text-neutral-900 group-hover:text-[#6B171E] transition line-clamp-2 leading-snug">
                      {q.title}
                    </p>
                    <span className="text-[10px] text-neutral-500 mt-0.5 block font-medium">
                      {categories.find((c) => c.id === q.categoryId)?.name || ''}
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#6B171E] shrink-0 mt-0.5" />
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
