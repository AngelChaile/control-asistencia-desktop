
import React from 'react';
import { HashRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Attendance from './pages/Attendance';
import ManageEmployees from './pages/ManageEmployees';
import History from './pages/History';
import Settings from './pages/Settings';
import Layout from './components/Layout';

const ProtectedRoutes: React.FC = () => {
    const { currentUser } = useAppContext();

    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Layout>
            <Outlet />
        </Layout>
    );
};

const App: React.FC = () => {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
};

const AppContent: React.FC = () => {
    const { currentUser } = useAppContext();
    return (
        <HashRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:legajo" element={<ResetPassword />} />

                <Route element={<ProtectedRoutes />}>
                    <Route path="/" element={<Attendance />} />
                    <Route path="/manage-employees" element={<ManageEmployees />} />
                    <Route path="/history" element={<History />} />
                    <Route path="/settings" element={<Settings />} />
                </Route>

                <Route path="*" element={<Navigate to={currentUser ? "/" : "/login"} replace />} />
            </Routes>
        </HashRouter>
    )
}

export default App;