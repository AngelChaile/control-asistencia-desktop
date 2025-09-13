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
// electron/main.ts
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const db = __importStar(require("./database"));
const emailService_1 = require("./emailService");
const excelService_1 = require("./excelService");
// Asegura que la base de datos se inicialice al arrancar
db.initDB();
function createWindow() {
    const win = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (process.env.NODE_ENV === 'development') {
        win.loadURL('http://localhost:5173'); // URL del servidor de desarrollo de Vite
        win.webContents.openDevTools();
    }
    else {
        win.loadFile(path_1.default.join(__dirname, '../index.html')); // Ruta al build de producción de React
    }
}
electron_1.app.whenReady().then(createWindow);
electron_1.app.on('window-all-closed', () => {
    // FIX: Cast `process` to `any` to work around a TypeScript type definition issue.
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (electron_1.BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
// --- Manejadores de API para la comunicación con el Frontend ---
// Base de Datos
electron_1.ipcMain.handle('db:registerUser', (_, data) => db.registerUser(data));
electron_1.ipcMain.handle('db:getUserByLegajoAndPassword', (_, legajo, password) => db.getUserByLegajoAndPassword(legajo, password));
electron_1.ipcMain.handle('db:getUserById', (_, id) => db.getUserById(id));
electron_1.ipcMain.handle('db:changeUserPassword', (_, userId, oldPass, newPass) => db.changeUserPassword(userId, oldPass, newPass));
electron_1.ipcMain.handle('db:validateUserForPasswordReset', (_, legajo, email) => db.validateUserForPasswordReset(legajo, email));
electron_1.ipcMain.handle('db:resetPasswordForUser', (_, legajo, newPassword) => db.resetPasswordForUser(legajo, newPassword));
electron_1.ipcMain.handle('db:getEmployeesForUser', (_, userId) => db.getEmployeesForUser(userId));
electron_1.ipcMain.handle('db:addEmployee', (_, userId, data) => db.addEmployee(userId, data));
electron_1.ipcMain.handle('db:updateEmployee', (_, employee) => db.updateEmployee(employee));
electron_1.ipcMain.handle('db:deleteEmployee', (_, employeeId) => db.deleteEmployee(employeeId));
electron_1.ipcMain.handle('db:saveDailyReport', (_, userId, date, records) => db.saveDailyReport(userId, date, records));
electron_1.ipcMain.handle('db:getAttendanceHistory', (_, userId) => db.getAttendanceHistory(userId));
electron_1.ipcMain.handle('db:getReportByDate', (_, userId, date) => db.getReportByDate(userId, date));
electron_1.ipcMain.handle('db:resetDatabase', () => db.resetDatabase());
// Correo y Excel
electron_1.ipcMain.handle('app:send-report', async (_, { records, user, date }) => {
    try {
        const tempDir = electron_1.app.getPath('temp');
        const { filePath, fileName } = (0, excelService_1.generateExcelFile)(records, user, date, tempDir);
        await (0, emailService_1.sendReportByEmail)(user, filePath, fileName, date);
        return { success: true, message: 'Correo enviado con éxito.' };
    }
    catch (error) {
        console.error('Error sending report:', error);
        const message = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
        return { success: false, message: `Error al enviar el correo: ${message}` };
    }
});
