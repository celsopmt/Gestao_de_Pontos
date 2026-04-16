'use client';

import { CalendarFilters } from '@/types';
import { Filter, Globe, MapPin, Building2, Star, Briefcase, Plus, RefreshCw } from 'lucide-react';

interface CalendarFiltersProps {
  filters: CalendarFilters;
  onChange: (filters: CalendarFilters) => void;
  onAddHoliday?: () => void;
  onSyncHolidays?: () => void;
  syncing?: boolean;
}

const filterItems: {
  key: keyof CalendarFilters;
  label: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    key: 'showNacional',
    label: 'Nacionais',
    icon: <Globe className="w-3.5 h-3.5" />,
    color: 'text-purple-300',
    bg: 'bg-purple-500/20',
    border: 'border-purple-500/40',
  },
  {
    key: 'showEstadual',
    label: 'Estaduais',
    icon: <MapPin className="w-3.5 h-3.5" />,
    color: 'text-blue-300',
    bg: 'bg-blue-500/20',
    border: 'border-blue-500/40',
  },
  {
    key: 'showMunicipal',
    label: 'Municipais',
    icon: <Building2 className="w-3.5 h-3.5" />,
    color: 'text-cyan-300',
    bg: 'bg-cyan-500/20',
    border: 'border-cyan-500/40',
  },
  {
    key: 'showPersonalizado',
    label: 'Personalizados',
    icon: <Star className="w-3.5 h-3.5" />,
    color: 'text-accent-yellow',
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500/40',
  },
  {
    key: 'showWorkdays',
    label: 'Jornadas',
    icon: <Briefcase className="w-3.5 h-3.5" />,
    color: 'text-accent-green',
    bg: 'bg-green-500/20',
    border: 'border-green-500/40',
  },
];

export function CalendarFiltersBar({ filters, onChange, onAddHoliday, onSyncHolidays, syncing }: CalendarFiltersProps) {
  const toggle = (key: keyof CalendarFilters) => {
    onChange({ ...filters, [key]: !filters[key] });
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-1.5 text-text-muted">
        <Filter className="w-3.5 h-3.5" />
        <span className="text-xs font-medium uppercase tracking-wider">Filtros</span>
      </div>

      {filterItems.map((item) => {
        const active = filters[item.key];
        return (
          <button
            key={item.key}
            id={`filter-${item.key}`}
            onClick={() => toggle(item.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
              active
                ? `${item.bg} ${item.border} ${item.color}`
                : 'bg-transparent border-white/10 text-text-muted hover:border-white/20'
            }`}
          >
            <span className={active ? item.color : 'text-text-muted'}>
              {item.icon}
            </span>
            {item.label}
            {active && (
              <span className={`w-1.5 h-1.5 rounded-full ${item.bg.replace('/20', '')} pulse-dot`} />
            )}
          </button>
        );
      })}

      {/* Separator */}
      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Sync Holidays Button */}
      {onSyncHolidays && (
        <button
          id="sync-holidays-btn"
          onClick={onSyncHolidays}
          disabled={syncing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-500/50 disabled:opacity-50"
          title="Sincronizar feriados nacionais da Brasil API"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Sincronizando...' : 'Sincronizar Feriados'}
        </button>
      )}

      {/* Add Holiday Button */}
      {onAddHoliday && (
        <button
          id="add-holiday-btn"
          onClick={onAddHoliday}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 bg-accent-yellow/10 border-accent-yellow/30 text-accent-yellow hover:bg-accent-yellow/20 hover:border-accent-yellow/50"
          title="Adicionar feriado personalizado"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar Feriado
        </button>
      )}
    </div>
  );
}
