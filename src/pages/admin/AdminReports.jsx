import React, { useEffect, useState } from 'react';
import { getFinancialReports, getAuditLogs } from '../../utils/adminApi';

const AdminReports = () => {
    const [financials, setFinancials] = useState(null);
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        getFinancialReports('MONTHLY').then(setFinancials);
        getAuditLogs().then(setLogs);
    }, []);

    return (
        <div className="w-full space-y-8">

            {/* SECTION 1: FINANCIALS */}
            <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <i className="fa-duotone fa-chart-line-up text-blue-600"></i> Financial Performance
                </h2>

                {financials && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <p className="opacity-80 text-sm font-medium">Total Revenue (Monthly)</p>
                            <h3 className="text-3xl font-bold mt-1">${financials.totalRevenue.toLocaleString()}</h3>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700 shadow-sm">
                            <p className="text-gray-500 text-sm font-medium">Pending Payments</p>
                            <h3 className="text-3xl font-bold mt-1 text-red-500">${financials.pendingPayments.toLocaleString()}</h3>
                        </div>
                    </div>
                )}

                {/* Transaction Table */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 font-bold">Recent Transactions</div>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500">
                        <tr>
                            <th className="px-6 py-3">ID</th>
                            <th className="px-6 py-3">Patient</th>
                            <th className="px-6 py-3">Doctor</th>
                            <th className="px-6 py-3">Amount</th>
                            <th className="px-6 py-3">Status</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {financials?.transactions.map(t => (
                            <tr key={t.id}>
                                <td className="px-6 py-3 font-mono text-gray-500">#{t.id}</td>
                                <td className="px-6 py-3 font-medium">{t.patient}</td>
                                <td className="px-6 py-3 text-gray-500">{t.doctor}</td>
                                <td className="px-6 py-3 font-bold">${t.amount}</td>
                                <td className="px-6 py-3">
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${t.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                    {t.status}
                                </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* SECTION 2: AUDIT LOGS */}
            <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <i className="fa-duotone fa-shield-check text-purple-600"></i> Security & Audit Logs
                </h2>
                <div className="bg-gray-900 text-gray-300 rounded-2xl p-6 font-mono text-sm max-h-96 overflow-auto shadow-inner">
                    {logs.map((log, index) => (
                        <div key={log.id} className="mb-3 border-b border-gray-800 pb-3 last:border-0 last:pb-0">
                            <div className="flex items-center gap-3 mb-1">
                                <span className="text-yellow-500">[{log.timestamp}]</span>
                                <span className="font-bold text-white">{log.action}</span>
                                <span className="text-xs bg-gray-700 px-2 py-0.5 rounded text-gray-300">User: {log.user}</span>
                            </div>
                            <p className="pl-0 opacity-80">> {log.details}</p>
                        </div>
                    ))}
                    {logs.length === 0 && <p>Loading logs...</p>}
                </div>
            </div>

        </div>
    );
};
export default AdminReports;