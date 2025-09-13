"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDB = initDB;
exports.registerUser = registerUser;
exports.getUserByLegajoAndPassword = getUserByLegajoAndPassword;
exports.getUserById = getUserById;
exports.changeUserPassword = changeUserPassword;
exports.validateUserForPasswordReset = validateUserForPasswordReset;
exports.resetPasswordForUser = resetPasswordForUser;
exports.getEmployeesForUser = getEmployeesForUser;
exports.addEmployee = addEmployee;
exports.updateEmployee = updateEmployee;
exports.deleteEmployee = deleteEmployee;
exports.saveDailyReport = saveDailyReport;
exports.getReportByDate = getReportByDate;
exports.getAttendanceHistory = getAttendanceHistory;
exports.resetDatabase = resetDatabase;
// electron/database.ts
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const electron_1 = require("electron");
// La DB se guardará en la carpeta de datos del usuario
const dbPath = path_1.default.join(electron_1.app.getPath('userData'), 'asistencia_moron.sqlite');
const db = new better_sqlite3_1.default(dbPath);
function initDB() {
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
function registerUser(userData) {
    // FIX: Cast the result of .get() to the expected type.
    const existing = db.prepare('SELECT * FROM users WHERE legajo = ? OR email = ?').get(userData.legajo, userData.email);
    if (existing) {
        return { success: false, message: 'El legajo o el correo electrónico ya están registrados.' };
    }
    const stmt = db.prepare('INSERT INTO users (legajo, name, lastName, email, departmentName, password) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(userData.legajo, userData.name, userData.lastName, userData.email, userData.departmentName, userData.password);
    return { success: true, message: 'Usuario registrado con éxito.' };
}
function getUserByLegajoAndPassword(legajo, password) {
    // FIX: Cast the result of .get() to the expected type.
    const user = db.prepare('SELECT * FROM users WHERE legajo = ? AND password = ?').get(legajo, password);
    return user || null;
}
function getUserById(id) {
    // FIX: Cast the result of .get() to the expected type.
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return user || null;
}
function changeUserPassword(userId, oldPassword, newPassword) {
    // FIX: Cast the result of .get() to the expected type.
    const user = db.prepare('SELECT * FROM users WHERE id = ? AND password = ?').get(userId, oldPassword);
    if (!user)
        return { success: false, message: 'Contraseña actual incorrecta.' };
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(newPassword, userId);
    return { success: true, message: 'Contraseña actualizada.' };
}
function validateUserForPasswordReset(legajo, email) {
    // FIX: Cast the result of .get() to the expected type.
    const user = db.prepare('SELECT * FROM users WHERE legajo = ? AND email = ?').get(legajo, email);
    return { success: !!user };
}
function resetPasswordForUser(legajo, newPassword) {
    const info = db.prepare('UPDATE users SET password = ? WHERE legajo = ?').run(newPassword, legajo);
    return { success: info.changes > 0 };
}
// Empleados
function getEmployeesForUser(userId) {
    // FIX: Cast the result of .all() to the expected type.
    return db.prepare('SELECT * FROM employees WHERE userId = ?').all(userId);
}
function addEmployee(userId, employeeData) {
    db.prepare('INSERT INTO employees (legajo, name, lastName, userId) VALUES (?, ?, ?, ?)')
        .run(employeeData.legajo, employeeData.name, employeeData.lastName, userId);
}
function updateEmployee(employee) {
    db.prepare('UPDATE employees SET legajo = ?, name = ?, lastName = ? WHERE id = ?')
        .run(employee.legajo, employee.name, employee.lastName, employee.id);
}
function deleteEmployee(employeeId) {
    db.prepare('DELETE FROM employees WHERE id = ?').run(employeeId);
}
// Reportes y registros
function saveDailyReport(userId, date, records) {
    // FIX: Cast the result of .get() to the expected type.
    const existingReport = db.prepare('SELECT id FROM reports WHERE userId = ? AND date = ?').get(userId, date);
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
function getReportByDate(userId, date) {
    // FIX: Cast the result of .get() to the expected type.
    const report = db.prepare('SELECT id, date FROM reports WHERE userId = ? AND date = ?').get(userId, date);
    if (!report)
        return null;
    // FIX: Cast the result of .all() to the expected type.
    const records = db.prepare('SELECT * FROM records WHERE reportId = ?').all(report.id);
    return { date: report.date, records };
}
function getAttendanceHistory(userId) {
    // FIX: Cast the result of .all() to the expected type.
    const reports = db.prepare('SELECT id, date FROM reports WHERE userId = ? ORDER BY date DESC').all(userId);
    return reports.map(report => {
        // FIX: Cast the result of .all() to the expected type.
        const records = db.prepare('SELECT * FROM records WHERE reportId = ?').all(report.id);
        return { date: report.date, records };
    });
}
// Utilidad
function resetDatabase() {
    db.close();
    if (fs_1.default.existsSync(dbPath)) {
        fs_1.default.unlinkSync(dbPath);
    }
    electron_1.app.relaunch();
    electron_1.app.exit();
}
