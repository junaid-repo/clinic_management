import React, { useEffect, useState } from 'react';
import { getAllUsers, saveUser } from '../../utils/adminApi';

const UserManagement = () => {
    const [activeTab, setActiveTab] = useState('DOCTOR'); // DOCTOR or RECEPTIONIST
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        setUsers([]); // Clear old list
        getAllUsers(activeTab).then(setUsers);
    }, [activeTab]);

    return (
        <div className="w-full space-y-6">

            {/* Header & Tabs */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white">User Management</h1>
                    <p className="text-gray-500">Manage doctors, staff, and permissions.</p>
                </div>
                <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition flex items-center gap-2">
                    <i className="fa-duotone fa-user-plus"></i> Add {activeTab === 'DOCTOR' ? 'Doctor' : 'Staff'}
                </button>
            </div>

            {/* Role Tabs */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
                {['DOCTOR', 'RECEPTIONIST'].map(role => (
                    <button
                        key={role}
                        onClick={() => setActiveTab(role)}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === role ? 'bg-white dark:bg-gray-700 shadow text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                    >
                        {role === 'DOCTOR' ? 'Doctors & Specialists' : 'Receptionists & Staff'}
                    </button>
                ))}
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 font-bold">
                    <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">{activeTab === 'DOCTOR' ? 'Specialty' : 'Role'}</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">{activeTab === 'DOCTOR' ? 'Performance' : 'Shift'}</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {users.map(user => (
                        <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                            <td className="px-6 py-4 font-medium flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                                    {user.name.charAt(0)}
                                </div>
                                {user.name}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{activeTab === 'DOCTOR' ? user.specialty : user.role}</td>
                            <td className="px-6 py-4">
                            <span className={`text-xs px-2 py-1 rounded-full font-bold border ${user.status === 'ACTIVE' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                                {user.status}
                            </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                                {activeTab === 'DOCTOR' ? (
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-gray-700 dark:text-gray-300">${user.revenue}</span>
                                        <span className="text-xs text-gray-400">({user.appointmentsToday} appts)</span>
                                    </div>
                                ) : user.shift}
                            </td>
                            <td className="px-6 py-4 text-right space-x-2">
                                <button className="text-gray-400 hover:text-blue-600"><i className="fa-duotone fa-pen-to-square"></i></button>
                                <button className="text-gray-400 hover:text-red-600"><i className="fa-duotone fa-trash-can"></i></button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                {users.length === 0 && <div className="p-8 text-center text-gray-400">Loading users...</div>}
            </div>

            {/* SIMPLE MODAL (Hidden by default) */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg p-6">
                        <h2 className="text-xl font-bold mb-4">Add New {activeTab === 'DOCTOR' ? 'Doctor' : 'Staff'}</h2>
                        <form className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <input placeholder="First Name" className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border dark:border-gray-600" />
                                <input placeholder="Last Name" className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border dark:border-gray-600" />
                            </div>
                            <input placeholder="Email Address" className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border dark:border-gray-600" />
                            {activeTab === 'DOCTOR' && (
                                <select className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border dark:border-gray-600">
                                    <option>Select Specialty...</option>
                                    <option>General Medicine</option>
                                    <option>Cardiology</option>
                                    <option>Neurology</option>
                                </select>
                            )}
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 font-medium">Cancel</button>
                                <button type="button" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold">Save User</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default UserManagement;