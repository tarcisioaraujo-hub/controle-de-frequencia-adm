import { useCallback, useEffect, useState } from 'react';
import { getDashboardData } from '../services/api';
import { DocumentRecord } from '../types';

export function useDashboardData() {
  const [records, setRecords] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [dataSource, setDataSource] = useState<string>('');

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await getDashboardData();
      if (response.success) {
        setRecords(response.records);
        setLastUpdated(response.lastUpdated || new Date());
        setDataSource(response.source || 'Online');
      } else {
        setError(response.error || 'Falha ao carregar dados do relatório.');
      }
    } catch (err: any) {
      setError(err.message || 'Erro inesperado ao consultar o servidor.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refresh = useCallback(() => {
    loadData(true);
  }, [loadData]);

  return {
    records,
    loading,
    refreshing,
    error,
    lastUpdated,
    dataSource,
    refresh,
    reload: () => loadData(false)
  };
}
