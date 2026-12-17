async function fetchInvoicePdfResponse(invoiceId: string) {
    const response = await fetch(`/api/invoices/${invoiceId}/pdf`);

    if (!response.ok) {
        const data = await response.json().catch(() => null);

        console.error("API ERROR:", data);

        throw new Error(
            data?.error?.message ??
            data?.error ??
            "Failed to generate PDF"
        );
    }

    return response;
}

export async function downloadInvoiceAsPdf(
    invoiceId: string,
    fileName: string
) {
    try {
        const response = await fetchInvoicePdfResponse(invoiceId);
        const blob = await response.blob();
        const encodedFileName = response.headers
            .get("content-disposition")
            ?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
        const downloadFileName = encodedFileName
            ? decodeURIComponent(encodedFileName)
            : `${fileName}.pdf`;

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = downloadFileName;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    } catch (error) {
        console.error("PDF Download Error:", error);
        throw error;
    }
}

export async function printInvoicePdf(
    invoiceId: string,
    targetWindow?: Window,
): Promise<void> {
    const printWindow = targetWindow ?? window.open("about:blank", "_blank");
    if (!printWindow) {
        throw new Error("The browser blocked the invoice print window");
    }

    let objectUrl: string | null = null;
    const releaseObjectUrl = () => {
        if (!objectUrl) return;
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
    };

    try {
        const response = await fetchInvoicePdfResponse(invoiceId);
        const pdfObjectUrl = URL.createObjectURL(await response.blob());
        objectUrl = pdfObjectUrl;

        await new Promise<void>((resolve, reject) => {
            let settled = false;
            let loadTimeout = 0;
            let printFallbackTimeout = 0;

            const fail = (error: Error) => {
                if (settled) return;
                settled = true;
                window.clearTimeout(loadTimeout);
                window.clearTimeout(printFallbackTimeout);
                releaseObjectUrl();
                printWindow.close();
                reject(error);
            };

            const finish = () => {
                if (settled) return;
                settled = true;
                window.clearTimeout(loadTimeout);
                window.clearTimeout(printFallbackTimeout);
                resolve();
            };

            const print = () => {
                if (settled) return;
                if (printWindow.closed) {
                    fail(new Error("The invoice print window was closed"));
                    return;
                }

                try {
                    printWindow.addEventListener(
                        "afterprint",
                        () => {
                            releaseObjectUrl();
                            printWindow.close();
                        },
                        { once: true },
                    );
                    printWindow.addEventListener(
                        "pagehide",
                        releaseObjectUrl,
                        { once: true },
                    );
                    printWindow.focus();
                    printWindow.print();
                    finish();
                } catch (error) {
                    fail(
                        error instanceof Error
                            ? error
                            : new Error(String(error)),
                    );
                }
            };

            printWindow.addEventListener("load", print, { once: true });

            loadTimeout = window.setTimeout(
                () => fail(new Error("Timed out loading invoice PDF for printing")),
                60_000,
            );

            printWindow.location.replace(pdfObjectUrl);
            // Chrome's built-in PDF viewer may not dispatch a load event for blob URLs.
            printFallbackTimeout = window.setTimeout(print, 2_500);
        });
    } catch (error) {
        releaseObjectUrl();
        if (!printWindow.closed) printWindow.close();
        console.error("PDF Print Error:", error);
        throw error;
    }
}