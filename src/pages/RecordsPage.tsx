import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Download,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Calendar,
  Layers
} from 'lucide-react';
import { DocumentRecord } from '../types';
import { exportRecordsToCSV } from '../utils/exportHelpers';

interface RecordsPageProps {
  records: DocumentRecord[];
  allRecordsCount: number;
}

type SortField = 'docente' | 'mes' | 'ano' | 'edocs' | 'status';
type SortOrder = 'asc' | 'desc';

export const RecordsPage: React.FC<RecordsPageProps> = ({
  records,
  allRecordsCount
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<SortField>('docente');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filtragem
  const filteredRecords = useMemo(() => {
    let list = records.filter(item => {
      // Filtro status da página
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'NO_PRAZO' && item.status !== 'NO_PRAZO') return false;
        if (statusFilter === 'FORA_DO_PRAZO' && item.status !== 'FORA_DO_PRAZO') return false;
        if (statusFilter === 'PENDENTE' && item.status !== 'PENDENTE') return false;
      }

      // Busca textual
      if (searchTerm.trim() !== '') {
        const q = searchTerm.toLowerCase();
        const mDocente = item.docente.toLowerCase().includes(q);
        const mEdocs = item.edocs.toLowerCase().includes(q);
        const mMes = item.mes.toLowerCase().includes(q);
        const mAno = String(item.ano).includes(q);
        if (!mDocente && !mEdocs && !mMes && !mAno) return false;
      }

      return true;
    });

    // Ordenação
    list.sort((a, b) => {
      let res = 0;
      if (sortField === 'docente') res = a.docente.localeCompare(b.docente, 'pt-BR');
      else if (sortField === 'mes') res = a.mes.localeCompare(b.mes, 'pt-BR');
      else if (sortField === 'ano') res = a.ano - b.ano;
      else if (sortField === 'edocs') res = a.edocs.localeCompare(b.edocs);
      else if (sortField === 'status') res = a.status.localeCompare(b.status);

      return sortOrder === 'asc' ? res : -res;
    });

    return list;
  }, [records, statusFilter, searchTerm, sortField, sortOrder]);

  // Paginação
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Controles Superiores: Busca, Filtro Rápido e Exportação */}
      <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Controle Individual de Registros
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Auditoria de relatórios e protocolos do sistema E-Docs Estadual
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Busca Textual */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar servidor, protocolo..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 w-full sm:w-60 transition"
            />
          </div>

          {/* Filtro Rápido de Status */}
          <select
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-xl px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 cursor-pointer font-semibold"
          >
            <option value="ALL">Todos os status</option>
            <option value="NO_PRAZO">No Prazo</option>
            <option value="FORA_DO_PRAZO">Fora do Prazo</option>
            <option value="PENDENTE">Pendente</option>
          </select>

          {/* Exportar CSV */}
          <button
            onClick={() => exportRecordsToCSV(filteredRecords)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-95"
            title="Exportar dados filtrados para formato CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Tabela de Registros com Alta Densidade */}
      <div className="bg-white dark:bg-[#111319] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/95 dark:bg-[#161922]/95 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider font-mono">
              <tr>
                <th
                  className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  onClick={() => handleSort('docente')}
                >
                  <div className="flex items-center gap-1">
                    <span>Servidor</span>
                    {sortField === 'docente' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-white w-32"
                  onClick={() => handleSort('mes')}
                >
                  <div className="flex items-center gap-1">
                    <span>Mês</span>
                    {sortField === 'mes' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-white w-24"
                  onClick={() => handleSort('ano')}
                >
                  <div className="flex items-center gap-1">
                    <span>Ano</span>
                    {sortField === 'ano' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-white w-64"
                  onClick={() => handleSort('edocs')}
                >
                  <div className="flex items-center gap-1">
                    <span>Registro E-Docs</span>
                    {sortField === 'edocs' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  className="p-3.5 text-center cursor-pointer hover:text-slate-900 dark:hover:text-white w-36"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Status</span>
                    {sortField === 'status' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 text-xs">
                    Nenhum registro encontrado para a pesquisa.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map(item => {
                  const statusBadge = {
                    NO_PRAZO: {
                      text: 'No Prazo',
                      class: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    },
                    FORA_DO_PRAZO: {
                      text: 'Fora do Prazo',
                      class: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                    },
                    PENDENTE: {
                      text: 'Pendente',
                      class: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                    }
                  }[item.status];

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        {item.docente}
                      </td>
                      <td className="p-3.5 font-mono text-slate-600 dark:text-slate-300">
                        {item.mes}
                      </td>
                      <td className="p-3.5 font-mono text-slate-600 dark:text-slate-300">
                        {item.ano}
                      </td>
                      <td className="p-3.5 font-mono">
                        {item.edocs ? (
                          <div className="flex items-center gap-2 group">
                            <span className="text-indigo-600 dark:text-indigo-400 font-semibold truncate max-w-xs">
                              {item.edocs}
                            </span>
                            <button
                              onClick={() => copyToClipboard(item.edocs, item.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 dark:hover:bg-white/[0.08] rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                              title="Copiar número do protocolo E-Docs"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600 italic font-sans">
                            Não informado
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase font-mono border ${statusBadge.class}`}>
                          {statusBadge.text}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Rodapé e Paginação */}
        <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              Exibindo <strong>{paginatedRecords.length}</strong> de <strong>{filteredRecords.length}</strong> registros
              {filteredRecords.length < allRecordsCount && ` (filtrado de ${allRecordsCount} totais)`}
            </span>

            <div className="flex items-center gap-1.5 ml-2">
              <span>Por página:</span>
              <select
                value={pageSize}
                onChange={e => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-lg px-2 py-1 text-xs outline-none cursor-pointer"
              >
                <option value="15">15</option>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px]">
              Página {currentPage} de {totalPages}
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
