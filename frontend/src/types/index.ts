// Shared TypeScript types across the frontend

export type DayType =
  | 'NORMAL'
  | 'ABONADA'
  | 'FALTA'
  | 'FERIADO'
  | 'FOLGA'
  | 'MEIO_PERIODO'
  | 'SOBREAVISO'
  | 'BANCO_HORAS';

export type HolidayScope = 'NACIONAL' | 'ESTADUAL' | 'MUNICIPAL' | 'PERSONALIZADO';

export interface WorkDay {
  id: string;
  date: string;
  dayType: DayType;
  entry1?: string;
  exit1?: string;
  entry2?: string;
  exit2?: string;
  totalHours?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Holiday {
  id: string;
  date: string;
  name: string;
  scope: HolidayScope;
  description?: string;
  isManual: boolean;
  createdAt: string;
}

export interface DashboardData {
  bankHours: {
    balance: number;
    maxDays: number;
  };
  abonatedDays: {
    count: number;
    maxPerYear: number;
    year: number;
  };
  nextHoliday: {
    name: string;
    date: string;
    daysUntil: number;
    scope: HolidayScope;
  } | null;
}

export interface CalendarFilters {
  showNacional: boolean;
  showEstadual: boolean;
  showMunicipal: boolean;
  showPersonalizado: boolean;
  showWorkdays: boolean;
}

export const DAY_TYPE_LABELS: Record<DayType, string> = {
  NORMAL: 'Normal',
  ABONADA: 'Abonada',
  FALTA: 'Falta',
  FERIADO: 'Feriado',
  FOLGA: 'Folga',
  MEIO_PERIODO: 'Meio Período',
  SOBREAVISO: 'Sobreaviso',
  BANCO_HORAS: 'Banco de Horas',
};

export const HOLIDAY_SCOPE_LABELS: Record<HolidayScope, string> = {
  NACIONAL: 'Nacional',
  ESTADUAL: 'Estadual',
  MUNICIPAL: 'Municipal',
  PERSONALIZADO: 'Personalizado',
};

export const DAY_TYPE_COLORS: Record<DayType, string> = {
  NORMAL: 'badge-normal',
  ABONADA: 'badge-abonada',
  FALTA: 'badge-falta',
  FERIADO: 'badge-feriado',
  FOLGA: 'badge-folga',
  MEIO_PERIODO: 'badge-meio-periodo',
  SOBREAVISO: 'badge-sobreaviso',
  BANCO_HORAS: 'badge-banco-horas',
};

export interface MonthlyStats {
  month: number;
  totalHours: number;
  daysWorked: number;
  avgDaily: number;
  byType: {
    normal: number;
    abonada: number;
    falta: number;
    folga: number;
    meioPeriodo: number;
    sobreaviso: number;
  };
}

export interface YearlySummary {
  totalHours: number;
  daysWorked: number;
  avgDaily: number;
}

export interface YearlyComparison {
  year: number;
  totalHours: number;
  daysWorked: number;
}

export interface DayTypeDistribution {
  normal: number;
  abonada: number;
  falta: number;
  folga: number;
  meio_periodo: number;
  sobreaviso: number;
}

export interface ReportData {
  year: number;
  monthlyData: MonthlyStats[];
  yearSummary: YearlySummary;
  yearlyComparison: YearlyComparison[];
  dayTypeDistribution: DayTypeDistribution;
}
