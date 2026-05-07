import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
    return (
        <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans">
            <Sidebar />
            <div className="ml-64">
                {/* Outlets map to Dashboard, History, Settings according to routes */}
                <Outlet />
            </div>
        </div>
    );
}
