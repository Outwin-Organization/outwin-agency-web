export function getInvoiceDownloadFileName(
  customerNames: readonly (string | null | undefined)[],
  fallback: string,
) {
  const customerName = customerNames
    .map((name) => name?.trim())
    .filter((name): name is string => Boolean(name))
    .sort((first, second) => second.split(/\s+/).length - first.split(/\s+/).length)[0];
  const fullCustomerName = customerName
    ?.replace(/\s+/g, " ")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/[. ]+$/g, "")
    .trim();

  const safeFallback = fallback
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/[. ]+$/g, "")
    .trim();

  return fullCustomerName || safeFallback || "invoice";
}
