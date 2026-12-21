import React, { useMemo, useState } from 'react';
import { useDashboardData } from './hooks/useDashboardData';
import { useFilters } from './hooks/useFilters';
import { useTheme } from './hooks/useTheme';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { HistoricalPage } from './pages/HistoricalPage';
import { IndicatorsPage } from './pages/IndicatorsPage';
import { RecordsPage } from './pages/RecordsPage';
import { ViewTab } from './types';
import {
  calculateKpis,
  filterRecords,
  getMonthlyHistoricalData,
  summarizeDocentes
} from './utils/calculations';

export default function App() {
  const [currentTab, setCurrentTab] = useState<ViewTab>('dashboard');

  // Hook de Tema
  const { theme, toggleTheme } = useTheme();

  // Hook de Dados do Dashboard (Google Apps Script API + Fallback Google Sheets)
  const {
    records,
    loading,
    refreshing,
    error,
    lastUpdated,
    dataSource,
    refresh,
    reload
  } = useDashboardData();

  // Hook de Filtros Globais
  const {
    filters,
    setFilter,
    clearFilters,
    isFiltered,
    availableAnos,
    availableMeses,
    availableDocentes
  } = useFilters(records);

  // Registros Filtrados
  const filteredRecords = useMemo(() => {
    return filterRecords(records, filters);
  }, [records, filters]);

  // Cálculos de KPIs
  const kpis = useMemo(() => {
    return calculateKpis(filteredRecords);
  }, [filteredRecords]);

  // Resumo de Docentes
  const docenteSummaries = useMemo(() => {
    return summarizeDocentes(filteredRecords);
  }, [filteredRecords]);

  // Histórico Mensal
  const historicalData = useMemo(() => {
    return getMonthlyHistoricalData(filteredRecords);
  }, [filteredRecords]);

  const handleFilterStatus = (status: string) => {
    setFilter('status', filters.status === status ? 'ALL' : status);
  };

  const handleFilterMes = (mes: string) => {
    setFilter('mes', filters.mes === mes ? 'ALL' : mes);
  };

  const handleFilterDocente = (docente: string) => {
    setFilter('docente', filters.docente === docente ? 'ALL' : docente);
  };

  return (
    <DashboardLayout
      currentTab={currentTab}
      onTabChange={setCurrentTab}
      lastUpdated={lastUpdated}
      refreshing={refreshing}
      onRefresh={refresh}
      theme={theme}
      onToggleTheme={toggleTheme}
      dataSource={dataSource}
      loading={loading}
      error={error}
      onRetry={reload}
      filters={filters}
      onFilterChange={setFilter}
      onClearFilters={clearFilters}
      isFiltered={isFiltered}
      availableAnos={availableAnos}
      availableMeses={availableMeses}
      availableDocentes={availableDocentes}
      totalFilteredCount={filteredRecords.length}
      totalOriginalCount={records.length}
      kpis={kpis}
      showFiltersAndKpis={true}
    >
      {currentTab === 'dashboard' && (
        <DashboardPage
          records={filteredRecords}
          kpis={kpis}
          historicalData={historicalData}
          docenteSummaries={docenteSummaries}
          onNavigateTab={setCurrentTab}
          onFilterStatus={handleFilterStatus}
          onFilterMes={handleFilterMes}
          currentStatusFilter={filters.status}
          currentMesFilter={filters.mes}
        />
      )}

      {currentTab === 'indicadores' && (
        <IndicatorsPage
          records={filteredRecords}
          kpis={kpis}
          docenteSummaries={docenteSummaries}
          historicalData={historicalData}
          onFilterDocente={handleFilterDocente}
          onFilterStatus={handleFilterStatus}
        />
      )}

      {currentTab === 'historico' && (
        <HistoricalPage
          historicalData={historicalData}
          onFilterMes={handleFilterMes}
          currentMesFilter={filters.mes}
        />
      )}

      {currentTab === 'registros' && (
        <RecordsPage
          records={filteredRecords}
          allRecordsCount={records.length}
        />
      )}
    </DashboardLayout>
  );
}
