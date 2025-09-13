
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const ForgotPassword = () => {
    const { validateForReset, isLoading } = useAppContext();
    const [legajo, setLegajo] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (!legajo.trim() || !email.trim()) {
            setError('Por favor, complete ambos campos.');
            return;
        }

        const result = await validateForReset(legajo, email);
        if (result.success) {
            navigate(`/reset-password/${legajo}`);
        } else {
            setError('Los datos no coinciden con ninguna cuenta registrada.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Recuperar Contraseña</h1>
                    <p className="text-gray-500 mt-2">Ingrese su legajo y correo electrónico para verificar su identidad.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</p>}
                    <div className="mb-4">
                        <label htmlFor="legajo" className="block text-gray-700 text-sm font-bold mb-2">Legajo</label>
                        <input
                            type="text"
                            id="legajo"
                            value={legajo}
                            onChange={(e) => setLegajo(e.target.value)}
                            className="input-field"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">Correo Electrónico</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 disabled:bg-blue-300"
                    >
                        {isLoading ? 'Verificando...' : 'Verificar y Continuar'}
                    </button>
                </form>
                <p className="text-center text-gray-600 text-sm mt-6">
                    ¿Recordó su contraseña?{' '}
                    <Link to="/login" className="font-bold text-blue-600 hover:text-blue-800">
                        Volver al inicio de sesión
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

export default ForgotPassword;
