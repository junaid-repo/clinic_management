// src/utils/adminApi.js

// HELPER: Simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/* * ==========================================
 * 🔐 AUTHENTICATION
 * ==========================================
 */
export const loginAPI = async (creds) => {
    await delay(800);
    let role = "DOCTOR";
    if (creds.username.includes("admin")) role = "ADMIN";
    if (creds.username.includes("recep")) role = "RECEPTIONIST";

    return {
        token: "jwt-xyz",
        user: {
            id: 1,
            name: creds.username.toUpperCase(),
            role: role,
            avatar: `https://ui-avatars.com/api/?name=${creds.username}&background=0D8ABC&color=fff`,
            email: `${creds.username}@clinic.com`
        }
    };
};

/* * ==========================================
 * 🟢 ADMIN DASHBOARD APIs
 * ==========================================
 */
export const getDashboardStats = async () => {
    await delay(600);
    return {
        todayAppointments: 42,
        pendingBills: 12,
        activeDoctors: 8,
        monthlyRevenue: 125000,
        revenueGrowth: 12.5,
        patientGrowth: 5.4
    };
};

export const getAllUsers = async (role) => {
    await delay(500);
    if (role === 'DOCTOR') {
        return [
            { id: 101, name: "Dr. Sarah Smith", specialty: "Cardiology", status: "ACTIVE", appointmentsToday: 12, revenue: 5000, department: "Cardiology" },
            { id: 102, name: "Dr. James Wilson", specialty: "Neurology", status: "ON_LEAVE", appointmentsToday: 0, revenue: 0, department: "Neurology" },
            { id: 103, name: "Dr. Emily Blunt", specialty: "Pediatrics", status: "ACTIVE", appointmentsToday: 8, revenue: 3200, department: "Pediatrics" },
        ];
    }
    return [
        { id: 201, name: "Pam Beesly", role: "Receptionist", status: "ACTIVE", shift: "Morning", department: "Front Desk" },
        { id: 202, name: "Erin Hannon", role: "Receptionist", status: "ACTIVE", shift: "Evening", department: "Front Desk" },
    ];
};

export const saveUser = async (userData) => {
    console.log("Saving user to backend:", userData);
    await delay(800);
    return { success: true, message: "User saved successfully" };
};

export const getClinicSettings = async () => {
    await delay(400);
    return {
        name: "City Care Clinic",
        address: "123 Health Avenue, Tech City",
        contact: "+91 9876543210",
        consultationFeeDefault: 500,
        taxPercentage: 18,
        notificationEmail: "admin@citycare.com"
    };
};

export const updateSettings = async (settings) => {
    console.log("Updating Settings:", settings);
    return { success: true };
};

export const getFinancialReports = async (period) => {
    await delay(700);
    return {
        totalRevenue: 450000,
        pendingPayments: 25000,
        transactions: [
            { id: 901, date: "2023-10-25", patient: "John Doe", doctor: "Dr. Smith", amount: 1500, status: "PAID" },
            { id: 902, date: "2023-10-25", patient: "Jane Roe", doctor: "Dr. Blunt", amount: 500, status: "PENDING" },
            { id: 903, date: "2023-10-24", patient: "Mark Twain", doctor: "Dr. Smith", amount: 2000, status: "PAID" },
        ]
    };
};

export const getAuditLogs = async () => {
    await delay(400);
    return [
        { id: 1, action: "LOGIN", user: "Dr. Sarah", timestamp: "10 mins ago", details: "Logged in from IP 192.168.1.5" },
        { id: 2, action: "UPDATE_FEES", user: "Admin", timestamp: "2 hours ago", details: "Changed Cardiology fee to 1500" },
        { id: 3, action: "DELETE_APPT", user: "Pam (Recep)", timestamp: "5 hours ago", details: "Cancelled Appt #404" },
    ];
};

/* * ==========================================
 * 🧑‍⚕️ DOCTOR SPECIFIC APIs
 * ==========================================
 */
export const getAppointments = async () => {
    await delay(500);
    return [
        { id: 101, patient: "John Doe", age: 45, time: "09:30 AM", type: "New Visit", status: "Waiting" },
        { id: 102, patient: "Jane Smith", age: 28, time: "10:00 AM", type: "Follow Up", status: "In Progress" },
        { id: 103, patient: "Baby Aayat", age: 5, time: "11:15 AM", type: "Vaccination", status: "Scheduled" },
    ];
};

/* * ==========================================
 * 👩‍💼 RECEPTIONIST SPECIFIC APIs
 * ==========================================
 */
export const createPatient = async (data) => {
    await delay(800);
    console.log("Creating Patient:", data);
    // Return a mock ID
    return { success: true, id: Math.floor(Math.random() * 1000) };
};

// 🟢 THIS WAS MISSING
export const savePatientVitals = async (patientId, vitalsData) => {
    await delay(500);
    console.log(`Saving vitals for Patient ID ${patientId}:`, vitalsData);
    return { success: true };
};

/* * ==========================================
 * 🔧 LEGACY SUPPORT
 * ==========================================
 */
export const getStaffList = async () => {
    return getAllUsers('DOCTOR');
};

/* src/utils/adminApi.js */

// ... (keep previous code) ...

/* * ==========================================
 * 📋 PATIENT MANAGEMENT (List & Details)
 * ==========================================
 */

export const getAllPatients = async (page = 0, size = 10) => {
    // URL: GET /api/patients?page=0&size=10
    // EXPECTED RESPONSE: Spring Boot Page<PatientDTO>
    await delay(600);

    // Generating Mock Data
    const mockPatients = Array.from({ length: size }, (_, i) => ({
        id: 1000 + i + (page * size),
        name: ["Rahul Verma", "Sneha Kapoor", "Amit Roy", "Priya Singh", "John Doe"][i % 5],
        phone: `+91 98765 ${Math.floor(10000 + Math.random() * 90000)}`,
        address: ["12 MG Road, Mumbai", "Sector 45, Noida", "Park Street, Kolkata", "Indiranagar, Bangalore"][i % 4],
        lastVisit: `2023-10-${10 + (i % 20)}`,
        visitCount: Math.floor(Math.random() * 15) + 1
    }));

    return {
        content: mockPatients,
        totalPages: 5,
        totalElements: 50,
        number: page,
        size: size
    };
};

export const getPatientFullDetails = async (patientId) => {
    await delay(500);
    return {
        id: patientId,
        basic: {
            name: "Rahul Verma",
            age: 34,
            gender: "Male",
            phone: "+91 98765 12345",
            address: "12 MG Road, Mumbai, MH",
            email: "rahul.v@example.com"
        },
        vitals: {
            weight: "72",
            height: "175",
            bp: "120/80",
            sugar: "95",
            spo2: "98"
        },
        // Grouped by "Treatment Course" or Prescription
        prescriptions: [
            {
                id: "rx-101",
                doctor: "Dr. Sarah Smith",
                diagnosis: "Viral Fever & Fatigue",
                startDate: "2023-10-25",
                visitCount: 3,
                status: "Active",
                visits: [
                    { date: "2023-10-25", type: "Initial Consultation", notes: "High fever (102F), body ache." },
                    { date: "2023-10-28", type: "Follow Up", notes: "Fever subsided, weakness persists." },
                    { date: "2023-10-31", type: "Closure", notes: "Recovered." }
                ]
            },
            {
                id: "rx-102",
                doctor: "Dr. James Wilson",
                diagnosis: "Lower Back Pain",
                startDate: "2023-08-10",
                visitCount: 1,
                status: "Closed",
                visits: [
                    { date: "2023-08-10", type: "Initial Consultation", notes: "Prescribed painkillers and rest." }
                ]
            }
        ]
    };
};

// 🟢 NEW: Update Patient Function
export const updatePatient = async (id, data) => {
    // URL: PUT /api/patients/{id}
    console.log(`Updating patient ${id}:`, data);
    await delay(800);
    return { success: true };
};

export const getDoctorsList = async () => {
    // URL: GET /api/doctors/list
    await delay(300);
    return [
        { id: 101, name: "Dr. Sarah Smith", specialty: "Cardiology", color: "blue" },
        { id: 102, name: "Dr. James Wilson", specialty: "Neurology", color: "purple" },
        { id: 103, name: "Dr. Emily Blunt", specialty: "Pediatrics", color: "green" }
    ];
};

export const getAppointmentsForDate = async (date, doctorId) => {
    // URL: GET /api/appointments?date=2023-10-25&doctorId=...
    await delay(500);

    // Mock Data Generation
    const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "17:00", "17:30"];

    // Randomly fill some slots
    return slots.map(time => {
        const isBooked = Math.random() > 0.7;
        if (!isBooked) return null;

        return {
            id: Math.random().toString(36).substr(2, 9),
            time: time,
            patientName: ["Rahul Verma", "Sneha Kapoor", "Amit Roy", "John Doe"][Math.floor(Math.random() * 4)],
            patientId: 1001,
            type: ["Consultation", "Follow-up", "Emergency"][Math.floor(Math.random() * 3)],
            status: ["Scheduled", "Checked-in", "Completed"][Math.floor(Math.random() * 3)],
            notes: "Mild fever"
        };
    }).filter(Boolean); // Remove nulls to simulate sparse schedule
};

export const saveAppointment = async (data) => {
    // URL: POST /api/appointments
    console.log("Booking Appointment:", data);
    await delay(800);

    // Mock Conflict Check
    if (data.time === "10:00") {
        return { success: false, message: "Slot 10:00 is already booked by another receptionist." };
    }
    return { success: true };
};

export const updateAppointmentStatus = async (id, status) => {
    // URL: PATCH /api/appointments/{id}/status
    console.log(`Updating Appt ${id} to ${status}`);
    await delay(300);
    return { success: true };
};

export const getRecepDashboardStats = async () => {
    // URL: GET /api/recep/dashboard
    await delay(600);

    return {
        // Top Cards
        metrics: {
            walkIns: 12,
            pendingBills: 5,
            doctorsActive: 3,
            totalAppts: 45
        },
        // Doctors Status Sidebar
        doctorStatus: [
            { id: 101, name: "Dr. Sarah Smith", specialty: "Cardiology", status: "Available", currentRoom: "102" },
            { id: 102, name: "Dr. James Wilson", specialty: "Neurology", status: "Busy", currentRoom: "205" }, // Busy in consult
            { id: 103, name: "Dr. Emily Blunt", specialty: "Pediatrics", status: "Break", currentRoom: "Staff Room" }
        ],
        // Main Feed (Timeline)
        todayFlow: [
            { time: "09:00", type: "Appt", patient: "Rahul Verma", doctor: "Dr. Smith", status: "Completed" },
            { time: "09:15", type: "Alert", message: "Dr. Wilson delayed by 15 mins due to traffic.", severity: "Warning" },
            { time: "09:30", type: "Appt", patient: "Sneha Kapoor", doctor: "Dr. Wilson", status: "Checked-in" },
            { time: "10:00", type: "Appt", patient: "Amit Roy", doctor: "Dr. Blunt", status: "Scheduled" },
            { time: "10:15", type: "Walk-in", patient: "Unknown (New)", doctor: "Dr. Smith", status: "Waiting" },
            { time: "10:30", type: "Appt", patient: "Priya Singh", doctor: "Dr. Wilson", status: "Canceled" }
        ],
        // Announcements
        notices: [
            "Server maintenance scheduled for 10 PM tonight.",
            "Dr. Mehta is on leave tomorrow."
        ]
    };
};

export const getBillableServices = async () => {
    // URL: GET /api/billing/services
    await delay(300);
    return [
        { id: 1, name: "General Consultation", price: 500, type: "Consultation" },
        { id: 2, name: "Specialist Consultation", price: 800, type: "Consultation" },
        { id: 3, name: "Blood Test (CBC)", price: 350, type: "Lab Test" },
        { id: 4, name: "X-Ray (Chest)", price: 600, type: "Radiology" },
        { id: 5, name: "Dressing / Bandage", price: 200, type: "Procedure" },
        { id: 6, name: "ECG", price: 400, type: "Procedure" }
    ];
};

export const getInvoiceHistory = async (filters) => {
    // URL: GET /api/billing/invoices?date=...
    await delay(600);

    return [
        { id: "INV-1001", patient: "Rahul Verma", date: "2023-10-25", amount: 800, status: "Paid", method: "UPI" },
        { id: "INV-1002", patient: "Sneha Kapoor", date: "2023-10-25", amount: 1500, status: "Pending", method: "-" },
        { id: "INV-1003", patient: "Amit Roy", date: "2023-10-24", amount: 4500, status: "Partial", method: "Cash" },
        { id: "INV-1004", patient: "John Doe", date: "2023-10-24", amount: 500, status: "Refunded", method: "Card" },
    ];
};

export const createInvoice = async (invoiceData) => {
    // URL: POST /api/billing/invoices
    console.log("Generating Invoice:", invoiceData);
    await delay(1000);
    return { success: true, invoiceId: "INV-" + Math.floor(Math.random() * 10000) };
};

export const getQueueData = async (doctorId) => {
    // URL: GET /api/queue?doctorId=...
    await delay(400);

    // Mock Queue Generation
    return [
        { id: 101, token: 1, name: "Rahul Verma", age: 34, gender: "M", issue: "Fever", status: "In-Cabin", timeIn: "10:00 AM" },
        { id: 102, token: 2, name: "Sneha Kapoor", age: 28, gender: "F", issue: "Migraine", status: "Waiting", ewt: 10 },
        { id: 103, token: 3, name: "Amit Roy", age: 45, gender: "M", issue: "Back Pain", status: "Waiting", ewt: 25 },
        { id: 104, token: 4, name: "Priya Singh", age: 60, gender: "F", issue: "BP Check", status: "Waiting", ewt: 40 },
        { id: 105, token: 5, name: "John Doe", age: 22, gender: "M", issue: "Report Collection", status: "Hold", ewt: 0 },
        { id: 106, token: 6, name: "Vikram Malhotra", age: 50, gender: "M", issue: "Follow up", status: "Completed", timeOut: "09:45 AM" },
    ];
};

export const updateQueueStatus = async (patientId, status) => {
    // URL: PATCH /api/queue/{id}/status
    console.log(`Queue Update: Patient ${patientId} -> ${status}`);
    await delay(300);
    return { success: true };
};