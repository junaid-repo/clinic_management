import React, { useState } from 'react';

const Topbar = ({ user, logout, isCollapsed, toggleSidebar }) => {
    const [showProfile, setShowProfile] = useState(false);
    const [isDark, setIsDark] = useState(false);

    // Toggle Theme Mock
    const toggleTheme = () => {
        setIsDark(!isDark);
        document.documentElement.className = !isDark ? 'dark' : '';
    };

    return (
        <div className="h-full flex items-center justify-between px-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">

            {/* LEFT: Toggle + Logo */}
            <div className="flex items-center gap-4">

                <button
                    onClick={toggleSidebar}
                    className="mobile-hide p-2 rounded-lg text-gray-500 hover:bg-gray-100 ..."
                >
                    <i className="fa-duotone fa-bars text-xl"></i>
                </button>

                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <i className="fa-duotone fa-heart-pulse"></i>
                    </div>
                    {/* Hide Text if sidebar is expanded on mobile, usually we keep logo always visible in topbar */}
                    <span className="text-xl font-bold tracking-tight hidden sm:block">
                        MediCare<span className="text-blue-600 dark:text-blue-400">Pro</span>
                    </span>
                </div>
            </div>

            {/* RIGHT: Actions */}
            <div className="flex items-center gap-3">
                <button className="p-2 text-gray-400 hover:text-yellow-500 transition" onClick={toggleTheme}>
                    <i className={`fa-duotone ${isDark ? 'fa-sun' : 'fa-moon'} text-xl`}></i>
                </button>

                <div className="relative">
                    <button
                        onClick={() => setShowProfile(!showProfile)}
                        className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700"
                    >
                        <div className="text-right hidden sm:block">
                            <div className="text-sm font-bold text-gray-700 dark:text-gray-200">{user?.name}</div>
                            <div className="text-[10px] uppercase font-bold text-gray-400">{user?.role}</div>
                        </div>
                        <img
                            src={user?.avatar || "https://ui-avatars.com/api/?name=User"}
                            className="w-9 h-9 rounded-full border-2 border-white dark:border-gray-700"
                            alt="Profile"
                        />
                    </button>

                    {/* Dropdown */}
                    {showProfile && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)}></div>
                            <div className="absolute right-0 mt-4 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 py-2 z-50 animate-in fade-in zoom-in duration-200">
                                <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                                    <i className="fa-duotone fa-right-from-bracket"></i> Logout
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Topbar;