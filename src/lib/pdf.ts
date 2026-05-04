import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { db } from './db';

export const generatePdf = (title: string, columns: string[], data: any[][], filename: string) => {
  const doc = new jsPDF();
  const settings = db.getSettings();

  // Header with Logo Branding
  const branding = settings.companyName || 'INK & PRINT BY DENISE';
  
  doc.setFont('helvetica', 'bolditalic');
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.setFontSize(20);
  doc.text(branding, 15, 20);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('Soluzioni Professionali di Stampa e Gestione', 15, 26);

  // Document Title
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text(title, 15, 35);

  // Divider
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.line(15, 40, 195, 40);

  // Table
  autoTable(doc, {
    startY: 45,
    head: [columns],
    body: data,
    theme: 'striped',
    headStyles: { 
      fillColor: [79, 70, 229], 
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [71, 85, 105] // slate-600
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252] // slate-50
    },
    styles: {
      overflow: 'linebreak',
      cellPadding: 4
    }
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Generato il ${new Date().toLocaleString('it-IT')} | Pagina ${i} di ${pageCount}`,
      15,
      doc.internal.pageSize.height - 10
    );
  }

  doc.save(`${filename}.pdf`);
};
