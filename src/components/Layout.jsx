import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom'; // 🟢 Added Outlet
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import './Layout.css';

const Layout = ({ user, logout }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Persist sidebar state
    const [isCollapsed, setIsCollapsed] = useState(() => {
        try {
            return localStorage.getItem('sidebar_collapsed') === 'true';
        } catch (e) {
            return false;
        }
    });

    const toggleSidebar = () => {
        setIsCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('sidebar_collapsed', String(next));
            return next;
        });
    };

    return (
        <div className="app-layout">
            {/* 1. TOPBAR */}
            <header className="layout-topbar">
                <Topbar
                    user={user}
                    logout={logout}
                    isCollapsed={isCollapsed}
                    toggleSidebar={toggleSidebar}
                />
            </header>

            {/* 2. BODY */}
            <div className="layout-body">

                {/* SIDEBAR */}
                <aside className={`layout-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
                    <Sidebar
                        user={user}
                        isCollapsed={isCollapsed}
                        currentPath={location.pathname}
                        navigate={navigate}
                    />
                </aside>

                {/* MAIN WRAPPER */}
                <div className="layout-main-wrapper">

                    {/* Page Content */}
                    <main className="layout-main-content">
                        {/* 🟢 THIS IS THE FIX: Renders the nested route */}
                        <Outlet />
                    </main>

                    {/* Footer */}
                    <footer className="layout-footer">
                        <Footer />
                    </footer>

                </div>
            </div>
        </div>
    );
};

export default Layout;