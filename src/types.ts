
export interface User {
    id: number;
    legajo: string;
    name: string;
    lastName: string;
    email: string;
    departmentName: string;
    password: string; // En una app real, esto debería ser un hash
}

export interface Employee {
  id: number;
  legajo: string;
  name: string;
  lastName: string;
  userId: number; // Foreign key to User
}

export enum AttendanceStatus {
  PRESENT = 'Presente',
  ABSENT = 'Ausente',
  VACATION = 'Vacaciones',
}

export interface AttendanceRecord {
  employeeId: number;
  employeeName: string;
  status: AttendanceStatus;
  reason: string; // Used for Absences
  vacationStartDate?: string; // Used for Vacations
  vacationEndDate?: string; // Used for Vacations
}

export interface DailyReport {
    date: string; // ISO date string e.g., "2024-07-31"
    records: AttendanceRecord[];
}
