
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

const Settings: React.FC = () => {
    const { changePassword, isLoading } = useAppContext();
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('error');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');

        if (newPassword !== confirmPassword) {
            setMessageType('error');
            setMessage('Las nuevas contraseñas no coinciden.');
            return;
        }

        if (newPassword.length < 3) { // Simple validation
            setMessageType('error');
            setMessage('La nueva contraseña debe tener al menos 3 caracteres.');
            return;
        }

        const result = await changePassword(oldPassword, newPassword);
        setMessageType(result.success ? 'success' : 'error');
        setMessage(result.message);

        if (result.success) {
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Configuración de la Cuenta</h1>
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-gray-700 mb-6">Cambiar Contraseña</h2>
                <form onSubmit={handleSubmit}>
                    {message && (
                         <p className={`p-3 rounded-md mb-4 text-center ${messageType === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {message}
                        </p>
                    )}
                    <div className="mb-4">
                        <label htmlFor="oldPassword" className="block text-gray-700 text-sm font-bold mb-2">Contraseña Actual</label>
                        <input
                            type="password"
                            id="oldPassword"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            className="input-field"
                            required
                        />
                    </div>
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
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 disabled:bg-blue-300"
                        >
                            {isLoading ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>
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

export default Settings;
