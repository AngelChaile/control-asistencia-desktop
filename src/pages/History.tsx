import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { DailyReport, AttendanceStatus } from '../types';

const StatusBadge: React.FC<{ status: AttendanceStatus }> = ({ status }) => {
    const baseClasses = "px-2 py-1 text-xs font-semibold leading-tight rounded-full";
    switch (status) {
        case AttendanceStatus.PRESENT:
            return <span className={`${baseClasses} text-green-700 bg-green-100`}>Presente</span>;
        case AttendanceStatus.ABSENT:
            return <span className={`${baseClasses} text-red-700 bg-red-100`}>Ausente</span>;
        case AttendanceStatus.VACATION:
            return <span className={`${baseClasses} text-blue-700 bg-blue-100`}>Vacaciones</span>;
        default:
            return null;
    }
};

const History: React.FC = () => {
    const { getAttendanceHistory, isLoading } = useAppContext();
    const [history, setHistory] = useState<DailyReport[]>([]);

    useEffect(() => {
        const fetchHistory = async () => {
            const data = await getAttendanceHistory();
            setHistory(data);
        };
        fetchHistory();
    }, [getAttendanceHistory]);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        // Adjust for timezone offset
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('es-AR', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    if (isLoading && history.length === 0) {
        return <div className="text-center p-8 text-gray-500">Cargando historial...</div>;
    }
    
    if (history.length === 0) {
        return (
             <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Historial de Partes</h1>
                <div className="text-center p-8 bg-white rounded-lg shadow">
                    <h2 className="text-xl font-semibold text-gray-700">No hay registros históricos</h2>
                    <p className="text-gray-500 mt-2">Aún no se ha guardado ningún parte diario. Una vez que guarde uno, aparecerá aquí.</p>
                </div>
            </div>
        )
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Historial de Partes</h1>
            <div className="space-y-6">
                {history.map(report => (
                    <div key={report.date} className="bg-white shadow-md rounded-lg overflow-hidden">
                        <h2 className="text-lg font-semibold text-gray-700 bg-gray-50 p-4 border-b">{formatDate(report.date)}</h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full table-auto">
                                <thead className="bg-gray-100 text-gray-600 uppercase text-xs leading-normal">
                                    <tr>
                                        <th className="py-2 px-4 text-left">Empleado</th>
                                        <th className="py-2 px-4 text-center">Estado</th>
                                        <th className="py-2 px-4 text-left">Justificación / Motivo</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-600 text-sm font-light">
                                    {report.records.map(record => {
                                        let justification = 'N/A';
                                        if (record.status === AttendanceStatus.ABSENT) {
                                            justification = record.reason || 'N/A';
                                        } else if (record.status === AttendanceStatus.VACATION && record.vacationStartDate && record.vacationEndDate) {
                                            const from = new Date(record.vacationStartDate).toLocaleDateString('es-AR', { timeZone: 'UTC' });
                                            const to = new Date(record.vacationEndDate).toLocaleDateString('es-AR', { timeZone: 'UTC' });
                                            justification = `Del ${from} al ${to}`;
                                        }

                                        return (
                                            <tr key={record.employeeId} className="border-b border-gray-200 hover:bg-gray-50">
                                                <td className="py-2 px-4 text-left font-medium">{record.employeeName}</td>
                                                <td className="py-2 px-4 text-center">
                                                    <StatusBadge status={record.status} />
                                                </td>
                                                <td className="py-2 px-4 text-left italic text-gray-500">{justification}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default History;