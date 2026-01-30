import React, { useState } from 'react';

const ConfigSection = ({ title, children }) => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 dark:text-gray-200">{title}</h3>
            <button className="text-xs font-bold text-blue-600 hover:underline">Save Changes</button>
        </div>
        <div className="p-6">{children}</div>
    </div>
);

const Toggle = ({ label, checked }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <div className={`w-11 h-6 rounded-full flex items-center px-0.5 cursor-pointer transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
            <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}></div>
        </div>
    </div>
);

const ClinicConfig = () => {
    return (
        <div className="w-full max-w-5xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold dark:text-white">Clinic Configuration</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Clinic Details */}
                <ConfigSection title="Clinic Details">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Clinic Name</label>
                            <input type="text" defaultValue="City Care Clinic" className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Phone</label>
                                <input type="text" defaultValue="+91 98765 43210" className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Default Tax (%)</label>
                                <input type="number" defaultValue="18" className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Address</label>
                            <textarea rows="3" defaultValue="123 Health Avenue, Tech City, West Bengal" className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"></textarea>
                        </div>
                    </div>
                </ConfigSection>

                {/* System Toggles */}
                <ConfigSection title="System Preferences">
                    <Toggle label="Enable SMS Notifications" checked={true} />
                    <Toggle label="Enable Email Notifications" checked={true} />
                    <Toggle label="Allow Patient Online Booking" checked={true} />
                    <Toggle label="Maintenance Mode (Close Clinic)" checked={false} />
                    <Toggle label="Auto-Generate Invoices" checked={true} />
                </ConfigSection>

                {/* Backup & Data */}
                <ConfigSection title="Data & Maintenance">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="font-bold text-sm">Last Backup</p>
                            <p className="text-xs text-gray-500">2 days ago (14.2 MB)</p>
                        </div>
                        <button className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-xs font-bold rounded hover:bg-gray-200">Download</button>
                    </div>
                    <button className="w-full py-2 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold rounded-lg border border-blue-100 dark:border-blue-800 flex items-center justify-center gap-2">
                        <i className="fa-duotone fa-cloud-arrow-up"></i> Trigger Manual Backup
                    </button>
                </ConfigSection>
            </div>
        </div>
    );
};
export default ClinicConfig;