import { Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
    return (
        <div className="min-h-screen p-10 flex flex-col items-center justify-center bg-slate-50">
            <div className="text-center space-y-4 animate-fade-in">
                <div className="inline-flex items-center justify-center p-4 bg-white rounded-full mb-4 border border-slate-200 shadow-sm">
                    <SettingsIcon className="w-12 h-12 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold text-slate-800">Workspace Settings</h1>
                <p className="text-slate-500 max-w-sm mx-auto">
                    Configure your machine learning environment and notification preferences. Page under construction.
                </p>
                <div className="inline-block px-4 py-1.5 mt-6 border border-blue-200 bg-blue-50 text-blue-700 text-sm rounded-full font-medium tracking-wide shadow-sm">
                    Coming Soon
                </div>
            </div>
        </div>
    );
}
