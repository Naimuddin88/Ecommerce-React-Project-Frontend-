import { useContext, createContext, useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

export const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
    // try to initialize from localStorage so refresh keeps login
    const saved = typeof window !== 'undefined' ? localStorage.getItem('adminInfo') : null;
    const [admin, setAdmin] = useState(saved ? JSON.parse(saved) : null);

    const login = (data) => {
        setAdmin(data);
        try {
            localStorage.setItem("adminInfo", JSON.stringify(data));
        } catch (e) {
            // ignore storage errors
        }
    };

    const logout = () => {
        try {
            localStorage.removeItem('adminInfo');
        } catch (e) {}
        setAdmin(null);
    };

    return (
        <AdminAuthContext.Provider value={{ admin, login, logout }}>
            {children}
        </AdminAuthContext.Provider>
    );
};

export const AdminRequireAuth = ({ children }) => {
    const { admin } = useContext(AdminAuthContext);

    // Not logged in → redirect to login
    if (!admin) {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
};