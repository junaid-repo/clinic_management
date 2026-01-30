// src/utils/adminApi.js

// HELPER: Simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/* * ==========================================
 * 🟢 ADMIN DASHBOARD APIs
 * ==========================================
 */

export const getDashboardStats = async () => {
    // URL: GET /api/admin/dashboard/stats
    // RESPONSE: DashboardStatsDTO
    await delay(600);
    return {
        todayAppointments: 42,
        pendingBills: 12,
        activeDoctors: 8,
        monthlyRevenue: 125000, // In currency
        revenueGrowth: 12.5, // Percentage
        patientGrowth: 5.4
    };
};

/* * ==========================================
 * 👤 USER & DOCTOR MANAGEMENT APIs
 * ==========================================
 */

export const getAllUsers = async (role) => {
    // URL: GET /api/admin/users?role=DOCTOR (or RECEPTIONIST)
    // RESPONSE: List<UserDTO>
    await delay(500);
    if (role === 'DOCTOR') {
        return [
            { id: 101, name: "Dr. Sarah Smith", specialty: "Cardiology", status: "ACTIVE", appointmentsToday: 12, revenue: 5000 },
            { id: 102, name: "Dr. James Wilson", specialty: "Neurology", status: "ON_LEAVE", appointmentsToday: 0, revenue: 0 },
            { id: 103, name: "Dr. Emily Blunt", specialty: "Pediatrics", status: "ACTIVE", appointmentsToday: 8, revenue: 3200 },
        ];
    }
    return [
        { id: 201, name: "Pam Beesly", role: "Receptionist", status: "ACTIVE", shift: "Morning" },
        { id: 202, name: "Erin Hannon", role: "Receptionist", status: "ACTIVE", shift: "Evening" },
    ];
};

export const saveUser = async (userData) => {
    // URL: POST /api/admin/users (Create) or PUT /api/admin/users/{id} (Update)
    // PAYLOAD: UserDTO { name, email, role, specialty, schedule, fees }
    console.log("Saving user to backend:", userData);
    await delay(800);
    return { success: true, message: "User saved successfully" };
};

/* * ==========================================
 * 🏥 CLINIC & SYSTEM SETTINGS APIs
 * ==========================================
 */

export const getClinicSettings = async () => {
    // URL: GET /api/admin/settings/clinic
    // RESPONSE: ClinicSettingsDTO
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
    // URL: PUT /api/admin/settings
    // PAYLOAD: ClinicSettingsDTO
    console.log("Updating Settings:", settings);
    return { success: true };
};

/* * ==========================================
 * 💰 BILLING & AUDIT APIs
 * ==========================================
 */

export const getFinancialReports = async (period) => {
    // URL: GET /api/admin/reports/financial?period=MONTHLY
    // RESPONSE: FinancialReportDTO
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
    // URL: GET /api/admin/audit-logs
    // RESPONSE: Page<AuditLogDTO>
    await delay(400);
    return [
        { id: 1, action: "LOGIN", user: "Dr. Sarah", timestamp: "10 mins ago", details: "Logged in from IP 192.168.1.5" },
        { id: 2, action: "UPDATE_FEES", user: "Admin", timestamp: "2 hours ago", details: "Changed Cardiology fee to 1500" },
        { id: 3, action: "DELETE_APPT", user: "Pam (Recep)", timestamp: "5 hours ago", details: "Cancelled Appt #404" },
    ];
};