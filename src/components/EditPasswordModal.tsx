import React, { useState } from 'react';
import { KeyRound, Lock, AlertCircle, X } from 'lucide-react';

interface EditPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string) => void;
}

export const EditPasswordModal: React.FC<EditPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Por favor, introduza a palavra-passe.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        sessionStorage.setItem('bt_edit_token', data.token);
        onSuccess(data.token);
        setPassword('');
        onClose();
      } else {
        setError(data.message || 'Palavra-passe de edição incorreta.');
      }
    } catch (err) {
      console.error('Erro ao verificar palavra-passe:', err);
      setError('Erro de ligação ao servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 font-ui">
      <div className="bg-white/95 backdrop-blur-2xl border border-neutral-200/80 rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 p-2 rounded-xl hover:bg-neutral-100/80 transition cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
          aria-label="Fechar janela"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200/80 text-[#6B171E] flex items-center justify-center shrink-0 shadow-2xs">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-neutral-900">
              Modo de Edição
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Introduza a palavra-passe para desbloquear a gestão da biblioteca.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Palavra-passe de Edição
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Introduza a palavra-passe..."
                className="w-full bg-white border border-neutral-300/80 focus:border-[#6B171E] focus:ring-3 focus:ring-[#6B171E]/15 rounded-xl px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition shadow-2xs"
                autoFocus
              />
              <Lock className="w-4 h-4 text-neutral-400 absolute right-3.5 top-3.5" />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50/80 border border-red-200 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80 rounded-xl transition cursor-pointer min-h-[40px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#6B171E] to-[#881D26] hover:from-[#541217] hover:to-[#6B171E] rounded-xl shadow-[0_3px_10px_rgba(107,23,30,0.25)] transition disabled:opacity-50 min-h-[40px] cursor-pointer"
            >
              {isLoading ? 'A verificar...' : 'Ativar Edição'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
