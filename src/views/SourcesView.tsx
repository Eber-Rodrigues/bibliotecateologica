import React, { useState } from 'react';
import {
  Bookmark,
  Plus,
  ExternalLink,
  Trash2,
  Edit,
  Book,
  FileText,
  Mic,
  MoreHorizontal,
  X,
  Save,
} from 'lucide-react';
import { Source, SourceType, Question } from '../types';

interface SourcesViewProps {
  sources: Source[];
  questions: Question[];
  onSaveSource: (sourceData: Partial<Source>) => Promise<void>;
  onDeleteSource: (sourceId: string) => Promise<void>;
  onNavigate: (view: string, params?: { questionId?: string }) => void;
  isEditMode: boolean;
}

export const SourcesView: React.FC<SourcesViewProps> = ({
  sources,
  questions,
  onSaveSource,
  onDeleteSource,
  onNavigate,
  isEditMode,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<Source | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [type, setType] = useState<SourceType>('livro');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [linkedQuestionIds, setLinkedQuestionIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const openAddModal = () => {
    setEditingSource(null);
    setTitle('');
    setAuthor('');
    setType('livro');
    setUrl('');
    setNotes('');
    setLinkedQuestionIds([]);
    setIsModalOpen(true);
  };

  const openEditModal = (src: Source) => {
    setEditingSource(src);
    setTitle(src.title);
    setAuthor(src.author);
    setType(src.type);
    setUrl(src.url || '');
    setNotes(src.notes || '');
    setLinkedQuestionIds(src.linkedQuestionIds || []);
    setIsModalOpen(true);
  };

  const handleQuestionToggle = (qId: string) => {
    setLinkedQuestionIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      alert('Por favor, preencha o título e o autor.');
      return;
    }

    setIsSaving(true);
    try {
      await onSaveSource({
        id: editingSource ? editingSource.id : undefined,
        title: title.trim(),
        author: author.trim(),
        type,
        url: url.trim() || undefined,
        notes: notes.trim() || undefined,
        linkedQuestionIds,
      });
      setIsModalOpen(false);
    } catch (err) {
      console.error('Erro ao guardar fonte:', err);
      alert('Erro ao guardar fonte.');
    } finally {
      setIsSaving(false);
    }
  };

  const getTypeIcon = (t: SourceType) => {
    switch (t) {
      case 'livro':
        return <Book className="w-4 h-4 text-[#6B171E]" />;
      case 'artigo':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'sermão':
        return <Mic className="w-4 h-4 text-purple-600" />;
      default:
        return <MoreHorizontal className="w-4 h-4 text-emerald-600" />;
    }
  };

  const getTypeBadge = (t: SourceType) => {
    switch (t) {
      case 'livro':
        return 'bg-rose-50 border-rose-200/80 text-[#6B171E]';
      case 'artigo':
        return 'bg-blue-50 border-blue-200/80 text-blue-700';
      case 'sermão':
        return 'bg-purple-50 border-purple-200/80 text-purple-700';
      default:
        return 'bg-emerald-50 border-emerald-200/80 text-emerald-700';
    }
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200 font-ui">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200/70">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#6B171E] flex items-center justify-center border border-rose-200/80 shadow-2xs">
              <Bookmark className="w-5 h-5" />
            </span>
            <span>Fontes de Consulta Teológica</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1.5">
            Catálogo de obras, tratados, artigos e sermões consultados para a fundamentação bíblica.
          </p>
        </div>

        {isEditMode && (
          <button
            onClick={openAddModal}
            className="self-start sm:self-auto py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-[0_3px_10px_rgba(107,23,30,0.25)] transition cursor-pointer min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Registar Fonte</span>
          </button>
        )}
      </div>

      {/* Sources Grid */}
      {sources.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <Bookmark className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h2 className="font-display text-lg text-neutral-900">
            Nenhuma fonte registada
          </h2>
          <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Registe obras teológicas de referência para associar diretamente às respostas das suas perguntas.
          </p>
          {isEditMode && (
            <button
              onClick={openAddModal}
              className="mt-4 px-4 py-2 bg-[#6B171E] text-white text-xs font-semibold rounded-lg hover:bg-[#541217] transition cursor-pointer min-h-[40px]"
            >
              Adicionar Primeira Fonte
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map((src) => {
            const linkedQs = questions.filter((q) => src.linkedQuestionIds?.includes(q.id));

            return (
              <div
                key={src.id}
                className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 hover:border-neutral-300/90 transition shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-3.5 relative group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl border shrink-0 ${getTypeBadge(src.type)}`}>
                        {getTypeIcon(src.type)}
                      </div>
                      <div>
                        <span className={`text-[10px] uppercase font-mono font-semibold tracking-wider px-2 py-0.5 rounded-full border ${getTypeBadge(src.type)}`}>
                          {src.type}
                        </span>
                        <h2 className="font-serif font-bold text-base text-neutral-900 leading-snug mt-1.5">
                          {src.title}
                        </h2>
                        <p className="text-xs text-neutral-500 font-medium">Por {src.author}</p>
                      </div>
                    </div>

                    {isEditMode && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => openEditModal(src)}
                          className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-xl hover:bg-neutral-100/80 transition cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                          title="Editar fonte"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteSource(src.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-700 rounded-xl hover:bg-red-50/80 transition cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                          title="Eliminar fonte"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {src.notes && (
                    <p className="text-xs text-neutral-700 font-reading leading-relaxed mt-3 bg-white/70 p-3.5 rounded-xl border border-neutral-200/70">
                      {src.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-neutral-200/70 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
                    <span>{linkedQs.length} {linkedQs.length === 1 ? 'questão associada' : 'questões associadas'}</span>
                  </div>

                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#6B171E] hover:underline font-semibold cursor-pointer py-1"
                    >
                      <span>Aceder à ligação</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Add/Edit Source */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-neutral-300 rounded-xl shadow-xl w-full max-w-lg p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto custom-scrollbar font-ui">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 p-1.5 rounded cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Fechar modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display text-lg text-neutral-900 mb-4">
              {editingSource ? 'Editar Fonte' : 'Nova Fonte de Consulta'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Título da Obra / Artigo *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex.: Teologia Sistemática"
                  className="w-full bg-[#F8F9FA] border border-neutral-300 focus:border-[#6B171E] focus:ring-1 focus:ring-[#6B171E] rounded-lg px-3 py-2 text-xs font-serif text-neutral-900 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                    Autor / Teólogo *
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Ex.: Wayne Grudem"
                    className="w-full bg-[#F8F9FA] border border-neutral-300 focus:border-[#6B171E] focus:ring-1 focus:ring-[#6B171E] rounded-lg px-3 py-2 text-xs text-neutral-900 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                    Tipo de Fonte
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as SourceType)}
                    className="w-full bg-[#F8F9FA] border border-neutral-300 rounded-lg px-3 py-2 text-xs text-neutral-900 outline-none"
                  >
                    <option value="livro">Livro / Tratado</option>
                    <option value="artigo">Artigo Teológico</option>
                    <option value="sermão">Sermão / Exposição</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Hiperligação Externa (URL - Opcional)
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#F8F9FA] border border-neutral-300 focus:border-[#6B171E] rounded-lg px-3 py-2 text-xs text-neutral-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Notas Teológicas / Resumo
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Comentários sobre a obra e capítulos de destaque..."
                  className="w-full bg-[#F8F9FA] border border-neutral-300 focus:border-[#6B171E] rounded-lg px-3 py-2 text-xs font-reading text-neutral-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Associar a Questões da Biblioteca
                </label>
                <div className="max-h-36 overflow-y-auto border border-neutral-200 rounded-lg p-2 space-y-1 bg-[#F8F9FA] custom-scrollbar">
                  {questions.map((q) => (
                    <label
                      key={q.id}
                      className="flex items-center gap-2 p-1.5 hover:bg-white rounded text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={linkedQuestionIds.includes(q.id)}
                        onChange={() => handleQuestionToggle(q.id)}
                        className="text-[#6B171E] focus:ring-[#6B171E] rounded border-neutral-300"
                      />
                      <span className="truncate">{q.title}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition min-h-[40px] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6B171E] hover:bg-[#541217] rounded-lg shadow-xs transition flex items-center gap-1.5 disabled:opacity-50 min-h-[40px] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'A guardar...' : 'Guardar Fonte'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
