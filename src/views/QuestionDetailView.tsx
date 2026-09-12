import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  HelpCircle,
  BookOpen,
  Bookmark,
  Share2,
  Lock,
  Link as LinkIcon,
  Check,
  FileText,
  Printer,
  Download,
} from 'lucide-react';
import { Category, Question, BibleReference, Source } from '../types';
import { TipTapViewer } from '../components/TipTapViewer';
import { BibleRefCard } from '../components/BibleRefCard';
import { LogoWordmark, LogoSymbol } from '../components/Logo';

interface QuestionDetailViewProps {
  question: Question;
  categories: Category[];
  allQuestions: Question[];
  bibleReferences: BibleReference[];
  sources: Source[];
  onNavigate: (view: string, params?: { questionId?: string; categoryId?: string }) => void;
  onToggleFavorite: (questionId: string, currentStatus: boolean) => void;
  onDeleteQuestion: (questionId: string) => void;
  isEditMode: boolean;
  onOpenEditModal: () => void;
}

export const QuestionDetailView: React.FC<QuestionDetailViewProps> = ({
  question,
  categories,
  allQuestions,
  bibleReferences,
  sources,
  onNavigate,
  onToggleFavorite,
  onDeleteQuestion,
  isEditMode,
  onOpenEditModal,
}) => {
  const [copied, setCopied] = useState(false);

  const category = categories.find((c) => c.id === question.categoryId);
  const qBibleRefs = bibleReferences.filter((r) => r.questionId === question.id);

  // Linked questions objects
  const linkedQuestions = allQuestions.filter((q) =>
    question.linkedQuestionIds?.includes(q.id)
  );

  // Linked sources objects
  const linkedSources = sources.filter((s) =>
    s.linkedQuestionIds?.includes(question.id)
  );

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const getStatusBadge = () => {
    switch (question.status) {
      case 'estudado':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Estudada</span>
          </span>
        );
      case 'em_progresso':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Em Progresso</span>
          </span>
        );
      case 'precisa_pesquisa':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-[#6B171E] border border-rose-200/80 shadow-2xs">
            <HelpCircle className="w-3.5 h-3.5 text-[#6B171E]" />
            <span>Precisa de Pesquisa</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-[820px] mx-auto pb-20 animate-in fade-in duration-200 font-ui">
      {/* Printable Document Header (Appears only when printing/saving to PDF) */}
      <div className="hidden print:block mb-8 pb-4 border-b border-neutral-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoSymbol size={28} />
            <span className="font-serif font-bold text-lg text-neutral-900">
              Biblioteca Teológica
            </span>
          </div>
          <span className="text-xs text-neutral-500 font-mono">
            Documento de Pesquisa Pessoal
          </span>
        </div>
      </div>

      {/* Top Back Nav & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pt-2 no-print">
        <button
          onClick={() => onNavigate('questions')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition py-2 px-3 rounded-xl bg-white/70 hover:bg-white border border-neutral-200/70 backdrop-blur-md shadow-2xs min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#6B171E]" />
          <span>Voltar à lista</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Print / Export PDF */}
          <button
            onClick={handlePrintPDF}
            className="p-2.5 sm:px-3 rounded-xl border border-neutral-200/80 bg-white/80 hover:bg-white text-neutral-700 transition text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs backdrop-blur-md min-h-[40px] cursor-pointer"
            title="Exportar esta questão para PDF ou Imprimir"
          >
            <Printer className="w-3.5 h-3.5 text-neutral-500" />
            <span className="hidden sm:inline">Exportar PDF</span>
          </button>

          {/* Share */}
          <button
            onClick={handleShareLink}
            className="p-2.5 sm:px-3 rounded-xl border border-neutral-200/80 bg-white/80 hover:bg-white text-neutral-700 transition text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs backdrop-blur-md min-h-[40px] cursor-pointer"
            title="Copiar ligação direta"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-neutral-500" />}
            <span className="hidden sm:inline">{copied ? 'Copiado!' : 'Partilhar'}</span>
          </button>

          {/* Favorite */}
          <button
            onClick={() => onToggleFavorite(question.id, question.isFavorite)}
            className={`p-2.5 rounded-xl border transition min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer shadow-2xs backdrop-blur-md ${
              question.isFavorite
                ? 'bg-amber-50/90 border-amber-300 text-amber-500'
                : 'border-neutral-200/80 bg-white/80 text-neutral-400 hover:text-amber-500 hover:bg-white'
            }`}
            title={question.isFavorite ? 'Remover dos favoritos' : 'Marcar como favorita'}
          >
            <Star className={`w-4 h-4 ${question.isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
          </button>

          {/* Edit / Delete */}
          {isEditMode ? (
            <>
              <button
                onClick={() => onNavigate('edit-question', { questionId: question.id })}
                className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(107,23,30,0.25)] transition min-h-[40px] cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
              <button
                onClick={() => onDeleteQuestion(question.id)}
                className="p-2.5 rounded-xl border border-red-200/80 bg-red-50/90 text-red-700 hover:bg-red-100/90 transition min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer shadow-2xs backdrop-blur-md"
                title="Eliminar questão"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={onOpenEditModal}
              className="py-2 px-3.5 rounded-xl border border-neutral-200/80 bg-white/80 hover:bg-white text-neutral-700 text-xs font-semibold inline-flex items-center gap-1.5 transition min-h-[40px] cursor-pointer shadow-2xs backdrop-blur-md"
            >
              <Lock className="w-3.5 h-3.5 text-neutral-400" />
              <span>Editar</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Question Article Paper with Apple Glass Styling */}
      <article className="bg-white/90 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-6 sm:p-9 lg:p-11 shadow-[0_8px_32px_rgba(0,0,0,0.03)] space-y-8">
        {/* Category & Status Header */}
        <header className="space-y-4 border-b border-neutral-200/70 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => category && onNavigate('questions', { categoryId: category.id })}
              className="text-xs font-semibold text-[#6B171E] bg-rose-50/90 hover:bg-rose-100/90 border border-rose-200/80 px-3 py-1 rounded-full transition cursor-pointer shadow-2xs backdrop-blur-xs"
            >
              {category ? `${String(category.order).padStart(2, '0')}. ${category.name}` : 'Geral'}
            </button>
            {getStatusBadge()}
          </div>

          <h1 className="font-serif font-bold text-2xl sm:text-3xl lg:text-4xl text-neutral-900 leading-tight tracking-tight">
            {question.title}
          </h1>

          <div className="text-xs text-neutral-500 flex items-center gap-3 font-medium">
            {question.updatedAt && (
              <span>
                Última atualização: {new Date(question.updatedAt).toLocaleDateString('pt-PT')}
              </span>
            )}
            {qBibleRefs.length > 0 && (
              <span className="text-[#6B171E] font-semibold">• {qBibleRefs.length} passagens ARA</span>
            )}
          </div>
        </header>

        {/* Section 1: Resposta Teológica */}
        <section className="space-y-3">
          <h2 className="font-display font-bold text-lg text-neutral-900 flex items-center gap-2.5 pb-2 border-b border-neutral-100">
            <span className="w-6 h-6 rounded-lg bg-rose-50 text-[#6B171E] flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <span>Resposta Teológica</span>
          </h2>

          <div className="font-reading text-neutral-800 leading-relaxed text-[16px]">
            <TipTapViewer
              content={question.answer}
              fallbackText="Ainda não foi registada uma resposta teológica completa para esta pergunta. Desbloqueie o modo de edição para redigir."
            />
          </div>
        </section>

        {/* Section 2: Fundamentação Bíblica (ARA) */}
        {qBibleRefs.length > 0 && (
          <section className="space-y-4 pt-5 border-t border-neutral-200/70">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <h2 className="font-display font-bold text-lg text-neutral-900 flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <BookOpen className="w-3.5 h-3.5" />
                </span>
                <span>Fundamentação Bíblica (Almeida Revista e Atualizada)</span>
              </h2>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                {qBibleRefs.length} {qBibleRefs.length === 1 ? 'passagem' : 'passagens'}
              </span>
            </div>

            <div className="space-y-3">
              {qBibleRefs.map((ref) => (
                <BibleRefCard key={ref.id} reference={ref} />
              ))}
            </div>
          </section>
        )}

        {/* Section 3: Notas Pessoais & Observações */}
        {question.personalNotes && (
          <section className="space-y-3 pt-5 border-t border-neutral-200/70">
            <h2 className="font-display font-bold text-lg text-neutral-900 flex items-center gap-2.5 pb-2 border-b border-neutral-100">
              <span className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Bookmark className="w-3.5 h-3.5" />
              </span>
              <span>Notas Pessoais de Pesquisa</span>
            </h2>
            <div className="bg-amber-50/40 backdrop-blur-xs p-4 sm:p-5 rounded-2xl border border-amber-200/60 text-neutral-800 shadow-2xs">
              <TipTapViewer content={question.personalNotes} />
            </div>
          </section>
        )}

        {/* Section 4: Fontes Consultadas */}
        {linkedSources.length > 0 && (
          <section className="space-y-3 pt-5 border-t border-neutral-200/70">
            <h2 className="font-display font-bold text-base text-neutral-900 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Bookmark className="w-3.5 h-3.5" />
              </span>
              <span>Fontes Teológicas Consultadas ({linkedSources.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {linkedSources.map((src) => (
                <div key={src.id} className="p-3.5 rounded-xl border border-neutral-200/80 bg-white/70 backdrop-blur-xs text-xs space-y-1 shadow-2xs">
                  <p className="font-serif font-bold text-neutral-900">{src.title}</p>
                  <p className="text-neutral-500">Autor: {src.author}</p>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6B171E] hover:underline inline-flex items-center gap-1 font-semibold text-[11px] mt-1"
                    >
                      Consultar ligação externa →
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 5: Perguntas Relacionadas */}
        {linkedQuestions.length > 0 && (
          <section className="space-y-3 pt-5 border-t border-neutral-200/70 no-print">
            <h2 className="font-display font-bold text-base text-neutral-900 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <LinkIcon className="w-3.5 h-3.5" />
              </span>
              <span>Questões Interligadas</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {linkedQuestions.map((lq) => (
                <button
                  key={lq.id}
                  onClick={() => onNavigate('question-detail', { questionId: lq.id })}
                  className="px-3.5 py-2 rounded-xl border border-neutral-200/80 bg-white/80 hover:bg-[#6B171E] hover:text-white hover:border-[#6B171E] text-xs font-medium text-neutral-800 transition cursor-pointer min-h-[38px] shadow-2xs backdrop-blur-xs"
                >
                  {lq.title}
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
