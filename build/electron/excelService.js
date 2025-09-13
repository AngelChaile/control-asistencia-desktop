"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateExcelFile = void 0;
// electron/excelService.ts
const XLSX = __importStar(require("xlsx"));
const path_1 = __importDefault(require("path"));
const types_1 = require("../src/types");
const generateExcelFile = (records, user, date, directory) => {
    if (!user) {
        throw new Error("User information is missing.");
    }
    const reportDate = new Date(date);
    const offset = reportDate.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(reportDate.getTime() + offset);
    const formattedDate = adjustedDate.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    const fileName = `ParteDiario-${user.departmentName.replace(/\s/g, '_')}-${formattedDate}.xlsx`;
    const filePath = path_1.default.join(directory, fileName);
    const dataToExport = records.map(record => {
        let justification = '';
        if (record.status === types_1.AttendanceStatus.ABSENT) {
            justification = record.reason;
        }
        else if (record.status === types_1.AttendanceStatus.VACATION && record.vacationStartDate && record.vacationEndDate) {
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
exports.generateExcelFile = generateExcelFile;
