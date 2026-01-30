import React from 'react';

const Footer = () => {
    return (
        <div className="px-6 py-4 text-center border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <p className="text-xs text-gray-400">
                © {new Date().getFullYear()} MediCare Pro Clinic Management System. All rights reserved.
            </p>
        </div>
    );
};

export default Footer;