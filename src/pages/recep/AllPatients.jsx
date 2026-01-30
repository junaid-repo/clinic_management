import React, { useEffect, useState } from 'react';
import { getAllPatients, getPatientFullDetails, updatePatient } from '../../utils/adminApi';

const AllPatients = () => {
    // --- MAIN STATE ---
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(15);
    const [totalPages, setTotalPages] = useState(0);

    // --- SELECTION & MODAL STATE ---
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [loadingDetails, setLoadingDetails] = useState(false);

    // 1. EDIT MODAL STATE
    const [isEditMode, setIsEditMode] = useState(false);
    const [editForm, setEditForm] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // 2. PRESCRIPTION DRILL-DOWN STATE
    const [selectedPrescription, setSelectedPrescription] = useState(null);
    const [isPdfOpen, setIsPdfOpen] = useState(false); // PDF Viewer State

    // --- EFFECTS ---
    useEffect(() => {
        fetchPatients();
    }, [page, pageSize]);

    const fetchPatients = async () => {
        setLoading(true);
        const data = await getAllPatients(page, pageSize);
        setPatients(data.content);
        setTotalPages(data.totalPages);
        setLoading(false);
    };

    const handleRowClick = async (id) => {
        if (selectedPatient?.id === id && detailsOpen) return;
        setLoadingDetails(true);
        setDetailsOpen(true);

        setIsEditMode(false);
        setSelectedPrescription(null);

        const details = await getPatientFullDetails(id);
        setSelectedPatient(details);
        setLoadingDetails(false);
    };

    const closeDetails = () => {
        setDetailsOpen(false);
        setTimeout(() => {
            setSelectedPatient(null);
            setIsEditMode(false);
        }, 300);
    };

    // --- HANDLERS ---
    const openEditModal = () => {
        setEditForm({
            basic: { ...selectedPatient.basic },
            vitals: { ...selectedPatient.vitals }
        });
        setIsEditMode(true);
    };

    const handleEditChange = (section, field, value) => {
        setEditForm(prev => ({
            ...prev,
            [section]: { ...prev[section], [field]: value }
        }));
    };

    const saveEdit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        await updatePatient(selectedPatient.id, editForm);

        setSelectedPatient(prev => ({
            ...prev,
            basic: editForm.basic,
            vitals: editForm.vitals
        }));

        setIsSaving(false);
        setIsEditMode(false);
    };

    // --- SUB-COMPONENTS ---
    const VitalCard = ({ label, value, icon, color }) => (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-600 flex items-center gap-3 shadow-sm">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${color} bg-opacity-20`}>
                <i className={`fa-duotone ${icon}`}></i>
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">{label}</p>
                <p className="font-bold text-gray-700 dark:text-gray-200">{value}</p>
            </div>
        </div>
    );

    const PatientDetailsContent = () => {
        if (loadingDetails || !selectedPatient) {
            return <div className="h-full flex items-center justify-center"><i className="fa-duotone fa-spinner-third fa-spin text-3xl text-blue-600"></i></div>;
        }

        return (
            <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 overflow-hidden">
                {/* Header */}
                <div className="flex-none p-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex items-center justify-between shadow-sm z-10">
                    <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full text-white flex items-center justify-center text-xl font-bold shadow-md flex-shrink-0">
                            {selectedPatient.basic.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white truncate">{selectedPatient.basic.name}</h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {selectedPatient.basic.gender}, {selectedPatient.basic.age} yrs
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={openEditModal}
                            className="w-9 h-9 bg-gray-100 hover:bg-blue-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-600 hover:text-blue-600 transition"
                            title="Edit Details"
                        >
                            <i className="fa-duotone fa-pen"></i>
                        </button>
                        <button onClick={closeDetails} className="lg:hidden w-9 h-9 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500">
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Vitals Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <VitalCard label="BP" value={selectedPatient.vitals.bp} icon="fa-heart-pulse" color="text-red-500 bg-red-500" />
                        <VitalCard label="Sugar" value={selectedPatient.vitals.sugar} icon="fa-droplet" color="text-orange-500 bg-orange-500" />
                        <VitalCard label="Weight" value={selectedPatient.vitals.weight + ' kg'} icon="fa-weight-scale" color="text-blue-500 bg-blue-500" />
                        <VitalCard label="SpO2" value={selectedPatient.vitals.spo2 + '%'} icon="fa-lungs" color="text-teal-500 bg-teal-500" />
                    </div>

                    {/* Contact Info */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-sm text-blue-800 dark:text-blue-300 space-y-2">
                        <div className="flex items-start gap-3">
                            <i className="fa-duotone fa-location-dot mt-1"></i>
                            <span className="leading-snug">{selectedPatient.basic.address}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <i className="fa-duotone fa-phone"></i>
                            <span>{selectedPatient.basic.phone}</span>
                        </div>
                    </div>

                    {/* 💊 PRESCRIPTION HISTORY SECTION */}
                    <div>
                        <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 tracking-wide flex items-center gap-2">
                            <i className="fa-duotone fa-file-prescription"></i> Prescription History
                        </h3>
                        <div className="space-y-3">
                            {selectedPatient.prescriptions.map((rx) => (
                                <div
                                    key={rx.id}
                                    onClick={() => setSelectedPrescription(rx)}
                                    className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition cursor-pointer group relative overflow-hidden"
                                >
                                    {/* Left Accent Bar */}
                                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${rx.status === 'Active' ? 'bg-green-500' : 'bg-gray-300'}`}></div>

                                    <div className="flex justify-between items-start mb-2 pl-2">
                                        <div>
                                            <h4 className="font-bold text-gray-800 dark:text-white text-sm">{rx.diagnosis}</h4>
                                            {/* 🟢 CHANGE 1: Doctor Name + Rx Number */}
                                            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-0.5">
                                                {rx.doctor} <span className="text-gray-400 mx-1">•</span> <span className="font-mono text-gray-500 dark:text-gray-400 uppercase">#{rx.id}</span>
                                            </p>
                                        </div>
                                        <div className="text-center bg-gray-50 dark:bg-gray-700 rounded-lg px-2 py-1">
                                            <span className="block text-xs text-gray-400 font-bold uppercase">Visits</span>
                                            <span className="block font-bold text-gray-700 dark:text-white">{rx.visitCount}</span>
                                        </div>
                                    </div>

                                    <div className="pl-2 flex justify-between items-end mt-3 border-t border-gray-50 dark:border-gray-700 pt-2">
                                        <span className="text-xs text-gray-400">Started: {rx.startDate}</span>

                                        {/* 🟢 CHANGE 2: View PDF Button Restored */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation(); // Prevent opening Timeline modal
                                                setIsPdfOpen(true);
                                            }}
                                            className="text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 px-3 py-1.5 rounded-lg flex items-center gap-2 transition"
                                        >
                                            <i className="fa-duotone fa-file-pdf"></i> View PDF
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-row h-[calc(100vh-4rem)] -m-6 overflow-hidden bg-gray-50 dark:bg-gray-900 relative">

            {/* 🟢 LEFT PANEL: TABLE */}
            <div className="flex-1 flex flex-col min-w-0 border-r border-gray-200 dark:border-gray-700 transition-all duration-300">
                {/* Header */}
                <div className="flex-none p-6 flex flex-col sm:flex-row justify-between items-end gap-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-20">
                    <div>
                        <h1 className="text-2xl font-bold dark:text-white">Patient Database</h1>
                        <p className="text-gray-500 text-sm">Managing {totalPages * pageSize} records</p>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 p-2 rounded-lg w-full sm:w-auto">
                        <i className="fa-duotone fa-magnifying-glass text-gray-400 ml-1"></i>
                        <input type="text" placeholder="Search patients..." className="bg-transparent outline-none text-sm w-full sm:w-64 dark:text-white" />
                    </div>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-auto bg-white dark:bg-gray-800">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 font-bold sticky top-0 z-10 border-b border-gray-100 dark:border-gray-700">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4 hidden md:table-cell">Contact</th>
                            <th className="px-6 py-4 hidden lg:table-cell">Address</th>
                            <th className="px-6 py-4 text-center">Visits</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {loading ? (
                            <tr><td colSpan="4" className="p-20 text-center text-gray-400">Loading...</td></tr>
                        ) : patients.map((p) => (
                            <tr
                                key={p.id}
                                onClick={() => handleRowClick(p.id)}
                                className={`cursor-pointer transition-all duration-200 border-l-4 
                                        ${selectedPatient?.id === p.id && detailsOpen
                                    ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-600'
                                    : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
                            >
                                <td className="px-6 py-4">
                                    <p className="font-bold text-gray-800 dark:text-gray-200">{p.name}</p>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell">{p.phone}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 hidden lg:table-cell max-w-[200px] truncate">{p.address}</td>
                                <td className="px-6 py-4 text-center">
                                        <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2.5 py-0.5 rounded-full text-xs font-bold">
                                            {p.visitCount}
                                        </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 🟢 RIGHT PANEL: DETAILS */}
            {detailsOpen && (
                <div className="hidden lg:flex w-[450px] flex-col border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-xl z-30 animate-in slide-in-from-right duration-300 relative">
                    <button onClick={closeDetails} className="absolute top-4 right-4 z-50 w-8 h-8 bg-white dark:bg-gray-700 rounded-full shadow border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 hover:text-red-600 transition">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                    <PatientDetailsContent />
                </div>
            )}

            {/* Mobile Modal */}
            {detailsOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex items-end justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeDetails}></div>
                    <div className="relative w-full h-[85vh] bg-white dark:bg-gray-900 rounded-t-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-full duration-300">
                        <PatientDetailsContent />
                    </div>
                </div>
            )}

            {/* 🖊️ EDIT MODAL */}
            {isEditMode && (
                <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
                            <h3 className="text-lg font-bold">Edit Patient Details</h3>
                            <button onClick={() => setIsEditMode(false)} className="w-8 h-8 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center">
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-6">
                            {/* Edit Form Content (Same as previous) */}
                            <div>
                                <h4 className="text-xs font-bold uppercase text-blue-600 mb-3">Personal Information</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Name</label>
                                        <input value={editForm.basic.name} onChange={e => handleEditChange('basic', 'name', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Phone</label>
                                        <input value={editForm.basic.phone} onChange={e => handleEditChange('basic', 'phone', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Address</label>
                                        <input value={editForm.basic.address} onChange={e => handleEditChange('basic', 'address', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold uppercase text-red-500 mb-3">Vitals</h4>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">BP</label>
                                        <input value={editForm.vitals.bp} onChange={e => handleEditChange('vitals', 'bp', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Weight</label>
                                        <input value={editForm.vitals.weight} onChange={e => handleEditChange('vitals', 'weight', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Sugar</label>
                                        <input value={editForm.vitals.sugar} onChange={e => handleEditChange('vitals', 'sugar', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">SpO2</label>
                                        <input value={editForm.vitals.spo2} onChange={e => handleEditChange('vitals', 'spo2', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t dark:border-gray-700 flex justify-end gap-3 bg-gray-50 dark:bg-gray-900">
                            <button onClick={() => setIsEditMode(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-200 rounded-lg">Cancel</button>
                            <button onClick={saveEdit} disabled={isSaving} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg shadow-blue-500/30 flex items-center gap-2">
                                {isSaving && <i className="fa-duotone fa-spinner-third fa-spin"></i>}
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 📋 VISITS TIMELINE MODAL */}
            {selectedPrescription && (
                <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[80vh]">
                        {/* Header */}
                        <div className="p-5 border-b dark:border-gray-700 bg-blue-50 dark:bg-gray-900 flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-lg text-gray-800 dark:text-white">{selectedPrescription.diagnosis}</h3>
                                <p className="text-sm text-blue-600 dark:text-blue-400">
                                    {selectedPrescription.doctor} • #{selectedPrescription.id}
                                </p>
                            </div>
                            <button onClick={() => setSelectedPrescription(null)} className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow flex items-center justify-center text-gray-500 hover:text-red-500">
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        {/* Timeline List */}
                        <div className="p-6 overflow-y-auto bg-gray-50 dark:bg-gray-800/50 flex-1">
                            <h4 className="text-xs font-bold uppercase text-gray-400 mb-4 pl-2">Consultation Timeline</h4>
                            <div className="space-y-0 relative border-l-2 border-gray-200 dark:border-gray-700 ml-3">
                                {selectedPrescription.visits.map((visit, idx) => (
                                    <div key={idx} className="mb-6 ml-6 relative">
                                        <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 bg-blue-500"></div>
                                        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold text-sm text-gray-700 dark:text-gray-200">{visit.date}</span>
                                                <span className="text-[10px] uppercase font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{visit.type}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{visit.notes}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 📄 PDF OVERLAY */}
            {isPdfOpen && (
                <div className="fixed inset-0 z-[100] bg-gray-900/95 flex flex-col items-center justify-center p-6 animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden relative">
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-700">Prescription PDF</h3>
                            <button onClick={() => setIsPdfOpen(false)} className="text-gray-500 hover:text-red-500 text-xl"><i className="fa-solid fa-times"></i></button>
                        </div>
                        <div className="h-96 flex flex-col items-center justify-center text-center p-10 text-gray-400">
                            <i className="fa-duotone fa-file-pdf text-6xl text-red-500 mb-4"></i>
                            <p className="font-bold text-gray-700">PDF Viewer</p>
                            <p className="text-xs mt-2 text-gray-400">Integration Point: `react-pdf`</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllPatients;