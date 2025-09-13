"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// electron/preload.ts
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('api', {
    // DB
    registerUser: (data) => electron_1.ipcRenderer.invoke('db:registerUser', data),
    getUserByLegajoAndPassword: (legajo, password) => electron_1.ipcRenderer.invoke('db:getUserByLegajoAndPassword', legajo, password),
    getUserById: (id) => electron_1.ipcRenderer.invoke('db:getUserById', id),
    changeUserPassword: (userId, oldPass, newPass) => electron_1.ipcRenderer.invoke('db:changeUserPassword', userId, oldPass, newPass),
    validateUserForPasswordReset: (legajo, email) => electron_1.ipcRenderer.invoke('db:validateUserForPasswordReset', legajo, email),
    resetPasswordForUser: (legajo, newPassword) => electron_1.ipcRenderer.invoke('db:resetPasswordForUser', legajo, newPassword),
    getEmployeesForUser: (userId) => electron_1.ipcRenderer.invoke('db:getEmployeesForUser', userId),
    addEmployee: (userId, data) => electron_1.ipcRenderer.invoke('db:addEmployee', userId, data),
    updateEmployee: (employee) => electron_1.ipcRenderer.invoke('db:updateEmployee', employee),
    deleteEmployee: (employeeId) => electron_1.ipcRenderer.invoke('db:deleteEmployee', employeeId),
    saveDailyReport: (userId, date, records) => electron_1.ipcRenderer.invoke('db:saveDailyReport', userId, date, records),
    getAttendanceHistory: (userId) => electron_1.ipcRenderer.invoke('db:getAttendanceHistory', userId),
    getReportByDate: (userId, date) => electron_1.ipcRenderer.invoke('db:getReportByDate', userId, date),
    resetDatabase: () => electron_1.ipcRenderer.invoke('db:resetDatabase'),
    // App
    sendReport: (data) => electron_1.ipcRenderer.invoke('app:send-report', data),
});
