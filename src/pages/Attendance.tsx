import React, { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { Employee, AttendanceStatus, AttendanceRecord } from '../types';
import { exportToExcel } from '../../electron/excelService';

const SaveIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
);
const SendIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
);


interface EmployeeAttendanceRowProps {
    employee: Employee;
    record: AttendanceRecord | undefined;
    onRecordChange: (record: AttendanceRecord) => void;
}

const EmployeeAttendanceRow: React.FC<EmployeeAttendanceRowProps> = ({ employee, record, onRecordChange }) => {
    const status = record?.status || AttendanceStatus.PRESENT;
    const reason = record?.reason || '';
    const vacationStartDate = record?.vacationStartDate || '';
    const vacationEndDate = record?.vacationEndDate || '';

    const handleStatusChange = (newStatus: AttendanceStatus) => {
        onRecordChange({
            employeeId: employee.id,
            employeeName: `${employee.legajo} - ${employee.name} ${employee.lastName}`,
            status: newStatus,
            reason: newStatus === AttendanceStatus.ABSENT ? reason : '',
            vacationStartDate: newStatus === AttendanceStatus.VACATION ? vacationStartDate : undefined,
            vacationEndDate: newStatus === AttendanceStatus.VACATION ? vacationEndDate : undefined,
        });
    };

    const handleReasonChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onRecordChange({
            employeeId: employee.id,
            employeeName: `${employee.legajo} - ${employee.name} ${employee.lastName}`,
            status: AttendanceStatus.ABSENT,
            reason: e.target.value,
        });
    };

    const handleDateChange = (field: 'start' | 'end', value: string) => {
        onRecordChange({
            employeeId: employee.id,
            employeeName: `${employee.legajo} - ${employee.name} ${employee.lastName}`,
            status: AttendanceStatus.VACATION,
            reason: '',
            vacationStartDate: field === 'start' ? value : vacationStartDate,
            vacationEndDate: field === 'end' ? value : vacationEndDate,
        });
    };

    return (
        <tr className="border-b border-gray-200 hover:bg-gray-50">
            <td className="py-3 px-6 text-left whitespace-nowrap">
                <div className="flex items-center">
                    <span className="font-medium text-gray-700">{employee.legajo} - {employee.name} {employee.lastName}</span>
                </div>
            </td>
            <td className="py-3 px-6 text-center">
                <div className="flex items-center justify-center space-x-4">
                    <label className="flex items-center cursor-pointer">
                        <input type="radio" name={`status-${employee.id}`} checked={status === AttendanceStatus.PRESENT} onChange={() => handleStatusChange(AttendanceStatus.PRESENT)} className="form-radio h-5 w-5 text-green-600"/>
                        <span className="ml-2 text-sm text-gray-600">Presente</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                        <input type="radio" name={`status-${employee.id}`} checked={status === AttendanceStatus.ABSENT} onChange={() => handleStatusChange(AttendanceStatus.ABSENT)} className="form-radio h-5 w-5 text-red-600"/>
                        <span className="ml-2 text-sm text-gray-600">Ausente</span>
                    </label>
                     <label className="flex items-center cursor-pointer">
                        <input type="radio" name={`status-${employee.id}`} checked={status === AttendanceStatus.VACATION} onChange={() => handleStatusChange(AttendanceStatus.VACATION)} className="form-radio h-5 w-5 text-blue-600"/>
                        <span className="ml-2 text-sm text-gray-600">Vacaciones</span>
                    </label>
                </div>
            </td>
            <td className="py-3 px-6 text-center">
                {status === AttendanceStatus.ABSENT && (
                    <input 
                        type="text" 
                        placeholder="Ej: Artículo 45 por enfermedad"
                        value={reason}
                        onChange={handleReasonChange}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black placeholder-gray-500"
                    />
                )}
                {status === AttendanceStatus.VACATION && (
                    <div className="flex items-center justify-center space-x-2">
                        <input type="date" value={vacationStartDate} onChange={(e) => handleDateChange('start', e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm bg-white text-black" />
                        <span className="text-gray-500">al</span>
                        <input type="date" value={vacationEndDate} onChange={(e) => handleDateChange('end', e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm bg-white text-black" />
                    </div>
                )}
            </td>
        </tr>
    );
};


const Attendance: React.FC = () => {
    const { currentUser, employees, saveDailyReport, getReportByDate, isLoading, sendReportByEmail } = useAppContext();
    const [attendanceRecords, setAttendanceRecords] = useState<Map<number, AttendanceRecord>>(new Map());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isEditing, setIsEditing] = useState(false);
    const [isComponentLoading, setIsComponentLoading] = useState(true);

    const toISODateString = (date: Date) => {
        const offset = date.getTimezoneOffset();
        const adjustedDate = new Date(date.getTime() - (offset * 60000));
        return adjustedDate.toISOString().split('T')[0];
    };

    const initializeRecords = useCallback(() => {
        const initialRecords = new Map<number, AttendanceRecord>();
        employees.forEach(emp => {
            initialRecords.set(emp.id, {
                employeeId: emp.id,
                employeeName: `${emp.legajo} - ${emp.name} ${emp.lastName}`,
                status: AttendanceStatus.PRESENT,
                reason: ''
            });
        });
        setAttendanceRecords(initialRecords);
    }, [employees]);

    useEffect(() => {
        const loadReportForDate = async () => {
            if (!currentUser || employees.length === 0) {
                setAttendanceRecords(new Map());
                setIsComponentLoading(false);
                return;
            }

            setIsComponentLoading(true);
            const dateString = toISODateString(selectedDate);
            const existingReport = await getReportByDate(dateString);

            if (existingReport) {
                const recordsMap = new Map<number, AttendanceRecord>();
                employees.forEach(emp => {
                    const savedRecord = existingReport.records.find(r => r.employeeId === emp.id);
                    if (savedRecord) {
                        recordsMap.set(emp.id, savedRecord);
                    } else {
                        recordsMap.set(emp.id, {
                            employeeId: emp.id,
                            employeeName: `${emp.legajo} - ${emp.name} ${emp.lastName}`,
                            status: AttendanceStatus.PRESENT,
                            reason: '',
                        });
                    }
                });
                setAttendanceRecords(recordsMap);
                setIsEditing(true);
            } else {
                initializeRecords();
                setIsEditing(false);
            }
            setIsComponentLoading(false);
        };

        loadReportForDate();
    }, [selectedDate, employees, currentUser, getReportByDate, initializeRecords]);


    const handleRecordChange = (record: AttendanceRecord) => {
        setAttendanceRecords(prev => new Map(prev).set(record.employeeId, record));
    };

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const dateString = e.target.value;
        if (dateString) {
            const date = new Date(dateString + 'T00:00:00');
            setSelectedDate(date);
        }
    };

    const handleSaveToExcel = () => {
        exportToExcel(Array.from(attendanceRecords.values()), currentUser, selectedDate, );
    };

    const handleFinalizeAndSave = async () => {
        const records = Array.from(attendanceRecords.values());
        const dateString = toISODateString(selectedDate);
        
        // Primero, guarda el parte en la base de datos local para el historial
        await saveDailyReport(dateString, records);

        // Luego, envía el reporte por correo usando el backend
        const result = await sendReportByEmail(dateString, records);
        alert(result.message); // Muestra el mensaje de éxito o error del backend

        setIsEditing(true); // Marca el parte como editado/guardado para este día
    };
    
    const isReportComplete = employees && employees.every(emp => {
        const record = attendanceRecords.get(emp.id);
        if(!record) return false;
        if(record.status === AttendanceStatus.ABSENT) {
            return record.reason.trim() !== '';
        }
        if(record.status === AttendanceStatus.VACATION) {
            return record.vacationStartDate && record.vacationEndDate && record.vacationStartDate <= record.vacationEndDate;
        }
        return true;
    });

    const totalLoading = isLoading || isComponentLoading;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <h1 className="text-3xl font-bold text-gray-800">Parte Diario de Asistencia</h1>
                 <div className="flex items-center space-x-4">
                    <label htmlFor="report-date" className="text-lg font-medium text-gray-600">Fecha del Parte:</label>
                    <input
                        type="date"
                        id="report-date"
                        value={toISODateString(selectedDate)}
                        onChange={handleDateChange}
                        className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>
            
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full table-auto">
                        <thead className="bg-gray-50 text-gray-600 uppercase text-sm leading-normal">
                            <tr>
                                <th className="py-3 px-6 text-left">Empleado</th>
                                <th className="py-3 px-6 text-center">Estado</th>
                                <th className="py-3 px-6 text-center">Justificación / Motivo</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-600 text-sm font-light">
                            {totalLoading ? (
                                <tr><td colSpan={3} className="text-center py-6 text-gray-500">Cargando...</td></tr>
                            ) : employees.length === 0 ? (
                                <tr><td colSpan={3} className="text-center py-6 text-gray-500">No hay empleados. Agregue uno en "Gestionar Empleados".</td></tr>
                            ) : (
                                employees.map(employee => (
                                    <EmployeeAttendanceRow 
                                        key={employee.id} 
                                        employee={employee}
                                        record={attendanceRecords.get(employee.id)}
                                        onRecordChange={handleRecordChange}
                                    />
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="mt-8 flex justify-end space-x-4">
                 <button 
                    onClick={handleSaveToExcel}
                    disabled={totalLoading || employees.length === 0}
                    className="flex items-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all duration-200 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
                 >
                    <SaveIcon className="h-5 w-5 mr-2" />
                    Guardar en Excel
                 </button>
                 <button 
                    onClick={handleFinalizeAndSave}
                    disabled={!isReportComplete || totalLoading}
                    className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all duration-200 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
                    title={!isReportComplete ? 'Complete todas las justificaciones o fechas de vacaciones para poder guardar.' : (isEditing ? 'Actualizar el parte de este día' : 'Guardar y enviar el parte de este día')}
                 >
                    <SendIcon className="h-5 w-5 mr-2" />
                    {totalLoading ? 'Procesando...' : (isEditing ? 'ACTUALIZAR Y REENVIAR' : 'ENVIAR A RRHH')}
                 </button>
            </div>
        </div>
    );
};

export default Attendance;
