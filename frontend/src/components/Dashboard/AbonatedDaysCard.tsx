'use client';

import { Shield, CheckCircle } from 'lucide-react';
import type { DashboardData } from '@/types';

interface AbonatedDaysCardProps {
  data: DashboardData['abonatedDays'] | null;
  loading?: boolean;
}

export function AbonatedDaysCard({ data, loading }: AbonatedDaysCardProps) {
  const count = data?.count ?? 0;
  const max = data?.maxPerYear ?? 6;
  const percentage = Math.min(100, (count / max) * 100);
  const isNearLimit = count >= max - 1;
  const isAtLimit = count >= max;

  const circles = Array.from({ length: max }, (_, i) => i < count);

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group transition-all duration-300 hover:shadow-card-hover">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/20 to-transparent pointer-events-none rounded-2xl" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-yellow-500/20 border border-yellow-500/30">
            <Shield className="w-5 h-5 text-accent-yellow" />
          </div>
          <span className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
            Dias de Abonada
          </span>
        </div>
        {isAtLimit && (
          <span className="text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/30 px-2 py-1 rounded-full">
            LIMITE
          </span>
        )}
        {isNearLimit && !isAtLimit && (
          <span className="text-xs font-bold text-orange-400 bg-orange-500/10 border border-orange-500/30 px-2 py-1 rounded-full animate-pulse">
            ATENÇÃO
          </span>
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
          {/* Counter display */}
          <div className="flex items-end gap-1">
            <span className={`text-5xl font-extrabold leading-none ${isAtLimit ? 'text-red-400' : 'gradient-text'}`}>
              {count}
            </span>
            <span className="text-2xl text-text-muted font-bold pb-1">/{max}</span>
          </div>

          {/* Visual circles */}
          <div className="flex gap-2 flex-wrap">
            {circles.map((used, i) => (
              <div
                key={i}
                className={`relative w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  used
                    ? 'bg-accent-yellow/20 border-accent-yellow shadow-glow-yellow'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                {used && (
                  <CheckCircle className="w-4 h-4 text-accent-yellow" />
                )}
                {!used && (
                  <span className="text-xs text-text-muted font-bold">{i + 1}</span>
                )}
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-text-muted">
              <span>Utilizado</span>
              <span>{percentage.toFixed(0)}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isAtLimit
                    ? 'bg-red-500'
                    : isNearLimit
                    ? 'bg-orange-400'
                    : 'bg-gradient-to-r from-accent-yellow to-yellow-300'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-text-muted">
            Ano {data?.year ?? new Date().getFullYear()} • Limite anual: {max} dias
          </p>
        </>
      )}
    </div>
  );
}
