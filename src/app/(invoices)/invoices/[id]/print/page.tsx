import { getInvoiceAction } from "@/app/(invoices)/actions/invoice-by-id-or-booking-id";
import { InvoicePrintTemplate } from "../preview/_components/InvoicePrintTemplate";
import { PrintTrigger } from "./PrintTrigger";

export default async function Page({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ autoprint?: string }>;
}) {
    const { id } = await params;
    const { autoprint } = await searchParams;

    const invoice = await getInvoiceAction(id);

    return (
        <div className="flex justify-center">
            {autoprint !== "0" && <PrintTrigger invoiceId={String(invoice.id)} />}

            <InvoicePrintTemplate
                invoice={invoice}
                containerId="printable-invoice"
            />
        </div>
    );
}