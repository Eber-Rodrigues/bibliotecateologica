import React, { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  writeBatch,
  query,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import { db } from './lib/firebase';
import { Category, Question, BibleReference, Source } from './types';
import { seedDatabaseIfEmpty } from './lib/seedData';

// UI Components & Views
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { EditPasswordModal } from './components/EditPasswordModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';

import { DashboardView } from './views/DashboardView';
import { QuestionListView } from './views/QuestionListView';
import { QuestionDetailView } from './views/QuestionDetailView';
import { QuestionFormView } from './views/QuestionFormView';
import { SourcesView } from './views/SourcesView';
import { ExportBackupView } from './views/ExportBackupView';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function App() {
  // Navigation & View state
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [navParams, setNavParams] = useState<{
    questionId?: string;
    categoryId?: string;
    statusFilter?: string;
    searchQuery?: string;
  }>({});

  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Edit Mode state
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState<boolean>(false);

  // Firestore Data state
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [bibleReferences, setBibleReferences] = useState<BibleReference[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);

  // Check saved session edit token on mount
  useEffect(() => {
    const token = sessionStorage.getItem('bt_edit_token');
    if (token) {
      setIsEditMode(true);
    }
  }, []);

  // Listen to Firestore real-time snapshots
  useEffect(() => {
    let isSubscribed = true;

    // Categories
    const qCat = query(collection(db, 'categories'), orderBy('order', 'asc'));
    const unsubCat = onSnapshot(
      qCat,
      (snapshot) => {
        if (!isSubscribed) return;
        const cats: Category[] = [];
        snapshot.forEach((doc) => {
          cats.push({ id: doc.id, ...doc.data() } as Category);
        });
        setCategories(cats);

        // If DB is completely empty, seed initial data
        if (snapshot.empty) {
          seedDatabaseIfEmpty().then((didSeed) => {
            if (didSeed) {
              console.log('Dados iniciais semeados com sucesso!');
            }
          });
        }
      },
      (err) => {
        console.error('Erro ao escutar categorias:', err);
      }
    );

    // Questions
    const qQuestions = collection(db, 'questions');
    const unsubQuestions = onSnapshot(
      qQuestions,
      (snapshot) => {
        if (!isSubscribed) return;
        const qs: Question[] = [];
        snapshot.forEach((doc) => {
          qs.push({ id: doc.id, ...doc.data() } as Question);
        });
        setQuestions(qs);
        setIsLoadingData(false);
      },
      (err) => {
        console.error('Erro ao escutar perguntas:', err);
        if (isSubscribed) setIsLoadingData(false);
      }
    );

    // Bible References
    const qRefs = collection(db, 'bibleReferences');
    const unsubRefs = onSnapshot(
      qRefs,
      (snapshot) => {
        if (!isSubscribed) return;
        const refs: BibleReference[] = [];
        snapshot.forEach((doc) => {
          refs.push({ id: doc.id, ...doc.data() } as BibleReference);
        });
        setBibleReferences(refs);
      },
      (err) => console.error('Erro ao escutar referências bíblicas:', err)
    );

    // Sources
    const qSources = collection(db, 'sources');
    const unsubSources = onSnapshot(
      qSources,
      (snapshot) => {
        if (!isSubscribed) return;
        const srcs: Source[] = [];
        snapshot.forEach((doc) => {
          srcs.push({ id: doc.id, ...doc.data() } as Source);
        });
        setSources(srcs);
      },
      (err) => console.error('Erro ao escutar fontes:', err)
    );

    return () => {
      isSubscribed = false;
      unsubCat();
      unsubQuestions();
      unsubRefs();
      unsubSources();
    };
  }, []);

  // Handler for navigation
  const handleNavigate = (
    view: string,
    params?: {
      questionId?: string;
      categoryId?: string;
      statusFilter?: string;
      searchQuery?: string;
    }
  ) => {
    setActiveView(view);
    if (params) {
      setNavParams(params);
    } else {
      setNavParams({});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle favorite
  const handleToggleFavorite = async (questionId: string, currentStatus: boolean) => {
    try {
      const qRef = doc(db, 'questions', questionId);
      await updateDoc(qRef, { isFavorite: !currentStatus });
    } catch (err) {
      console.error('Erro ao atualizar favorito:', err);
    }
  };

  // CRUD Question (Save or Update)
  const handleSaveQuestion = async (data: {
    question: Partial<Question>;
    bibleRefs: Array<Omit<BibleReference, 'id' | 'questionId'>>;
  }) => {
    const isEdit = !!navParams.questionId;
    const questionId = isEdit
      ? navParams.questionId!
      : `q-${Date.now()}`;

    const now = new Date().toISOString();
    const title = data.question.title || 'Sem Título';
    const slug = slugify(title);

    const questionDocData: Question = {
      id: questionId,
      title,
      slug,
      categoryId: data.question.categoryId || categories[0]?.id || 'cat-1',
      status: data.question.status || 'precisa_pesquisa',
      answer: data.question.answer || '',
      personalNotes: data.question.personalNotes || '',
      tagIds: data.question.tagIds || [],
      linkedQuestionIds: data.question.linkedQuestionIds || [],
      isFavorite: data.question.isFavorite || false,
      createdAt: isEdit
        ? questions.find((q) => q.id === questionId)?.createdAt || now
        : now,
      updatedAt: now,
    };

    const batch = writeBatch(db);

    // Save Question Doc
    const qRef = doc(db, 'questions', questionId);
    batch.set(qRef, questionDocData);

    // Delete existing BibleReferences for this question if editing
    if (isEdit) {
      const existingRefs = bibleReferences.filter((r) => r.questionId === questionId);
      existingRefs.forEach((r) => batch.delete(doc(db, 'bibleReferences', r.id)));
    }

    // Insert new BibleReferences
    data.bibleRefs.forEach((ref, idx) => {
      const refId = `bref-${questionId}-${idx}-${Date.now()}`;
      const refDocData: BibleReference = {
        ...ref,
        id: refId,
        questionId,
      };
      batch.set(doc(db, 'bibleReferences', refId), refDocData);
    });

    await batch.commit();

    // Navigate to Detail View
    handleNavigate('question-detail', { questionId });
  };

  // Delete Question
  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Tem a certeza de que pretende eliminar esta pergunta e todas as suas referências?')) {
      return;
    }

    try {
      const batch = writeBatch(db);

      // Delete question doc
      batch.delete(doc(db, 'questions', questionId));

      // Delete associated Bible references
      const assocRefs = bibleReferences.filter((r) => r.questionId === questionId);
      assocRefs.forEach((r) => batch.delete(doc(db, 'bibleReferences', r.id)));

      await batch.commit();
      handleNavigate('questions');
    } catch (err) {
      console.error('Erro ao eliminar pergunta:', err);
      alert('Ocorreu um erro ao eliminar a pergunta.');
    }
  };

  // CRUD Source (Save or Update)
  const handleSaveSource = async (sourceData: Partial<Source>) => {
    const isEdit = !!sourceData.id;
    const sourceId = isEdit ? sourceData.id! : `src-${Date.now()}`;

    const sourceDoc: Source = {
      id: sourceId,
      title: sourceData.title || '',
      author: sourceData.author || '',
      type: sourceData.type || 'livro',
      url: sourceData.url,
      notes: sourceData.notes,
      linkedQuestionIds: sourceData.linkedQuestionIds || [],
    };

    await setDoc(doc(db, 'sources', sourceId), sourceDoc);
  };

  // Delete Source
  const handleDeleteSource = async (sourceId: string) => {
    if (!confirm('Tem a certeza de que pretende eliminar esta fonte de consulta?')) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'sources', sourceId));
    } catch (err) {
      console.error('Erro ao eliminar fonte:', err);
      alert('Erro ao eliminar a fonte.');
    }
  };

  // Lock edit mode
  const handleLockEditMode = () => {
    sessionStorage.removeItem('bt_edit_token');
    setIsEditMode(false);
  };

  // Manual refresh data
  const handleRefreshData = async () => {
    const catSnap = await getDocs(collection(db, 'categories'));
    const cats: Category[] = [];
    catSnap.forEach((d) => cats.push({ id: d.id, ...d.data() } as Category));
    setCategories(cats);
  };

  // Selected Question for detail or edit view
  const currentQuestion = questions.find((q) => q.id === navParams.questionId);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-neutral-900 flex font-ui antialiased selection:bg-[#6B171E] selection:text-white relative overflow-x-hidden">
      {/* Ambient Color Glows for Apple Glass Refraction */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-[550px] h-[550px] rounded-full bg-gradient-to-br from-[#6B171E]/8 via-rose-500/5 to-transparent blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-[450px] h-[450px] rounded-full bg-gradient-to-tr from-amber-500/8 via-amber-200/5 to-transparent blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-tl from-indigo-500/5 via-sky-500/4 to-transparent blur-3xl" />
      </div>

      {/* Sidebar Navigation */}
      <Sidebar
        categories={categories}
        questions={questions}
        activeView={activeView}
        activeCategoryId={navParams.categoryId}
        activeQuestionId={navParams.questionId}
        onNavigate={handleNavigate}
        isEditMode={isEditMode}
        onOpenEditModal={() => setIsEditModalOpen(true)}
        onLockEditMode={handleLockEditMode}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header Bar */}
        <Header
          questions={questions}
          onNavigate={handleNavigate}
          isEditMode={isEditMode}
          onOpenEditModal={() => setIsEditModalOpen(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        {/* Dynamic Content View */}
        <main className="flex-1 p-3 sm:p-5 md:p-8 max-w-7xl mx-auto w-full">
          {isLoadingData ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <div className="w-8 h-8 border-3 border-[#6B171E] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-serif text-neutral-500">A carregar biblioteca teológica...</p>
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && (
                <DashboardView
                  categories={categories}
                  questions={questions}
                  onNavigate={handleNavigate}
                />
              )}

              {activeView === 'questions' && (
                <QuestionListView
                  categories={categories}
                  questions={questions}
                  initialCategoryId={navParams.categoryId}
                  initialStatusFilter={navParams.statusFilter}
                  initialSearchQuery={navParams.searchQuery}
                  onNavigate={handleNavigate}
                  onToggleFavorite={handleToggleFavorite}
                  isEditMode={isEditMode}
                />
              )}

              {activeView === 'question-detail' && currentQuestion && (
                <QuestionDetailView
                  question={currentQuestion}
                  categories={categories}
                  allQuestions={questions}
                  bibleReferences={bibleReferences}
                  sources={sources}
                  onNavigate={handleNavigate}
                  onToggleFavorite={handleToggleFavorite}
                  onDeleteQuestion={handleDeleteQuestion}
                  isEditMode={isEditMode}
                  onOpenEditModal={() => setIsEditModalOpen(true)}
                />
              )}

              {activeView === 'question-detail' && !currentQuestion && (
                <div className="text-center py-16 bg-white border border-neutral-200 rounded-xl p-8 font-ui">
                  <h2 className="font-display text-lg text-neutral-900">
                    Pergunta não encontrada
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    A pergunta solicitada não existe ou foi removida.
                  </p>
                  <button
                    onClick={() => handleNavigate('questions')}
                    className="mt-4 px-4 py-2 bg-[#6B171E] hover:bg-[#541217] text-white text-xs font-semibold rounded-lg transition cursor-pointer min-h-[40px]"
                  >
                    Voltar às perguntas
                  </button>
                </div>
              )}

              {activeView === 'new-question' && (
                <QuestionFormView
                  categories={categories}
                  allQuestions={questions}
                  sources={sources}
                  onSave={handleSaveQuestion}
                  onNavigate={handleNavigate}
                />
              )}

              {activeView === 'edit-question' && currentQuestion && (
                <QuestionFormView
                  initialQuestion={currentQuestion}
                  initialBibleRefs={bibleReferences.filter((r) => r.questionId === currentQuestion.id)}
                  categories={categories}
                  allQuestions={questions}
                  sources={sources}
                  onSave={handleSaveQuestion}
                  onNavigate={handleNavigate}
                />
              )}

              {activeView === 'sources' && (
                <SourcesView
                  sources={sources}
                  questions={questions}
                  onSaveSource={handleSaveSource}
                  onDeleteSource={handleDeleteSource}
                  onNavigate={handleNavigate}
                  isEditMode={isEditMode}
                />
              )}

              {activeView === 'export' && (
                <ExportBackupView
                  categories={categories}
                  questions={questions}
                  bibleReferences={bibleReferences}
                  sources={sources}
                  onRefreshData={handleRefreshData}
                  isEditMode={isEditMode}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Password Edit Modal */}
      <EditPasswordModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          setIsEditMode(true);
        }}
      />

      {/* Category Manager Modal */}
      <CategoryManagerModal
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        categories={categories}
        questions={questions}
      />
    </div>
  );
}
