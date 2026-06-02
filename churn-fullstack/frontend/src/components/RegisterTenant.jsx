import React, { useState } from 'react';
import { apiClient } from '../services/api';

export default function RegisterTenant() {
    const [formData, setFormData] = useState({ companyName: '', email: '', password: '' });
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await apiClient.post('/auth/register', formData); // Adjust if your backend uses /tenants
            alert('Registered successfully!');
            window.location.href = '/login';
        } catch (err) {
            console.error(err);
            alert('Registration failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white text-slate-800">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm space-y-5 w-full max-w-md border border-slate-200">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Register Business</h2>
                    <p className="text-slate-500 text-sm mt-1">Create your ChurnSense workspace.</p>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700">Company Name</label>
                    <input type="text" required className="w-full p-2.5 bg-slate-50 text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
                           onChange={e => setFormData({...formData, companyName: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700">Email Address</label>
                    <input type="email" required className="w-full p-2.5 bg-slate-50 text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
                           onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700">Password</label>
                    <input type="password" required className="w-full p-2.5 bg-slate-50 text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
                           onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-blue-600 p-3 rounded-lg font-bold text-white hover:bg-blue-700 transition-colors mt-4">
                    Create Workspace
                </button>
            </form>
        </div>
    );
}
