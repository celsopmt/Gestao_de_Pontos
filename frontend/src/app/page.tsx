'use client';

import { useState, useEffect, useCallback } from 'react';
import { CalendarDays, LogOut, User, RefreshCw, BarChart2, Plus } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { CalendarGrid } from '@/components/Calendar/CalendarGrid';
import { CalendarFiltersBar } from '@/components/Calendar/CalendarFilters';
import { WorkdayModal } from '@/components/Modals/WorkdayModal';
import { HolidayModal } from '@/components/Modals/HolidayModal';
import { BankHoursCard } from '@/components/Dashboard/BankHoursCard';
import { AbonatedDaysCard } from '@/components/Dashboard/AbonatedDaysCard';
import { NextHolidayCard } from '@/components/Dashboard/NextHolidayCard';
import { workdaysApi, holidaysApi, dashboardApi } from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import type { WorkDay, Holiday, CalendarFilters, DashboardData } from '@/types';

export default function Home() {
  const { user, logout } = useAuth();
  const router = useRouter();

  // State
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [workdays, setWorkdays] = useState<WorkDay[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [filters, setFilters] = useState<CalendarFilters>({
    showNacional: true,
    showEstadual: true,
    showMunicipal: true,
    showPersonalizado: true,
    showWorkdays: true,
  });

  // Modal state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedWorkday, setSelectedWorkday] = useState<WorkDay | undefined>(undefined);
  const [showWorkdayModal, setShowWorkdayModal] = useState(false);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Fetch workdays
  const fetchWorkdays = useCallback(async () => {
    try {
      const month = currentMonth.getMonth() + 1;
      const year = currentMonth.getFullYear();
      const data = await workdaysApi.getByMonth(month, year);
      setWorkdays(data);
    } catch (err) {
      console.error('Erro ao carregar jornadas:', err);
    }
  }, [currentMonth]);

  // Fetch holidays
  const fetchHolidays = useCallback(async () => {
    try {
      const year = currentMonth.getFullYear();
      const data = await holidaysApi.getByYear(year);
      setHolidays(data);
    } catch (err) {
      console.error('Erro ao carregar feriados:', err);
    }
  }, [currentMonth]);

  // Fetch dashboard
  const fetchDashboard = useCallback(async () => {
    try {
      setDashboardLoading(true);
      const data = await dashboardApi.get();
      setDashboard(data);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // Load data
  useEffect(() => {
    fetchWorkdays();
    fetchHolidays();
  }, [fetchWorkdays, fetchHolidays]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Socket events for real-time updates
  useSocket({
    onWorkdayCreated: () => { fetchWorkdays(); fetchDashboard(); },
    onWorkdayUpdated: () => { fetchWorkdays(); fetchDashboard(); },
    onWorkdayDeleted: () => { fetchWorkdays(); fetchDashboard(); },
    onDashboardUpdated: () => { fetchDashboard(); },
  });

  // Handlers
  const handleDayClick = (date: Date, existingWorkday?: WorkDay) => {
    setSelectedDate(date);
    setSelectedWorkday(existingWorkday);
    setShowWorkdayModal(true);
  };

  const handleRegisterToday = () => {
    const today = new Date();
    // Check if there's already a workday for today
    const todayStr = today.toISOString().split('T')[0];
    const existingToday = workdays.find((wd) => {
      const wdDate = new Date(wd.date).toISOString().split('T')[0];
      return wdDate === todayStr;
    });
    setSelectedDate(today);
    setSelectedWorkday(existingToday);
    setShowWorkdayModal(true);
  };

  const handleWorkdaySaved = () => {
    fetchWorkdays();
    fetchDashboard();
  };

  const handleWorkdayDeleted = () => {
    fetchWorkdays();
    fetchDashboard();
  };

  const handleHolidaySaved = () => {
    fetchHolidays();
    fetchDashboard();
  };

  const handleSyncHolidays = async () => {
    setSyncing(true);
    try {
      const year = currentMonth.getFullYear();
      const result = await holidaysApi.syncByYear(year);
      setHolidays(result.holidays);
      fetchDashboard();
      alert(`✅ ${result.message}`);
    } catch (err: any) {
      alert('❌ Erro ao sincronizar feriados. Verifique a conexão.');
      console.error('Sync error:', err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#0f172a] text-white">
        {/* Header Oficial */}
        <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/20">
                <CalendarDays className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="font-bold text-base leading-tight">Gestão de <span className="text-emerald-400">Ponto</span></h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Prefeitura de Taubaté</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/5 text-sm">
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{user?.name}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 hover:bg-red-500/10 rounded-xl text-slate-400 hover:text-red-400 transition-colors"
                title="Sair do Sistema"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto p-6 space-y-6">
          {/* Boas-vindas */}
          <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600/20 to-blue-600/20 border border-white/10 p-8 rounded-3xl">
            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-2">Bom trabalho, {user?.name?.split(' ')[0]}!</h2>
              <p className="text-slate-400 max-w-md">Seu painel de controle está pronto. Você pode gerenciar seus horários e gerar relatórios de REURB agora.</p>
            </div>
            <div className="absolute right-[-20px] top-[-20px] opacity-10">
              <CalendarDays size={200} />
            </div>
          </section>

          {/* Atalhos Rápidos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              id="register-point-btn"
              onClick={handleRegisterToday}
              className="group bg-slate-800/40 p-6 rounded-2xl border border-white/5 hover:border-emerald-500/50 transition-all text-left"
            >
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Plus className="text-emerald-400" />
              </div>
              <h3 className="font-bold text-lg">Registrar Ponto</h3>
              <p className="text-sm text-slate-500">Marque sua entrada ou saída de hoje.</p>
            </button>

            <button
              id="reports-btn"
              onClick={() => router.push('/reports')}
              className="group bg-slate-800/40 p-6 rounded-2xl border border-white/5 hover:border-blue-500/50 transition-all text-left"
            >
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BarChart2 className="text-blue-400" />
              </div>
              <h3 className="font-bold text-lg">Relatórios</h3>
              <p className="text-sm text-slate-500">Gere documentos PDF para a Habitação.</p>
            </button>

            <div className="bg-slate-800/40 p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
              <RefreshCw className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-xs text-slate-500 uppercase font-bold tracking-tighter">Sincronização Ativa</p>
              <p className="text-[10px] text-emerald-500/50">Servidor Porta 3001</p>
            </div>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BankHoursCard
              data={dashboard?.bankHours ?? null}
              loading={dashboardLoading}
              onUpdated={fetchDashboard}
            />
            <AbonatedDaysCard
              data={dashboard?.abonatedDays ?? null}
              loading={dashboardLoading}
            />
            <NextHolidayCard
              data={dashboard?.nextHoliday ?? null}
              loading={dashboardLoading}
            />
          </div>

          {/* Calendar Filters */}
          <CalendarFiltersBar
            filters={filters}
            onChange={setFilters}
            onAddHoliday={() => setShowHolidayModal(true)}
            onSyncHolidays={handleSyncHolidays}
            syncing={syncing}
          />

          {/* Calendar Grid */}
          <CalendarGrid
            workdays={workdays}
            holidays={holidays}
            filters={filters}
            onDayClick={handleDayClick}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
          />
        </main>

        {/* Workday Modal */}
        {showWorkdayModal && selectedDate && (
          <WorkdayModal
            date={selectedDate}
            existingWorkday={selectedWorkday}
            onClose={() => {
              setShowWorkdayModal(false);
              setSelectedDate(null);
              setSelectedWorkday(undefined);
            }}
            onSaved={handleWorkdaySaved}
            onDeleted={handleWorkdayDeleted}
          />
        )}

        {/* Holiday Modal */}
        {showHolidayModal && (
          <HolidayModal
            onClose={() => {
              setShowHolidayModal(false);
            }}
            onSaved={handleHolidaySaved}
          />
        )}
      </div>
    </AuthGuard>
  );
}