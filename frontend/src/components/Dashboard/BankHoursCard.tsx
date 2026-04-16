'use client';

import { useState } from 'react';
import { Briefcase, Pencil, Check, X, Plus, Minus } from 'lucide-react';
import type { DashboardData } from '@/types';
import { dashboardApi } from '@/lib/api';

interface BankHoursCardProps {
  data: DashboardData['bankHours'] | null;
  loading?: boolean;
  onUpdated: () => void;
}

export function BankHoursCard({ data, loading, onUpdated }: BankHoursCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  const balance = data?.balance ?? 0;
  const maxDays = data?.maxDays ?? 3;
  const percentage = Math.min(100, (balance / maxDays) * 100);
  const isOverflow = balance > maxDays;

  const handleEdit = () => {
    setEditValue(maxDays.toString());
    setIsEditing(true);
  };

  const handleSave = async () => {
    const val = parseFloat(editValue);
    if (isNaN(val) || val < 0) return;
    setSaving(true);
    try {
      await dashboardApi.updateBankHours({ maxDays: parseInt(val.toString()) });
      onUpdated();
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleIncrement = async (delta: number) => {
    const newVal = Math.max(0, balance + delta);
    setSaving(true);
    try {
      await dashboardApi.updateBankHours({ balance: newVal });
      onUpdated();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group transition-all duration-300 hover:shadow-card-hover">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-900/20 to-transparent pointer-events-none rounded-2xl" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-green-500/20 border border-green-500/30">
            <Briefcase className="w-5 h-5 text-accent-green" />
          </div>
          <span className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
            Banco de Horas
          </span>
        </div>

        {/* Edit pencil icon */}
        {!isEditing ? (
          <button
            id="bank-hours-edit-btn"
            onClick={handleEdit}
            className="p-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 hover:bg-yellow-500/20 transition-all duration-200 group/btn"
            title="Editar banco de horas"
          >
            <Pencil className="w-4 h-4 text-accent-yellow group-hover/btn:scale-110 transition-transform" />
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={handleSave}
              disabled={saving}
              className="p-1.5 rounded-lg bg-green-500/20 border border-green-500/30 hover:bg-green-500/30 transition-all"
              title="Salvar"
            >
              <Check className="w-4 h-4 text-accent-green" />
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all"
              title="Cancelar"
            >
              <X className="w-4 h-4 text-red-400" />
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-8 bg-white/10 rounded w-1/3" />
          <div className="h-3 bg-white/10 rounded" />
        </div>
      ) : (
        <>
          {/* Balance display / edit input */}
          {isEditing ? (
            <div className="flex items-center gap-2">
              <span className="text-4xl text-text-primary font-bold">
                {balance % 1 === 0 ? balance : balance.toFixed(1)}
              </span>
              <span className="text-3xl text-text-muted font-bold">/</span>
              <input
                id="bank-hours-input"
                type="number"
                min="0"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="dark-input text-4xl font-extrabold w-24 text-center p-0 h-auto bg-transparent border-b border-accent-yellow rounded-none focus:ring-0"
                autoFocus
              />
            </div>
          ) : (
            <div className="flex items-end gap-1">
              <span className={`text-5xl font-extrabold leading-none ${isOverflow ? 'text-accent-green' : 'gradient-text'}`}>
                {balance % 1 === 0 ? balance : balance.toFixed(1)}
              </span>
              <span className="text-2xl text-text-muted font-bold pb-1">/{maxDays}</span>
            </div>
          )}

          {/* Quick increment/decrement */}
          {!isEditing && (
            <div className="flex items-center gap-2">
              <button
                id="bank-hours-decrement"
                onClick={() => handleIncrement(-0.5)}
                disabled={saving || balance <= 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs text-red-400 font-medium"
              >
                <Minus className="w-3 h-3" /> 0.5d
              </button>
              <button
                id="bank-hours-increment"
                onClick={() => handleIncrement(0.5)}
                disabled={saving}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 hover:bg-green-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs text-accent-green font-medium"
              >
                <Plus className="w-3 h-3" /> 0.5d
              </button>
              {saving && (
                <span className="text-xs text-text-muted animate-pulse">Salvando...</span>
              )}
            </div>
          )}

          {/* Progress bar - visual day blocks */}
          <div className="flex gap-1.5">
            {Array.from({ length: maxDays }, (_, i) => {
              const filled = i < Math.floor(balance);
              const partial = !filled && i === Math.floor(balance) && balance % 1 > 0;
              return (
                <div
                  key={i}
                  className="flex-1 h-3 rounded-full overflow-hidden bg-white/10"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      filled
                        ? 'w-full bg-gradient-to-r from-accent-green to-green-400'
                        : partial
                        ? 'w-1/2 bg-gradient-to-r from-accent-green to-green-400'
                        : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <p className="text-xs text-text-muted">
            {isOverflow ? (
              <span className="text-accent-green">Saldo acima do teto! Use o lápis para ajustar.</span>
            ) : (
              `Teto máximo: ${maxDays} dias de folga • Use o lápis ✏️ para ajuste manual`
            )}
          </p>
        </>
      )}
    </div>
  );
}
