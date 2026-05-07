import { useContext, useState } from 'react';
import { AuthContext, AVAILABLE_DOMAINS } from '../contexts/AuthContext';
import { ChevronDown, CheckCircle, Briefcase } from 'lucide-react';

export default function DomainSelector() {
    const { user, switchDomain } = useContext(AuthContext);
    const [isOpen, setIsOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const currentDomain = AVAILABLE_DOMAINS.find(d => d.id === user?.domain) || AVAILABLE_DOMAINS[0];

    const handleSelect = (domainId, domainName) => {
        setIsOpen(false);
        setToastMessage(`Switching to ${domainName} Mode`);
        switchDomain(domainId); // This will handle the timeout reload natively
    };

    return (
        <div className="relative w-full px-4 mb-2 mt-6">
            {toastMessage && (
                <div className="fixed top-8 right-8 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl flex items-center gap-3 shadow-lg z-50 animate-slide-up">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="font-medium text-sm">{toastMessage}</span>
                </div>
            )}
            
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between bg-slate-800/30 hover:bg-slate-800 border border-slate-700/50 rounded-xl px-4 py-3 transition-colors shadow-inner"
            >
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                        <Briefcase className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="flex flex-col items-start overflow-hidden">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Domain</span>
                        <span className="text-sm text-slate-200 font-medium truncate w-32 text-left">{currentDomain.name}</span>
                    </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full left-4 right-4 mt-2 bg-[#0B1120] border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-20">
                    <div className="py-2">
                        {AVAILABLE_DOMAINS.map(domain => (
                            <button
                                key={domain.id}
                                onClick={() => handleSelect(domain.id, domain.name)}
                                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                                    currentDomain.id === domain.id 
                                        ? 'bg-indigo-500/10 text-indigo-400 font-medium border-l-2 border-indigo-500' 
                                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border-l-2 border-transparent'
                                }`}
                            >
                                {domain.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
