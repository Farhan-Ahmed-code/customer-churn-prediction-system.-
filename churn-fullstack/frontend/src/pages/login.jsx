import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // 1. Imported the navigation hook
import { AuthContext } from '../contexts/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('farhan@telecom.com');
    const [password, setPassword] = useState('admin123');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate(); // 2. Initialized the navigation hook

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
            const baseUrl = isLocal 
                ? 'http://localhost:5000/api' 
                : 'https://customer-churn-prediction-system-wc78.onrender.com/api';

            const res = await fetch(`${baseUrl}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                // Save the token to context/local storage
                login(data.token, data.domain);

                // Show success message
                alert(`✅ Welcome to the ${data.companyName} Workspace!`);

                // 3. Redirect the user straight to the Dashboard!
                navigate('/');
            } else {
                alert(`❌ Login Failed: ${data.message}`);
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server! Is your Node backend running?");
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
                    <h2 className="text-4xl font-bold text-white mb-6 leading-tight">Predict churn before it happens.</h2>
                    <p className="text-lg text-slate-400 leading-relaxed mb-8">
                        The multi-domain AI platform built for enterprise retention. Identify at-risk customers, understand the 'why' with SHAP explainability, and automate recovery workflows.
                    </p>
                    <div className="flex items-center gap-4 text-sm font-medium text-slate-300 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 backdrop-blur-sm">
                        <div className="flex -space-x-2">
                            <div className="w-8 h-8 rounded-full bg-slate-600 border-2 border-slate-900"></div>
                            <div className="w-8 h-8 rounded-full bg-slate-500 border-2 border-slate-900"></div>
                            <div className="w-8 h-8 rounded-full bg-slate-400 border-2 border-slate-900 flex items-center justify-center text-xs text-slate-900 font-bold">+2k</div>
                        </div>
                        <p>Trusted by data teams worldwide.</p>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE - LOGIN FORM */}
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

                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome back</h2>
                    <p className="text-slate-500 mb-8">Please enter your details to sign in to your workspace.</p>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Work Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-slate-50 text-slate-900 rounded-lg px-4 py-3 border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                placeholder="name@company.com"
                                required
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-sm font-medium text-slate-700">Password</label>
                                <a href="#" className="text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors">Forgot password?</a>
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-50 text-slate-900 rounded-lg px-4 py-3 border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div className="flex items-center mt-4">
                            <input id="remember-me" type="checkbox" className="h-4 w-4 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-600 focus:ring-offset-white" />
                            <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">Remember me for 30 days</label>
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
                            ) : 'Sign in'}
                        </button>
                    </form>

                    <div className="mt-4 text-center">
                        <p className="text-sm text-slate-600">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors">
                                Sign up
                            </Link>
                        </p>
                    </div>

                    {/* Enterprise SSO Divider */}
                    <div className="mt-8 relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-slate-500">Or sign in with</span>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                        <button type="button" className="flex items-center justify-center gap-2 w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                            Google
                        </button>
                        <button type="button" className="flex items-center justify-center gap-2 w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
                            <svg className="w-5 h-5" viewBox="0 0 21 21"><path d="M10 0L10 10 0 10 0 0 10 0ZM21 0L21 10 11 10 11 0 21 0ZM10 11L10 21 0 21 0 11 10 11ZM21 11L21 21 11 21 11 11 21 11Z" fill="#00a4ef" /></svg>
                            Microsoft
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}