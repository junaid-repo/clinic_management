import React, { useState } from 'react';
import { createPatient, savePatientVitals } from '../../utils/adminApi';

const InputGroup = ({ label, type = "text", placeholder, name, value, onChange, suffix }) => (
    <div className="flex flex-col gap-1">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>
        <div className="relative">
            <input
                type={type}
                name={name}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            {suffix && (
                <span className="absolute right-4 top-3 text-gray-400 text-sm font-medium pointer-events-none">
                    {suffix}
                </span>
            )}
        </div>
    </div>
);

const PatientRegistration = () => {
    // State 1: Form Data
    const [formData, setFormData] = useState({ fname: '', lname: '', age: '', gender: '', phone: '' });
    const [vitalsData, setVitalsData] = useState({ weight: '', height: '', bp: '', sugar: '', spo2: '' });
    const [status, setStatus] = useState(null);

    // State 2: Recently Added List (Mocked Local Session History)
    const [recentPatients, setRecentPatients] = useState([
        { id: 10, name: "Rahul Verma", time: "10 mins ago", status: "Done" },
        { id: 11, name: "Sneha Kapoor", time: "25 mins ago", status: "Done" },
    ]);

    // Handlers
    const handleBasicChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleVitalsChange = (e) => setVitalsData({ ...vitalsData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('saving');

        try {
            // Step 1: Save Basic Details
            const patientResponse = await createPatient(formData);

            if (patientResponse.success && patientResponse.id) {
                // Step 2: Save Vitals
                await savePatientVitals(patientResponse.id, vitalsData);

                // Step 3: Update "Recent List" UI
                const newPatient = {
                    id: patientResponse.id,
                    name: `${formData.fname} ${formData.lname}`,
                    time: "Just now",
                    status: "Done"
                };
                setRecentPatients([newPatient, ...recentPatients]);

                setStatus('success');
            } else {
                setStatus('error');
            }
        } catch (error) {
            console.error("Registration failed", error);
            setStatus('error');
        }
    };

    const resetForm = () => {
        setStatus(null);
        setFormData({ fname: '', lname: '', age: '', gender: '', phone: '' });
        setVitalsData({ weight: '', height: '', bp: '', sugar: '', spo2: '' });
    };

    if (status === 'success') {
        return (
            <div className="h-full flex flex-col items-center justify-center p-10 bg-white dark:bg-gray-800 rounded-2xl shadow-xl animate-in fade-in zoom-in duration-300">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mb-6">
                    <i className="fa-duotone fa-check"></i>
                </div>
                <h2 className="text-3xl font-bold mb-2">Registration Successful</h2>
                <p className="text-gray-500 mb-8 text-center max-w-md">
                    Patient <strong>{formData.fname} {formData.lname}</strong> has been registered and their vitals have been recorded.
                </p>
                <button
                    onClick={resetForm}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 transition flex items-center gap-2"
                >
                    <i className="fa-duotone fa-user-plus"></i> Register Another Patient
                </button>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col lg:flex-row gap-6">

            {/* 🟢 LEFT COLUMN: Recently Added Patients */}
            <div className="lg:w-80 flex-shrink-0 flex flex-col gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 h-full">
                    <h3 className="font-bold text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-2">
                        <i className="fa-duotone fa-clock-rotate-left text-blue-500"></i> Recent Registrations
                    </h3>

                    <div className="space-y-3">
                        {recentPatients.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">No patients added yet.</p>
                        ) : (
                            recentPatients.map((p) => (
                                <div key={p.id} className="group flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-transparent hover:border-blue-100 dark:hover:border-blue-800 transition cursor-pointer">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                                        {p.name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold truncate text-gray-800 dark:text-gray-100">{p.name}</h4>
                                        <p className="text-xs text-gray-400">{p.time}</p>
                                    </div>
                                    <div className="text-green-500">
                                        <i className="fa-duotone fa-circle-check"></i>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
                        <button className="w-full py-2 text-sm font-bold text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 rounded-lg transition">
                            View All Patients
                        </button>
                    </div>
                </div>
            </div>

            {/* 🟢 RIGHT COLUMN: Registration Form */}
            <div className="flex-1">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">New Patient Registration</h1>
                    <p className="text-gray-500 mt-1">Enter demographics and initial bio-metrics.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* SECTION 1: Demographics */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-6">
                        <h3 className="font-bold text-lg flex items-center gap-2 text-blue-600 dark:text-blue-400">
                            <i className="fa-duotone fa-id-card"></i> Personal Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputGroup label="First Name" name="fname" value={formData.fname} placeholder="e.g. Aayat" onChange={handleBasicChange} />
                            <InputGroup label="Last Name" name="lname" value={formData.lname} placeholder="e.g. Fatima" onChange={handleBasicChange} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <InputGroup label="Age" name="age" type="number" value={formData.age} placeholder="Years" onChange={handleBasicChange} />
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Gender</label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleBasicChange}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select...</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <InputGroup label="Phone Number" name="phone" value={formData.phone} placeholder="+91 98765..." onChange={handleBasicChange} />
                        </div>
                    </div>

                    {/* SECTION 2: Vitals / Bio-Metrics */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-6 relative overflow-hidden">
                        {/* Decorative Background Icon */}
                        <i className="fa-duotone fa-heart-pulse absolute -right-6 -bottom-6 text-9xl text-gray-50 dark:text-gray-700/30 -z-0 pointer-events-none"></i>

                        <h3 className="font-bold text-lg flex items-center gap-2 text-red-500 dark:text-red-400 relative z-10">
                            <i className="fa-duotone fa-notes-medical"></i> Vitals & Bio-Metrics
                        </h3>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 relative z-10">
                            <InputGroup label="Weight" name="weight" type="number" suffix="kg" placeholder="0" value={vitalsData.weight} onChange={handleVitalsChange} />
                            <InputGroup label="Height" name="height" type="number" suffix="cm" placeholder="0" value={vitalsData.height} onChange={handleVitalsChange} />
                            <InputGroup label="BP" name="bp" placeholder="120/80" value={vitalsData.bp} onChange={handleVitalsChange} />
                            <InputGroup label="Sugar (RBS)" name="sugar" type="number" suffix="mg/dL" placeholder="0" value={vitalsData.sugar} onChange={handleVitalsChange} />
                            <InputGroup label="SpO2" name="spo2" type="number" suffix="%" placeholder="98" value={vitalsData.spo2} onChange={handleVitalsChange} />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={resetForm} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                            Reset Form
                        </button>
                        <button
                            type="submit"
                            disabled={status === 'saving'}
                            className="px-8 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 transition flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {status === 'saving' ? <i className="fa-duotone fa-spinner-third fa-spin"></i> : <i className="fa-duotone fa-save"></i>}
                            {status === 'saving' ? 'Processing...' : 'Save Patient Record'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default PatientRegistration;