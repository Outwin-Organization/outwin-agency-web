"use client";

import type { BaseUser } from "@/lib/schemas";
import { createContext, useContext, type ReactNode } from "react";

type AuthContextType = {
    user: BaseUser | null;
    isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({
    children,
    user,
    isLoading = false,
}: {
    children: ReactNode;
    user: BaseUser | null;
    isLoading?: boolean;
}) {
    return (
        <AuthContext.Provider value={{ user, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}
