import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../services/api';

export default function RegisterTenant() {
    const [formData, setFormData] = useState({
        companyName: '',
        email: '',
        password: '',
        domain: 'telecom' // Default domain matching user model schema enum
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await apiClient.post('/auth/register', formData);
            if (response.status === 201 || response.status === 200) {
                alert('✅ Registration successful! Please log in to your new workspace.');
                navigate('/login');
            } else {
                alert(`❌ Registration failed: ${response.data.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.message || 'Error connecting to the server.';
            alert(`❌ Registration failed: ${errMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans">
            {/* LEFT SIDE - BRANDING (Hidden on smaller screens) */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-900 items-center justify-center">
                {/* Abstract Glowing Background */}
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-[128px] opacity-50"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-[128px] opacity-50"></div>

                <div className="relative z-10 max-w-lg px-12">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">ChurnSense<span className="text-blue-500">.</span></h1>
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-6 leading-tight">Create your workspace.</h2>
                    <p className="text-lg text-slate-400 leading-relaxed mb-8">
                        Join thousands of businesses predicting customer churn and maximizing retention using state-of-the-art machine learning domain models.
                    </p>
                    <div className="flex items-center gap-4 text-sm font-medium text-slate-300 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 backdrop-blur-sm">
                        <div className="flex -space-x-2">
                            <div className="w-8 h-8 rounded-full bg-slate-600 border-2 border-slate-900"></div>
                            <div className="w-8 h-8 rounded-full bg-slate-500 border-2 border-slate-900"></div>
                            <div className="w-8 h-8 rounded-full bg-slate-400 border-2 border-slate-900 flex items-center justify-center text-xs text-slate-900 font-bold">+2k</div>
                        </div>
                        <p>Get immediate access to customer analytics dashboards.</p>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE - REGISTER FORM */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-white">
                <div className="max-w-md w-full">
                    {/* Mobile Logo (Only shows on small screens) */}
                    <div className="flex lg:hidden items-center gap-2 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">ChurnSense</h1>
                    </div>

                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Create an account</h2>
                    <p className="text-slate-500 mb-8">Start your free trial and pick your workspace domain.</p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Name</label>
                            <input
                                type="text"
                                value={formData.companyName}
                                onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                                className="w-full bg-slate-50 text-slate-900 rounded-lg px-4 py-3 border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                placeholder="Acme Corp"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Work Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-slate-50 text-slate-900 rounded-lg px-4 py-3 border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                placeholder="name@company.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Workspace Domain</label>
                            <select
                                value={formData.domain}
                                onChange={e => setFormData({ ...formData, domain: e.target.value })}
                                className="w-full bg-slate-50 text-slate-900 rounded-lg px-4 py-3 border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                required
                            >
                                <option value="telecom">Telecom Domain</option>
                                <option value="ecommerce">E-Commerce Domain</option>
                                <option value="saas">SaaS Domain</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-slate-50 text-slate-900 rounded-lg px-4 py-3 border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full mt-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-4 rounded-lg shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : 'Create Workspace'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-600">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
