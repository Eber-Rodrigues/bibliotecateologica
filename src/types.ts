export type QuestionStatus = 'estudado' | 'em_progresso' | 'precisa_pesquisa';

export interface Question {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  status: QuestionStatus;
  answer: string;
  personalNotes: string;
  tagIds: string[];
  linkedQuestionIds: string[];
  isFavorite: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  order: number;
  description?: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface BibleReference {
  id: string;
  questionId: string;
  book: string;          // e.g. "João"
  bookCode: string;      // USFM code, e.g. "JHN"
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  verseTextARA?: string; // Verse text in ARA
  note?: string;
}

export type SourceType = 'livro' | 'artigo' | 'sermão' | 'outro';

export interface Source {
  id: string;
  title: string;
  author: string;
  type: SourceType;
  url?: string;
  notes?: string;
  linkedQuestionIds: string[];
}

export interface BibleBookInfo {
  name: string;
  code: string;
  testament: 'AT' | 'NT';
}
