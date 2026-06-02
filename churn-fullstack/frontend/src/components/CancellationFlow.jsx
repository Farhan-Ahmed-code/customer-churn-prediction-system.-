import React, { useState } from 'react';

export default function CancellationFlow({ onClose }) {
    const [step, setStep] = useState(1);
    const reasons = [
        'Too expensive', 
        'Missing features', 
        'Bugs or technical issues', 
        'Found an alternative', 
        'Other'
    ];

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm z-50 p-4">
            <div className="bg-white p-8 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
                {step === 1 ? (
                    <>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Before you go...</h2>
                        <p className="text-slate-500 mb-6 text-sm">Please let us know why you are canceling your subscription. This helps us improve!</p>
                        <div className="space-y-3">
                            {reasons.map(r => (
                                <button 
                                    key={r} 
                                    onClick={() => setStep(2)} 
                                    className="w-full p-3 text-left border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 text-slate-700 font-medium transition-colors"
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                        <button onClick={onClose} className="mt-6 text-sm text-slate-400 hover:text-slate-600 font-medium text-center w-full">
                            Cancel and return to dashboard
                        </button>
                    </>
                ) : (
                    <>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-2xl">!</div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-3">Are you absolutely sure?</h2>
                            <p className="mb-8 text-slate-600">
                                You will immediately lose access to all your predictive models, workflows, and analytics data. This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex flex-col gap-3">
                            <button onClick={onClose} className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
                                Keep My Account Active
                            </button>
                            <button onClick={onClose} className="w-full p-3 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 font-medium rounded-lg transition-colors">
                                Cancel Subscription Anyway
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
