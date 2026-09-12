import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  BookOpen,
  FolderPlus,
  FileText,
  Bookmark,
  X,
  Check,
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Category, Question, BibleReference, QuestionStatus, Source } from '../types';
import { TipTapEditor } from '../components/TipTapEditor';
import { BIBLE_BOOKS, getBookByName } from '../lib/bibleBooks';

interface QuestionFormViewProps {
  initialQuestion?: Question;
  initialBibleRefs?: BibleReference[];
  categories: Category[];
  allQuestions: Question[];
  sources: Source[];
  onSave: (data: {
    question: Partial<Question>;
    bibleRefs: Array<Omit<BibleReference, 'id' | 'questionId'>>;
  }) => Promise<void>;
  onNavigate: (view: string, params?: { questionId?: string }) => void;
}

export const QuestionFormView: React.FC<QuestionFormViewProps> = ({
  initialQuestion,
  initialBibleRefs = [],
  categories,
  allQuestions,
  onSave,
  onNavigate,
}) => {
  const [title, setTitle] = useState(initialQuestion?.title || '');
  const [categoryId, setCategoryId] = useState(initialQuestion?.categoryId || categories[0]?.id || '');
  const [status, setStatus] = useState<QuestionStatus>(initialQuestion?.status || 'precisa_pesquisa');
  const [isFavorite, setIsFavorite] = useState(initialQuestion?.isFavorite || false);
  const [answer, setAnswer] = useState(initialQuestion?.answer || '');
  const [personalNotes, setPersonalNotes] = useState(initialQuestion?.personalNotes || '');
  const [linkedQuestionIds, setLinkedQuestionIds] = useState<string[]>(initialQuestion?.linkedQuestionIds || []);

  // Quick Add Category Modal / Inline State
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  // Bible references state
  const [bibleRefs, setBibleRefs] = useState<
    Array<{
      book: string;
      bookCode: string;
      chapter: number;
      verseStart: number;
      verseEnd?: number;
      verseTextARA?: string;
      note?: string;
    }>
  >(
    initialBibleRefs.map((r) => ({
      book: r.book,
      bookCode: r.bookCode,
      chapter: r.chapter,
      verseStart: r.verseStart,
      verseEnd: r.verseEnd,
      verseTextARA: r.verseTextARA || '',
      note: r.note || '',
    }))
  );

  const [isSaving, setIsSaving] = useState(false);

  // Quick Create New Category inline
  const handleCreateNewCategory = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newCategoryName.trim()) return;

    setIsCreatingCategory(true);
    try {
      const maxOrder = categories.reduce((max, c) => (c.order > max ? c.order : max), 0);
      const newCatId = `cat-${Date.now()}`;
      const newCat: Category = {
        id: newCatId,
        name: newCategoryName.trim(),
        order: maxOrder + 1,
      };

      await setDoc(doc(db, 'categories', newCatId), newCat);

      setCategoryId(newCatId);
      setNewCategoryName('');
      setIsAddingNewCategory(false);
    } catch (err) {
      console.error('Erro ao criar nova categoria:', err);
      alert('Erro ao criar categoria.');
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const addBibleRefRow = () => {
    setBibleRefs((prev) => [
      ...prev,
      {
        book: 'Gênesis',
        bookCode: 'GEN',
        chapter: 1,
        verseStart: 1,
        verseEnd: undefined,
        verseTextARA: '',
        note: '',
      },
    ]);
  };

  const updateBibleRefRow = (
    index: number,
    field: string,
    value: string | number | undefined
  ) => {
    setBibleRefs((prev) => {
      const updated = [...prev];
      const row = { ...updated[index], [field]: value };

      if (field === 'book') {
        const found = getBookByName(String(value));
        if (found) {
          row.bookCode = found.code;
        }
      }

      updated[index] = row;
      return updated;
    });
  };

  const removeBibleRefRow = (index: number) => {
    setBibleRefs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Por favor, introduza o título da pergunta.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        question: {
          title: title.trim(),
          categoryId,
          status,
          isFavorite,
          answer,
          personalNotes,
          linkedQuestionIds,
        },
        bibleRefs,
      });
    } catch (err) {
      console.error('Erro ao guardar pergunta:', err);
      alert('Ocorreu um erro ao guardar a pergunta.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-20 animate-in fade-in duration-200 font-ui">
      {/* Navigation Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          onClick={() =>
            initialQuestion
              ? onNavigate('question-detail', { questionId: initialQuestion.id })
              : onNavigate('questions')
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/70 hover:bg-white border border-neutral-200/70 shadow-2xs cursor-pointer backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 text-[#6B171E]" />
          <span>Cancelar e voltar</span>
        </button>

        <h1 className="font-display font-bold text-xl sm:text-2xl text-neutral-900">
          {initialQuestion ? 'Editar Pergunta' : 'Nova Questão'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Metadata Card */}
        <div className="bg-white/90 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Título da Pergunta *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Quais são os atributos comunicáveis de Deus?"
              className="w-full bg-white/90 border border-neutral-300/80 focus:border-[#6B171E] focus:ring-3 focus:ring-[#6B171E]/15 rounded-xl px-4 py-2.5 font-serif font-semibold text-base sm:text-lg text-neutral-900 placeholder:text-neutral-400 outline-none transition shadow-2xs"
              required
            />
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Categoria
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddingNewCategory(true)}
                  className="text-[11px] font-semibold text-[#6B171E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <FolderPlus className="w-3 h-3" />
                  <span>Nova Categoria</span>
                </button>
              </div>

              {!isAddingNewCategory ? (
                <select
                  value={categoryId}
                  onChange={(e) => {
                    if (e.target.value === '__NEW_CATEGORY__') {
                      setIsAddingNewCategory(true);
                    } else {
                      setCategoryId(e.target.value);
                    }
                  }}
                  className="w-full bg-white/90 border border-neutral-300/80 focus:border-[#6B171E] rounded-xl px-3 py-2 text-xs text-neutral-900 outline-none font-medium min-h-[38px] cursor-pointer shadow-2xs"
                >
                  {categories
                    .sort((a, b) => a.order - b.order)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.order}. {cat.name}
                      </option>
                    ))}
                  <option value="__NEW_CATEGORY__" className="font-bold text-[#6B171E]">
                    + Criar Nova Categoria...
                  </option>
                </select>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nome da nova categoria..."
                    className="flex-1 bg-white border border-[#6B171E] rounded-xl px-3 py-1.5 text-xs text-neutral-900 outline-none min-h-[38px] shadow-2xs"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => handleCreateNewCategory()}
                    disabled={isCreatingCategory || !newCategoryName.trim()}
                    className="p-2 bg-[#6B171E] text-white rounded-xl hover:bg-[#541217] transition disabled:opacity-50 min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer shadow-2xs"
                    title="Confirmar Categoria"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingNewCategory(false)}
                    className="p-2 text-neutral-400 hover:text-neutral-800 rounded-xl min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                    title="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Estado do Estudo
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as QuestionStatus)}
                className="w-full bg-white/90 border border-neutral-300/80 focus:border-[#6B171E] rounded-xl px-3 py-2 text-xs text-neutral-900 outline-none min-h-[38px] cursor-pointer shadow-2xs"
              >
                <option value="precisa_pesquisa">Precisa de Pesquisa</option>
                <option value="em_progresso">Em Progresso</option>
                <option value="estudado">Estudada</option>
              </select>
            </div>
          </div>

          {/* Favorite Toggle */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isFavorite"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="w-4 h-4 text-[#6B171E] rounded border-neutral-300 focus:ring-[#6B171E] cursor-pointer"
            />
            <label htmlFor="isFavorite" className="text-xs font-medium text-neutral-700 cursor-pointer">
              Marcar como pergunta favorita
            </label>
          </div>
        </div>

        {/* SECTION 1: Resposta Teológica (Main TipTap Editor) */}
        <div className="bg-white/90 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
          <h2 className="font-display font-bold text-base text-neutral-900 flex items-center gap-2 border-b border-neutral-100 pb-3">
            <span className="w-6 h-6 rounded-lg bg-rose-50 text-[#6B171E] flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <span>1. Resposta Teológica</span>
          </h2>

          <div>
            <TipTapEditor
              content={answer}
              onChange={setAnswer}
              placeholder="Escreva a fundamentação e explicação teológica detalhada..."
            />
          </div>
        </div>

        {/* SECTION 2: Referências Bíblicas */}
        <div className="bg-white/90 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="font-display font-bold text-base text-neutral-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" />
              </span>
              <span>2. Referências Bíblicas (ARA)</span>
            </h2>
            <button
              type="button"
              onClick={addBibleRefRow}
              className="py-1.5 px-3.5 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-800 border border-emerald-200/80 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition cursor-pointer min-h-[36px] shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-700" />
              <span>Adicionar Passagem</span>
            </button>
          </div>

          {bibleRefs.length === 0 ? (
            <p className="text-xs text-neutral-400 italic py-2">
              Nenhuma referência bíblica associada. Clique no botão acima para adicionar textos bíblicos.
            </p>
          ) : (
            <div className="space-y-4">
              {bibleRefs.map((ref, idx) => (
                <div key={idx} className="p-4 border border-neutral-200 bg-[#F8F9FA] rounded-lg space-y-3 relative">
                  <button
                    type="button"
                    onClick={() => removeBibleRefRow(idx)}
                    className="absolute top-3 right-3 text-neutral-400 hover:text-red-700 p-1 cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                    title="Remover referência"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pr-8">
                    {/* Book Picker */}
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-neutral-500 uppercase mb-1">
                        Livro da Bíblia
                      </label>
                      <select
                        value={ref.book}
                        onChange={(e) => updateBibleRefRow(idx, 'book', e.target.value)}
                        className="w-full bg-white border border-neutral-300 rounded px-2.5 py-1.5 text-xs text-neutral-900 min-h-[34px]"
                      >
                        {BIBLE_BOOKS.map((b) => (
                          <option key={b.code} value={b.name}>
                            {b.name} ({b.testament})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Chapter */}
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-500 uppercase mb-1">
                        Capítulo
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={ref.chapter}
                        onChange={(e) =>
                          updateBibleRefRow(idx, 'chapter', parseInt(e.target.value) || 1)
                        }
                        className="w-full bg-white border border-neutral-300 rounded px-2.5 py-1.5 text-xs text-neutral-900 min-h-[34px]"
                      />
                    </div>

                    {/* Verses */}
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-500 uppercase mb-1">
                        Versículo (Início - Fim)
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="1"
                          value={ref.verseStart}
                          onChange={(e) =>
                            updateBibleRefRow(idx, 'verseStart', parseInt(e.target.value) || 1)
                          }
                          className="w-1/2 bg-white border border-neutral-300 rounded px-2 py-1.5 text-xs text-neutral-900 min-h-[34px]"
                          placeholder="Início"
                        />
                        <span className="text-xs text-neutral-400">-</span>
                        <input
                          type="number"
                          min="1"
                          value={ref.verseEnd || ''}
                          onChange={(e) =>
                            updateBibleRefRow(
                              idx,
                              'verseEnd',
                              e.target.value ? parseInt(e.target.value) : undefined
                            )
                          }
                          className="w-1/2 bg-white border border-neutral-300 rounded px-2 py-1.5 text-xs text-neutral-900 min-h-[34px]"
                          placeholder="Fim (opc.)"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Verse text ARA */}
                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-500 uppercase mb-1">
                      Texto do Versículo em ARA (Almeida Revista e Atualizada)
                    </label>
                    <textarea
                      rows={2}
                      value={ref.verseTextARA || ''}
                      onChange={(e) => updateBibleRefRow(idx, 'verseTextARA', e.target.value)}
                      placeholder="Transcreva o texto bíblico em ARA..."
                      className="w-full bg-white border border-neutral-300 rounded px-2.5 py-1.5 text-xs font-serif text-neutral-900"
                    />
                  </div>

                  {/* Note */}
                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-500 uppercase mb-1">
                      Nota Teológica Adicional (Opcional)
                    </label>
                    <input
                      type="text"
                      value={ref.note || ''}
                      onChange={(e) => updateBibleRefRow(idx, 'note', e.target.value)}
                      placeholder="Comentário bíblico ou exegético breve..."
                      className="w-full bg-white border border-neutral-300 rounded px-2.5 py-1.5 text-xs text-neutral-900 min-h-[34px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 3: Notas Pessoais */}
        <div className="bg-white/90 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
          <h2 className="font-display font-bold text-base text-neutral-900 flex items-center gap-2 border-b border-neutral-100 pb-3">
            <span className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Bookmark className="w-3.5 h-3.5" />
            </span>
            <span>3. Notas Pessoais de Estudo</span>
          </h2>

          <div>
            <TipTapEditor
              content={personalNotes}
              onChange={setPersonalNotes}
              placeholder="Anotações de estudo pessoal, reflexões ou lembretes de pesquisa..."
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200/80">
          <button
            type="button"
            onClick={() =>
              initialQuestion
                ? onNavigate('question-detail', { questionId: initialQuestion.id })
                : onNavigate('questions')
            }
            className="px-5 py-2.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-white/80 rounded-xl transition min-h-[42px] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] active:bg-[#420C11] text-white text-xs font-semibold rounded-xl shadow-[0_4px_14px_rgba(107,23,30,0.25)] transition flex items-center gap-2 disabled:opacity-50 min-h-[42px] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'A guardar...' : 'Guardar Pergunta'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
