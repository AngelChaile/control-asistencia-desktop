import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { User, Employee, DailyReport, AttendanceRecord } from '../types';

interface AppContextType {
    currentUser: User | null;
    employees: Employee[];
    isLoading: boolean;
    register: (userData: Omit<User, 'id'>) => Promise<{ success: boolean; message: string; }>;
    login: (legajo: string, password: string) => Promise<{ success: boolean; message: string; }>;
    logout: () => void;
    addEmployee: (employee: Omit<Employee, 'id' | 'userId'>) => Promise<void>;
    updateEmployee: (employee: Employee) => Promise<void>;
    deleteEmployee: (employeeId: number) => Promise<void>;
    saveDailyReport: (date: string, records: AttendanceRecord[]) => Promise<void>;
    getReportByDate: (date: string) => Promise<DailyReport | null>;
    getAttendanceHistory: () => Promise<DailyReport[]>;
    changePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean, message: string }>;
    validateForReset: (legajo: string, email: string) => Promise<{ success: boolean }>;
    resetPassword: (legajo: string, newPassword: string) => Promise<{ success: boolean }>;
    resetAppData: () => Promise<void>;
    sendReportByEmail: (date: string, records: AttendanceRecord[]) => Promise<{ success: boolean; message: string; }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchEmployees = useCallback(async (userId: number) => {
        setIsLoading(true);
        const userEmployees = await window.api.getEmployeesForUser(userId);
        setEmployees(userEmployees);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        const initialize = async () => {
            setIsLoading(true);
            const storedUserId = sessionStorage.getItem('userId');
            if (storedUserId) {
                const user = await window.api.getUserById(parseInt(storedUserId));
                if (user) {
                    setCurrentUser(user);
                    await fetchEmployees(user.id);
                }
            }
            setIsLoading(false);
        };
        initialize();
    }, [fetchEmployees]);
    
    const register = useCallback(async (userData: Omit<User, 'id'>) => {
        setIsLoading(true);
        const result = await window.api.registerUser(userData);
        setIsLoading(false);
        return result;
    }, []);

    const login = useCallback(async (legajo: string, password: string) => {
        setIsLoading(true);
        const user = await window.api.getUserByLegajoAndPassword(legajo, password);
        if (user) {
            setCurrentUser(user);
            await fetchEmployees(user.id);
            sessionStorage.setItem('userId', String(user.id));
            setIsLoading(false);
            return { success: true, message: 'Login exitoso' };
        }
        setIsLoading(false);
        return { success: false, message: 'Legajo o contraseña incorrectos' };
    }, [fetchEmployees]);

    const logout = () => {
        setCurrentUser(null);
        setEmployees([]);
        sessionStorage.removeItem('userId');
    };

    const addEmployee = useCallback(async (employeeData: Omit<Employee, 'id' | 'userId'>) => {
        if (!currentUser) return;
        setIsLoading(true);
        await window.api.addEmployee(currentUser.id, employeeData);
        await fetchEmployees(currentUser.id);
        setIsLoading(false);
    }, [currentUser, fetchEmployees]);

    const updateEmployee = useCallback(async (updatedEmployee: Employee) => {
        if (!currentUser) return;
        setIsLoading(true);
        await window.api.updateEmployee(updatedEmployee);
        await fetchEmployees(currentUser.id);
        setIsLoading(false);
    }, [currentUser, fetchEmployees]);

    const deleteEmployee = useCallback(async (employeeId: number) => {
        if (!currentUser) return;
        setIsLoading(true);
        await window.api.deleteEmployee(employeeId);
        await fetchEmployees(currentUser.id);
        setIsLoading(false);
    }, [currentUser, fetchEmployees]);
    
    const saveDailyReport = useCallback(async (date: string, records: AttendanceRecord[]) => {
        if (!currentUser) return;
        setIsLoading(true);
        await window.api.saveDailyReport(currentUser.id, date, records);
        setIsLoading(false);
    }, [currentUser]);

    const getAttendanceHistory = useCallback(async (): Promise<DailyReport[]> => {
        if (!currentUser) return [];
        return await window.api.getAttendanceHistory(currentUser.id);
    }, [currentUser]);

    const getReportByDate = useCallback(async (date: string): Promise<DailyReport | null> => {
        if (!currentUser) return null;
        return await window.api.getReportByDate(currentUser.id, date);
    }, [currentUser]);

    const changePassword = useCallback(async (oldPassword: string, newPassword: string): Promise<{ success: boolean, message: string }> => {
        if (!currentUser) return { success: false, message: "No hay usuario logueado." };
        setIsLoading(true);
        const result = await window.api.changeUserPassword(currentUser.id, oldPassword, newPassword);
        setIsLoading(false);
        return result;
    }, [currentUser]);

    const validateForReset = useCallback(async (legajo: string, email: string) => {
        setIsLoading(true);
        const result = await window.api.validateUserForPasswordReset(legajo, email);
        setIsLoading(false);
        return result;
    }, []);

    const resetPassword = useCallback(async (legajo: string, newPassword: string) => {
        setIsLoading(true);
        const result = await window.api.resetPasswordForUser(legajo, newPassword);
        setIsLoading(false);
        return result;
    }, []);

    const resetAppData = useCallback(async () => {
        await window.api.resetDatabase();
        sessionStorage.clear();
        // La recarga es manejada por el backend de Electron que reinicia la app
    }, []);

    const sendReportByEmail = useCallback(async (date: string, records: AttendanceRecord[]): Promise<{ success: boolean; message: string; }> => {
        if (!currentUser) return { success: false, message: "No hay usuario logueado." };
        setIsLoading(true);
        const result = await window.api.sendReport({ records, user: currentUser, date });
        setIsLoading(false);
        return result;
    }, [currentUser]);

    const value = { currentUser, employees, isLoading, register, login, logout, addEmployee, updateEmployee, deleteEmployee, saveDailyReport, getAttendanceHistory, getReportByDate, changePassword, validateForReset, resetPassword, resetAppData, sendReportByEmail };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
