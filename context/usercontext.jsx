"use client";

import { createContext, useContext, useState, useEffect } from "react";
import apiClient from "../lib/api";

const UserContext = createContext({ user: null, setUser: () => {}, loading: true });

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("auth_token");
        if (token) {
            apiClient.getProfile()
                .then((data) => setUser(data))
                .catch(() => setUser(null))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    return (
        <UserContext.Provider value={{ user, setUser, loading }}>
            {!loading && children} {/* 로딩 완료 후 렌더링 */}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext);
