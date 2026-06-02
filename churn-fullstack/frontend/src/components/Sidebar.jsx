import { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ActivitySquare, History, Settings, LogOut, UserCircle, UploadCloud, Network, Megaphone, MessageSquare, TrendingUp } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import DomainSelector from './DomainSelector';

export default function Sidebar() {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();

    const navItems = [
        { name: 'Predictor', path: '/', icon: <ActivitySquare className="w-4.5 h-4.5" /> },
        { name: 'Feedback Analytics', path: '/feedback', icon: <MessageSquare className="w-4.5 h-4.5" /> },
        { name: 'Revenue Impact', path: '/revenue', icon: <TrendingUp className="w-4.5 h-4.5" /> },
        { name: 'Campaigns', path: '/campaigns', icon: <Megaphone className="w-4.5 h-4.5" /> },
        { name: 'History', path: '/history', icon: <History className="w-5 h-5" /> },
        { name: 'Workflows', path: '/workflows', icon: <Network className="w-5 h-5" /> },
        { name: 'Settings', path: '/settings', icon: <Settings className="w-5 h-5" /> },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col items-stretch shadow-lg z-10">
            {/* Logo area */}
            <div className="h-16 flex items-center px-6 border-b border-slate-100">
                <span className="text-slate-800 font-bold text-lg tracking-wide flex items-center gap-2">
                    <ActivitySquare className="w-6 h-6 text-blue-500" />
                    ChurnSense
                </span>
            </div>

            {/* Tenant Selection Inject */}
            <DomainSelector />

            {/* Navigation Links */}
            <nav className="flex-1 py-6 px-4 space-y-2">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                                isActive 
                                    ? 'bg-blue-50 text-blue-600 font-semibold shadow-sm border border-blue-100' 
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
                            }`}
                        >
                            {item.icon}
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            {/* User Profile & Logout */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3 px-2 mb-4">
                    <UserCircle className="w-8 h-8 text-slate-400" />
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-medium text-slate-800 truncate">{user?.domain || 'Admin User'}</span>
                        <span className="text-xs text-slate-500 truncate">Workspace Active</span>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-100 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
