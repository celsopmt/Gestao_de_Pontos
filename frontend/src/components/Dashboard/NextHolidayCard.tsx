'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Clock, AlertCircle } from 'lucide-react';
import type { DashboardData } from '@/types';

interface NextHolidayCardProps {
  data: DashboardData['nextHoliday'] | null;
  loading?: boolean;
}

export function NextHolidayCard({ data, loading }: NextHolidayCardProps) {
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (!data) return;
    
    const update = () => {
      const now = new Date();
      const target = new Date(data.date);
      target.setHours(23, 59, 59, 999);
      const diff = target.getTime() - now.getTime();
      const days = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
      setCountdown(days);
    };

    update();
    const interval = setInterval(update, 60000); // update every minute
    return () => clearInterval(interval);
  }, [data]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
    });
  };

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group transition-all duration-300 hover:shadow-card-hover">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-transparent pointer-events-none rounded-2xl" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/30">
            <CalendarDays className="w-5 h-5 text-purple-400" />
          </div>
          <span className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
            Próximo Feriado
          </span>
        </div>
        {data && countdown === 0 && (
          <span className="text-xs font-bold text-accent-yellow bg-yellow-500/10 border border-yellow-500/30 px-2 py-1 rounded-full animate-pulse">
            HOJE!
          </span>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="animate-pulse space-y-2">
          <div className="h-6 bg-white/10 rounded w-3/4" />
          <div className="h-4 bg-white/10 rounded w-1/2" />
        </div>
      ) : data ? (
        <>
          <div>
            <h3 className="text-lg font-bold text-text-primary leading-tight">
              {data.name}
            </h3>
            <p className="text-sm text-text-secondary mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(data.date)}
              <span className="ml-1 text-xs px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/20">
                {data.scope}
              </span>
            </p>
          </div>

          {/* Countdown */}
          <div className="flex items-end gap-2 mt-auto">
            <span className="text-4xl font-extrabold gradient-text leading-none">
              {countdown ?? data.daysUntil}
            </span>
            <span className="text-text-secondary text-sm pb-1">
              {countdown === 1 ? 'dia restante' : 'dias restantes'}
            </span>
          </div>

          {/* Visual bar */}
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-accent-green transition-all duration-1000"
              style={{
                width: countdown !== null
                  ? `${Math.max(5, 100 - (countdown / 365) * 100)}%`
                  : '50%'
              }}
            />
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2 text-text-muted">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">Nenhum feriado próximo encontrado</span>
        </div>
      )}
    </div>
  );
}
