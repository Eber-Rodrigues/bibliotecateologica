import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  RotateCcw,
  RotateCw,
} from 'lucide-react';

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export const TipTapEditor: React.FC<TipTapEditorProps> = ({ content, onChange, placeholder }) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#6B171E] underline font-medium',
        },
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) {
    return null;
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL do hiperligação:', previousUrl);

    if (url === null) {
      return;
    }

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  return (
    <div className="border border-neutral-300 rounded-lg overflow-hidden bg-white focus-within:border-[#6B171E] focus-within:ring-1 focus-within:ring-[#6B171E] transition-all font-ui">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-[#F8F9FA] border-b border-neutral-200 text-neutral-600">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('bold') ? 'bg-neutral-200 text-neutral-900 font-bold' : ''
          }`}
          title="Negrito"
          aria-label="Negrito"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('italic') ? 'bg-neutral-200 text-neutral-900' : ''
          }`}
          title="Itálico"
          aria-label="Itálico"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('underline') ? 'bg-neutral-200 text-neutral-900' : ''
          }`}
          title="Sublinhado"
          aria-label="Sublinhado"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-neutral-300 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('heading', { level: 2 }) ? 'bg-neutral-200 text-neutral-900 font-bold' : ''
          }`}
          title="Título Principal (H2)"
          aria-label="Título Principal"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('heading', { level: 3 }) ? 'bg-neutral-200 text-neutral-900 font-bold' : ''
          }`}
          title="Subtítulo (H3)"
          aria-label="Subtítulo"
        >
          <Heading3 className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-neutral-300 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('bulletList') ? 'bg-neutral-200 text-neutral-900' : ''
          }`}
          title="Lista com Marcadores"
          aria-label="Lista com Marcadores"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('orderedList') ? 'bg-neutral-200 text-neutral-900' : ''
          }`}
          title="Lista Numerada"
          aria-label="Lista Numerada"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('blockquote') ? 'bg-neutral-200 text-neutral-900' : ''
          }`}
          title="Citação"
          aria-label="Citação"
        >
          <Quote className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-neutral-300 mx-1" />

        <button
          type="button"
          onClick={setLink}
          className={`p-2 rounded hover:bg-neutral-200/70 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center ${
            editor.isActive('link') ? 'bg-neutral-200 text-[#6B171E] font-semibold' : ''
          }`}
          title="Inserir Hiperligação"
          aria-label="Inserir Hiperligação"
        >
          <LinkIcon className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-neutral-300 mx-1 ml-auto" />

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="p-2 rounded hover:bg-neutral-200/70 disabled:opacity-30 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center"
          title="Anular"
          aria-label="Anular"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="p-2 rounded hover:bg-neutral-200/70 disabled:opacity-30 transition cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center"
          title="Refazer"
          aria-label="Refazer"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="p-3.5 min-h-[140px] text-neutral-800 font-reading text-base leading-relaxed">
        <EditorContent editor={editor} placeholder={placeholder} />
      </div>
    </div>
  );
};
