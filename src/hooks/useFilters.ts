import { useMemo, useState } from 'react';
import { DocumentRecord, FilterState } from '../types';
import { MONTH_ORDER, normalizeMonth } from '../utils/dateHelpers';

export const INITIAL_FILTERS: FilterState = {
  ano: 'ALL',
  mes: 'ALL',
  docente: 'ALL',
  status: 'ALL',
  searchQuery: ''
};

export function useFilters(records: DocumentRecord[]) {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Anos únicos disponíveis (ordenados decrescente)
  const availableAnos = useMemo(() => {
    const anos = Array.from(new Set(records.map(r => r.ano))).filter(Boolean);
    return anos.sort((a, b) => b - a);
  }, [records]);

  // Meses únicos disponíveis (ordenados cronologicamente pelo calendário)
  const availableMeses = useMemo(() => {
    const meses = Array.from(new Set(records.map(r => r.mesNormalized))).filter(Boolean);
    return meses.sort((a, b) => (MONTH_ORDER[a] || 99) - (MONTH_ORDER[b] || 99));
  }, [records]);

  // Docentes únicos disponíveis (ordenados alfabeticamente)
  const availableDocentes = useMemo(() => {
    const docentes = Array.from(new Set(records.map(r => r.docente))).filter(Boolean);
    return docentes.sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
  }, [records]);

  const isFiltered = useMemo(() => {
    return (
      filters.ano !== 'ALL' ||
      filters.mes !== 'ALL' ||
      filters.docente !== 'ALL' ||
      filters.status !== 'ALL' ||
      filters.searchQuery.trim() !== ''
    );
  }, [filters]);

  const setFilter = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return {
    filters,
    setFilters,
    setFilter,
    clearFilters,
    isFiltered,
    availableAnos,
    availableMeses,
    availableDocentes
  };
}
