'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { X, Save, Trash2, Clock, FileText, Pencil, AlertCircle } from 'lucide-react';
import type { WorkDay, DayType } from '@/types';
import { DAY_TYPE_LABELS } from '@/types';
import { workdaysApi } from '@/lib/api';

interface WorkdayModalProps {
  date: Date;
  existingWorkday?: WorkDay;
  onClose: () => void;
  onSaved: () => void;
  onDeleted?: () => void;
}

const DEFAULT_TIMES = {
  entry1: '08:00',
  exit1: '11:00',
  entry2: '13:00',
  exit2: '18:15',
};

const DAY_TYPES: { value: DayType; label: string; color: string }[] = [
  { value: 'NORMAL', label: 'Normal', color: 'text-blue-300 border-blue-500/40 bg-blue-500/10' },
  { value: 'ABONADA', label: 'Abonada', color: 'text-yellow-300 border-yellow-500/40 bg-yellow-500/10' },
  { value: 'FALTA', label: 'Falta', color: 'text-red-300 border-red-500/40 bg-red-500/10' },
  { value: 'FOLGA', label: 'Folga', color: 'text-green-300 border-green-500/40 bg-green-500/10' },
  { value: 'FERIADO', label: 'Feriado', color: 'text-purple-300 border-purple-500/40 bg-purple-500/10' },
  { value: 'MEIO_PERIODO', label: 'Meio Período', color: 'text-orange-300 border-orange-500/40 bg-orange-500/10' },
  { value: 'SOBREAVISO', label: 'Sobreaviso', color: 'text-teal-300 border-teal-500/40 bg-teal-500/10' },
  { value: 'BANCO_HORAS', label: 'Banco de Horas', color: 'text-violet-300 border-violet-500/40 bg-violet-500/10' },
];

function calcTotalHours(e1: string, s1: string, e2: string, s2: string): number {
  const toMin = (t: string) => {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  return Math.max(0, ((toMin(s1) - toMin(e1)) + (toMin(s2) - toMin(e2))) / 60);
}

export function WorkdayModal({
  date,
  existingWorkday,
  onClose,
  onSaved,
  onDeleted,
}: WorkdayModalProps) {
  const isEditing = !!existingWorkday;
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    dayType: (existingWorkday?.dayType ?? 'NORMAL') as DayType,
    entry1: existingWorkday?.entry1 ?? DEFAULT_TIMES.entry1,
    exit1: existingWorkday?.exit1 ?? DEFAULT_TIMES.exit1,
    entry2: existingWorkday?.entry2 ?? DEFAULT_TIMES.entry2,
    exit2: existingWorkday?.exit2 ?? DEFAULT_TIMES.exit2,
    notes: existingWorkday?.notes ?? '',
  });

  const totalHours = calcTotalHours(form.entry1, form.exit1, form.entry2, form.exit2);

  const hideTimeFields = ['FALTA', 'FOLGA', 'ABONADA', 'FERIADO', 'BANCO_HORAS'].includes(form.dayType);

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        date: date.toISOString(),
        dayType: form.dayType,
        entry1: hideTimeFields ? undefined : form.entry1 || undefined,
        exit1: hideTimeFields ? undefined : form.exit1 || undefined,
        entry2: hideTimeFields ? undefined : form.entry2 || undefined,
        exit2: hideTimeFields ? undefined : form.exit2 || undefined,
        notes: form.notes || undefined,
      };

      if (isEditing && existingWorkday) {
        await workdaysApi.update(existingWorkday.id, payload);
      } else {
        await workdaysApi.create(payload as Parameters<typeof workdaysApi.create>[0]);
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erro ao salvar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingWorkday) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      await workdaysApi.delete(existingWorkday.id);
      onDeleted?.();
      onClose();
    } catch (err) {
      setError('Erro ao excluir. Tente novamente.');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal-content w-full max-w-lg rounded-2xl border border-white/10 shadow-modal overflow-hidden"
        style={{ background: '#1e293b' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b border-white/10"
          style={{ background: 'linear-gradient(135deg, #1e1b4b, #172033)' }}
        >
          <div>
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              {isEditing ? (
                <><Pencil className="w-4 h-4 text-accent-yellow" /> Editar Jornada</>
              ) : (
                <><Clock className="w-4 h-4 text-accent-green" /> Registrar Jornada</>
              )}
            </h2>
            <p className="text-sm text-text-secondary mt-0.5 capitalize">
              {format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-text-muted hover:text-text-primary transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Day Type */}
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
              Tipo do Dia
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DAY_TYPES.map((dt) => (
                <button
                  key={dt.value}
                  id={`day-type-${dt.value.toLowerCase()}`}
                  onClick={() => update('dayType', dt.value)}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
                    form.dayType === dt.value
                      ? dt.color + ' shadow-md'
                      : 'border-white/10 text-text-muted hover:border-white/20 hover:text-text-secondary bg-transparent'
                  }`}
                >
                  {dt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time Fields */}
          {!hideTimeFields && (
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
                Horários
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { field: 'entry1', label: 'Entrada 1' },
                  { field: 'exit1', label: 'Saída 1' },
                  { field: 'entry2', label: 'Entrada 2' },
                  { field: 'exit2', label: 'Saída 2' },
                ].map(({ field, label }) => (
                  <div key={field}>
                    <label className="block text-xs text-text-muted mb-1">{label}</label>
                    <input
                      id={`workday-${field}`}
                      type="time"
                      value={form[field as keyof typeof form]}
                      onChange={(e) => update(field, e.target.value)}
                      className="dark-input font-mono"
                    />
                  </div>
                ))}
              </div>

              {/* Total hours */}
              <div className="mt-3 flex items-center justify-end">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-500/10 border border-green-500/20">
                  <Clock className="w-3.5 h-3.5 text-accent-green" />
                  <span className="text-sm font-bold text-accent-green">
                    Total: {totalHours.toFixed(1)}h
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Observações
              </div>
            </label>
            <textarea
              id="workday-notes"
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="Adicione uma observação opcional..."
              rows={2}
              className="dark-input resize-none"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/[0.02]">
          {/* Delete (only when editing) */}
          <div>
            {isEditing && (
              <button
                id="workday-delete-btn"
                onClick={handleDelete}
                disabled={deleting}
                className={`btn-danger text-sm ${confirmDelete ? 'bg-red-500/30 border-red-500/50' : ''}`}
              >
                <Trash2 className="w-4 h-4" />
                {confirmDelete ? 'Confirmar exclusão' : 'Excluir'}
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="btn-ghost text-sm"
            >
              Cancelar
            </button>
            <button
              id="workday-save-btn"
              onClick={handleSave}
              disabled={loading}
              className={`text-sm ${isEditing ? 'btn-secondary' : 'btn-primary'}`}
            >
              {isEditing ? (
                <><Pencil className="w-4 h-4" />{loading ? 'Salvando...' : 'Salvar edição'}</>
              ) : (
                <><Save className="w-4 h-4" />{loading ? 'Salvando...' : 'Salvar'}</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
