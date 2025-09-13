
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const ResetPassword = () => {
    const { resetPassword, isLoading } = useAppContext();
    const { legajo } = useParams<{ legajo: string }>();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        if (!legajo) {
             setError('No se ha proporcionado un legajo válido.');
            return;
        }

        const result = await resetPassword(legajo, newPassword);
        if (result.success) {
            setSuccess('Contraseña restablecida con éxito. Redirigiendo al inicio de sesión...');
            setTimeout(() => navigate('/login'), 2500);
        } else {
            setError('Ocurrió un error al restablecer la contraseña. Inténtelo de nuevo.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Establecer Nueva Contraseña</h1>
                    <p className="text-gray-500 mt-2">Ingrese su nueva contraseña para la cuenta con legajo: <strong>{legajo}</strong></p>
                </div>
                <form onSubmit={handleSubmit}>
                    {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</p>}
                    {success && <p className="bg-green-100 text-green-700 p-3 rounded-md mb-4 text-center">{success}</p>}
                    
                    <div className="mb-4">
                        <label htmlFor="newPassword" className="block text-gray-700 text-sm font-bold mb-2">Nueva Contraseña</label>
                        <input
                            type="password"
                            id="newPassword"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="input-field"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="confirmPassword" className="block text-gray-700 text-sm font-bold mb-2">Confirmar Nueva Contraseña</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="input-field"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading || !!success}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 disabled:bg-blue-300"
                    >
                        {isLoading ? 'Guardando...' : 'Restablecer Contraseña'}
                    </button>
                </form>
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

export default ResetPassword;
