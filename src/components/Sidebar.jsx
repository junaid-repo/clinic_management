import React from 'react';
import './Sidebar.css'; // We'll add specific internal styling here next

const Sidebar = ({ user, isCollapsed, currentPath, navigate }) => {

    const menuItems = [
        { label: "Dashboard", icon: "fa-grid-2", path: "/", roles: ["ADMIN", "DOCTOR", "RECEPTIONIST"] },
        { label: "Staff", icon: "fa-users-gear", path: "/admin/staff", roles: ["ADMIN"] },
        { label: "Appts", icon: "fa-calendar-check", path: "/doctor/appointments", roles: ["DOCTOR"] },
        { label: "OPD", icon: "fa-calendar-clock", path: "/recep/opd", roles: ["RECEPTIONIST", "ADMIN"] },
        { label: "Queue", icon: "fa-people-arrows", path: "/recep/queue", roles: ["RECEPTIONIST", "ADMIN"] },
        { label: "Patients", icon: "fa-users-medical", path: "/recep/patients", roles: ["RECEPTIONIST", "ADMIN"] },
        { label: "Register", icon: "fa-user-plus", path: "/recep/register", roles: ["RECEPTIONIST"] },
        { label: "Billing", icon: "fa-file-invoice-dollar", path: "/recep/billing", roles: ["RECEPTIONIST", "ADMIN"] },
    ];

    const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role));

    return (
        <div className="sidebar-container">

            {/* Scrollable Nav Area */}
            <nav className="sidebar-nav">
                {filteredMenu.map((item) => {
                    const isActive = currentPath === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                            title={item.label}
                        >
                            <div className="icon-wrapper">
                                <i className={`fa-duotone ${item.icon}`}></i>
                            </div>

                            {/* Desktop: Show text if not collapsed. Mobile: Hidden (Icon only) */}
                            <span className={`nav-label ${isCollapsed ? 'collapsed-hide' : ''}`}>
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </nav>

            {/* Desktop Only Footer (Hidden on Mobile via CSS) */}
            <div className="sidebar-footer-section">
                <button className="nav-item">
                    <div className="icon-wrapper">
                        <i className="fa-duotone fa-circle-question"></i>
                    </div>
                    <span className={`nav-label ${isCollapsed ? 'collapsed-hide' : ''}`}>
                        Help
                    </span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;