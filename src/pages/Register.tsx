
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const Register: React.FC = () => {
    const { register, isLoading } = useAppContext();
    const [formData, setFormData] = useState({
        legajo: '',
        name: '',
        lastName: '',
        email: '',
        departmentName: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validation
        for (const key in formData) {
            if (formData[key as keyof typeof formData].trim() === '') {
                setError(`El campo "${key}" no puede estar vacío.`);
                return;
            }
        }

        const result = await register(formData);
        if (result.success) {
            setSuccess('¡Registro exitoso! Redirigiendo al inicio de sesión...');
            setTimeout(() => navigate('/login'), 2000);
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12">
            <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Registro de Director</h1>
                    <p className="text-gray-500 mt-2">Cree su cuenta para gestionar la asistencia</p>
                </div>
                <form onSubmit={handleRegister}>
                    {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</p>}
                    {success && <p className="bg-green-100 text-green-700 p-3 rounded-md mb-4 text-center">{success}</p>}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                            <input type="text" id="name" value={formData.name} onChange={handleChange} className="input-field" required />
                        </div>
                        <div>
                            <label htmlFor="lastName" className="block text-gray-700 text-sm font-bold mb-2">Apellido</label>
                            <input type="text" id="lastName" value={formData.lastName} onChange={handleChange} className="input-field" required />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="legajo" className="block text-gray-700 text-sm font-bold mb-2">Legajo</label>
                        <input type="text" id="legajo" value={formData.legajo} onChange={handleChange} className="input-field" required />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">Correo Electrónico</label>
                        <input type="email" id="email" value={formData.email} onChange={handleChange} className="input-field" required />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="departmentName" className="block text-gray-700 text-sm font-bold mb-2">Departamento / Dirección</label>
                        <input type="text" id="departmentName" value={formData.departmentName} onChange={handleChange} className="input-field" placeholder="Ej: Sistemas" required />
                    </div>
                     <div className="mb-6">
                        <label htmlFor="password" className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
                        <input type="password" id="password" value={formData.password} onChange={handleChange} className="input-field" required />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !!success}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Registrando...' : 'Crear Cuenta'}
                    </button>
                </form>
                 <p className="text-center text-gray-600 text-sm mt-6">
                    ¿Ya tiene una cuenta?{' '}
                    <Link to="/login" className="font-bold text-blue-600 hover:text-blue-800">
                        Inicie Sesión aquí
                    </Link>
                </p>
                <style>{`
                    .input-field {
                        box-shadow: inset 0 1px 2px rgba(0,0,0,0.07);
                        appearance: none;
                        border-radius: 0.375rem;
                        border: 1px solid #d1d5db;
                        width: 100%;
                        padding: 0.5rem 0.75rem;
                        color: #374151;
                        line-height: 1.5;
                    }
                    .input-field:focus {
                        outline: none;
                        --tw-ring-color: #3b82f6;
                        box-shadow: 0 0 0 2px var(--tw-ring-color);
                        border-color: var(--tw-ring-color);
                    }
                `}</style>
            </div>
        </div>
    );
};

export default Register;