// electron/excelService.ts
import * as XLSX from 'xlsx';
import path from 'path';
import { AttendanceRecord, User, AttendanceStatus } from '../src/types';

export const exportToExcel = (records: AttendanceRecord[], user: User, date: string, directory: string): { filePath: string, fileName: string } => {
  if (!user) {
    throw new Error("User information is missing.");
  }

  const reportDate = new Date(date);
  const offset = reportDate.getTimezoneOffset() * 60000;
  const adjustedDate = new Date(reportDate.getTime() + offset);

  const formattedDate = adjustedDate.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
  const fileName = `ParteDiario-${user.departmentName.replace(/\s/g, '_')}-${formattedDate}.xlsx`;
  const filePath = path.join(directory, fileName);

  const dataToExport = records.map(record => {
    let justification = '';
    if (record.status === AttendanceStatus.ABSENT) {
      justification = record.reason;
    } else if (record.status === AttendanceStatus.VACATION && record.vacationStartDate && record.vacationEndDate) {
      const fromDate = new Date(record.vacationStartDate);
      const toDate = new Date(record.vacationEndDate);
      const from = fromDate.toLocaleDateString('es-AR', { timeZone: 'UTC' });
      const to = toDate.toLocaleDateString('es-AR', { timeZone: 'UTC' });
      justification = `Del ${from} al ${to}`;
    }

    return {
      'Empleado': record.employeeName,
      'Estado': record.status,
      'Justificación/Motivo': justification,
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Asistencias');

  const cols = [
    { wch: 35 },
    { wch: 15 },
    { wch: 40 },
  ];
  worksheet['!cols'] = cols;

  XLSX.writeFile(workbook, filePath);

  return { filePath, fileName };
};