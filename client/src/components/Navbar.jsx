import React from 'react';
import { motion } from 'framer-motion';
import { FaHome, FaFileUpload, FaUser, FaChartLine } from 'react-icons/fa';
import '../styles/Navbar.css';

const Navbar = ({ activeTab, setActiveTab }) => {
    const navItems = [
        { id: 'home', icon: <FaHome />, label: 'Home' },
        { id: 'upload', icon: <FaFileUpload />, label: 'Upload' },
        { id: 'results', icon: <FaChartLine />, label: 'Results' },
        { id: 'profile', icon: <FaUser />, label: 'Profile' },
    ];

    return (
        <>
            {/* Desktop Navbar (Top) */}
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className="navbar-desktop glass-panel"
            >
                <div className="nav-logo">
                    <span className="logo-icon">ATS</span>
                    <span className="logo-text">ProMax</span>
                </div>

                <div className="nav-links">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                        >
                            <span className="nav-label">{item.label}</span>
                            {activeTab === item.id && (
                                <motion.div
                                    layoutId="active-nav-desktop"
                                    className="active-indicator"
                                />
                            )}
                        </button>
                    ))}
                </div>

                <div className="nav-cta">
                    <button className="btn-primary-sm">Get Premium</button>
                </div>
            </motion.nav>

            {/* Mobile Navbar (Bottom) */}
            <motion.nav
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="navbar-mobile glass-panel"
            >
                <div className="nav-links-mobile">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`nav-item-mobile ${activeTab === item.id ? 'active' : ''}`}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span className="nav-label-mobile">{item.label}</span>
                            {activeTab === item.id && (
                                <motion.div
                                    layoutId="active-nav-mobile"
                                    className="active-indicator-mobile"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </motion.nav>
        </>
    );
};

export default Navbar;
