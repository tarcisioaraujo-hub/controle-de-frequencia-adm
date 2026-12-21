import React, { useState, useMemo } from 'react';
import { DocumentRecord } from '../types';
import {
  ClipboardList,
  Search,
  Download,
  Copy,
  Check,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { MONTH_ORDER } from '../services/sheetService';

interface RecordsViewProps {
  records: DocumentRecord[];
}

type SortField = 'mes' | 'ano' | 'docente' | 'edocs' | 'status';

export const RecordsView: React.FC<RecordsViewProps> = ({ records }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'NO_PRAZO' | 'FORA_DO_PRAZO' | 'PENDENTE'>('ALL');
  const [sortField, setSortField] = useState<SortField>('docente');
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filtragem e busca
  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (search.trim() !== '') {
        const q = search.toLowerCase();
        const matchDoc = r.docente.toLowerCase().includes(q);
        const matchEdocs = r.edocs.toLowerCase().includes(q);
        const matchMes = r.mes.toLowerCase().includes(q);
        const matchAno = String(r.ano).includes(q);
        if (!matchDoc && !matchEdocs && !matchMes && !matchAno) return false;
      }
      return true;
    });
  }, [records, statusFilter, search]);

  // Ordenação conforme as opções: Servidor, Mês, Ano, E-Docs, Status
  const sortedRecords = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let res = 0;
      switch (sortField) {
        case 'docente':
          res = a.docente.localeCompare(b.docente, 'pt-BR');
          break;
        case 'mes': {
          const mA = MONTH_ORDER[a.mesNormalized] || 99;
          const mB = MONTH_ORDER[b.mesNormalized] || 99;
          res = mA - mB;
          break;
        }
        case 'ano':
          res = a.ano - b.ano;
          break;
        case 'edocs':
          res = a.edocs.localeCompare(b.edocs);
          break;
        case 'status':
          res = a.status.localeCompare(b.status);
          break;
      }
      return sortAsc ? res : -res;
    });
  }, [filtered, sortField, sortAsc]);

  // Paginação
  const totalPages = Math.ceil(sortedRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === 'docente' || field === 'mes');
    }
    setCurrentPage(1);
  };

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Exportar para CSV
  const exportToCSV = () => {
    if (sortedRecords.length === 0) return;
    const headers = ['ANO', 'MES', 'SERVIDOR', 'E-DOCS', 'STATUS'];
    const rows = sortedRecords.map((r) => [
      r.ano,
      `"${r.mes}"`,
      `"${r.docente}"`,
      `"${r.edocs}"`,
      `"${r.status}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Controle_Registros_EDocs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* CABEÇALHO E FERRAMENTAS DO CONTROLE DE REGISTROS */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Controle de Registros E-Docs
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tabela individual por servidor, mês, ano, registro E-Docs e status
            </p>
          </div>

          {/* BOTÕES DE AÇÃO: EXPORTAR CSV E BUSCA */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar por servidor, E-Docs ou mês..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 w-full"
              />
            </div>

            <button
              onClick={exportToCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* BARRA DE ORDENAÇÃO RÁPIDA */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            Ordenar por:
          </span>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'docente', label: 'Servidor' },
                { id: 'mes', label: 'Mês' },
                { id: 'ano', label: 'Ano' },
                { id: 'edocs', label: 'E-Docs' },
                { id: 'status', label: 'Status' }
              ] as const
            ).map((item) => {
              const isActive = sortField === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSort(item.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (sortAsc ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                </button>
              );
            })}
          </div>

          {/* FILTRO RÁPIDO DE STATUS */}
          <div className="ml-auto flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
            {(
              [
                { id: 'ALL', label: 'Todos' },
                { id: 'NO_PRAZO', label: 'No Prazo' },
                { id: 'FORA_DO_PRAZO', label: 'Fora do Prazo' },
                { id: 'PENDENTE', label: 'Pendentes' }
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                onClick={() => {
                  setStatusFilter(st.id);
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* TABELA PRINCIPAL DE CONTROLE DE REGISTROS (SERVIDOR, MÊS, ANO, REGISTRO E-DOCS, STATUS) */}
        <div className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur text-slate-600 dark:text-slate-300 font-semibold uppercase text-[10px] tracking-wider sticky top-0 z-10">
              <tr>
                <th
                  className="p-3.5 cursor-pointer hover:text-blue-600 select-none"
                  onClick={() => handleSort('docente')}
                >
                  <div className="flex items-center gap-1">
                    <span>Servidor</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="p-3.5 cursor-pointer hover:text-blue-600 select-none w-28"
                  onClick={() => handleSort('mes')}
                >
                  <div className="flex items-center gap-1">
                    <span>Mês</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="p-3.5 cursor-pointer hover:text-blue-600 select-none w-24"
                  onClick={() => handleSort('ano')}
                >
                  <div className="flex items-center gap-1">
                    <span>Ano</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="p-3.5 cursor-pointer hover:text-blue-600 select-none w-56"
                  onClick={() => handleSort('edocs')}
                >
                  <div className="flex items-center gap-1">
                    <span>Registro E-Docs</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="p-3.5 text-center cursor-pointer hover:text-blue-600 select-none w-36"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500 dark:text-slate-400">
                    Nenhum registro encontrado correspondente aos critérios.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    {/* 1. Nome do Servidor */}
                    <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      {r.docente}
                    </td>

                    {/* 2. Mês */}
                    <td className="p-3.5 text-slate-600 dark:text-slate-400 font-medium">
                      {r.mes}
                    </td>

                    {/* 3. Ano */}
                    <td className="p-3.5 font-mono text-slate-600 dark:text-slate-400">
                      {r.ano}
                    </td>

                    {/* 4. Registro E-Docs */}
                    <td className="p-3.5">
                      {r.edocs ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800 text-[11px]">
                            {r.edocs}
                          </span>
                          <button
                            onClick={() => copyToClipboard(r.edocs, r.id)}
                            title="Copiar número de protocolo E-Docs"
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {copiedId === r.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Não protocolado</span>
                      )}
                    </td>

                    {/* 5. Status Badge */}
                    <td className="p-3.5 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold ${
                          r.status === 'NO_PRAZO'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : r.status === 'FORA_DO_PRAZO'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        {r.status === 'NO_PRAZO'
                          ? 'NO PRAZO'
                          : r.status === 'FORA_DO_PRAZO'
                          ? 'FORA DO PRAZO'
                          : 'PENDENTE'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINAÇÃO E TOTAIS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 pt-2">
          <div>
            Exibindo <strong>{(currentPage - 1) * pageSize + 1}</strong> a{' '}
            <strong>{Math.min(currentPage * pageSize, sortedRecords.length)}</strong> de{' '}
            <strong>{sortedRecords.length}</strong> registros
          </div>

          <div className="flex items-center gap-2 self-center sm:self-auto">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs"
            >
              <option value={15}>15 por página</option>
              <option value={25}>25 por página</option>
              <option value={50}>50 por página</option>
              <option value={100}>100 por página</option>
            </select>

            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
              >
                Anterior
              </button>
              
              <span className="px-2 font-mono">
                {currentPage} / {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
              >
                Próxima
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
