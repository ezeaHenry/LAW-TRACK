import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

/**
 * Export attendance data to Excel
 * @param {Array} data - Attendance records
 * @param {String} filename - Output filename
 * @returns {Promise<Buffer>} Excel file buffer
 */
export const exportToExcel = async (data, filename = 'attendance.xlsx') => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Attendance');

  // Define columns
  worksheet.columns = [
    { header: 'Matric Number', key: 'matricNumber', width: 20 },
    { header: 'Student Name', key: 'studentName', width: 30 },
    { header: 'Course Code', key: 'courseCode', width: 15 },
    { header: 'Course Title', key: 'courseTitle', width: 30 },
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Time', key: 'time', width: 15 },
    { header: 'Status', key: 'status', width: 12 },
  ];

  // Style header row
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' },
  };

  // Add data
  data.forEach((record) => {
    worksheet.addRow({
      matricNumber: record.studentId?.matricNumber || 'N/A',
      studentName: `${record.studentId?.firstName || ''} ${record.studentId?.lastName || ''}`,
      courseCode: record.courseId?.code || 'N/A',
      courseTitle: record.courseId?.title || 'N/A',
      date: new Date(record.scannedAt).toLocaleDateString(),
      time: new Date(record.scannedAt).toLocaleTimeString(),
      status: record.status,
    });
  });

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

/**
 * Export attendance data to PDF
 * @param {Array} data - Attendance records
 * @param {Object} options - PDF options
 * @returns {Promise<Buffer>} PDF file buffer
 */
export const exportToPDF = async (data, options = {}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Title
      doc.fontSize(20).font('Helvetica-Bold').text('Attendance Report', { align: 'center' });
      doc.moveDown();

      // Metadata
      doc.fontSize(10).font('Helvetica');
      if (options.courseCode) {
        doc.text(`Course: ${options.courseCode}`, { align: 'left' });
      }
      if (options.dateRange) {
        doc.text(`Date Range: ${options.dateRange}`, { align: 'left' });
      }
      doc.text(`Generated: ${new Date().toLocaleString()}`, { align: 'left' });
      doc.moveDown();

      // Table header
      const tableTop = doc.y;
      const tableLeft = 50;
      const colWidths = [80, 100, 60, 80, 60, 50];
      const headers = ['Matric No', 'Name', 'Course', 'Date', 'Time', 'Status'];

      doc.font('Helvetica-Bold').fontSize(9);
      headers.forEach((header, i) => {
        doc.text(header, tableLeft + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableTop, {
          width: colWidths[i],
        });
      });

      // Table data
      doc.font('Helvetica').fontSize(8);
      let y = tableTop + 20;

      data.forEach((record) => {
        const rowData = [
          record.studentId?.matricNumber || 'N/A',
          `${record.studentId?.firstName || ''} ${record.studentId?.lastName || ''}`.substring(0, 15),
          record.courseId?.code || 'N/A',
          new Date(record.scannedAt).toLocaleDateString(),
          new Date(record.scannedAt).toLocaleTimeString(),
          record.status,
        ];

        rowData.forEach((cell, i) => {
          doc.text(cell, tableLeft + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y, {
            width: colWidths[i],
          });
        });

        y += 20;

        // New page if needed
        if (y > doc.page.height - 50) {
          doc.addPage();
          y = 50;
        }
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};
