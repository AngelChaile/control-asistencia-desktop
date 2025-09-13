// electron.d.ts
// Este archivo proporciona las definiciones de TypeScript para el API expuesto por el script de preload.
import { User, Employee, DailyReport, AttendanceRecord } from './types';

export interface IElectronAPI {
  // Métodos de la Base de Datos
  registerUser: (data: Omit<User, 'id'>) => Promise<{ success: boolean; message: string }>;
  getUserByLegajoAndPassword: (legajo: string, password: string) => Promise<User | null>;
  getUserById: (id: number) => Promise<User | null>;
  changeUserPassword: (userId: number, oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  validateUserForPasswordReset: (legajo: string, email: string) => Promise<{ success: boolean }>;
  resetPasswordForUser: (legajo: string, newPassword: string) => Promise<{ success: boolean }>;
  getEmployeesForUser: (userId: number) => Promise<Employee[]>;
  addEmployee: (userId: number, data: Omit<Employee, 'id' | 'userId'>) => Promise<void>;
  updateEmployee: (employee: Employee) => Promise<void>;
  deleteEmployee: (employeeId: number) => Promise<void>;
  saveDailyReport: (userId: number, date: string, records: AttendanceRecord[]) => Promise<void>;
  getAttendanceHistory: (userId: number) => Promise<DailyReport[]>;
  getReportByDate: (userId: number, date: string) => Promise<DailyReport | null>;
  resetDatabase: () => Promise<void>;
  // Métodos de la Aplicación
  sendReport: (data: { records: AttendanceRecord[]; user: User; date: string }) => Promise<{ success: boolean; message: string }>;
}

declare global {
  interface Window {
    // Este objeto 'api' es el que se expone desde `electron/preload.ts`
    api: IElectronAPI;
  }
}
