'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart2, CalendarDays, Clock, ArrowLeft, RefreshCw,
  Download, FileText, ChevronLeft, ChevronRight, Pencil,
} from 'lucide-react';
import { workdaysApi, reportsApi } from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import { WorkdayModal } from '@/components/Modals/WorkdayModal';
import type { WorkDay, ReportData } from '@/types';
import { DAY_TYPE_LABELS, DAY_TYPE_COLORS } from '@/types';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MONTHS_LONG = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const MONTHS_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

function formatHoursDisplay(totalHours: number): string {
  const h = Math.floor(totalHours);
  const m = Math.round((totalHours - h) * 60);
  return `${h}h${m > 0 ? m.toString().padStart(2, '0') : ''}`;
}

function formatWeekday(dateStr: string): string {
  try {
    const d = parseISO(dateStr.includes('T') ? dateStr : dateStr + 'T12:00:00');
    return format(d, 'EEEE', { locale: ptBR });
  } catch {
    return '';
  }
}

function formatDate(dateStr: string): string {
  try {
    const d = parseISO(dateStr.includes('T') ? dateStr : dateStr + 'T12:00:00');
    return format(d, 'dd/MM/yyyy');
  } catch {
    return dateStr;
  }
}

export default function ReportsPage() {
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-based
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [workdays, setWorkdays] = useState<WorkDay[]>([]);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal state for editing
  const [editModal, setEditModal] = useState<{
    open: boolean;
    date?: Date;
    existingWorkday?: WorkDay;
  }>({ open: false });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [wds, rpt] = await Promise.all([
        workdaysApi.getByMonth(selectedMonth, selectedYear),
        reportsApi.get(selectedYear),
      ]);
      setWorkdays(wds);
      setReport(rpt);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useSocket({
    onWorkdayCreated: fetchData,
    onWorkdayUpdated: fetchData,
    onWorkdayDeleted: fetchData,
  });

  // Derived stats for current month
  const monthReport = report?.monthlyData.find(m => m.month === selectedMonth);
  const totalHoursMonth = monthReport?.totalHours ?? 0;
  const daysWorkedMonth = monthReport?.daysWorked ?? 0;

  // Bank hours (from year report not ideal, but we'll use placeholder)
  const bankHoursBalance = 0; // Could be fetched from dashboard

  // Navigate month
  const prevMonth = () => {
    if (selectedMonth === 1) { setSelectedMonth(12); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  };
  const nextMonth = () => {
    const maxMonth = selectedYear === now.getFullYear() ? now.getMonth() + 1 : 12;
    if (selectedMonth >= maxMonth && selectedYear >= now.getFullYear()) return;
    if (selectedMonth === 12) { setSelectedMonth(1); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  };

  // CSV Export
  const exportCSV = () => {
    const headers = ['Data', 'Dia', 'Tipo', 'Entrada 1', 'Saída 1', 'Entrada 2', 'Saída 2', 'Total Horas', 'Notas'];
    const rows = workdays.map(wd => [
      formatDate(wd.date),
      formatWeekday(wd.date),
      DAY_TYPE_LABELS[wd.dayType] ?? wd.dayType,
      wd.entry1 ?? '',
      wd.exit1 ?? '',
      wd.entry2 ?? '',
      wd.exit2 ?? '',
      wd.totalHours != null ? wd.totalHours.toFixed(2) : '',
      wd.notes ?? '',
    ]);

    const csv = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const bom = '\uFEFF';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ponto_${MONTHS_SHORT[selectedMonth - 1]}_${selectedYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // PDF Export via print
  const exportPDF = () => {
    window.print();
  };

  const handleEditClick = (wd: WorkDay) => {
    const d = parseISO(wd.date.includes('T') ? wd.date : wd.date + 'T12:00:00');
    setEditModal({ open: true, date: d, existingWorkday: wd });
  };

  const isAtCurrentMonthLimit = selectedMonth === now.getMonth() + 1 && selectedYear === now.getFullYear();

  return (
    <>
      {/* Print-only style */}
      <style>{`
        @media print {
          body { background: #fff !important; color: #000 !important; }
          .no-print { display: none !important; }
          .print-table { page-break-inside: avoid; }
          header, .no-print-header { display: none !important; }
          main { padding: 0 !important; max-width: 100% !important; }
          .glass-card, .print-section { background: #fff !important; border: 1px solid #ddd !important; border-radius: 8px !important; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #ddd; padding: 4px 8px; text-align: left; }
          th { background: #f0f0f0; font-weight: 700; }
          .badge { padding: 2px 6px; border-radius: 4px; font-size: 10px; }
          .print-header-info { display: flex !important; justify-content: space-between; margin-bottom: 16px; }
        }
      `}</style>

      <div className="min-h-screen" ref={printRef}>
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-white/5 no-print"
          style={{ background: 'rgba(15,23,42,0.97)', backdropFilter: 'blur(20px)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/')}
                className="p-2 rounded-xl hover:bg-white/10 text-text-secondary hover:text-text-primary transition-all"
                title="Voltar para o Calendário"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="p-2 rounded-xl bg-gradient-to-br from-accent-green/20 to-accent-yellow/20 border border-white/10">
                <BarChart2 className="w-5 h-5 text-accent-green" />
              </div>
              <div>
                <h1 className="text-base font-bold text-text-primary leading-tight">
                  Relatórios de <span className="gradient-text">Ponto</span>
                </h1>
                <p className="text-xs text-text-muted">Visualização e exportação dos registros</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="refresh-report-btn"
                onClick={fetchData}
                className="p-2 rounded-xl hover:bg-white/10 text-text-muted hover:text-text-primary transition-all"
                title="Atualizar"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                id="back-calendar-btn"
                onClick={() => router.push('/')}
                className="btn-ghost text-sm"
              >
                <CalendarDays className="w-4 h-4" /> Calendário
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

          {/* Month Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print-section">
            {/* Total Hours */}
            <div className="glass-card rounded-2xl p-5 flex flex-col gap-1">
              <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                <Clock className="w-3.5 h-3.5 text-accent-green" /> Horas no Mês
              </div>
              <div className="text-4xl font-extrabold gradient-text">
                {formatHoursDisplay(totalHoursMonth)}
              </div>
            </div>

            {/* Bank Hours (placeholder) */}
            <div className="glass-card rounded-2xl p-5 flex flex-col gap-1">
              <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                <BarChart2 className="w-3.5 h-3.5 text-accent-yellow" /> Saldo Banco de Horas
              </div>
              <div className="text-4xl font-extrabold text-text-primary">
                {bankHoursBalance} dias
              </div>
            </div>

            {/* Days Worked */}
            <div className="glass-card rounded-2xl p-5 flex flex-col gap-1">
              <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                <CalendarDays className="w-3.5 h-3.5 text-blue-400" /> Dias Trabalhados
              </div>
              <div className="text-4xl font-extrabold text-text-primary">
                {daysWorkedMonth}
              </div>
            </div>
          </div>

          {/* Filter bar + Export buttons */}
          <div className="flex items-center justify-between flex-wrap gap-3 no-print">
            {/* Month/Year Navigator */}
            <div className="flex items-center gap-2">
              {/* Month select */}
              <select
                id="report-month-select"
                value={selectedMonth}
                onChange={e => setSelectedMonth(Number(e.target.value))}
                className="dark-input text-sm py-1.5 px-3 w-36 cursor-pointer"
              >
                {MONTHS_LONG.map((m, i) => (
                  <option key={i + 1} value={i + 1}>{m}</option>
                ))}
              </select>

              {/* Year select with arrows */}
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1">
                <button
                  onClick={() => setSelectedYear(y => y - 1)}
                  className="p-1 hover:text-white text-text-muted transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-semibold text-text-primary min-w-[48px] text-center">
                  {selectedYear}
                </span>
                <button
                  onClick={() => setSelectedYear(y => y + 1)}
                  disabled={selectedYear >= now.getFullYear()}
                  className="p-1 hover:text-white text-text-muted disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Prev/Next Month */}
              <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-white/10 text-text-muted transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                disabled={isAtCurrentMonthLimit}
                className="p-2 rounded-xl hover:bg-white/10 text-text-muted disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-2">
              <button
                id="export-csv-btn"
                onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-text-secondary hover:text-text-primary text-sm font-medium transition-all"
              >
                <Download className="w-4 h-4 text-accent-green" /> CSV
              </button>
              <button
                id="export-pdf-btn"
                onClick={exportPDF}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-text-secondary hover:text-text-primary text-sm font-medium transition-all"
              >
                <FileText className="w-4 h-4 text-red-400" /> PDF
              </button>
            </div>
          </div>

          {/* Workdays Table */}
          <div className="glass-card rounded-2xl overflow-hidden print-section">
            {/* Print header (visible only when printing) */}
            <div className="hidden print:block p-4 border-b border-gray-200">
              <h2 className="text-lg font-bold">Relatório de Ponto — {MONTHS_LONG[selectedMonth - 1]} {selectedYear}</h2>
              <div className="flex gap-8 mt-2 text-sm text-gray-600">
                <span>Horas no mês: <strong>{formatHoursDisplay(totalHoursMonth)}</strong></span>
                <span>Dias trabalhados: <strong>{daysWorkedMonth}</strong></span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10" style={{ background: 'rgba(15,23,42,0.6)' }}>
                    <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Data</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Tipo</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Entrada 1</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Saída 1</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Entrada 2</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Saída 2</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Total</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Notas</th>
                    <th className="py-3 px-4 no-print" />
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-white/5 animate-pulse">
                        {Array.from({ length: 9 }).map((_, j) => (
                          <td key={j} className="py-3 px-4">
                            <div className="h-4 bg-white/10 rounded w-full" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : workdays.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-16 text-center text-text-muted">
                        Nenhum registro encontrado para {MONTHS_LONG[selectedMonth - 1]} de {selectedYear}.
                      </td>
                    </tr>
                  ) : (
                    workdays.map(wd => {
                      const weekday = formatWeekday(wd.date);
                      const dateDisplay = formatDate(wd.date);
                      const isSpecial = wd.dayType !== 'NORMAL';
                      const totalHoursLabel = wd.totalHours != null
                        ? formatHoursDisplay(wd.totalHours)
                        : '—';

                      return (
                        <tr
                          key={wd.id}
                          className="border-b border-white/5 hover:bg-white/[0.03] transition-colors group"
                        >
                          {/* Date */}
                          <td className="py-3 px-4">
                            <div className="font-semibold text-text-primary text-sm">{dateDisplay}</div>
                            <div className="text-xs text-text-muted capitalize">{weekday}</div>
                          </td>

                          {/* Type Badge */}
                          <td className="py-3 px-4">
                            <span className={`badge inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${DAY_TYPE_COLORS[wd.dayType]}`}>
                              {DAY_TYPE_LABELS[wd.dayType]}
                            </span>
                          </td>

                          {/* Times */}
                          <td className="py-3 px-4 text-center font-mono text-sm text-text-primary">
                            {wd.entry1 ?? <span className="text-text-muted">—</span>}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-sm text-text-primary">
                            {wd.exit1 ?? <span className="text-text-muted">—</span>}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-sm text-text-primary">
                            {wd.entry2 ?? <span className="text-text-muted">—</span>}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-sm text-text-primary">
                            {wd.exit2 ?? <span className="text-text-muted">—</span>}
                          </td>

                          {/* Total */}
                          <td className="py-3 px-4 text-center">
                            <span className={`font-bold text-sm ${wd.totalHours ? 'text-accent-green' : 'text-text-muted'}`}>
                              {totalHoursLabel}
                            </span>
                          </td>

                          {/* Notes */}
                          <td className="py-3 px-4 text-xs text-text-muted italic max-w-[200px] truncate">
                            {wd.notes ?? <span className="text-text-muted/40">—</span>}
                          </td>

                          {/* Edit action */}
                          <td className="py-3 px-3 no-print">
                            <button
                              onClick={() => handleEditClick(wd)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-white/10 text-text-muted hover:text-accent-yellow transition-all"
                              title="Editar registro"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>

                {/* Footer totals */}
                {!loading && workdays.length > 0 && (
                  <tfoot>
                    <tr style={{ background: 'rgba(15,23,42,0.7)' }}>
                      <td className="py-3 px-4 text-sm font-bold text-text-primary" colSpan={2}>
                        Totais do mês
                      </td>
                      <td colSpan={4} />
                      <td className="py-3 px-4 text-center">
                        <span className="font-extrabold text-accent-green text-sm">
                          {formatHoursDisplay(totalHoursMonth)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-text-muted">
                        {daysWorkedMonth} dias trabalhados
                      </td>
                      <td className="no-print" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          {/* Monthly summary table (annual overview) */}
          {report && (
            <div className="glass-card rounded-2xl overflow-hidden print-section">
              <div className="px-5 pt-4 pb-2 border-b border-white/10">
                <h2 className="text-sm font-semibold text-text-primary">Resumo Anual — {selectedYear}</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10" style={{ background: 'rgba(15,23,42,0.6)' }}>
                      <th className="text-left py-2.5 px-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Mês</th>
                      <th className="text-right py-2.5 px-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Horas</th>
                      <th className="text-right py-2.5 px-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Dias</th>
                      <th className="text-right py-2.5 px-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Média/dia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.monthlyData.map((m, i) => (
                      <tr
                        key={i}
                        className={`border-b border-white/5 cursor-pointer transition-colors ${
                          i + 1 === selectedMonth ? 'bg-accent-green/5 border-l-2 border-l-accent-green' : 'hover:bg-white/[0.02]'
                        }`}
                        onClick={() => setSelectedMonth(i + 1)}
                      >
                        <td className="py-2.5 px-5 font-medium text-text-primary capitalize">{MONTHS_LONG[i]}</td>
                        <td className="py-2.5 px-5 text-right font-mono text-text-primary">
                          {m.totalHours > 0 ? formatHoursDisplay(m.totalHours) : <span className="text-text-muted/40">—</span>}
                        </td>
                        <td className="py-2.5 px-5 text-right text-text-primary">{m.daysWorked || <span className="text-text-muted/40">—</span>}</td>
                        <td className="py-2.5 px-5 text-right text-text-muted">
                          {m.avgDaily > 0 ? `${m.avgDaily.toFixed(1)}h` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: 'rgba(15,23,42,0.7)' }}>
                      <td className="py-3 px-5 font-bold text-text-primary">Total</td>
                      <td className="py-3 px-5 text-right font-extrabold text-accent-green">
                        {formatHoursDisplay(report.yearSummary.totalHours)}
                      </td>
                      <td className="py-3 px-5 text-right font-bold text-text-primary">{report.yearSummary.daysWorked}</td>
                      <td className="py-3 px-5 text-right text-text-muted">{report.yearSummary.avgDaily.toFixed(1)}h</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Edit Modal */}
      {editModal.open && editModal.date && (
        <WorkdayModal
          date={editModal.date}
          existingWorkday={editModal.existingWorkday}
          onClose={() => setEditModal({ open: false })}
          onSaved={() => { setEditModal({ open: false }); fetchData(); }}
          onDeleted={() => { setEditModal({ open: false }); fetchData(); }}
        />
      )}
    </>
  );
}