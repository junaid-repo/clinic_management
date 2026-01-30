import React, { useEffect, useState } from 'react';
import { getBillableServices, getInvoiceHistory, createInvoice } from '../../utils/adminApi';

const BillingManager = () => {
    // --- STATE ---
    const [services, setServices] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    // Invoice Form State
    const [patientName, setPatientName] = useState('');
    const [billItems, setBillItems] = useState([]); // { serviceId, name, price, qty }
    const [discount, setDiscount] = useState(0);
    const [taxRate, setTaxRate] = useState(18); // %

    // Payment State
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [amountPaid, setAmountPaid] = useState(''); // For partial payments

    // UI State
    const [activeTab, setActiveTab] = useState('NEW_BILL'); // NEW_BILL | HISTORY
    const [generatedInvoice, setGeneratedInvoice] = useState(null); // To show success modal

    // --- INIT ---
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [svc, hist] = await Promise.all([getBillableServices(), getInvoiceHistory()]);
        setServices(svc);
        setHistory(hist);
    };

    // --- CALCULATIONS ---
    const subTotal = billItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const taxAmount = (subTotal * taxRate) / 100;
    const grandTotal = Math.round(subTotal + taxAmount - discount);
    const balanceDue = grandTotal - (Number(amountPaid) || 0);

    // --- HANDLERS ---
    const addItem = (serviceId) => {
        const service = services.find(s => s.id === Number(serviceId));
        if (!service) return;

        setBillItems([...billItems, { ...service, qty: 1 }]);
    };

    const updateItemQty = (index, qty) => {
        const newItems = [...billItems];
        newItems[index].qty = Number(qty);
        setBillItems(newItems);
    };

    const removeItem = (index) => {
        const newItems = billItems.filter((_, i) => i !== index);
        setBillItems(newItems);
    };

    const handleGenerateBill = async () => {
        if (!patientName || billItems.length === 0) return alert("Please fill patient details and add items.");

        setLoading(true);

        // Determine Status based on payment
        let status = 'Pending';
        if (Number(amountPaid) >= grandTotal) status = 'Paid';
        else if (Number(amountPaid) > 0) status = 'Partial';

        const payload = {
            patientName,
            items: billItems,
            totals: { subTotal, taxAmount, discount, grandTotal, amountPaid },
            payment: { method: paymentMethod, status }
        };

        const res = await createInvoice(payload);

        setGeneratedInvoice({ ...payload, id: res.invoiceId });
        setLoading(false);

        // Refresh History
        setHistory([
            { id: res.invoiceId, patient: patientName, date: new Date().toISOString().split('T')[0], amount: grandTotal, status, method: paymentMethod },
            ...history
        ]);

        // Reset Form
        setPatientName('');
        setBillItems([]);
        setAmountPaid('');
        setDiscount(0);
    };

    // --- RENDER HELPERS ---
    const StatusBadge = ({ status }) => {
        const colors = {
            'Paid': 'bg-green-100 text-green-700',
            'Pending': 'bg-yellow-100 text-yellow-700',
            'Partial': 'bg-orange-100 text-orange-700',
            'Refunded': 'bg-red-100 text-red-700',
        };
        return <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${colors[status] || 'bg-gray-100'}`}>{status}</span>;
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 overflow-hidden relative">

            {/* Header */}
            <div className="flex-none p-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white">Billing & Payments</h1>
                    <p className="text-sm text-gray-500">Create invoices and track revenue.</p>
                </div>

                {/* Mobile/Tablet Tabs */}
                <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('NEW_BILL')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'NEW_BILL' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                    >
                        <i className="fa-duotone fa-file-invoice-dollar mr-2"></i> New Invoice
                    </button>
                    <button
                        onClick={() => setActiveTab('HISTORY')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'HISTORY' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                    >
                        <i className="fa-duotone fa-clock-rotate-left mr-2"></i> History
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">

                {/* 🟢 LEFT PANEL: INVOICE BUILDER (Visible if NEW_BILL or Desktop) */}
                <div className={`flex-1 overflow-y-auto p-6 ${activeTab === 'NEW_BILL' ? 'block' : 'hidden lg:block'}`}>
                    <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col h-full">

                        {/* 1. Patient Details */}
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Bill To</h3>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search Patient Name or Phone..."
                                    value={patientName}
                                    onChange={(e) => setPatientName(e.target.value)}
                                    className="w-full text-lg font-bold p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <i className="fa-duotone fa-magnifying-glass absolute right-4 top-4 text-gray-400"></i>
                            </div>
                        </div>

                        {/* 2. Items Table */}
                        <div className="flex-1 p-6 overflow-y-auto min-h-[300px]">
                            <table className="w-full text-left">
                                <thead className="text-xs uppercase text-gray-400 border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="pb-2 pl-2">Item / Service</th>
                                    <th className="pb-2 text-center w-20">Cost</th>
                                    <th className="pb-2 text-center w-20">Qty</th>
                                    <th className="pb-2 text-right w-24">Total</th>
                                    <th className="pb-2 w-10"></th>
                                </tr>
                                </thead>
                                <tbody className="text-sm">
                                {billItems.length === 0 && (
                                    <tr><td colSpan="5" className="text-center py-10 text-gray-400 italic">No items added. Select a service below.</td></tr>
                                )}
                                {billItems.map((item, idx) => (
                                    <tr key={idx} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 group">
                                        <td className="py-3 pl-2 font-medium">{item.name}</td>
                                        <td className="py-3 text-center text-gray-500">{item.price}</td>
                                        <td className="py-3 text-center">
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.qty}
                                                onChange={(e) => updateItemQty(idx, e.target.value)}
                                                className="w-12 text-center bg-gray-100 dark:bg-gray-700 rounded p-1"
                                            />
                                        </td>
                                        <td className="py-3 text-right font-bold">{item.price * item.qty}</td>
                                        <td className="py-3 text-center">
                                            <button onClick={() => removeItem(idx)} className="text-gray-300 hover:text-red-500"><i className="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>

                            {/* Add Item Bar */}
                            <div className="mt-4 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700">
                                <select
                                    onChange={(e) => { addItem(e.target.value); e.target.value = ""; }}
                                    className="w-full p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 font-bold rounded-xl outline-none cursor-pointer"
                                >
                                    <option value="">+ Add Service / Procedure</option>
                                    {services.map(s => <option key={s.id} value={s.id}>{s.name} - ₹{s.price}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* 3. Summary & Payment */}
                        <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-b-2xl border-t border-gray-200 dark:border-gray-700">
                            <div className="flex flex-col md:flex-row gap-8">

                                {/* Payment Controls */}
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">Payment Method</label>
                                        <div className="flex gap-2 mt-1">
                                            {['Cash', 'Card', 'UPI', 'Insurance'].map(m => (
                                                <button
                                                    key={m}
                                                    onClick={() => setPaymentMethod(m)}
                                                    className={`px-3 py-2 rounded-lg text-xs font-bold border ${paymentMethod === m ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'}`}
                                                >
                                                    {m}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">Amount Received</label>
                                        <div className="relative mt-1">
                                            <span className="absolute left-3 top-2.5 text-gray-400 font-bold">₹</span>
                                            <input
                                                type="number"
                                                value={amountPaid}
                                                onChange={(e) => setAmountPaid(e.target.value)}
                                                className="w-full pl-8 p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 font-bold"
                                                placeholder={grandTotal}
                                            />
                                        </div>
                                        {Number(amountPaid) > 0 && Number(amountPaid) < grandTotal && (
                                            <p className="text-xs text-orange-500 font-bold mt-1">Partial Payment: ₹{grandTotal - Number(amountPaid)} Pending</p>
                                        )}
                                    </div>
                                </div>

                                {/* Totals Display */}
                                <div className="w-full md:w-64 space-y-2 text-right">
                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>Subtotal</span>
                                        <span>₹{subTotal}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>Tax ({taxRate}%)</span>
                                        <span>₹{taxAmount.toFixed(0)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-red-500 items-center">
                                        <span>Discount</span>
                                        <input
                                            type="number"
                                            value={discount}
                                            onChange={(e) => setDiscount(Number(e.target.value))}
                                            className="w-16 text-right p-1 bg-red-50 rounded text-xs border border-red-100 outline-none"
                                        />
                                    </div>
                                    <div className="flex justify-between text-xl font-bold text-gray-800 dark:text-white pt-2 border-t dark:border-gray-700">
                                        <span>Total</span>
                                        <span>₹{grandTotal}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-6 flex gap-3">
                                <button className="flex-1 py-3 text-gray-500 font-bold hover:bg-gray-200 rounded-xl transition">Save as Draft</button>
                                <button
                                    onClick={handleGenerateBill}
                                    disabled={loading}
                                    className="flex-[2] py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2"
                                >
                                    {loading ? <i className="fa-duotone fa-spinner-third fa-spin"></i> : <i className="fa-duotone fa-print"></i>}
                                    Generate Invoice
                                </button>
                            </div>
                        </div>

                    </div>
                </div>

                {/* 🟢 RIGHT PANEL: HISTORY (Visible if HISTORY or Desktop) */}
                <div className={`w-full lg:w-[400px] border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex flex-col ${activeTab === 'HISTORY' ? 'block' : 'hidden lg:flex'}`}>
                    <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                        <h3 className="font-bold text-gray-700 dark:text-white mb-3">Recent Transactions</h3>
                        <div className="flex gap-2">
                            <input type="date" className="w-full p-2 text-xs border rounded bg-white dark:bg-gray-800 dark:text-white" />
                            <select className="p-2 text-xs border rounded bg-white dark:bg-gray-800 dark:text-white">
                                <option>All Status</option>
                                <option>Paid</option>
                                <option>Pending</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {history.map(inv => (
                            <div key={inv.id} className="p-3 border border-gray-100 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer group">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="font-bold text-sm dark:text-white">{inv.patient}</h4>
                                    <span className="font-bold text-sm text-gray-800 dark:text-white">₹{inv.amount}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs text-gray-500">
                                    <span>{inv.id} • {inv.date}</span>
                                    <StatusBadge status={inv.status} />
                                </div>
                                <div className="mt-2 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-[10px] bg-gray-100 px-1 rounded">{inv.method}</span>
                                    <button className="text-blue-600 font-bold text-xs hover:underline">View Receipt</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* 🟢 SUCCESS MODAL */}
            {generatedInvoice && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-2xl shadow-2xl p-6 text-center animate-in zoom-in">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                            <i className="fa-duotone fa-check"></i>
                        </div>
                        <h2 className="text-xl font-bold dark:text-white">Invoice Generated!</h2>
                        <p className="text-gray-500 text-sm mt-1 mb-6">ID: <span className="font-mono text-gray-800 dark:text-gray-300">{generatedInvoice.id}</span></p>

                        <div className="flex flex-col gap-3">
                            <button onClick={() => setGeneratedInvoice(null)} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2">
                                <i className="fa-duotone fa-print"></i> Print Receipt
                            </button>
                            <button onClick={() => setGeneratedInvoice(null)} className="w-full py-3 bg-gray-100 text-gray-600 font-bold rounded-xl">
                                Close & New Bill
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default BillingManager;