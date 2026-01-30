import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../../utils/adminApi';

const StatCard = ({ title, value, subtext, icon, color, trend }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-start justify-between">
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-gray-800 dark:text-white">{value}</h3>
            <p className={`text-xs font-bold mt-2 ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
                {trend > 0 ? '+' : ''}{trend}% <span className="text-gray-400 font-normal">from last month</span>
            </p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>
            <i className={`fa-duotone ${icon}`}></i>
        </div>
    </div>
);

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        getDashboardStats().then(setStats);
    }, []);

    if (!stats) return <div className="p-10 text-center text-gray-400">Loading Dashboard...</div>;

    return (
        <div className="w-full space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">System overview and daily alerts.</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
                        <i className="fa-duotone fa-download mr-2"></i> Report
                    </button>
                </div>
            </div>

            {/* KPI GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value={`$${stats.monthlyRevenue}`} trend={stats.revenueGrowth} icon="fa-sack-dollar" color="bg-green-100 text-green-600 dark:bg-green-900/30" />
                <StatCard title="Active Patients" value="1,240" trend={stats.patientGrowth} icon="fa-users-medical" color="bg-blue-100 text-blue-600 dark:bg-blue-900/30" />
                <StatCard title="Today's Appointments" value={stats.todayAppointments} trend={2.1} icon="fa-calendar-check" color="bg-purple-100 text-purple-600 dark:bg-purple-900/30" />
                <StatCard title="Pending Bills" value={stats.pendingBills} trend={-5} icon="fa-file-invoice" color="bg-orange-100 text-orange-600 dark:bg-orange-900/30" />
            </div>

            {/* LOWER SECTION: ALERTS & AVAILABILITY */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Urgent Alerts */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <i className="fa-duotone fa-bell-exclamation text-red-500"></i> System Alerts
                    </h3>
                    <div className="space-y-3">
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-900/50 flex gap-3">
                            <i className="fa-duotone fa-server text-red-500 mt-1"></i>
                            <div>
                                <h4 className="text-sm font-bold text-red-800 dark:text-red-300">Backup Pending</h4>
                                <p className="text-xs text-red-600 dark:text-red-400">Last backup was 8 days ago.</p>
                            </div>
                        </div>
                        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-100 dark:border-yellow-900/50 flex gap-3">
                            <i className="fa-duotone fa-user-doctor-message text-yellow-600 mt-1"></i>
                            <div>
                                <h4 className="text-sm font-bold text-yellow-800 dark:text-yellow-300">Doctor Unavailability</h4>
                                <p className="text-xs text-yellow-600 dark:text-yellow-400">Dr. Wilson is on leave today.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Doctor Availability Chart Placeholder */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <h3 className="font-bold text-lg mb-4">Doctor Availability Live</h3>
                    {/* In a real app, use Recharts or ChartJS here */}
                    <div className="h-48 bg-gray-50 dark:bg-gray-700/50 rounded-xl flex items-center justify-center text-gray-400 flex-col gap-2 border-2 border-dashed border-gray-200 dark:border-gray-600">
                        <i className="fa-duotone fa-chart-gantt text-3xl"></i>
                        <span className="text-sm">Gantt Chart / Timeline Component goes here</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;