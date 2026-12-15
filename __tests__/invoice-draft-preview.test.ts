import { buildInvoiceDraftPreview } from "@/lib/studio-admin/invoice-draft-preview";

describe("buildInvoiceDraftPreview", () => {
  it("shows a newly added blank item and updates the total as soon as its price is entered", () => {
    const preview = buildInvoiceDraftPreview(
      { id: "invoice-1", items: [], amount_paid: 0 },
      [
        {
          item_key: null,
          item_name: "",
          item_description: "",
          unit: "خدمة",
          quantity: 1,
          unit_price: 350,
        },
      ],
      0,
      "",
    );

    expect(preview.items).toHaveLength(1);
    expect(preview.items[0]).toMatchObject({
      item_name: "",
      unit_price: 350,
      total_price: 350,
    });
    expect(preview.total_amount).toBe(350);
  });

  it("adds a newly entered item and updates the invoice totals immediately", () => {
    const preview = buildInvoiceDraftPreview(
      { id: "invoice-1", items: [], amount_paid: 20 },
      [
        {
          item_key: null,
          item_name: "إضافة إضاءة",
          item_description: "إضاءة إضافية",
          unit: "خدمة",
          quantity: 2,
          unit_price: 100,
        },
      ],
      10,
      "ملاحظة",
    );

    expect(preview.items).toMatchObject([
      {
        invoice_id: "invoice-1",
        item_name: "إضافة إضاءة",
        quantity: 2,
        unit_price: 100,
        total_price: 200,
      },
    ]);
    expect(preview).toMatchObject({
      subtotal: 200,
      discount_amount: 20,
      total_amount: 180,
      balance_due: 160,
      notes: "ملاحظة",
    });
  });
});
