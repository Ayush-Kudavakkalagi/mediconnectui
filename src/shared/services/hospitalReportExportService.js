import { downloadTextFile } from '../utils/formatters.js';
import { getTodayIsoDate } from './hospitalDoctorService.js';
import { isHospitalAuthenticated } from '../utils/auth.js';

const sanitizeFilenamePart = (val = '') =>
  String(val)
    .trim()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '') || 'Hospital_Report';

const escapeCsv = (val) => {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const escapeXml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toPdfSafeAscii = (str = '') =>
  String(str)
    .replace(/₹/g, 'INR ')
    .replace(/–|—/g, '-')
    .replace(/·/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ');

const escapePdfText = (str = '') =>
  toPdfSafeAscii(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

export const assertAuthorizedReportExport = () => {
  if (!isHospitalAuthenticated()) {
    throw new Error('Unauthorized export request. Please sign in as a hospital administrator.');
  }
};

export const maskSensitiveValue = (val = '') => {
  const str = String(val || '').trim();
  if (!str) return '—';
  if (str.length <= 4) return '****';
  return `${str.slice(0, 3)}****${str.slice(-2)}`;
};

export const buildReportFilename = (reportTitle, ext = 'csv') => {
  const safeTitle = sanitizeFilenamePart(reportTitle);
  return `MediConnect_${safeTitle}_${getTodayIsoDate()}.${ext}`;
};

export const exportReportAsCsv = (reportPayload) => {
  assertAuthorizedReportExport();
  if (!reportPayload || !Array.isArray(reportPayload.rows)) {
    throw new Error('Cannot export CSV: report dataset is missing.');
  }
  if (reportPayload.unavailable) {
    throw new Error(reportPayload.unavailableReason || 'Source data unavailable for this report.');
  }

  const metaLines = [
    ['Hospital', reportPayload.hospitalName || 'MediConnect Hospital'],
    ['Report Title', reportPayload.title],
    ['Category', reportPayload.category],
    ['Date Range', reportPayload.dateRangeLabel],
    ['Applied Filters', reportPayload.appliedFiltersSummary || 'None'],
    ['Generated On', reportPayload.generatedAtLabel],
    [],
  ].map((pair) => pair.map(escapeCsv).join(','));

  const headersLine = reportPayload.columns.map((c) => escapeCsv(c.label)).join(',');
  const dataLines = reportPayload.rows.map((row) =>
    reportPayload.columns.map((col) => escapeCsv(row[col.key] ?? '—')).join(',')
  );

  const csv = [...metaLines, headersLine, ...dataLines].join('\n');
  const filename = buildReportFilename(reportPayload.title, 'csv');
  downloadTextFile(filename, csv, 'text/csv;charset=utf-8;');
  return filename;
};

export const exportReportAsExcelSpreadsheet = (reportPayload) => {
  assertAuthorizedReportExport();
  if (!reportPayload || !Array.isArray(reportPayload.rows)) {
    throw new Error('Cannot export spreadsheet: report dataset is missing.');
  }
  if (reportPayload.unavailable) {
    throw new Error(reportPayload.unavailableReason || 'Source data unavailable for this report.');
  }

  const summaryRowsXml = (reportPayload.summaryMetrics || [])
    .map(
      (m) => `
      <Row>
        <Cell><Data ss:Type="String">${escapeXml(m.label)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.value)}</Data></Cell>
      </Row>`
    )
    .join('');

  const headerCellsXml = reportPayload.columns
    .map((c) => `<Cell><Data ss:Type="String">${escapeXml(c.label)}</Data></Cell>`)
    .join('');

  const bodyRowsXml = reportPayload.rows
    .map((row) => {
      const cells = reportPayload.columns
        .map((c) => {
          const raw = row[c.key] ?? '—';
          const isNumeric = typeof raw === 'number' && !Number.isNaN(raw);
          return `<Cell><Data ss:Type="${isNumeric ? 'Number' : 'String'}">${escapeXml(
            raw
          )}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Summary">
  <Table>
   <Row><Cell><Data ss:Type="String">MediConnect Hospital Analytics Report</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Hospital</Data></Cell><Cell><Data ss:Type="String">${escapeXml(reportPayload.hospitalName || 'MediConnect Hospital')}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Report Title</Data></Cell><Cell><Data ss:Type="String">${escapeXml(reportPayload.title)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Date Range</Data></Cell><Cell><Data ss:Type="String">${escapeXml(reportPayload.dateRangeLabel)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Applied Filters</Data></Cell><Cell><Data ss:Type="String">${escapeXml(reportPayload.appliedFiltersSummary || 'None')}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Generated On</Data></Cell><Cell><Data ss:Type="String">${escapeXml(reportPayload.generatedAtLabel)}</Data></Cell></Row>
   <Row></Row>
   ${summaryRowsXml}
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Report Data">
  <Table>
   <Row>${headerCellsXml}</Row>
   ${bodyRowsXml}
  </Table>
 </Worksheet>
</Workbook>`;

  const filename = buildReportFilename(reportPayload.title, 'xls');
  downloadTextFile(filename, xml, 'application/vnd.ms-excel;charset=utf-8;');
  return filename;
};

// Pure-JS binary PDF 1.4 builder with exact byte-offset xref table
export const exportReportAsPdf = (reportPayload) => {
  assertAuthorizedReportExport();
  if (!reportPayload || !Array.isArray(reportPayload.rows)) {
    throw new Error('Cannot generate PDF: report dataset is missing.');
  }
  if (reportPayload.unavailable) {
    throw new Error(reportPayload.unavailableReason || 'Source data unavailable for this report.');
  }

  const lines = [];
  lines.push({ text: 'MEDICONNECT HOSPITAL PORTAL - ANALYTICS REPORT', size: 15, bold: true });
  lines.push({
    text: `${reportPayload.hospitalName || 'MediConnect Hospital'} | Category: ${reportPayload.category}`,
    size: 10,
    bold: false,
  });
  lines.push({ text: `Report: ${reportPayload.title}`, size: 12, bold: true });
  lines.push({
    text: `Period: ${reportPayload.dateRangeLabel} | Filters: ${reportPayload.appliedFiltersSummary || 'None'}`,
    size: 9,
    bold: false,
  });
  lines.push({ text: `Generated: ${reportPayload.generatedAtLabel}`, size: 9, bold: false });
  lines.push({ text: '------------------------------------------------------------------------------------', size: 9, bold: false });

  if (reportPayload.summaryMetrics?.length > 0) {
    lines.push({ text: 'SUMMARY METRICS', size: 10, bold: true });
    reportPayload.summaryMetrics.forEach((m) => {
      lines.push({ text: `  * ${m.label}: ${m.value}`, size: 9, bold: false });
    });
    lines.push({ text: '------------------------------------------------------------------------------------', size: 9, bold: false });
  }

  lines.push({
    text: reportPayload.columns.map((c) => c.label).join('  |  ').slice(0, 108),
    size: 9,
    bold: true,
  });

  if (reportPayload.rows.length === 0) {
    lines.push({ text: 'No matching records found for the selected filters.', size: 9, bold: false });
  } else {
    reportPayload.rows.forEach((row, index) => {
      const rowText = `${index + 1}. ` + reportPayload.columns.map((c) => row[c.key] ?? '-').join(' | ');
      lines.push({ text: rowText.slice(0, 108), size: 8.5, bold: false });
    });
  }

  // Paginate lines (~46 lines per A4 page)
  const linesPerPage = 44;
  const pageChunks = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pageChunks.push(lines.slice(i, i + linesPerPage));
  }
  if (pageChunks.length === 0) pageChunks.push([]);

  const encoder = new TextEncoder();
  const objects = [];
  // 1: Catalog, 2: Pages, 3: Helvetica Regular, 4: Helvetica Bold
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(''); // placeholder for Pages object
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  const pageObjNums = [];
  let nextObjNum = 5;

  pageChunks.forEach((chunk, pIdx) => {
    const contentObjNum = nextObjNum;
    const pageObjNum = nextObjNum + 1;
    nextObjNum += 2;
    pageObjNums.push(pageObjNum);

    let stream = 'BT\n';
    let y = 795;
    chunk.forEach((ln) => {
      const fontRef = ln.bold ? '/F2' : '/F1';
      stream += `${fontRef} ${ln.size} Tf\n1 0 0 1 40 ${y} Tm\n(${escapePdfText(ln.text)}) Tj\n`;
      y -= 16;
    });
    stream += `/F1 8 Tf\n1 0 0 1 40 28 Tm\n(Confidential - MediConnect Admin Session | Page ${
      pIdx + 1
    } of ${pageChunks.length}) Tj\nET\n`;

    const streamBytes = encoder.encode(stream);
    objects.push(
      `${contentObjNum} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${stream}endstream\nendobj\n`
    );
    objects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjNum} 0 R >>\nendobj\n`
    );
  });

  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums
    .map((n) => `${n} 0 R`)
    .join(' ')}] /Count ${pageObjNums.length} >>\nendobj\n`;

  const header = '%PDF-1.4\n';
  const chunks = [encoder.encode(header)];
  let offset = encoder.encode(header).length;
  const offsets = [0];

  objects.forEach((objStr) => {
    offsets.push(offset);
    const bytes = encoder.encode(objStr);
    chunks.push(bytes);
    offset += bytes.length;
  });

  const xrefStart = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  chunks.push(encoder.encode(xref));

  const blob = new Blob(chunks, { type: 'application/pdf' });
  const filename = buildReportFilename(reportPayload.title, 'pdf');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
};
