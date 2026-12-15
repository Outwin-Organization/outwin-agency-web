"use client";

import { useEffect } from "react";
import { printInvoicePdf } from "@/lib/download-invoice";

export function PrintTrigger({ invoiceId }: { invoiceId: string }) {
    useEffect(() => {
        void printInvoicePdf(invoiceId, window)
            .catch((error: unknown) => {
                console.error("Failed to print invoice PDF:", error);
            });
    }, [invoiceId]);

    return null;
}