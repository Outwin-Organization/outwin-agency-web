const CSS_PIXELS_PER_INCH = 96;
const MILLIMETERS_PER_INCH = 25.4;
const PAGE_HEIGHT_SAFETY_MM = 1;

function getPageHeightMm(heightPx: number, pageName: string): number {
  if (!Number.isFinite(heightPx) || heightPx <= 0) {
    throw new RangeError(`${pageName} height must be a positive finite number`);
  }

  const contentHeightMm = (heightPx / CSS_PIXELS_PER_INCH) * MILLIMETERS_PER_INCH;
  return Math.ceil((contentHeightMm + PAGE_HEIGHT_SAFETY_MM) * 10) / 10;
}

export function getInvoicePrintPageStyles(
  firstPageHeightPx: number,
  termsPageHeightPx: number,
): string {
  const firstPageHeightMm = getPageHeightMm(firstPageHeightPx, "Invoice first page");
  const termsPageHeightMm = getPageHeightMm(termsPageHeightPx, "Invoice terms page");

  return `
    @page invoice-first {
      size: 210mm ${firstPageHeightMm}mm;
      margin: 0;
    }

    @page invoice-terms {
      size: 210mm ${termsPageHeightMm}mm;
      margin: 0;
    }

    @media print {
      .invoice-first-page {
        page: invoice-first !important;
      }

      .invoice-terms-page {
        page: invoice-terms !important;
      }
    }
  `;
}

export function printInvoiceDocument(): void {
  const firstPage = document.querySelector<HTMLElement>(
    "#printable-invoice .invoice-first-page",
  );
  const termsPage = document.querySelector<HTMLElement>(
    "#printable-invoice .invoice-terms-page",
  );
  if (!firstPage || !termsPage) {
    throw new Error("Invoice print pages were not found");
  }

  document.getElementById("invoice-print-page-sizes")?.remove();

  const style = document.createElement("style");
  style.id = "invoice-print-page-sizes";
  style.textContent = getInvoicePrintPageStyles(
    firstPage.getBoundingClientRect().height,
    termsPage.getBoundingClientRect().height,
  );
  document.head.append(style);

  window.print();
}

