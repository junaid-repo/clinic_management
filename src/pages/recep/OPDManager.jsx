import React, { useEffect, useState } from 'react';
import { getDoctorsList, getAppointmentsForDate, saveAppointment, updateAppointmentStatus, createPatient } from '../../utils/adminApi';

const OPDManager = () => {
    // --- STATE ---
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(false);

    // Right Sidebar / Mobile Modal State (Booking)
    const [searchPhone, setSearchPhone] = useState('');
    const [foundPatient, setFoundPatient] = useState(null);
    const [bookingType, setBookingType] = useState('Consultation');
    const [bookingNotes, setBookingNotes] = useState('');

    // Mobile Check-In Modal State
    const [isMobileBookOpen, setIsMobileBookOpen] = useState(false);

    // New Patient Registration Modal
    const [isRegModalOpen, setIsRegModalOpen] = useState(false);
    const [newPatientForm, setNewPatientForm] = useState({
        fname: '', lname: '', phone: '', age: '', gender: '',
        weight: '', height: '', bp: '', sugar: '', spo2: ''
    });

    // --- INIT ---
    useEffect(() => {
        loadDoctors();
    }, []);

    useEffect(() => {
        if (selectedDoctor) {
            loadTokens();
        }
    }, [selectedDate, selectedDoctor]);

    // --- ACTIONS ---
    const loadDoctors = async () => {
        const docs = await getDoctorsList();
        setDoctors(docs);
        if (docs.length > 0) setSelectedDoctor(docs[0]);
    };

    const loadTokens = async () => {
        setLoading(true);
        const data = await getAppointmentsForDate(selectedDate, selectedDoctor.id);
        const sorted = data.sort((a, b) => a.time.localeCompare(b.time));
        setAppointments(sorted);
        setLoading(false);
    };

    const handlePatientSearch = (e) => {
        e.preventDefault();
        if (searchPhone.length > 3) {
            setFoundPatient({ id: 99, name: "Test Patient", phone: searchPhone, age: 30 });
        } else {
            setFoundPatient(null);
        }
    };

    const handleQuickBook = async () => {
        if (!foundPatient) return;

        const newToken = appointments.length + 1;
        const payload = {
            patientName: foundPatient.name,
            patientId: foundPatient.id,
            doctorId: selectedDoctor.id,
            date: selectedDate,
            type: bookingType,
            notes: bookingNotes,
            time: `Token #${newToken}`,
            status: 'Scheduled'
        };

        await saveAppointment(payload);
        setAppointments([...appointments, { id: Date.now(), ...payload }]);

        // Reset Form & Close Mobile Modal
        setSearchPhone('');
        setFoundPatient(null);
        setBookingNotes('');
        setIsMobileBookOpen(false);
    };

    const handleNewPatientRegister = async (e) => {
        e.preventDefault();
        const res = await createPatient(newPatientForm);

        setFoundPatient({
            id: res.id,
            name: `${newPatientForm.fname} ${newPatientForm.lname}`,
            phone: newPatientForm.phone,
            age: newPatientForm.age
        });

        setIsRegModalOpen(false);
        setNewPatientForm({ fname: '', lname: '', phone: '', age: '', gender: '', weight: '', height: '', bp: '', sugar: '', spo2: '' });
    };

    const handleStatusChange = async (apptId, newStatus) => {
        setAppointments(prev => prev.map(appt =>
            appt.id === apptId ? { ...appt, status: newStatus } : appt
        ));
        await updateAppointmentStatus(apptId, newStatus);
    };

    // --- HELPER: Generate Token Grid ---
    const generateTokenGrid = () => {
        const totalSlots = 20;
        const grid = [];
        for (let i = 1; i <= totalSlots; i++) {
            const appt = appointments[i - 1];
            grid.push({ token: i, data: appt });
        }
        return grid;
    };

    // 🟢 REUSABLE CONTENT: The Check-In Logic
    const renderCheckInContent = () => (
        <>
            <div className="p-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                <h3 className="font-bold text-lg dark:text-white mb-4 flex items-center gap-2">
                    <i className="fa-duotone fa-user-magnifying-glass text-blue-500"></i> Patient Check-In
                </h3>

                <form onSubmit={handlePatientSearch} className="relative mb-4">
                    <input
                        type="text"
                        placeholder="Search by Phone Number..."
                        value={searchPhone}
                        onChange={(e) => setSearchPhone(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-100 dark:border-gray-600 dark:bg-gray-700 focus:border-blue-500 outline-none font-bold text-lg"
                    />
                    <i className="fa-duotone fa-phone absolute left-4 top-5 text-gray-400 text-xl"></i>
                </form>

                <button
                    onClick={() => setIsRegModalOpen(true)}
                    className="w-full py-2 border-2 border-dashed border-blue-200 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition flex items-center justify-center gap-2"
                >
                    <i className="fa-solid fa-plus"></i> New Patient Registration
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                {foundPatient ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-blue-900 dark:text-blue-100 text-lg">{foundPatient.name}</h4>
                                <p className="text-sm text-blue-700 dark:text-blue-300">{foundPatient.phone}</p>
                            </div>
                            <button onClick={() => setFoundPatient(null)} className="text-blue-400 hover:text-red-500"><i className="fa-solid fa-xmark"></i></button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Consultation Type</label>
                                <div className="grid grid-cols-2 gap-2 mt-1">
                                    {['Consultation', 'Follow-up', 'Emergency', 'Report Check'].map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setBookingType(type)}
                                            className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${bookingType === type ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-500 border-gray-200 hover:border-blue-300'}`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Notes (Optional)</label>
                                <textarea
                                    rows="2"
                                    value={bookingNotes}
                                    onChange={(e) => setBookingNotes(e.target.value)}
                                    className="w-full p-3 rounded-lg border border-gray-200 dark:bg-gray-700 dark:border-gray-600 text-sm"
                                    placeholder="e.g. High fever, chest pain..."
                                ></textarea>
                            </div>
                        </div>

                        <button
                            onClick={handleQuickBook}
                            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg shadow-green-500/30 text-lg flex items-center justify-center gap-2 mt-4"
                        >
                            <i className="fa-duotone fa-ticket"></i> Generate Token #{appointments.length + 1}
                        </button>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center opacity-60">
                        <i className="fa-duotone fa-user-magnifying-glass text-6xl mb-4"></i>
                        <p>Search for a patient using their phone number to book a token.</p>
                    </div>
                )}
            </div>
        </>
    );

    return (
        <div className="flex flex-col lg:flex-row h-full overflow-hidden bg-gray-50 dark:bg-gray-900 relative">

            {/* 🟢 LEFT PANEL: TOKEN GRID */}
            {/* Added mb-[85px] on mobile so the last row isn't hidden behind the floating bar */}
            <div className="flex-1 flex flex-col min-w-0 border-r border-gray-200 dark:border-gray-700 mb-[85px] lg:mb-0">

                {/* Header: Filters */}
                <div className="flex-none p-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex flex-col sm:flex-row justify-between items-end gap-4 shadow-sm z-20">
                    <div>
                        <h1 className="text-2xl font-bold dark:text-white">OPD Flow</h1>
                        <p className="text-gray-500 text-sm">
                            {selectedDoctor?.name} • <span className="text-blue-600 font-bold">09:00 AM - 02:00 PM</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-gray-100 dark:bg-gray-700 p-1 rounded-lg flex items-center border dark:border-gray-600">
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="bg-transparent outline-none px-2 text-sm font-bold dark:text-white"
                            />
                        </div>
                        <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
                            {doctors.map(doc => (
                                <button
                                    key={doc.id}
                                    onClick={() => setSelectedDoctor(doc)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${selectedDoctor?.id === doc.id ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {doc.name.split(' ')[1]}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Token Grid Body */}
                <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-800">
                    <div className="max-w-5xl mx-auto">
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {generateTokenGrid().map(({ token, data }) => (
                                <div
                                    key={token}
                                    className={`
                                        relative p-3 rounded-xl border-2 transition-all min-h-[110px] flex flex-col justify-between group
                                        ${data
                                        ? (data.status === 'Checked-in' ? 'bg-green-50 border-green-200'
                                            : data.status === 'Completed' ? 'bg-gray-50 border-gray-200 opacity-60'
                                                : 'bg-blue-50 border-blue-200')
                                        : 'bg-gray-50/50 border-dashed border-gray-200 dark:border-gray-700 opacity-50'
                                    }
                                    `}
                                >
                                    <div className="flex justify-between items-start">
                                        <span className={`text-xs font-bold uppercase ${data ? 'text-gray-500' : 'text-gray-300'}`}>Token</span>
                                        <span className={`text-xl font-bold ${data ? 'text-gray-800 dark:text-gray-200' : 'text-gray-300'}`}>{token}</span>
                                    </div>

                                    {data ? (
                                        <div className="mt-1">
                                            <p className="font-bold text-gray-800 dark:text-white text-sm truncate">{data.patientName}</p>
                                            <p className="text-[10px] text-gray-500 uppercase truncate font-bold">{data.type}</p>

                                            <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 dark:bg-gray-800/80 p-1 rounded-lg backdrop-blur-sm">
                                                {data.status === 'Scheduled' && (
                                                    <button onClick={() => handleStatusChange(data.id, 'Checked-in')} className="text-green-600 hover:bg-green-100 p-1 rounded"><i className="fa-solid fa-check"></i></button>
                                                )}
                                                {data.status === 'Checked-in' && (
                                                    <button onClick={() => handleStatusChange(data.id, 'Completed')} className="text-blue-600 hover:bg-blue-100 p-1 rounded"><i className="fa-solid fa-flag-checkered"></i></button>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-auto text-center text-xs text-gray-300 font-medium">Available</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* 🟢 DESKTOP RIGHT PANEL (Hidden on Mobile) */}
            <div className="hidden lg:flex w-[400px] flex-col border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 shadow-xl z-30">
                {renderCheckInContent()}
            </div>

            {/* 🟢 MOBILE FLOATING BAR (FIXED: bottom-[65px]) */}
            {/* Sits exactly above the 65px tall bottom navigation menu */}
            <div className="lg:hidden fixed bottom-[65px] left-0 right-0 p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
                <button
                    onClick={() => setIsMobileBookOpen(true)}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2"
                >
                    <i className="fa-duotone fa-user-plus"></i> Patient Check-In / Walk-in
                </button>
            </div>

            {/* 🟢 MOBILE CHECK-IN MODAL */}
            {isMobileBookOpen && (
                <div className="lg:hidden fixed inset-0 z-[60] bg-gray-50 dark:bg-gray-900 animate-in slide-in-from-bottom-full duration-300 flex flex-col pb-[65px]"> {/* Added padding bottom to modal */}
                    {/* Modal Header */}
                    <div className="p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex justify-between items-center shadow-sm">
                        <h3 className="font-bold text-lg dark:text-white">Walk-in Registration</h3>
                        <button
                            onClick={() => setIsMobileBookOpen(false)}
                            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-600"
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                    {/* Reusing content */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {renderCheckInContent()}
                    </div>
                </div>
            )}

            {/* 🟢 MODAL: NEW PATIENT REGISTRATION */}
            {isRegModalOpen && (
                <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[90vh]">
                        <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
                            <h3 className="font-bold text-lg dark:text-white">New Patient Registration</h3>
                            <button onClick={() => setIsRegModalOpen(false)}><i className="fa-solid fa-xmark text-gray-500"></i></button>
                        </div>

                        <div className="p-8 overflow-y-auto">
                            <form onSubmit={handleNewPatientRegister} className="space-y-6">
                                {/* Form fields ... */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase text-blue-600 mb-3">Personal Information</h4>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">First Name</label>
                                            <input required value={newPatientForm.fname} onChange={e => setNewPatientForm({ ...newPatientForm, fname: e.target.value })} className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. Rahul" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Last Name</label>
                                            <input required value={newPatientForm.lname} onChange={e => setNewPatientForm({ ...newPatientForm, lname: e.target.value })} className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. Verma" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-6 mt-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Phone</label>
                                            <input required value={newPatientForm.phone} onChange={e => setNewPatientForm({ ...newPatientForm, phone: e.target.value })} className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600" placeholder="98765..." />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Age</label>
                                            <input required type="number" value={newPatientForm.age} onChange={e => setNewPatientForm({ ...newPatientForm, age: e.target.value })} className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600" placeholder="Years" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Gender</label>
                                            <select required value={newPatientForm.gender} onChange={e => setNewPatientForm({ ...newPatientForm, gender: e.target.value })} className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                                <option value="">Select</option>
                                                <option>Male</option>
                                                <option>Female</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Vitals */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase text-red-500 mb-3">Vitals (Bio-Metrics)</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Weight (kg)</label>
                                            <input type="number" value={newPatientForm.weight} onChange={e => setNewPatientForm({ ...newPatientForm, weight: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Height (cm)</label>
                                            <input type="number" value={newPatientForm.height} onChange={e => setNewPatientForm({ ...newPatientForm, height: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">BP</label>
                                            <input type="text" value={newPatientForm.bp} onChange={e => setNewPatientForm({ ...newPatientForm, bp: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" placeholder="120/80" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Sugar</label>
                                            <input type="number" value={newPatientForm.sugar} onChange={e => setNewPatientForm({ ...newPatientForm, sugar: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase">SpO2 (%)</label>
                                            <input type="number" value={newPatientForm.spo2} onChange={e => setNewPatientForm({ ...newPatientForm, spo2: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end gap-3 border-t dark:border-gray-700">
                                    <button type="button" onClick={() => setIsRegModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Cancel</button>
                                    <button type="submit" className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg">
                                        Register & Continue Booking
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OPDManager;