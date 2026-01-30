import React, { useEffect, useState } from 'react';
import { getStaffList } from '../../utils/adminApi.jsx';

const StaffManager = () => {
    const [staff, setStaff] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getStaffList().then(data => {
            setStaff(data);
            setIsLoading(false);
        });
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Staff Management</h1>
                    <p className="text-gray-500 text-sm">Manage doctors, receptionists, and permissions.</p>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-lg shadow-blue-500/30 flex items-center gap-2 transition">
                    <i className="fa-duotone fa-user-plus"></i> Add Employee
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 font-bold">
                    <tr>
                        <th className="px-6 py-4">Employee Name</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Department</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {isLoading ? (
                        <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-400">Loading staff data...</td></tr>
                    ) : staff.map((member) => (
                        <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                                        {member.name.charAt(0)}
                                    </div>
                                    <span className="font-medium">{member.name}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-bold
                    ${member.role === 'DOCTOR' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                    {member.role}
                  </span>
                            </td>
                            <td className="px-6 py-4 text-gray-500 text-sm">{member.department}</td>
                            <td className="px-6 py-4">
                   <span className="flex items-center gap-2 text-sm text-green-600 font-medium">
                     <span className="w-2 h-2 rounded-full bg-green-500"></span> {member.status}
                   </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="text-gray-400 hover:text-blue-600 transition mx-2"><i className="fa-duotone fa-pen"></i></button>
                                <button className="text-gray-400 hover:text-red-600 transition"><i className="fa-duotone fa-trash"></i></button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default StaffManager;