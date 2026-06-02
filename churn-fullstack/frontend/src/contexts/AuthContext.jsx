import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AVAILABLE_DOMAINS = [
    { id: 'telecom', name: 'Telecom' },
    { id: 'saas', name: 'SaaS Platform' },
    { id: 'ecommerce', name: 'E-Commerce' },
    { id: 'neobanking', name: 'Neo-Banking' },
    { id: 'media', name: 'Subscription Media' },
    { id: 'fitness', name: 'Fitness Services' },
    { id: 'utilities', name: 'Utilities & Energy' }
];

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);

    const login = (token, domain) => {
        const newUser = { token, domain };
        localStorage.setItem('user', JSON.stringify(newUser));
        setUser(newUser);
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const switchDomain = (newDomainId) => {
        if (user) {
            const updatedUser = { ...user, domain: newDomainId };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            // Wait a tiny bit for storage to commit before blowing away the state
            setTimeout(() => window.location.reload(), 100);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, switchDomain, AVAILABLE_DOMAINS }}>
            {children}
        </AuthContext.Provider>
    );
};