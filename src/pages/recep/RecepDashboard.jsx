import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecepDashboardStats } from '../../utils/adminApi';

const RecepDashboard = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const res = await getRecepDashboardStats();
            setData(res);
            setLoading(false);
        };
        load();
    }, []);

    // --- COMPONENTS ---
    const QuickAction = ({ label, icon, color, path }) => (
        <button
            onClick={() => navigate(path)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-transform hover:-translate-y-1 hover:shadow-md bg-white dark:bg-gray-800 group`}
        >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2 transition-colors ${color} bg-opacity-10 group-hover:bg-opacity-20`}>
                <i className={`fa-duotone ${icon}`}></i>
            </div>
            <span className="font-bold text-sm text-gray-700 dark:text-gray-200">{label}</span>
        </button>
    );

    const StatCard = ({ label, value, icon, bgClass, textClass }) => (
        <div className={`p-4 rounded-2xl border flex items-center justify-between ${bgClass}`}>
            <div>
                <p className={`text-xs font-bold uppercase ${textClass} opacity-70`}>{label}</p>
                <h3 className={`text-2xl font-bold ${textClass}`}>{value}</h3>
            </div>
            <i className={`fa-duotone ${icon} text-3xl ${textClass} opacity-50`}></i>
        </div>
    );

    const DoctorStatusCard = ({ doc }) => {
        const getStatusColor = (s) => {
            if (s === 'Available') return 'bg-green-500';
            if (s === 'Busy') return 'bg-red-500';
            return 'bg-yellow-500';
        };

        return (
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="relative">
                    <div className="w-10 h-10 bg-white dark:bg-gray-600 rounded-full flex items-center justify-center shadow-sm text-gray-500">
                        <i className="fa-solid fa-user-doctor"></i>
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-700 ${getStatusColor(doc.status)}`}></div>
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-gray-800 dark:text-white truncate">{doc.name}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{doc.specialty}</p>
                </div>
                <div className="text-right">
                    <span className="block text-[10px] font-bold uppercase text-gray-400">Room</span>
                    <span className="block font-bold text-sm text-gray-700 dark:text-gray-200">{doc.currentRoom}</span>
                </div>
            </div>
        );
    };

    if (loading) return <div className="p-20 text-center text-gray-400">Loading Dashboard...</div>;

    return (
        <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 overflow-y-auto">

            {/* 1. HEADER & WELCOME */}
            <div className="p-6 md:p-8 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 max-w-7xl mx-auto w-full">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Reception Desk</h1>
                        <p className="text-gray-500 mt-1">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>

                    {/* KPI Quick Look */}
                    <div className="flex gap-4">
                        <div className="text-right px-4 border-r dark:border-gray-600">
                            <span className="block text-2xl font-bold text-blue-600">{data.metrics.walkIns}</span>
                            <span className="text-xs font-bold text-gray-400 uppercase">Walk-Ins</span>
                        </div>
                        <div className="text-right">
                            <span className="block text-2xl font-bold text-orange-500">{data.metrics.pendingBills}</span>
                            <span className="text-xs font-bold text-gray-400 uppercase">Pending Bills</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">

                {/* 2. QUICK ACTIONS ROW */}
                <div>
                    <h3 className="text-xs font-bold uppercase text-gray-400 mb-4 tracking-wide">Quick Actions</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <QuickAction label="New Patient" icon="fa-user-plus" color="text-blue-600 bg-blue-100" path="/recep/register" />
                        <QuickAction label="OPD & Booking" icon="fa-calendar-clock" color="text-purple-600 bg-purple-100" path="/recep/opd" />
                        <QuickAction label="Billing" icon="fa-file-invoice-dollar" color="text-green-600 bg-green-100" path="/recep/billing" />
                        <QuickAction label="Patients List" icon="fa-users-medical" color="text-orange-600 bg-orange-100" path="/recep/patients" />
                    </div>
                </div>

                {/* 3. MAIN DASHBOARD GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* LEFT COLUMN: LIVE FLOW (Timeline) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg dark:text-white">Today's Live Flow</h3>
                            <button className="text-xs font-bold text-blue-600 hover:underline">View Full Schedule</button>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                            <div className="relative border-l-2 border-gray-100 dark:border-gray-700 ml-3 space-y-8">

                                {data.todayFlow.map((item, idx) => (
                                    <div key={idx} className="relative pl-8">
                                        {/* Timeline Dot */}
                                        <div className={`
                                            absolute -left-[9px] top-1 w-5 h-5 rounded-full border-4 border-white dark:border-gray-800
                                            ${item.type === 'Alert' ? 'bg-red-500' : 'bg-blue-500'}
                                        `}></div>

                                        {/* Card Content */}
                                        {item.type === 'Alert' ? (
                                            <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-900/50 flex gap-3 items-start">
                                                <i className="fa-duotone fa-triangle-exclamation text-red-500 mt-1"></i>
                                                <div>
                                                    <span className="text-xs font-bold text-red-400">{item.time}</span>
                                                    <p className="font-bold text-red-700 dark:text-red-200 text-sm">{item.message}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex justify-between items-start group">
                                                <div>
                                                    <span className="block text-xs font-bold text-gray-400 mb-0.5">{item.time}</span>
                                                    <h4 className="font-bold text-gray-800 dark:text-white">{item.patient}</h4>
                                                    <p className="text-xs text-gray-500">{item.doctor} • {item.type}</p>
                                                </div>
                                                <span className={`
                                                    text-[10px] uppercase font-bold px-2 py-1 rounded
                                                    ${item.status === 'Completed' ? 'bg-green-100 text-green-700'
                                                    : item.status === 'Waiting' ? 'bg-orange-100 text-orange-700'
                                                        : item.status === 'Canceled' ? 'bg-red-100 text-red-700'
                                                            : 'bg-gray-100 text-gray-600'}
                                                `}>
                                                    {item.status}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}

                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: DOCTORS & NOTICES */}
                    <div className="space-y-6">

                        {/* Doctors Status */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                            <h3 className="font-bold text-lg dark:text-white mb-4">Doctors on Duty</h3>
                            <div className="space-y-3">
                                {data.doctorStatus.map(doc => (
                                    <DoctorStatusCard key={doc.id} doc={doc} />
                                ))}
                            </div>
                        </div>

                        {/* Clinic Announcements */}
                        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white">
                            <div className="flex items-center gap-2 mb-4">
                                <i className="fa-duotone fa-bullhorn text-xl"></i>
                                <h3 className="font-bold text-lg">Announcements</h3>
                            </div>
                            <ul className="space-y-3">
                                {data.notices.map((note, i) => (
                                    <li key={i} className="text-sm opacity-90 border-b border-white/20 pb-2 last:border-0 last:pb-0">
                                        {note}
                                    </li>
                                ))}
                            </ul>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
};

export default RecepDashboard;