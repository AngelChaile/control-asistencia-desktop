// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron';
import { User, Employee, AttendanceRecord } from '../src/types';

contextBridge.exposeInMainWorld('api', {
  // DB
  registerUser: (data: Omit<User, 'id'>) => ipcRenderer.invoke('db:registerUser', data),
  getUserByLegajoAndPassword: (legajo: string, password: string) => ipcRenderer.invoke('db:getUserByLegajoAndPassword', legajo, password),
  getUserById: (id: number) => ipcRenderer.invoke('db:getUserById', id),
  changeUserPassword: (userId: number, oldPass: string, newPass: string) => ipcRenderer.invoke('db:changeUserPassword', userId, oldPass, newPass),
  validateUserForPasswordReset: (legajo: string, email: string) => ipcRenderer.invoke('db:validateUserForPasswordReset', legajo, email),
  resetPasswordForUser: (legajo: string, newPassword: string) => ipcRenderer.invoke('db:resetPasswordForUser', legajo, newPassword),
  getEmployeesForUser: (userId: number) => ipcRenderer.invoke('db:getEmployeesForUser', userId),
  addEmployee: (userId: number, data: Omit<Employee, 'id' | 'userId'>) => ipcRenderer.invoke('db:addEmployee', userId, data),
  updateEmployee: (employee: Employee) => ipcRenderer.invoke('db:updateEmployee', employee),
  deleteEmployee: (employeeId: number) => ipcRenderer.invoke('db:deleteEmployee', employeeId),
  saveDailyReport: (userId: number, date: string, records: AttendanceRecord[]) => ipcRenderer.invoke('db:saveDailyReport', userId, date, records),
  getAttendanceHistory: (userId: number) => ipcRenderer.invoke('db:getAttendanceHistory', userId),
  getReportByDate: (userId: number, date: string) => ipcRenderer.invoke('db:getReportByDate', userId, date),
  resetDatabase: () => ipcRenderer.invoke('db:resetDatabase'),
  // App
  sendReport: (data: { records: AttendanceRecord[], user: User, date: string }) => ipcRenderer.invoke('app:send-report', data),
});