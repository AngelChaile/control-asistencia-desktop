// electron/database.ts
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';
import { User, Employee, DailyReport, AttendanceRecord } from '../src/types';

// La DB se guardará en la carpeta de datos del usuario
const dbPath = path.join(app.getPath('userData'), 'asistencia_moron.sqlite');
const db = new Database(dbPath);

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      legajo TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      departmentName TEXT NOT NULL,
      password TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY,
      legajo TEXT NOT NULL,
      name TEXT NOT NULL,
      lastName TEXT NOT NULL,
      userId INTEGER,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY,
      userId INTEGER NOT NULL,
      date TEXT NOT NULL,
      UNIQUE(userId, date),
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS records (
        id INTEGER PRIMARY KEY,
        reportId INTEGER NOT NULL,
        employeeId INTEGER NOT NULL,
        employeeName TEXT NOT NULL,
        status TEXT NOT NULL,
        reason TEXT,
        vacationStartDate TEXT,
        vacationEndDate TEXT,
        FOREIGN KEY (reportId) REFERENCES reports (id) ON DELETE CASCADE
    );
  `);
}

export function registerUser(userData: Omit<User, 'id'>): { success: boolean, message: string } {
  // FIX: Cast the result of .get() to the expected type.
  const existing: User | undefined = db.prepare('SELECT * FROM users WHERE legajo = ? OR email = ?').get(userData.legajo, userData.email) as User | undefined;
  if (existing) {
    return { success: false, message: 'El legajo o el correo electrónico ya están registrados.' };
  }
  const stmt = db.prepare('INSERT INTO users (legajo, name, lastName, email, departmentName, password) VALUES (?, ?, ?, ?, ?, ?)');
  stmt.run(userData.legajo, userData.name, userData.lastName, userData.email, userData.departmentName, userData.password);
  return { success: true, message: 'Usuario registrado con éxito.' };
}

export function getUserByLegajoAndPassword(legajo: string, password: string): User | null {
    // FIX: Cast the result of .get() to the expected type.
    const user: User | undefined = db.prepare('SELECT * FROM users WHERE legajo = ? AND password = ?').get(legajo, password) as User | undefined;
    return user || null;
}

export function getUserById(id: number): User | null {
  // FIX: Cast the result of .get() to the expected type.
  const user: User | undefined = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
  return user || null;
}

export function changeUserPassword(userId: number, oldPassword: string, newPassword: string): { success: boolean, message: string } {
  // FIX: Cast the result of .get() to the expected type.
  const user: User | undefined = db.prepare('SELECT * FROM users WHERE id = ? AND password = ?').get(userId, oldPassword) as User | undefined;
  if (!user) return { success: false, message: 'Contraseña actual incorrecta.' };
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(newPassword, userId);
  return { success: true, message: 'Contraseña actualizada.' };
}

export function validateUserForPasswordReset(legajo: string, email: string): { success: boolean } {
  // FIX: Cast the result of .get() to the expected type.
  const user: User | undefined = db.prepare('SELECT * FROM users WHERE legajo = ? AND email = ?').get(legajo, email) as User | undefined;
  return { success: !!user };
}

export function resetPasswordForUser(legajo: string, newPassword: string): { success: boolean } {
  const info = db.prepare('UPDATE users SET password = ? WHERE legajo = ?').run(newPassword, legajo);
  return { success: info.changes > 0 };
}

// Empleados
export function getEmployeesForUser(userId: number): Employee[] {
  // FIX: Cast the result of .all() to the expected type.
  return db.prepare('SELECT * FROM employees WHERE userId = ?').all(userId) as Employee[];
}

export function addEmployee(userId: number, employeeData: Omit<Employee, 'id' | 'userId'>): void {
  db.prepare('INSERT INTO employees (legajo, name, lastName, userId) VALUES (?, ?, ?, ?)')
    .run(employeeData.legajo, employeeData.name, employeeData.lastName, userId);
}

export function updateEmployee(employee: Employee): void {
  db.prepare('UPDATE employees SET legajo = ?, name = ?, lastName = ? WHERE id = ?')
    .run(employee.legajo, employee.name, employee.lastName, employee.id);
}

export function deleteEmployee(employeeId: number): void {
  db.prepare('DELETE FROM employees WHERE id = ?').run(employeeId);
}

// Reportes y registros
export function saveDailyReport(userId: number, date: string, records: AttendanceRecord[]): void {
  // FIX: Cast the result of .get() to the expected type.
  const existingReport: { id: number } | undefined = db.prepare('SELECT id FROM reports WHERE userId = ? AND date = ?').get(userId, date) as { id: number } | undefined;
  
  db.transaction(() => {
    if (existingReport) {
      db.prepare('DELETE FROM records WHERE reportId = ?').run(existingReport.id);
      db.prepare('DELETE FROM reports WHERE id = ?').run(existingReport.id);
    }
    
    const info = db.prepare('INSERT INTO reports (userId, date) VALUES (?, ?)').run(userId, date);
    const reportId = info.lastInsertRowid;

    const recordStmt = db.prepare(`
      INSERT INTO records (reportId, employeeId, employeeName, status, reason, vacationStartDate, vacationEndDate)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const rec of records) {
      recordStmt.run(reportId, rec.employeeId, rec.employeeName, rec.status, rec.reason || null, rec.vacationStartDate || null, rec.vacationEndDate || null);
    }
  })();
}


export function getReportByDate(userId: number, date: string): DailyReport | null {
  // FIX: Cast the result of .get() to the expected type.
  const report: { id: number, date: string } | undefined = db.prepare('SELECT id, date FROM reports WHERE userId = ? AND date = ?').get(userId, date) as { id: number, date: string } | undefined;
  if (!report) return null;
  // FIX: Cast the result of .all() to the expected type.
  const records: AttendanceRecord[] = db.prepare('SELECT * FROM records WHERE reportId = ?').all(report.id) as AttendanceRecord[];
  return { date: report.date, records };
}

export function getAttendanceHistory(userId: number): DailyReport[] {
  // FIX: Cast the result of .all() to the expected type.
  const reports: { id: number, date: string }[] = db.prepare('SELECT id, date FROM reports WHERE userId = ? ORDER BY date DESC').all(userId) as { id: number, date: string }[];
  return reports.map(report => {
    // FIX: Cast the result of .all() to the expected type.
    const records: AttendanceRecord[] = db.prepare('SELECT * FROM records WHERE reportId = ?').all(report.id) as AttendanceRecord[];
    return { date: report.date, records };
  });
}

// Utilidad
export function resetDatabase() {
  db.close();
  if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
  }
  app.relaunch();
  app.exit();
}