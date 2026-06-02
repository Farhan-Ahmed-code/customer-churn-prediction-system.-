import React, { useState, useContext } from 'react';
import { CreditCard, AlertCircle, ArrowRight, Loader2, Gift } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { apiClient } from '../services/api';

export default function PaymentRecoveryModal({ daysInArrears = 4 }) {
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);

    const handleUpdatePayment = async () => {
        try {
            setLoading(true);
            const response = await apiClient.post('/stripe/create-portal-session', {
                customerId: user?.stripeCustomerId || 'cus_demo_123'
            });
            window.location.href = response.data.url;
        } catch (err) {
            console.error('Failed to create portal session:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="bg-red-50 p-6 flex flex-col items-center text-center border-b border-red-100">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 ring-8 ring-red-50">
                        <AlertCircle className="text-red-600" size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Action Required</h2>
                    <p className="text-red-600 font-medium mt-1">Payment Recovery Needed</p>
                </div>

                {daysInArrears > 3 && (
                    <div className="bg-yellow-50 px-6 py-4 border-b border-yellow-100 flex items-start gap-3">
                        <Gift className="text-yellow-600 mt-0.5 shrink-0" size={20} />
                        <p className="text-sm text-yellow-800 font-medium leading-relaxed">
                            Don't want to lose your data? Update your card today and get <span className="font-bold">15% off your next month automatically!</span>
                        </p>
                    </div>
                )}

                <div className="p-8">
                    <p className="text-slate-600 text-center leading-relaxed">
                        Your last subscription payment for <span className="font-semibold text-slate-800">ChurnSense</span> was unsuccessful. 
                        To maintain access to your dashboard and ML prediction tools, please update your billing information.
                    </p>

                    <div className="mt-8 space-y-3">
                        <button 
                            onClick={handleUpdatePayment}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-lg shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 size={20} className="animate-spin" /> : <><ArrowRight size={20} /> Update Payment Method</>}
                        </button>
                        
                        <div className="flex items-center justify-center gap-2 text-slate-400 text-sm py-2">
                            <CreditCard size={16} />
                            <span>Secured by Stripe</span>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-100">
                    <p className="text-xs text-center text-slate-400">
                        Access will be automatically restored once payment is confirmed.
                    </p>
                </div>
            </div>
        </div>
    );
}
