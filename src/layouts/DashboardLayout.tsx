import React, { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { FiltersBar } from '../components/FiltersBar';
import { Header } from '../components/Header';
import { KpiCards } from '../components/KpiCards';
import { Sidebar } from '../components/Sidebar';
import { DashboardSkeleton } from '../components/common/Skeleton';
import { FilterState, KpiMetrics, ThemeMode, ViewTab } from '../types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  lastUpdated: Date | null;
  refreshing: boolean;
  onRefresh: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  dataSource: string;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
  availableAnos: number[];
  availableMeses: string[];
  availableDocentes: string[];
  totalFilteredCount: number;
  totalOriginalCount: number;
  kpis: KpiMetrics;
  showFiltersAndKpis?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  currentTab,
  onTabChange,
  lastUpdated,
  refreshing,
  onRefresh,
  theme,
  onToggleTheme,
  dataSource,
  loading,
  error,
  onRetry,
  filters,
  onFilterChange,
  onClearFilters,
  isFiltered,
  availableAnos,
  availableMeses,
  availableDocentes,
  totalFilteredCount,
  totalOriginalCount,
  kpis,
  showFiltersAndKpis = true
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 min-h-screen transition-colors duration-200 antialiased flex flex-col">
      {/* Header Superior Fixo */}
      <Header
        lastUpdated={lastUpdated}
        refreshing={refreshing}
        onRefresh={onRefresh}
        theme={theme}
        onToggleTheme={onToggleTheme}
        dataSource={dataSource}
      />

      {/* Estrutura Central: Sidebar + Área Principal */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          onTabChange={onTabChange}
          totalRecordsCount={totalOriginalCount}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Alerta de Erro com Ação de Recarregar */}
          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800 p-4 rounded-2xl flex items-center justify-between gap-4 text-rose-800 dark:text-rose-200">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold">Aviso de Sincronização:</p>
                  <p>{error}</p>
                </div>
              </div>
              <button
                onClick={onRetry}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Tentar novamente</span>
              </button>
            </div>
          )}

          {loading ? (
            <DashboardSkeleton />
          ) : (
            <>
              {/* Barra de Filtros e Cards de KPIs para as abas executivas */}
              {showFiltersAndKpis && (
                <>
                  <FiltersBar
                    filters={filters}
                    onFilterChange={onFilterChange}
                    onClearFilters={onClearFilters}
                    isFiltered={isFiltered}
                    availableAnos={availableAnos}
                    availableMeses={availableMeses}
                    availableDocentes={availableDocentes}
                    totalFilteredCount={totalFilteredCount}
                    totalOriginalCount={totalOriginalCount}
                  />

                  <KpiCards
                    kpis={kpis}
                    onKpiClick={status => onFilterChange('status', status)}
                  />
                </>
              )}

              {/* Conteúdo Dinâmico da View */}
              {children}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
