
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const Login: React.FC = () => {
    const { login, isLoading, resetAppData } = useAppContext();
    const [legajo, setLegajo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (legajo && password) {
            const result = await login(legajo, password);
            if (result.success) {
                navigate('/');
            } else {
                setError(result.message);
            }
        }
    };

    const handleReset = () => {
        if (window.confirm("¿Está seguro de que desea borrar todos los datos de la aplicación? Esto es útil si la aplicación no carga correctamente. Deberá registrarse de nuevo.")) {
            resetAppData();
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <img src="https://picsum.photos/100/100?grayscale" alt="Logo Morón" className="mx-auto h-24 w-24 rounded-full mb-4" />
                    <h1 className="text-3xl font-bold text-gray-800">Control de Asistencia</h1>
                    <p className="text-gray-500 mt-2">Municipio de Morón</p>
                </div>
                <form onSubmit={handleLogin}>
                    {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</p>}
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
                        <label htmlFor="password" className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                     <div className="text-right text-sm mb-6">
                        <Link to="/forgot-password" className="font-medium text-blue-600 hover:text-blue-800">
                            ¿Olvidó su contraseña?
                        </Link>
                    </div>
                    <button
                        type="submit"
                        disabled={!legajo || !password || isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
                    </button>
                </form>
                <p className="text-center text-gray-600 text-sm mt-6">
                    ¿No tiene una cuenta?{' '}
                    <Link to="/register" className="font-bold text-blue-600 hover:text-blue-800">
                        Regístrese aquí
                    </Link>
                </p>
                <div className="text-center mt-4">
                     <button onClick={handleReset} className="text-xs text-gray-500 hover:text-red-600 underline">
                        ¿Problemas para cargar? Reiniciar datos de prueba
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;