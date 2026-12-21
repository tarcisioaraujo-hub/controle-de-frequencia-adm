import { DocumentRecord } from '../types';

export function exportRecordsToCSV(records: DocumentRecord[], filename = 'relatorio_frequencia_fames.csv') {
  if (!records || records.length === 0) {
    alert('Nenhum registro selecionado para exportação.');
    return;
  }

  const headers = ['ANO', 'MES', 'SERVIDOR', 'REGISTRO_EDOCS', 'ENTREGUE_NO_PRAZO', 'ENTREGUE', 'PENDENTE', 'STATUS_SISTEMA'];
  
  const rows = records.map(r => [
    r.ano,
    `"${r.mes.replace(/"/g, '""')}"`,
    `"${r.docente.replace(/"/g, '""')}"`,
    `"${(r.edocs || '').replace(/"/g, '""')}"`,
    r.entregueNoPrazo,
    r.entregue,
    r.pendentes,
    `"${r.status}"`
  ]);

  const csvContent = '\uFEFF' + [
    headers.join(';'),
    ...rows.map(row => row.join(';'))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
