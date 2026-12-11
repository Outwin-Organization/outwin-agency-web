import { getInvoiceAction } from "@/app/(invoices)/actions/invoice-by-id-or-booking-id";
import { InvoicePrintTemplate } from "../preview/_components/InvoicePrintTemplate";
import { PrintTrigger } from "./PrintTrigger";

export default async function Page({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const invoice = await getInvoiceAction(id);

    return (
        <div className="flex justify-center">
            <PrintTrigger />

            <InvoicePrintTemplate
                invoice={invoice}
                containerId="printable-invoice"
            />
        </div>
    );
}