import React, { useEffect, useState } from 'react';
import { getAppointments } from '../../utils/adminApi.jsx';

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        getAppointments().then(data => setAppointments(data));
    }, []);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-8rem)]">

            {/* LEFT: Appointment List */}
            <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="font-bold text-lg">Today's Queue</h2>
                    <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs font-bold">{appointments.length}</span>
                </div>
                <div className="overflow-y-auto flex-1 p-2 space-y-2">
                    {appointments.map(apt => (
                        <div key={apt.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-blue-500 cursor-pointer transition group bg-gray-50 dark:bg-gray-800/50">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold group-hover:text-blue-600">{apt.patient}</h3>
                                <span className="text-xs font-mono bg-white dark:bg-gray-700 px-2 py-1 rounded border dark:border-gray-600">{apt.time}</span>
                            </div>
                            <div className="flex justify-between items-end">
                                <p className="text-xs text-gray-500">{apt.type} • {apt.age} yrs</p>
                                <i className="fa-duotone fa-chevron-right text-gray-300 group-hover:text-blue-500"></i>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT: Patient Detail & Prescription (Placeholder) */}
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                    <i className="fa-duotone fa-user-doctor text-4xl text-gray-400"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200">Select a Patient</h3>
                <p className="text-gray-500 max-w-sm mt-2">Click on an appointment from the left sidebar to view patient history, vitals, and write a prescription.</p>
            </div>
        </div>
    );
};
export default DoctorAppointments;