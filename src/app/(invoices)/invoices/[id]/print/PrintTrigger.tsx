"use client";

import { useEffect } from "react";

export function PrintTrigger() {
    useEffect(() => {
        window.print();

        window.onafterprint = () => {
            window.close();
        };
    }, []);

    return null;
}