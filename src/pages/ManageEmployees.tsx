import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Employee } from '../types';
import EmployeeFormModal from '../components/EmployeeFormModal';
import ConfirmationModal from '../components/ConfirmationModal';

const EditIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
);
const TrashIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
);
const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
);

const ManageEmployees: React.FC = () => {
    const { employees, addEmployee, updateEmployee, deleteEmployee, isLoading } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);


    const handleOpenModal = (employee: Employee | null = null) => {
        setEmployeeToEdit(employee);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEmployeeToEdit(null);
    };

    const handleSaveEmployee = async (employeeData: Omit<Employee, 'id' | 'userId'> | Employee) => {
        if ('id' in employeeData) {
            await updateEmployee(employeeData);
        } else {
            await addEmployee(employeeData);
        }
        handleCloseModal();
    };
    
    const handleDeleteClick = (employee: Employee) => {
        setEmployeeToDelete(employee);
        setIsConfirmModalOpen(true);
    };
    
    const handleConfirmDelete = async () => {
        if (employeeToDelete) {
            await deleteEmployee(employeeToDelete.id);
        }
        setIsConfirmModalOpen(false);
        setEmployeeToDelete(null);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Gestionar Empleados</h1>
                <button 
                    onClick={() => handleOpenModal()}
                    disabled={isLoading}
                    className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all duration-200 transform hover:scale-105 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    {isLoading ? 'Cargando...' : 'Crear Empleado'}
                </button>
            </div>
            
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full table-auto">
                        <thead className="bg-gray-50 text-gray-600 uppercase text-sm leading-normal">
                            <tr>
                                <th className="py-3 px-6 text-left">Legajo</th>
                                <th className="py-3 px-6 text-left">Nombre</th>
                                <th className="py-3 px-6 text-left">Apellido</th>
                                <th className="py-3 px-6 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-600 text-sm font-light">
                            {employees.map(employee => (
                                <tr key={employee.id} className="border-b border-gray-200 hover:bg-gray-50">
                                    <td className="py-3 px-6 text-left font-medium">{employee.legajo}</td>
                                    <td className="py-3 px-6 text-left">{employee.name}</td>
                                    <td className="py-3 px-6 text-left">{employee.lastName}</td>
                                    <td className="py-3 px-6 text-center">
                                        <div className="flex item-center justify-center space-x-4">
                                            <button onClick={() => handleOpenModal(employee)} disabled={isLoading} className="w-6 h-6 text-purple-600 hover:text-purple-800 transform hover:scale-125 transition-transform duration-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:transform-none" title="Editar">
                                                <EditIcon />
                                            </button>
                                            <button onClick={() => handleDeleteClick(employee)} disabled={isLoading} className="w-6 h-6 text-red-600 hover:text-red-800 transform hover:scale-125 transition-transform duration-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:transform-none" title="Eliminar">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                             {employees.length === 0 && !isLoading && (
                                <tr>
                                    <td colSpan={4} className="text-center py-6 text-gray-500">No hay empleados en esta dirección. Puede comenzar creando uno.</td>
                                </tr>
                            )}
                            {isLoading && (
                                 <tr>
                                    <td colSpan={4} className="text-center py-6 text-gray-500">Cargando datos...</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <EmployeeFormModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveEmployee}
                employeeToEdit={employeeToEdit}
            />
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Eliminación"
                message={`¿Está seguro de que desea eliminar a ${employeeToDelete?.name || ''} ${employeeToDelete?.lastName || ''}? Esta acción no se puede deshacer.`}
                confirmButtonText="Eliminar"
            />
        </div>
    );
};

export default ManageEmployees;