"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendReportByEmail = sendReportByEmail;
// electron/emailService.ts
const nodemailer_1 = __importDefault(require("nodemailer"));
// IMPORTANTE: NO GUARDES CREDENCIALES EN EL CÓDIGO.
// Usa variables de entorno o un sistema de gestión de secretos.
// Para Gmail, necesitarás crear una "Contraseña de aplicación".
const transporter = nodemailer_1.default.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // ej: 'tu-correo@gmail.com'
        pass: process.env.EMAIL_PASS, // ej: 'tu-contraseña-de-aplicacion'
    },
});
async function sendReportByEmail(user, filePath, fileName, date) {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: 'partediario25@gmail.com', // El destinatario solicitado
        subject: `Parte Diario - ${user.departmentName} - ${new Date(date).toLocaleDateString('es-AR')}`,
        html: `
      <p>Estimados,</p>
      <p>Se adjunta el parte diario de asistencia correspondiente a la dirección <b>${user.departmentName}</b> para el día ${new Date(date).toLocaleDateString('es-AR')}.</p>
      <p>Este correo fue generado automáticamente por la aplicación de Control de Asistencia.</p>
      <p>Saludos cordiales,<br/>
      <b>${user.name} ${user.lastName}</b>
      </p>
    `,
        attachments: [
            {
                filename: fileName,
                path: filePath,
                contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            },
        ],
    };
    return transporter.sendMail(mailOptions);
}
