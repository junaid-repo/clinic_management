import React, { useEffect, useState } from 'react';
import { getDoctorsList, getQueueData, updateQueueStatus } from '../../utils/adminApi';


const QueueManager = () => {
    // --- STATE ---
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(false);

    // Timer State for "In-Cabin" patient
    const [elapsedTime, setElapsedTime] = useState(0);

    // --- INIT ---
    useEffect(() => {
        loadDoctors();
        // Simple timer increment
        const timer = setInterval(() => setElapsedTime(prev => prev + 1), 60000); // Update every minute
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (selectedDoctor) loadQueue();
    }, [selectedDoctor]);

    // --- ACTIONS ---
    const loadDoctors = async () => {
        const docs = await getDoctorsList();
        setDoctors(docs);
        if (docs.length > 0) setSelectedDoctor(docs[0]);
    };

    const loadQueue = async () => {
        setLoading(true);
        const data = await getQueueData(selectedDoctor.id);
        setQueue(data);
        setLoading(false);
    };

    const handleStatusChange = async (patientId, newStatus) => {
        // Optimistic Update
        const updatedQueue = queue.map(p => {
            if (p.id === patientId) return { ...p, status: newStatus };
            // If sending someone to "In-Cabin", move current "In-Cabin" to "Completed" automatically?
            // For now, let's keep it manual or simple logic:
            if (newStatus === 'In-Cabin' && p.status === 'In-Cabin') return { ...p, status: 'Completed' };
            return p;
        });

        setQueue(updatedQueue);
        await updateQueueStatus(patientId, newStatus);

        if (newStatus === 'In-Cabin') setElapsedTime(0); // Reset timer
    };

    const handleReorder = (index, direction) => {
        const newQueue = [...queue];
        const item = newQueue[index];

        // Remove item
        newQueue.splice(index, 1);
        // Insert at new position
        newQueue.splice(index + direction, 0, item);

        setQueue(newQueue);
        // In real app, call API to save order
    };

    // --- DERIVED STATE ---
    const inCabin = queue.find(p => p.status === 'In-Cabin');
    const waitingList = queue.filter(p => p.status === 'Waiting' || p.status === 'Hold');
    const completedList = queue.filter(p => p.status === 'Completed');

    // Calculate EWT dynamically based on position
    const calculateEWT = (index) => (index + 1) * 15; // Mock: 15 mins per patient

    // --- SUB-COMPONENTS ---
    const StatusBadge = ({ status }) => {
        const styles = {
            'Waiting': 'bg-yellow-100 text-yellow-700',
            'Hold': 'bg-red-100 text-red-700',
            'Completed': 'bg-gray-100 text-gray-500',
            'In-Cabin': 'bg-green-100 text-green-700'
        };
        return <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${styles[status]}`}>{status}</span>;
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 overflow-hidden">

            {/* Header: Doctor Tabs */}
            <div className="flex-none p-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm z-20">
                <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
                    <div>
                        <h1 className="text-2xl font-bold dark:text-white">Live Queue Control</h1>
                        <p className="text-sm text-gray-500">Manage patient flow and wait times.</p>
                    </div>
                    {/* Doctor Tabs */}
                    <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg overflow-x-auto max-w-full">
                        {doctors.map(doc => (
                            <button
                                key={doc.id}
                                onClick={() => setSelectedDoctor(doc)}
                                className={`px-4 py-2 rounded-md text-sm font-bold whitespace-nowrap transition-all ${selectedDoctor?.id === doc.id ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {doc.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-6 gap-6">

                {/* 🟢 LEFT PANEL: ACTIVE & WAITING */}
                <div className="flex-[2] flex flex-col min-w-0 space-y-6 overflow-y-auto">

                    {/* 1. IN-CABIN (Hero Card) */}
                    {inCabin ? (
                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                            <i className="fa-duotone fa-door-open absolute right-4 bottom-4 text-8xl opacity-10"></i>

                            <div className="flex justify-between items-start relative z-10">
                                <div>
                                    <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">Currently In-Cabin</span>
                                    <h2 className="text-3xl font-bold mt-2">{inCabin.name}</h2>
                                    <p className="opacity-90 flex items-center gap-2 mt-1">
                                        <i className="fa-solid fa-ticket"></i> Token #{inCabin.token} • {inCabin.issue}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-4xl font-mono font-bold">{elapsedTime} <span className="text-sm font-sans font-normal opacity-70">mins</span></div>
                                    <p className="text-xs opacity-70 mt-1">Session Duration</p>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-3 relative z-10">
                                <button
                                    onClick={() => handleStatusChange(inCabin.id, 'Completed')}
                                    className="bg-white text-green-700 hover:bg-green-50 px-6 py-2 rounded-lg font-bold shadow-md transition flex items-center gap-2"
                                >
                                    <i className="fa-duotone fa-check-double"></i> Mark Completed
                                </button>
                                <button
                                    onClick={() => handleStatusChange(inCabin.id, 'Hold')}
                                    className="bg-white/20 text-white hover:bg-white/30 px-6 py-2 rounded-lg font-bold transition"
                                >
                                    Put on Hold
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                            <i className="fa-duotone fa-user-doctor text-4xl text-gray-400 mb-2"></i>
                            <h3 className="font-bold text-gray-500 dark:text-gray-400">Doctor is Available</h3>
                            <p className="text-xs text-gray-400">Call the next patient from the waiting list.</p>
                        </div>
                    )}

                    {/* 2. WAITING LIST */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col flex-1 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                            <h3 className="font-bold text-gray-700 dark:text-white flex items-center gap-2">
                                <i className="fa-duotone fa-users-line text-blue-500"></i> Waiting List
                                <span className="bg-blue-100 text-blue-600 px-2 rounded-full text-xs">{waitingList.length}</span>
                            </h3>
                            <span className="text-xs text-gray-400">Est. Total Time: {waitingList.length * 15} mins</span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {waitingList.map((p, idx) => (
                                <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition group bg-white dark:bg-gray-800 shadow-sm">

                                    {/* Drag Handles (Mock Reorder Buttons) */}
                                    <div className="flex flex-col gap-1 text-gray-300">
                                        <button
                                            disabled={idx === 0}
                                            onClick={() => handleReorder(idx, -1)}
                                            className="hover:text-blue-500 disabled:opacity-30"
                                        ><i className="fa-solid fa-caret-up"></i></button>
                                        <button
                                            disabled={idx === waitingList.length - 1}
                                            onClick={() => handleReorder(idx, 1)}
                                            className="hover:text-blue-500 disabled:opacity-30"
                                        ><i className="fa-solid fa-caret-down"></i></button>
                                    </div>

                                    {/* Token */}
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300">
                                        {p.token}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-gray-800 dark:text-white">{p.name}</h4>
                                            {p.status === 'Hold' && <span className="text-[10px] bg-red-100 text-red-600 px-1 rounded font-bold">ON HOLD</span>}
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 flex gap-2">
                                            <span>{p.gender}, {p.age}</span> • <span>{p.issue}</span>
                                        </p>
                                    </div>

                                    {/* Stats */}
                                    <div className="text-right hidden sm:block">
                                        <p className="text-xs text-gray-400 uppercase font-bold">Est. Wait</p>
                                        <p className="font-mono font-bold text-blue-600 dark:text-blue-400">{calculateEWT(idx)} min</p>
                                    </div>

                                    {/* Action */}
                                    <button
                                        onClick={() => handleStatusChange(p.id, 'In-Cabin')}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm flex items-center gap-2 transition"
                                    >
                                        Send In <i className="fa-solid fa-arrow-right"></i>
                                    </button>
                                </div>
                            ))}

                            {waitingList.length === 0 && (
                                <div className="text-center py-10 text-gray-400">
                                    Queue is empty.
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* 🟢 RIGHT PANEL: STATS & COMPLETED */}
                <div className="flex-1 lg:max-w-sm flex flex-col space-y-6">

                    {/* Stats Card */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl text-center">
                            <span className="block text-2xl font-bold text-blue-600">{queue.length}</span>
                            <span className="text-xs font-bold text-gray-500 uppercase">Total Tokens</span>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-xl text-center">
                            <span className="block text-2xl font-bold text-green-600">{completedList.length}</span>
                            <span className="text-xs font-bold text-gray-500 uppercase">Completed</span>
                        </div>
                    </div>

                    {/* Completed History */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex-1 flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                            <h3 className="font-bold text-gray-700 dark:text-white text-sm">Recently Completed</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {completedList.map(p => (
                                <div key={p.id} className="flex justify-between items-center opacity-60 hover:opacity-100 transition">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-500">
                                            {p.token}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-gray-800 dark:text-white">{p.name}</p>
                                            <p className="text-[10px] text-gray-500">Out: {p.timeOut || 'Just now'}</p>
                                        </div>
                                    </div>
                                    <i className="fa-solid fa-check text-green-500"></i>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QueueManager;