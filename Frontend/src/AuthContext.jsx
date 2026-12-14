import { createContext, useContext, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

// Reads the saved user from localStorage (so a page refresh keeps you logged in)
const savedUser = () => {
    try {
        return JSON.parse(localStorage.getItem('user'));
    } catch {
        return null;
    }
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(savedUser);

    const login = async (email, password) => {
        const { token, user } = await api('/api/auth/login', {
            method: 'POST',
            body: { email, password },
        });
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        return user;
    };

    const register = (form) =>
        api('/api/auth/register', { method: 'POST', body: form });

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
