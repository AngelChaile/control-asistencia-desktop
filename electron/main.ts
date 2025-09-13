// electron/main.ts
import { app, BrowserWindow, ipcMain, IpcMainInvokeEvent } from 'electron';
import path from 'path';
import * as db from './database';
import { sendReportByEmail } from './emailService';
import { exportToExcel } from './excelService';
import { User, Employee, AttendanceRecord } from '../src/types';

// Asegura que la base de datos se inicialice al arrancar
db.initDB();

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173'); // URL del servidor de desarrollo de Vite
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../index.html')); // Ruta al build de producción de React
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  // FIX: Cast `process` to `any` to work around a TypeScript type definition issue.
  if ((process as any).platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// --- Manejadores de API para la comunicación con el Frontend ---

// Base de Datos
ipcMain.handle('db:registerUser', (_: IpcMainInvokeEvent, data: Omit<User, 'id'>) => db.registerUser(data));
ipcMain.handle('db:getUserByLegajoAndPassword', (_: IpcMainInvokeEvent, legajo: string, password: string) => db.getUserByLegajoAndPassword(legajo, password));
ipcMain.handle('db:getUserById', (_: IpcMainInvokeEvent, id: number) => db.getUserById(id));
ipcMain.handle('db:changeUserPassword', (_: IpcMainInvokeEvent, userId: number, oldPass: string, newPass: string) => db.changeUserPassword(userId, oldPass, newPass));
ipcMain.handle('db:validateUserForPasswordReset', (_: IpcMainInvokeEvent, legajo: string, email: string) => db.validateUserForPasswordReset(legajo, email));
ipcMain.handle('db:resetPasswordForUser', (_: IpcMainInvokeEvent, legajo: string, newPassword: string) => db.resetPasswordForUser(legajo, newPassword));
ipcMain.handle('db:getEmployeesForUser', (_: IpcMainInvokeEvent, userId: number) => db.getEmployeesForUser(userId));
ipcMain.handle('db:addEmployee', (_: IpcMainInvokeEvent, userId: number, data: Omit<Employee, 'id'|'userId'>) => db.addEmployee(userId, data));
ipcMain.handle('db:updateEmployee', (_: IpcMainInvokeEvent, employee: Employee) => db.updateEmployee(employee));
ipcMain.handle('db:deleteEmployee', (_: IpcMainInvokeEvent, employeeId: number) => db.deleteEmployee(employeeId));
ipcMain.handle('db:saveDailyReport', (_: IpcMainInvokeEvent, userId: number, date: string, records: AttendanceRecord[]) => db.saveDailyReport(userId, date, records));
ipcMain.handle('db:getAttendanceHistory', (_: IpcMainInvokeEvent, userId: number) => db.getAttendanceHistory(userId));
ipcMain.handle('db:getReportByDate', (_: IpcMainInvokeEvent, userId: number, date: string) => db.getReportByDate(userId, date));
ipcMain.handle('db:resetDatabase', () => db.resetDatabase());

// Correo y Excel
ipcMain.handle('app:send-report', async (_: IpcMainInvokeEvent, { records, user, date }: { records: AttendanceRecord[], user: User, date: string }) => {
  try {
    const tempDir = app.getPath('temp');
    const { filePath, fileName } = exportToExcel(records, user, date, tempDir);
    await sendReportByEmail(user, filePath, fileName, date);
    return { success: true, message: 'Correo enviado con éxito.' };
  } catch (error) {
    console.error('Error sending report:', error);
    const message = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
    return { success: false, message: `Error al enviar el correo: ${message}` };
  }
});