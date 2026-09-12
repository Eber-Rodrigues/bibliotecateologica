import React, { useState } from 'react';
import {
  X,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  FolderPlus,
  Check,
  AlertCircle,
  FolderOpen,
} from 'lucide-react';
import { doc, setDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Category, Question } from '../types';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  questions: Question[];
  onCategoryCreated?: (categoryId: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  questions,
  onCategoryCreated,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  // Handle Add New Category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setIsSaving(true);
    setErrorMsg('');

    try {
      const maxOrder = categories.reduce((max, c) => (c.order > max ? c.order : max), 0);
      const newCatId = `cat-${Date.now()}`;
      const newCat: Category = {
        id: newCatId,
        name: newCatName.trim(),
        order: maxOrder + 1,
        description: newCatDesc.trim() || undefined,
      };

      await setDoc(doc(db, 'categories', newCatId), newCat);

      setNewCatName('');
      setNewCatDesc('');
      setIsAdding(false);

      if (onCategoryCreated) {
        onCategoryCreated(newCatId);
      }
    } catch (err) {
      console.error('Erro ao criar categoria:', err);
      setErrorMsg('Erro ao guardar a nova categoria no servidor.');
    } finally {
      setIsSaving(false);
    }
  };

  // Start Inline Edit
  const startEditing = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description || '');
  };

  // Save Inline Edit
  const handleSaveEdit = async (catId: string) => {
    if (!editName.trim()) return;
    setIsSaving(true);
    try {
      const catRef = doc(db, 'categories', catId);
      await updateDoc(catRef, {
        name: editName.trim(),
        description: editDesc.trim() || null,
      });
      setEditingCatId(null);
    } catch (err) {
      console.error('Erro ao atualizar categoria:', err);
      setErrorMsg('Erro ao atualizar a categoria.');
    } finally {
      setIsSaving(false);
    }
  };

  // Reorder Category (Up or Down)
  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedCategories.length) return;

    const currentCat = sortedCategories[index];
    const targetCat = sortedCategories[targetIndex];

    setIsSaving(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'categories', currentCat.id), { order: targetCat.order });
      batch.update(doc(db, 'categories', targetCat.id), { order: currentCat.order });
      await batch.commit();
    } catch (err) {
      console.error('Erro ao reordenar categorias:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Category
  const handleDeleteCategory = async (cat: Category) => {
    const associatedCount = questions.filter((q) => q.categoryId === cat.id).length;
    if (associatedCount > 0) {
      alert(
        `Não é possível eliminar a categoria "${cat.name}" porque possui ${associatedCount} pergunta(s) associada(s). Reatribua as perguntas antes de eliminar.`
      );
      return;
    }

    if (!confirm(`Tem a certeza de que pretende eliminar a categoria "${cat.name}"?`)) {
      return;
    }

    setIsSaving(true);
    try {
      await deleteDoc(doc(db, 'categories', cat.id));
    } catch (err) {
      console.error('Erro ao eliminar categoria:', err);
      setErrorMsg('Erro ao eliminar a categoria.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-150 font-ui">
      <div className="bg-white/95 backdrop-blur-2xl border border-neutral-200/80 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-neutral-200/70 flex items-center justify-between bg-white/60 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#6B171E] border border-rose-200/80 flex items-center justify-center shadow-2xs">
              <FolderOpen className="w-4 h-4" />
            </span>
            <h2 className="font-display font-bold text-lg text-neutral-900">
              Gestão de Categorias Teológicas
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100/80 transition cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            aria-label="Fechar janela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          {errorMsg && (
            <div className="p-3 bg-rose-50/80 border border-rose-200 rounded-xl text-[#6B171E] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Add Category Section */}
          {!isAdding ? (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-rose-200/80 hover:border-[#6B171E] hover:bg-rose-50/40 text-[#6B171E] text-xs font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer min-h-[44px]"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Criar Nova Categoria</span>
            </button>
          ) : (
            <form onSubmit={handleAddCategory} className="bg-white/80 border border-neutral-200/80 rounded-xl p-4 space-y-3 shadow-2xs">
              <h3 className="font-display font-bold text-sm text-neutral-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#6B171E]" />
                <span>Nova Categoria Sistemática</span>
              </h3>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Nome da Categoria *
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Ex.: Eclesiologia e Comunhão"
                  className="w-full bg-white border border-neutral-300 focus:border-[#6B171E] rounded-lg px-3 py-2 text-xs text-neutral-900 outline-none"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Descrição / Âmbito (Opcional)
                </label>
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Ex.: Doutrina da igreja local e ministérios bíblicos."
                  className="w-full bg-white border border-neutral-300 focus:border-[#6B171E] rounded-lg px-3 py-2 text-xs text-neutral-900 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 rounded transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-1.5 bg-[#6B171E] hover:bg-[#541217] text-white text-xs font-semibold rounded-lg shadow-2xs transition disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardar Categoria</span>
                </button>
              </div>
            </form>
          )}

          {/* List of Categories */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Categorias Existentes ({categories.length})
            </p>

            <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden bg-white">
              {sortedCategories.map((cat, index) => {
                const questionCount = questions.filter((q) => q.categoryId === cat.id).length;
                const isEditing = editingCatId === cat.id;

                if (isEditing) {
                  return (
                    <div key={cat.id} className="p-3 bg-[#F8F9FA] space-y-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-white border border-[#6B171E] rounded px-3 py-1.5 text-xs font-semibold text-neutral-900 outline-none"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Descrição opcional..."
                        className="w-full bg-white border border-neutral-300 rounded px-3 py-1.5 text-xs text-neutral-600 outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingCatId(null)}
                          className="px-2.5 py-1 text-xs text-neutral-600 hover:text-neutral-900 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => handleSaveEdit(cat.id)}
                          className="px-3 py-1 bg-[#6B171E] text-white text-xs font-semibold rounded cursor-pointer"
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={cat.id}
                    className="p-3 flex items-center justify-between gap-3 hover:bg-[#F8F9FA] transition group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-xs font-mono text-neutral-400 shrink-0 font-semibold">
                        {String(cat.order).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-serif font-bold text-sm text-neutral-900 truncate">
                            {cat.name}
                          </p>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 shrink-0">
                            {questionCount} {questionCount === 1 ? 'questão' : 'questões'}
                          </span>
                        </div>
                        {cat.description && (
                          <p className="text-xs text-neutral-500 truncate mt-0.5">{cat.description}</p>
                        )}
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleMoveOrder(index, 'up')}
                        disabled={index === 0 || isSaving}
                        className="p-1.5 text-neutral-400 hover:text-neutral-900 disabled:opacity-30 rounded hover:bg-neutral-100 transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                        title="Mover para cima"
                        aria-label="Mover categoria para cima"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(index, 'down')}
                        disabled={index === sortedCategories.length - 1 || isSaving}
                        className="p-1.5 text-neutral-400 hover:text-neutral-900 disabled:opacity-30 rounded hover:bg-neutral-100 transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                        title="Mover para baixo"
                        aria-label="Mover categoria para baixo"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => startEditing(cat)}
                        className="p-1.5 text-neutral-400 hover:text-[#6B171E] rounded hover:bg-neutral-100 transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                        title="Editar nome"
                        aria-label="Editar categoria"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1.5 text-neutral-400 hover:text-red-700 rounded hover:bg-red-50 transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                        title="Eliminar categoria"
                        aria-label="Eliminar categoria"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-neutral-200/70 bg-white/60 backdrop-blur-md flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white/80 border border-neutral-300/80 hover:bg-white text-neutral-800 text-xs font-semibold rounded-xl transition cursor-pointer min-h-[38px] shadow-2xs"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
