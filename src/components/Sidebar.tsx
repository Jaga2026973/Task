import React from 'react';
import {
    LayoutDashboard,
    FileText,
    Settings,
    LogOut,
    Search,
    Bell,
    HelpCircle,
    Menu,
    ChevronRight
} from 'lucide-react';
import { Button } from './Button.js';

interface SidebarProps {
    currentView: string;
    onViewChange: (view: string) => void;
    onLogout: () => void;
    userRole: string | null;
    isOpen: boolean;
    onClose: () => void;
}

export function Sidebar({ currentView, onViewChange, onLogout, userRole, isOpen, onClose }: SidebarProps) {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'content', label: 'Content Manager', icon: FileText },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onClose} />

            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="logo-icon" />
                        <span>Portal</span>
                    </div>
                    <button className="mobile-close" onClick={onClose}>
                        <Menu size={20} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <label>General</label>
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                                onClick={() => { onViewChange(item.id); onClose(); }}
                            >
                                <item.icon size={18} />
                                <span>{item.label}</span>
                                {currentView === item.id && <ChevronRight size={14} className="active-indicator" />}
                            </button>
                        ))}
                    </div>

                    <div className="nav-section" style={{ marginTop: 'auto' }}>
                        <label>Support</label>
                        <button className="nav-item">
                            <HelpCircle size={18} />
                            <span>Help Center</span>
                        </button>
                        <button className="nav-item logout" onClick={onLogout}>
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-profile">
                        <div className="user-avatar" />
                        <div className="user-info">
                            <span className="user-name">user-123</span>
                            <span className="user-role">{userRole?.toLowerCase()}</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
