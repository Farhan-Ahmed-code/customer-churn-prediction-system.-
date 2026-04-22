import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    // Check if we already logged in previously
    useEffect(() => {
        const token = localStorage.getItem('token');
        const domain = localStorage.getItem('domain');
        if (token && domain) {
            setUser({ token, domain });
        }
    }, []);

    const login = (token, domain) => {
        localStorage.setItem('token', token);
        localStorage.setItem('domain', domain);
        setUser({ token, domain });
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('domain');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};