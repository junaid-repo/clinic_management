import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AllPatients from './pages/recep/AllPatients';
import OPDManager from './pages/recep/OPDManager';
// --- CSS & UTILS ---
import './index.css';
import { loginAPI } from './utils/adminApi.jsx';
import RecepDashboard from './pages/recep/RecepDashboard';
import BillingManager from './pages/recep/BillingManager';
import QueueManager from './pages/recep/QueueManager';

// --- COMPONENTS ---
import Layout from './components/Layout';

// --- PAGES: ADMIN ---
import AdminDashboard from './pages/admin/AdminDashboard'; // 🟢 NEW
import UserManagement from './pages/admin/UserManagement'; // 👤 NEW
import ClinicConfig from './pages/admin/ClinicConfig';     // 🏥 NEW
import AdminReports from './pages/admin/AdminReports';     // 📈 NEW
import StaffManager from './pages/admin/StaffManager';     // (Keep this if you still want the old one)

// --- PAGES: DOCTOR & RECEP ---
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import PatientRegistration from './pages/recep/PatientRegistration';

// ----------------------------------------------------------------------
// LOGIN COMPONENT
// ----------------------------------------------------------------------
const LoginPage = ({ onLogin }) => {
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await loginAPI({ username });
        onLogin(result.user);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl mx-auto flex items-center justify-center text-white text-2xl mb-4">
                        <i className="fa-duotone fa-heart-pulse"></i>
                    </div>
                    <h1 className="text-2xl font-bold">Clinic Portal</h1>
                    <p className="text-gray-500">Sign in to manage your practice</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input
                        className="w-full p-3 border rounded-lg focus:ring-2 ring-blue-500 outline-none"
                        placeholder="Username (e.g., 'admin', 'doctor', 'recep')"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                    />
                    <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
                        {loading ? "Authenticating..." : "Sign In"}
                    </button>
                </form>
                <p className="text-xs text-center text-gray-400 mt-6">
                    Hint: Type <strong>"admin"</strong>, <strong>"doctor"</strong>, or <strong>"recep"</strong> to test roles.
                </p>
            </div>
        </div>
    );
}

// ----------------------------------------------------------------------
// HELPERS
// ----------------------------------------------------------------------

const Unauthorized = () => (
    <div className="p-10 text-center">
        <h1 className="text-4xl font-bold text-red-500 mb-2">403</h1>
        <p>You do not have permission to view this page.</p>
    </div>
);

const ProtectedRoute = ({ user, allowedRoles, children }) => {
    if (!user) return <Navigate to="/" replace />;
    if (!allowedRoles.includes(user.role)) return <Unauthorized />;
    return children;
};

// ----------------------------------------------------------------------
// MAIN APP COMPONENT
// ----------------------------------------------------------------------
const App = () => {
    const [user, setUser] = useState(null);

    if (!user) return <LoginPage onLogin={setUser} />;

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout user={user} logout={() => setUser(null)} />}>

                    {/* 1. INDEX ROUTE:
                        If user is ADMIN, show the new AdminDashboard.
                        Otherwise show generic welcome message.
                    */}
                    <Route index element={
                        user.role === 'ADMIN' ? <AdminDashboard /> :
                            user.role === 'RECEPTIONIST' ? <RecepDashboard /> : // 🟢 Redirect Recep here
                                <div className="text-center pt-20 text-gray-400 text-xl">
                                    Welcome, {user.name} (Doctor Dashboard coming soon...)
                                </div>
                    } />

                    {/* 2. ADMIN ROUTES
                    */}
                    <Route path="recep/dashboard" element={
                        <ProtectedRoute user={user} allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                            <RecepDashboard />
                        </ProtectedRoute>
                    } />

                    {/* Replaced 'staff' with UserManagement, or kept both if you prefer */}
                    <Route path="admin/staff" element={
                        <ProtectedRoute user={user} allowedRoles={['ADMIN']}>
                            <UserManagement />
                        </ProtectedRoute>
                    } />

                    <Route path="admin/users" element={
                        <ProtectedRoute user={user} allowedRoles={['ADMIN']}>
                            <UserManagement />
                        </ProtectedRoute>
                    } />

                    <Route path="admin/settings" element={
                        <ProtectedRoute user={user} allowedRoles={['ADMIN']}>
                            <ClinicConfig />
                        </ProtectedRoute>
                    } />

                    <Route path="admin/reports" element={
                        <ProtectedRoute user={user} allowedRoles={['ADMIN']}>
                            <AdminReports />
                        </ProtectedRoute>
                    } />


                    {/* 3. DOCTOR ROUTES
                    */}
                    <Route path="doctor/appointments" element={
                        <ProtectedRoute user={user} allowedRoles={['DOCTOR']}>
                            <DoctorAppointments />
                        </ProtectedRoute>
                    } />


                    {/* 4. RECEPTIONIST ROUTES
                    */}
                    <Route path="recep/register" element={
                        <ProtectedRoute user={user} allowedRoles={['RECEPTIONIST']}>
                            <PatientRegistration />
                        </ProtectedRoute>
                    } />
                    {/* Add this near other Recep/Admin routes */}
                    <Route path="recep/patients" element={
                        <ProtectedRoute user={user} allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                            <AllPatients />
                        </ProtectedRoute>
                    } />
                    <Route path="recep/opd" element={
                        <ProtectedRoute user={user} allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                            <OPDManager />
                        </ProtectedRoute>
                    } />
                    <Route path="recep/billing" element={
                        <ProtectedRoute user={user} allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                            <BillingManager />
                        </ProtectedRoute>
                    } />
                    <Route path="recep/queue" element={
                        <ProtectedRoute user={user} allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                            <QueueManager />
                        </ProtectedRoute>
                    } />
                    {/* Fallback */}
                    <Route path="*" element={<div className="p-10">Page Not Found</div>} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;