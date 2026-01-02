import jsPDF from 'jspdf';

interface ExportOptions {
  filename?: string;
  title?: string;
  includeDate?: boolean;
}

// Export data to CSV format
export const exportToCSV = (
  data: Record<string, any>[],
  options: ExportOptions = {}
): void => {
  const {
    filename = 'export',
    title = 'Data Export',
    includeDate = true
  } = options;

  if (!data || data.length === 0) {
    console.warn('No data to export');
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Build CSV content
  const csvRows: string[] = [];
  
  // Add title and date if requested
  if (title) {
    csvRows.push(`"${title}"`);
  }
  if (includeDate) {
    csvRows.push(`"Generated: ${new Date().toLocaleString()}"`);
    csvRows.push(''); // Empty row for spacing
  }
  
  // Add headers
  csvRows.push(headers.map(h => `"${h}"`).join(','));
  
  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      
      // Handle different value types
      if (value === null || value === undefined) {
        return '""';
      }
      if (typeof value === 'object') {
        return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
      }
      if (typeof value === 'string') {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return `"${value}"`;
    });
    
    csvRows.push(values.join(','));
  }
  
  // Create and download file
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Export data to PDF format
export const exportToPDF = (
  data: Record<string, any> | Record<string, any>[],
  options: ExportOptions & {
    sections?: Array<{
      title: string;
      content: string | Record<string, any>;
    }>;
  } = {}
): void => {
  const {
    filename = 'export',
    title = 'Report',
    includeDate = true,
    sections = []
  } = options;

  const doc = new jsPDF();
  let yPosition = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);

  // Add title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(title, margin, yPosition);
  yPosition += 10;

  // Add date
  if (includeDate) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition);
    yPosition += 15;
  }

  // Add sections
  if (sections.length > 0) {
    for (const section of sections) {
      // Check if we need a new page
      if (yPosition > 260) {
        doc.addPage();
        yPosition = 20;
      }

      // Section title
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(section.title, margin, yPosition);
      yPosition += 8;

      // Section content
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');

      if (typeof section.content === 'string') {
        const lines = doc.splitTextToSize(section.content, contentWidth);
        doc.text(lines, margin, yPosition);
        yPosition += lines.length * 5 + 10;
      } else {
        // Object content as key-value pairs
        Object.entries(section.content).forEach(([key, value]) => {
          if (yPosition > 260) {
            doc.addPage();
            yPosition = 20;
          }
          
          const displayValue = typeof value === 'object' 
            ? JSON.stringify(value) 
            : String(value);
          
          doc.setFont('helvetica', 'bold');
          doc.text(`${key}:`, margin, yPosition);
          doc.setFont('helvetica', 'normal');
          
          const valueLines = doc.splitTextToSize(displayValue, contentWidth - 50);
          doc.text(valueLines, margin + 50, yPosition);
          yPosition += Math.max(valueLines.length * 5, 7);
        });
        yPosition += 10;
      }
    }
  }

  // If data is an array, add as table
  if (Array.isArray(data) && data.length > 0) {
    if (yPosition > 200) {
      doc.addPage();
      yPosition = 20;
    }

    const headers = Object.keys(data[0]);
    const colWidth = contentWidth / Math.min(headers.length, 5);

    // Table header
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    headers.slice(0, 5).forEach((header, i) => {
      doc.text(header.substring(0, 15), margin + (i * colWidth), yPosition);
    });
    yPosition += 6;

    // Draw header line
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 4;

    // Table rows
    doc.setFont('helvetica', 'normal');
    for (const row of data.slice(0, 50)) { // Limit to 50 rows
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }

      headers.slice(0, 5).forEach((header, i) => {
        const value = row[header];
        const displayValue = typeof value === 'object' 
          ? JSON.stringify(value).substring(0, 20)
          : String(value || '').substring(0, 20);
        doc.text(displayValue, margin + (i * colWidth), yPosition);
      });
      yPosition += 5;
    }

    if (data.length > 50) {
      yPosition += 5;
      doc.setFont('helvetica', 'italic');
      doc.text(`... and ${data.length - 50} more rows`, margin, yPosition);
    }
  }

  // Save PDF
  doc.save(`${filename}.pdf`);
};

// Export ROI calculation to PDF
export const exportROIToPDF = (
  roiData: {
    companyName?: string;
    annualSalary: number;
    positionsPerYear: number;
    currentCostPerHire: number;
    aiCostPerHire: number;
    timeSavedPerHire: number;
    annualSavings: number;
    roiPercentage: number;
  },
  options: ExportOptions = {}
): void => {
  const {
    filename = 'roi-calculation',
    title = 'ROI Analysis Report'
  } = options;

  exportToPDF({}, {
    filename,
    title,
    includeDate: true,
    sections: [
      {
        title: 'Executive Summary',
        content: `This report presents the return on investment analysis for implementing Apply AI's recruiting solution${roiData.companyName ? ` for ${roiData.companyName}` : ''}. Based on the provided inputs, the projected annual savings are $${roiData.annualSavings.toLocaleString()} with an ROI of ${roiData.roiPercentage.toFixed(1)}%.`
      },
      {
        title: 'Input Parameters',
        content: {
          'Average Annual Salary': `$${roiData.annualSalary.toLocaleString()}`,
          'Positions Per Year': roiData.positionsPerYear.toString(),
          'Current Cost Per Hire': `$${roiData.currentCostPerHire.toLocaleString()}`,
          'AI-Assisted Cost Per Hire': `$${roiData.aiCostPerHire.toLocaleString()}`,
          'Time Saved Per Hire': `${roiData.timeSavedPerHire} hours`
        }
      },
      {
        title: 'Results',
        content: {
          'Annual Savings': `$${roiData.annualSavings.toLocaleString()}`,
          'ROI Percentage': `${roiData.roiPercentage.toFixed(1)}%`,
          'Cost Per Hire Reduction': `$${(roiData.currentCostPerHire - roiData.aiCostPerHire).toLocaleString()}`,
          'Total Time Saved': `${roiData.timeSavedPerHire * roiData.positionsPerYear} hours/year`
        }
      },
      {
        title: 'Methodology',
        content: 'This analysis compares traditional recruiting costs against AI-assisted recruiting using Apply AI. Savings are calculated based on reduced time-to-hire, decreased manual screening effort, and improved candidate quality leading to lower turnover.'
      }
    ]
  });
};
