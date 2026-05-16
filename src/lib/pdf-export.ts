import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SimulationResult, SimulateTradeDto } from '@/services/simulator.service';
import { formatCurrency, formatDate } from './utils';

export function exportSimulatorHistoryToPDF(records: any[]) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.text('Historial de Simulaciones ColTrade', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text(`Generado el: ${formatDate(new Date().toISOString())}`, 14, 30);

  // Table
  const tableData = records.map(r => [
    r.productName || 'N/A',
    r.direction === 'IMPORT' ? 'Importación' : 'Exportación',
    r.incoterm,
    `${r.originCountry} a ${r.destCountry}`,
    formatCurrency(r.fobValue, 'USD'),
    formatCurrency(r.totalLanded, 'USD'),
    formatDate(r.createdAt)
  ]);

  autoTable(doc, {
    startY: 40,
    head: [['Producto', 'Tipo', 'Incoterm', 'Ruta', 'FOB', 'Total Landed', 'Fecha']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241] }, // Indigo 500
    styles: { fontSize: 8, cellPadding: 3 },
  });

  doc.save('historial-simulaciones-coltrade.pdf');
}

export function exportComparisonToPDF(results: SimulationResult[]) {
  if (!results || results.length === 0) return;

  const doc = new jsPDF('landscape');
  
  doc.setFontSize(18);
  doc.text('Análisis Comparativo de Escenarios - ColTrade', 14, 22);
  
  const headers = ['Concepto', ...results.map((r, i) => r.inputs.productName || `Escenario ${i + 1}`)];
  
  const getRow = (label: string, key: keyof SimulationResult['breakdown'] | 'direction') => {
    return [
      label,
      ...results.map(r => {
        if (key === 'direction') return r.direction === 'IMPORT' ? 'Importación' : 'Exportación';
        const val = r.breakdown[key] as number;
        return formatCurrency(val || 0, 'USD');
      })
    ];
  };

  const body = [
    getRow('Tipo', 'direction'),
    getRow('Valor FOB', 'fobValue'),
    getRow('Flete', 'freight'),
    getRow('Seguro', 'insurance'),
    getRow('Valor CIF', 'cifValue'),
    getRow('Total Impuestos', 'totalTaxes'),
    getRow('Total Logística', 'totalLogistics'),
    getRow('COSTO TOTAL EN DESTINO', 'totalLanded'),
  ];

  autoTable(doc, {
    startY: 35,
    head: [headers],
    body: body,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241] },
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: [71, 85, 105] }
    }
  });

  doc.save('comparativo-escenarios-coltrade.pdf');
}
