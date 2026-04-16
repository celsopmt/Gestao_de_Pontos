'use client';

import { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { HolidayScope, HOLIDAY_SCOPE_LABELS } from '@/types';
import { holidaysApi } from '@/lib/api';

interface HolidayModalProps {
  onClose: () => void;
  onSaved: () => void;
}

const SCOPES: HolidayScope[] = ['NACIONAL', 'ESTADUAL', 'MUNICIPAL', 'PERSONALIZADO'];

export function HolidayModal({ onClose, onSaved }: HolidayModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    date: '',
    scope: 'PERSONALIZADO' as HolidayScope,
    description: '',
  });

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.date) {
      setError('Nome e data são obrigatórios.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await holidaysApi.createManual({
        date: new Date(form.date).toISOString(),
        name: form.name.trim(),
        scope: form.scope,
        description: form.description.trim() || undefined,
      });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erro ao salvar feriado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal-content w-full max-w-md rounded-2xl border border-white/10 shadow-modal overflow-hidden"
        style={{ background: '#1e293b' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b border-white/10"
          style={{ background: 'linear-gradient(135deg, #1e1b4b, #172033)' }}
        >
          <div>
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Plus className="w-4 h-4 text-accent-yellow" /> Adicionar Feriado
            </h2>
            <p className="text-sm text-text-secondary mt-0.5">Feriado personalizado ou local</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-text-muted hover:text-text-primary transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
              Nome do Feriado *
            </label>
            <input
              id="holiday-name"
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="ex: Aniversário da Cidade"
              className="dark-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
              Data *
            </label>
            <input
              id="holiday-date"
              type="date"
              value={form.date}
              onChange={(e) => update('date', e.target.value)}
              className="dark-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
              Abrangência
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SCOPES.map((scope) => (
                <button
                  key={scope}
                  id={`scope-${scope.toLowerCase()}`}
                  onClick={() => update('scope', scope)}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
                    form.scope === scope
                      ? 'bg-accent-yellow/10 border-accent-yellow/40 text-accent-yellow'
                      : 'border-white/10 text-text-muted hover:border-white/20'
                  }`}
                >
                  {HOLIDAY_SCOPE_LABELS[scope]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
              Descrição (opcional)
            </label>
            <input
              id="holiday-description"
              type="text"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Descrição adicional..."
              className="dark-input"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-white/10 bg-white/[0.02]">
          <button onClick={onClose} className="btn-ghost text-sm">Cancelar</button>
          <button
            id="holiday-save-btn"
            onClick={handleSave}
            disabled={loading}
            className="btn-secondary text-sm"
          >
            <Plus className="w-4 h-4" />
            {loading ? 'Salvando...' : 'Adicionar Feriado'}
          </button>
        </div>
      </div>
    </div>
  );
}
