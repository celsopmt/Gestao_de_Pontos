'use client';

import { useState, useMemo } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  eachWeekOfInterval,
  isSameMonth,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, CalendarDays, List } from 'lucide-react';
import type { WorkDay, Holiday, CalendarFilters, DayType } from '@/types';
import { DAY_TYPE_LABELS, DAY_TYPE_COLORS, HOLIDAY_SCOPE_LABELS } from '@/types';

interface CalendarGridProps {
  workdays: WorkDay[];
  holidays: Holiday[];
  filters: CalendarFilters;
  onDayClick: (date: Date, existingWorkday?: WorkDay) => void;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

type ViewMode = 'month' | 'week';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function Tooltip({ workday, holidays }: { workday?: WorkDay; holidays: Holiday[] }) {
  if (!workday && holidays.length === 0) return null;

  return (
    <div className="tooltip absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 pointer-events-none">
      <div
        className="rounded-xl p-3 text-xs shadow-modal border"
        style={{
          background: '#1e293b',
          borderColor: 'rgba(49,46,129,0.6)',
        }}
      >
        {/* Holidays in tooltip */}
        {holidays.map((h) => (
          <div key={h.id} className="mb-2 last:mb-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0" />
              <span className="font-semibold text-purple-300">{h.name}</span>
            </div>
            <span className="text-text-muted ml-3.5">
              Feriado {HOLIDAY_SCOPE_LABELS[h.scope]}
            </span>
            {h.description && (
              <p className="text-text-muted ml-3.5 mt-0.5 italic">{h.description}</p>
            )}
          </div>
        ))}

        {/* Workday in tooltip */}
        {workday && (
          <div className={`${holidays.length > 0 ? 'mt-2 pt-2 border-t border-white/10' : ''}`}>
            <div className="flex items-center gap-1.5 mb-1">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                workday.dayType === 'NORMAL' ? 'bg-blue-400' :
                workday.dayType === 'ABONADA' ? 'bg-yellow-400' :
                workday.dayType === 'FALTA' ? 'bg-red-400' :
                workday.dayType === 'FOLGA' ? 'bg-green-400' :
                workday.dayType === 'BANCO_HORAS' ? 'bg-violet-400' : 'bg-orange-400'
              }`} />
              <span className="font-semibold text-text-primary">
                {DAY_TYPE_LABELS[workday.dayType]}
              </span>
            </div>

            {workday.entry1 && (
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 ml-3.5 text-text-secondary">
                <span>Entrada 1:</span><span className="font-mono">{workday.entry1}</span>
                {workday.exit1 && <><span>Saída 1:</span><span className="font-mono">{workday.exit1}</span></>}
                {workday.entry2 && <><span>Entrada 2:</span><span className="font-mono">{workday.entry2}</span></>}
                {workday.exit2 && <><span>Saída 2:</span><span className="font-mono">{workday.exit2}</span></>}
              </div>
            )}

            {workday.totalHours != null && (
              <div className="ml-3.5 mt-1 font-semibold text-accent-green">
                Total: {workday.totalHours.toFixed(1)}h
              </div>
            )}

            {workday.notes && (
              <p className="ml-3.5 mt-1 text-text-muted italic">"{workday.notes}"</p>
            )}
          </div>
        )}

        {/* Arrow */}
        <div
          className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
          style={{
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '6px solid rgba(49,46,129,0.6)',
          }}
        />
      </div>
    </div>
  );
}

function DayCell({
  date,
  workday,
  holidays,
  filters,
  isCurrentMonth,
  onClick,
}: {
  date: Date;
  workday?: WorkDay;
  holidays: Holiday[];
  filters: CalendarFilters;
  isCurrentMonth: boolean;
  onClick: () => void;
}) {
  const today = isToday(date);
  const dayOfWeek = getDay(date);
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Apply filters to holidays
  const visibleHolidays = holidays.filter((h) => {
    if (h.scope === 'NACIONAL') return filters.showNacional;
    if (h.scope === 'ESTADUAL') return filters.showEstadual;
    if (h.scope === 'MUNICIPAL') return filters.showMunicipal;
    if (h.scope === 'PERSONALIZADO') return filters.showPersonalizado;
    return true;
  });

  const showWorkday = filters.showWorkdays && workday;
  const hasContent = visibleHolidays.length > 0 || showWorkday;

  // Determine cell background
  let cellBg = '';
  if (today) cellBg = 'bg-accent-green/10';
  if (visibleHolidays.length > 0) cellBg += ' bg-purple-500/10';
  if (workday && filters.showWorkdays) {
    if (workday.dayType === 'FALTA') cellBg += ' bg-red-500/10';
    else if (workday.dayType === 'ABONADA') cellBg += ' bg-yellow-500/5';
    else if (workday.dayType === 'FOLGA') cellBg += ' bg-green-500/5';
    else if (workday.dayType === 'BANCO_HORAS') cellBg += ' bg-violet-500/5';
  }

  return (
    <div
      className={`tooltip-container calendar-cell relative flex flex-col min-h-[80px] p-1.5 rounded-xl border cursor-pointer ${
        isCurrentMonth
          ? 'border-white/5 hover:border-accent-green/30'
          : 'border-transparent opacity-30'
      } ${cellBg} ${isWeekend && isCurrentMonth ? 'bg-white/[0.02]' : ''}`}
      onClick={onClick}
    >
      {/* Day number */}
      <div className={`text-xs font-semibold mb-1 flex items-center justify-center ${
        today ? 'text-accent-green' : isWeekend ? 'text-text-muted' : 'text-text-secondary'
      }`}>
        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs ${
          today ? 'bg-accent-green text-white font-bold' : ''
        }`}>
          {format(date, 'd')}
        </span>
      </div>

      {/* Main Content Area: Holidays, Anniversaries etc */}
      <div className="flex-1 flex flex-col items-center justify-start mt-0.5">
        {visibleHolidays.map((holiday, idx) => (
          <div key={idx} className="text-[10px] text-[#ff9999] font-medium leading-tight text-center w-full break-words line-clamp-2 px-1">
            {holiday.name}
          </div>
        ))}

        {/* Status Dot (Entries indicator) */}
        {showWorkday && workday && (workday.entry1 || workday.exit1) && (
          <div className="mt-auto mb-1">
            <div className={`w-1.5 h-1.5 rounded-full ${
              workday.entry1 && workday.exit1 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.6)]'
            }`} />
          </div>
        )}
      </div>

      {/* Bottom Area: Day Type Badges */}
      {showWorkday && workday && workday.dayType !== 'NORMAL' && (
        <div className="mt-auto flex justify-center pb-0.5 w-full">
          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold
            ${workday.dayType === 'BANCO_HORAS' ? 'bg-[#1a4a33] text-[#4ade80]' :
              workday.dayType === 'ABONADA' ? 'bg-yellow-900/50 text-yellow-400' :
              workday.dayType === 'FALTA' ? 'bg-red-900/50 text-red-400' :
              workday.dayType === 'FOLGA' ? 'bg-green-900/50 text-green-400' :
              workday.dayType === 'FERIADO' ? 'bg-purple-900/50 text-purple-400' :
              'bg-orange-900/50 text-orange-400'
            }
          `}>
            {workday.dayType === 'BANCO_HORAS' ? 'Banco' : DAY_TYPE_LABELS[workday.dayType]}
          </span>
        </div>
      )}

      {/* Tooltip */}
      {hasContent && (
        <Tooltip workday={showWorkday ? workday : undefined} holidays={visibleHolidays} />
      )}
    </div>
  );
}

export function CalendarGrid({
  workdays,
  holidays,
  filters,
  onDayClick,
  currentMonth,
  onMonthChange,
}: CalendarGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('month');

  // Build workday map: date-key -> WorkDay
  const workdayMap = useMemo(() => {
    const map = new Map<string, WorkDay>();
    workdays.forEach((wd) => {
      const key = format(new Date(wd.date), 'yyyy-MM-dd');
      map.set(key, wd);
    });
    return map;
  }, [workdays]);

  // Build holiday map: date-key -> Holiday[]
  const holidayMap = useMemo(() => {
    const map = new Map<string, Holiday[]>();
    holidays.forEach((h) => {
      const key = format(new Date(h.date), 'yyyy-MM-dd');
      const existing = map.get(key) || [];
      map.set(key, [...existing, h]);
    });
    return map;
  }, [holidays]);

  // Generate days for month view
  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  // Generate weeks for week view
  const currentWeekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 0 });
    const end = endOfWeek(new Date(), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, []);

  const displayDays = viewMode === 'month' ? monthDays : currentWeekDays;

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <button
            id="calendar-prev"
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
            className="p-2 rounded-xl hover:bg-white/10 text-text-secondary hover:text-text-primary transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h2 className="text-lg font-bold text-text-primary min-w-[200px] text-center capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
          </h2>

          <button
            id="calendar-next"
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
            className="p-2 rounded-xl hover:bg-white/10 text-text-secondary hover:text-text-primary transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
          <button
            id="view-month"
            onClick={() => setViewMode('month')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'month'
                ? 'bg-accent-green/20 text-accent-green border border-accent-green/30'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" /> Mês
          </button>
          <button
            id="view-week"
            onClick={() => setViewMode('week')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'week'
                ? 'bg-accent-green/20 text-accent-green border border-accent-green/30'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <List className="w-3.5 h-3.5" /> Semana
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-white/5">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            className={`py-2 text-center text-xs font-semibold uppercase tracking-wider ${
              i === 0 || i === 6 ? 'text-text-muted' : 'text-text-secondary'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className={`grid grid-cols-7 gap-1 p-2 ${viewMode === 'week' ? 'grid-rows-1' : ''}`}>
        {displayDays.map((date) => {
          const key = format(date, 'yyyy-MM-dd');
          const workday = workdayMap.get(key);
          const dayHolidays = holidayMap.get(key) || [];
          const inCurrentMonth = isSameMonth(date, currentMonth);

          return (
            <DayCell
              key={key}
              date={date}
              workday={workday}
              holidays={dayHolidays}
              filters={filters}
              isCurrentMonth={viewMode === 'week' || inCurrentMonth}
              onClick={() => onDayClick(date, workday)}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap p-4 border-t border-white/10" style={{ background: 'rgba(15,23,42,0.5)' }}>
        <span className="text-xs font-semibold text-text-secondary">Legenda:</span>
        {[
          { color: 'bg-purple-400', label: 'Feriado' },
          { color: 'bg-blue-400', label: 'Normal' },
          { color: 'bg-yellow-400', label: 'Abonada' },
          { color: 'bg-red-400', label: 'Falta' },
          { color: 'bg-green-400', label: 'Folga' },
          { color: 'bg-orange-400', label: 'Meio Período' },
          { color: 'bg-violet-400', label: 'Banco Horas' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
