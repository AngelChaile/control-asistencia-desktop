
import React, { useState, useEffect } from 'react';
import { Employee } from '../types';

interface EmployeeFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (employee: Omit<Employee, 'id' | 'userId'> | Employee) => void;
    employeeToEdit: Employee | null;
}

const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({ isOpen, onClose, onSave, employeeToEdit }) => {
    const [name, setName] = useState('');
    const [lastName, setLastName] = useState('');
    const [legajo, setLegajo] = useState('');

    useEffect(() => {
        if (employeeToEdit) {
            setName(employeeToEdit.name);
            setLastName(employeeToEdit.lastName);
            setLegajo(employeeToEdit.legajo);
        } else {
            setName('');
            setLastName('');
            setLegajo('');
        }
    }, [employeeToEdit, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && lastName.trim() && legajo.trim()) {
            const employeeData = employeeToEdit
                ? { ...employeeToEdit, legajo, name, lastName }
                : { legajo, name, lastName };
            onSave(employeeData);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">{employeeToEdit ? 'Editar Empleado' : 'Crear Empleado'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="legajo" className="block text-gray-700 text-sm font-bold mb-2">Legajo</label>
                        <input
                            type="text"
                            id="legajo"
                            value={legajo}
                            onChange={(e) => setLegajo(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="lastName" className="block text-gray-700 text-sm font-bold mb-2">Apellido</label>
                        <input
                            type="text"
                            id="lastName"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div className="flex items-center justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors duration-200"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors duration-200"
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmployeeFormModal;
