import React, { useState } from 'react';
import {
  HardDriveDownload,
  FileText,
  RefreshCw,
  CheckCircle2,
  Download,
  FileCode,
  Printer,
  BookOpen,
} from 'lucide-react';
import { Category, Question, BibleReference, Source } from '../types';
import { seedDatabaseIfEmpty } from '../lib/seedData';
import { LogoWordmark, LogoSymbol } from '../components/Logo';

interface ExportBackupViewProps {
  categories: Category[];
  questions: Question[];
  bibleReferences: BibleReference[];
  sources: Source[];
  onRefreshData: () => Promise<void>;
  isEditMode: boolean;
}

export const ExportBackupView: React.FC<ExportBackupViewProps> = ({
  categories,
  questions,
  bibleReferences,
  sources,
  onRefreshData,
}) => {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  // Export Full JSON Backup
  const handleExportJSON = () => {
    const backupData = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      appName: 'Biblioteca Teológica',
      categories,
      questions,
      bibleReferences,
      sources,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biblioteca-teologica-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export as Markdown File
  const handleExportMarkdown = () => {
    let md = `# Biblioteca Teológica — Base de Conhecimento\n\n`;
    md += `*Exportado em: ${new Date().toLocaleDateString('pt-PT')}*\n\n`;
    md += `Total de Perguntas: ${questions.length} | Categorias: ${categories.length}\n\n`;
    md += `---\n\n`;

    categories.forEach((cat) => {
      const catQuestions = questions.filter((q) => q.categoryId === cat.id);
      if (catQuestions.length === 0) return;

      md += `## ${cat.order}. ${cat.name}\n\n`;

      catQuestions.forEach((q) => {
        md += `### ${q.title}\n\n`;
        md += `**Estado:** ${q.status.replace('_', ' ')} | **Favorita:** ${q.isFavorite ? 'Sim' : 'Não'}\n\n`;

        if (q.answer) {
          md += `#### Resposta Teológica\n${q.answer.replace(/<[^>]*>?/gm, '')}\n\n`;
        }

        const qRefs = bibleReferences.filter((r) => r.questionId === q.id);
        if (qRefs.length > 0) {
          md += `#### Referências Bíblicas (ARA)\n`;
          qRefs.forEach((r) => {
            md += `- **${r.book} ${r.chapter}:${r.verseStart}${r.verseEnd ? '-' + r.verseEnd : ''}** (ARA): "${r.verseTextARA || ''}" ${r.note ? `*(${r.note})*` : ''}\n`;
          });
          md += `\n`;
        }

        if (q.personalNotes) {
          md += `#### Notas Pessoais\n${q.personalNotes.replace(/<[^>]*>?/gm, '')}\n\n`;
        }

        md += `---\n\n`;
      });
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biblioteca-teologica-notas-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Trigger Print / Export to PDF
  const handlePrintCatalog = () => {
    window.print();
  };

  // Re-run Initial Seed
  const handleRunSeed = async () => {
    if (!confirm('Deseja povoar a base de dados com as 19 categorias e perguntas de exemplo iniciais?')) {
      return;
    }
    setIsSeeding(true);
    setSeedMessage('');
    try {
      const seeded = await seedDatabaseIfEmpty();
      if (seeded) {
        setSeedMessage('Base de dados povoada com sucesso!');
        await onRefreshData();
      } else {
        setSeedMessage('A base de dados já continha dados. Nenhuma alteração efetuada.');
      }
    } catch (err) {
      console.error(err);
      setSeedMessage('Erro ao povoar a base de dados.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in duration-200 font-ui">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200/70 no-print">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#6B171E] flex items-center justify-center border border-rose-200/80 shadow-2xs">
            <HardDriveDownload className="w-5 h-5" />
          </span>
          <span>Exportação & Salvaguarda de Dados</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-1.5">
          Faça cópia de segurança em formato aberto, imprima em PDF ou descarregue um caderno de notas em Markdown.
        </p>
      </div>

      {/* Grid of 3 Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 no-print">
        {/* PDF / Print Document Export */}
        <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between hover:border-neutral-300 transition">
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#6B171E] border border-rose-200/80 flex items-center justify-center shadow-2xs">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900">
              Imprimir / Salvar em PDF
            </h2>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Gera uma visualização tipográfica da biblioteca estruturada para impressão ou exportação para ficheiro PDF.
            </p>
          </div>

          <button
            onClick={handlePrintCatalog}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-[0_3px_10px_rgba(107,23,30,0.25)] transition cursor-pointer min-h-[42px]"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Gerar PDF</span>
          </button>
        </div>

        {/* Full JSON Export */}
        <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between hover:border-neutral-300 transition">
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center justify-center shadow-2xs">
              <FileCode className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900">
              Cópia Integral (JSON)
            </h2>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Exporta todas as coleções do Firestore (questões, categorias, referências bíblicas e fontes) para salvaguarda permanente.
            </p>
          </div>

          <button
            onClick={handleExportJSON}
            className="w-full py-2.5 px-4 rounded-xl border border-neutral-300/80 bg-white/80 hover:bg-white text-neutral-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer min-h-[42px] shadow-2xs"
          >
            <Download className="w-4 h-4 text-blue-700" />
            <span>Descarregar JSON</span>
          </button>
        </div>

        {/* Markdown Export */}
        <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between hover:border-neutral-300 transition">
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center shadow-2xs">
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900">
              Caderno de Leitura (.md)
            </h2>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Compilação legível em formato Markdown de todas as respostas e versículos para leitura em Obsidian, Notion ou leitores e-reader.
            </p>
          </div>

          <button
            onClick={handleExportMarkdown}
            className="w-full py-2.5 px-4 rounded-xl border border-neutral-300/80 bg-white/80 hover:bg-white text-neutral-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer min-h-[42px] shadow-2xs"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Descarregar Markdown</span>
          </button>
        </div>
      </div>

      {/* Database Status & Seeding */}
      <div className="bg-white/85 backdrop-blur-xl border border-neutral-200/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.03)] no-print">
        <h2 className="font-display font-bold text-base text-neutral-900 flex items-center gap-2 border-b border-neutral-100 pb-3">
          <RefreshCw className="w-4 h-4 text-[#6B171E]" />
          <span>Estado da Base de Dados & Povoamento Inicial</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center py-2">
          <div className="p-3.5 bg-rose-50/50 rounded-xl border border-rose-100 shadow-2xs">
            <span className="text-[10px] font-mono text-rose-700 uppercase block font-semibold">Questões</span>
            <span className="font-display font-bold text-2xl text-neutral-900">{questions.length}</span>
          </div>

          <div className="p-3.5 bg-amber-50/50 rounded-xl border border-amber-100 shadow-2xs">
            <span className="text-[10px] font-mono text-amber-700 uppercase block font-semibold">Categorias</span>
            <span className="font-display font-bold text-2xl text-neutral-900">{categories.length}</span>
          </div>

          <div className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-100 shadow-2xs">
            <span className="text-[10px] font-mono text-emerald-700 uppercase block font-semibold">Passagens ARA</span>
            <span className="font-display font-bold text-2xl text-neutral-900">{bibleReferences.length}</span>
          </div>

          <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 shadow-2xs">
            <span className="text-[10px] font-mono text-blue-700 uppercase block font-semibold">Fontes</span>
            <span className="font-display font-bold text-2xl text-neutral-900">{sources.length}</span>
          </div>
        </div>

        {seedMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{seedMessage}</span>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-neutral-500">
            Se a base de dados estiver vazia ou necessitar de restauro, pode recarregar as 19 categorias sistemáticas predefinidas.
          </p>

          <button
            onClick={handleRunSeed}
            disabled={isSeeding}
            className="w-full sm:w-auto px-4 py-2.5 bg-white/80 border border-neutral-300/80 hover:bg-white text-[#6B171E] text-xs font-semibold rounded-xl transition inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 min-h-[40px] cursor-pointer shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
            <span>{isSeeding ? 'A Povoar...' : 'Povoar Dados Iniciais'}</span>
          </button>
        </div>
      </div>

      {/* Printable Catalog Section (Visible only when Print/PDF is invoked) */}
      <div className="hidden print:block space-y-8">
        <div className="border-b-2 border-neutral-800 pb-4">
          <div className="flex items-center gap-3">
            <LogoSymbol size={32} />
            <h1 className="font-serif font-bold text-2xl text-neutral-900">
              Biblioteca Teológica — Catálogo Completo
            </h1>
          </div>
          <p className="text-xs text-neutral-600 mt-1">
            Índice de Conhecimento Bíblico e Doutrinário • {questions.length} Perguntas • {categories.length} Categorias
          </p>
        </div>

        {categories
          .sort((a, b) => a.order - b.order)
          .map((cat) => {
            const catQuestions = questions.filter((q) => q.categoryId === cat.id);
            if (catQuestions.length === 0) return null;

            return (
              <div key={cat.id} className="space-y-4 mb-8">
                <h2 className="font-serif font-bold text-lg text-neutral-900 border-b border-neutral-300 pb-1">
                  {cat.order}. {cat.name}
                </h2>
                <div className="space-y-4">
                  {catQuestions.map((q) => {
                    const refs = bibleReferences.filter((r) => r.questionId === q.id);
                    return (
                      <div key={q.id} className="pl-3 border-l-2 border-neutral-300 space-y-1">
                        <h3 className="font-serif font-semibold text-sm text-neutral-900">
                          {q.title}
                        </h3>
                        {q.answer && (
                          <p className="text-xs text-neutral-700 leading-relaxed font-serif">
                            {q.answer.replace(/<[^>]*>?/gm, '').slice(0, 300)}...
                          </p>
                        )}
                        {refs.length > 0 && (
                          <p className="text-[11px] text-neutral-500 font-mono">
                            Passagens: {refs.map((r) => `${r.book} ${r.chapter}:${r.verseStart}`).join(', ')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};
