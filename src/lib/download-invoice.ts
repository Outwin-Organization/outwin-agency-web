export async function downloadInvoiceAsPdf(
    invoiceId: string,
    fileName: string
) {
    try {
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

        const blob = await response.blob();

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `${fileName}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    } catch (error) {
        console.error("PDF Download Error:", error);
        throw error;
    }
}