"use client";

import type { ReactNode } from "react";
import QueryProvider from "./QueryProvider";
import { AuthProvider } from "./AuthProvider";
import type { BaseUser } from "@/lib/schemas";

interface AppProviderProps {
    children: ReactNode;
    profile: BaseUser | null;
}

export function AppProvider({
    children,
    profile,
}: AppProviderProps) {
    return (
        <QueryProvider>
            <AuthProvider user={profile}>
                {children}
            </AuthProvider>
        </QueryProvider>
    );
}
