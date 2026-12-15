import type { ReactNode } from "react";
import type { Style } from "@react-pdf/types";
import { Document, Font, Image, Page, StyleSheet, Text as ReactPdfText, View, pdf } from "@react-pdf/renderer";
import { disableHyphenation, registerRTLFont, smartWrap } from "react-pdf-rtl";
import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { invoiceCompanyConfig } from "@/lib/studio-admin/invoice-company-config";
import { getInvoiceLocationDetails } from "@/lib/studio-admin/invoice-location-display";
import {
  invoiceItemTitle,
  invoiceItemUnit,
  invoiceItemUnitPrice,
} from "@/lib/studio-admin/invoice-item-display";
import { INVOICE_TERMS } from "@/lib/studio-admin/invoice-terms";
import {
  INVOICE_PAYMENT_CLOSING,
  INVOICE_PAYMENT_INSTRUCTIONS,
  INVOICE_PAYMENT_METHODS,
  INVOICE_PAYMENT_POWERED_BY,
} from "@/lib/studio-admin/invoice-payment-details";
import {
  buildBookingRequirementsSummary,
  readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";
import { getSessionName } from "@/lib/booking/session-catalog";
import { getBookingStatusConfig } from "@/lib/studio-admin/booking-status";

const siteFontPath = "/ClashDisplay_Complete/ClashDisplay_Complete/Fonts/WEB/fonts";
const arabicFontPath = "/fonts/Ping.Font.Tlwen.com/PingAR+LT-Regular.otf";
const unsupportedPdfControlPattern =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufe0e\ufe0f]/g;
const unsupportedEmojiPattern = /[\u{1f000}-\u{1faff}]/gu;

type PdfTextProps = {
  children?: ReactNode;
  debug?: boolean;
  style?: Style | Style[];
  wrap?: boolean;
};

let areInvoiceFontsRegistered = false;

function registerInvoiceFonts() {
  if (areInvoiceFontsRegistered) return;

  try {
    registerRTLFont({
      family: "Ping",
      fonts: [
        { src: arabicFontPath, fontWeight: 400 },
        { src: arabicFontPath, fontWeight: 600 },
        { src: arabicFontPath, fontWeight: 700 },
      ],
    });
    Font.register({
      family: "ClashDisplay",
      fonts: [
        { src: `${siteFontPath}/ClashDisplay-Regular.ttf`, fontWeight: 400 },
        { src: `${siteFontPath}/ClashDisplay-Semibold.ttf`, fontWeight: 600 },
        { src: `${siteFontPath}/ClashDisplay-Bold.ttf`, fontWeight: 700 },
      ],
    });
    disableHyphenation();
    areInvoiceFontsRegistered = true;
  } catch (e) {
    console.error("Font registration error:", e);
  }
}

function sanitizePdfText(text: string) {
  if (!text || typeof text !== "string") return "";
  return text.replace(unsupportedPdfControlPattern, "").replace(unsupportedEmojiPattern, "");
}

function printablePdfText(text: string) {
  if (!text) return " "; // 👈 إرجاع مسافة بدلاً من نص فارغ يمنع كراش textkit
  const sanitized = sanitizePdfText(text);
  if (!sanitized) return " ";
  try {
    const wrapped = smartWrap(sanitized);
    return wrapped || " ";
  } catch {
    return sanitized || " ";
  }
}

function pdfChildrenText(children: ReactNode): string {
  if (children === null || children === undefined || typeof children === "boolean") {
    return "";
  }

  if (typeof children === "string" || typeof children === "number") {
    return sanitizePdfText(String(children));
  }

  if (Array.isArray(children)) {
    return children.map((child) => pdfChildrenText(child)).join("");
  }

  if (typeof children === "object" && children !== null && "props" in children) {
    const elementProps = (children as { props?: { children?: ReactNode } }).props;
    if (elementProps && elementProps.children) {
      return pdfChildrenText(elementProps.children);
    }
  }

  return "";
}

function PdfText({ children, ...props }: PdfTextProps) {
  const parsedText = printablePdfText(pdfChildrenText(children));
  return <ReactPdfText {...props}>{parsedText}</ReactPdfText>;
}

const statusLabelsAr: Record<string, string> = {
  unpaid: "بانتظار الدفع",
  processing: "قيد المعالجة",
  partial: "دفع جزئي",
  paid: "مدفوع بالكامل",
  pending_approval: "بانتظار الموافقة",
  cancelled: "ملغاة",
  draft: "بانتظار الدفع",
  sent: "تم الإرسال",
  awaiting_approval: "بانتظار الموافقة",
  awaiting_payment: "بانتظار الدفع",
  voided: "مبطلة ومستبدلة",
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- INVOICE_TERMS is the canonical merged source.
const terms = [
  {
    title: "المادة الأولى: الحجز والدفع",
    body: "يعتبر الحجز مؤكداً بعد سداد 50% من قيمة الجلسة (العربون) عبر التحويل البنكي أو Instapay.\n\nيسدد المبلغ المتبقي قبل بدء الجلسة أو عند التسليم حسب الاتفاق.\n\nلا تبدأ أي جلسة قبل تأكيد سداد العربون.",
  },
  {
    title: "المادة الثانية: سياسة الإلغاء والتأجيل",
    body: "- الإلغاء قبل الموعد بـ48 ساعة أو أكثر: استرداد كامل العربون.\n- الإلغاء بين 24 و48 ساعة: خصم 25% من العربون.\n- الإلغاء قبل أقل من 24 ساعة: خصم 50% من العربون.\n- عدم الحضور دون إشعار مسبق: يفقد العربون بالكامل.\n\nيسمح بتأجيل الحجز مرة واحدة فقط إذا تم الطلب قبل الموعد بـ24 ساعة على الأقل، وذلك حسب توافر المواعيد.",
  },
  {
    title: "المادة الثالثة: الوقت الإضافي",
    body: "في حال تجاوز مدة الحجز يتم احتساب:\n\n500 جنيه مصري لكل ساعة إضافية أو جزء منها.\n\nويتم السداد مباشرة بعد انتهاء الجلسة.",
  },
  {
    title: "المادة الرابعة: قواعد الاستوديو",
    body: "يلتزم العميل بما يلي:\n\n- الحضور في الموعد المحدد.\n- المحافظة على نظافة الاستوديو.\n- المحافظة على المعدات.\n\nويتحمل العميل المسؤولية الكاملة عن أي تلف أو كسر يحدث بالمعدات أو الديكورات أثناء الجلسة.",
  },
  {
    title: "المادة الخامسة: الملفات والمخرجات",
    body: "تسلم الملفات الخام (Raw Files) بعد:\n\n- انتهاء الجلسة.\n- سداد كامل المستحقات.\n\nطرق التسليم:\n\n- رابط تحميل إلكتروني صالح لمدة 72 ساعة.\n- هارد خارجي أو فلاشه يوفرها العميل.\n\nخدمة المونتاج خدمة مستقلة ويتم تسعيرها بشكل منفصل.",
  },
  {
    title: "المادة السادسة: الملكية الفكرية",
    body: "يمتلك العميل حقوق الاستخدام التجاري للمحتوى المنتج.\n\nويحق لـ Outwin Studio استخدام بعض الأعمال ضمن معرض الأعمال (Portfolio) ما لم يطلب العميل خلاف ذلك كتابياً قبل موعد الجلسة، مع تطبيق رسوم خصوصية قدرها 20%.\n\nولا يجوز إعادة بيع الملفات الخام لأي طرف ثالث.",
  },
  {
    title: "المادة السابعة: المسؤولية",
    body: "لا يتحمل الاستوديو أي مسؤولية عن الخسائر التجارية الناتجة عن أعطال تقنية خارجة عن إرادته.\n\nكما لا يعد الاستوديو مخلاً بالتزاماته في حالات القوة القاهرة.",
  },
  {
    title: "المادة الثامنة: الاختصاص القضائي",
    body: "تخضع هذه الفاتورة للقانون المصري.\n\nوتختص محاكم دمياط وحدها بالنظر في أي نزاع.\n\nويشجع الطرفان على محاولة التسوية الودية قبل اللجوء للقضاء.",
  },
];

const styles = StyleSheet.create({
  page: { padding: 34, fontFamily: "Ping", backgroundColor: "#f7fbff", color: "#102433", direction: "ltr" },
  header: { backgroundColor: "#001522", borderRadius: 8, padding: 18, color: "#cbe6fc", marginBottom: 18 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  brand: { fontFamily: "ClashDisplay", fontSize: 21, fontWeight: 700, textAlign: "right" },
  brandLogo: { width: 105, height: 34, objectFit: "contain" },
  footerLogoContainer: { width: 125, borderRadius: 8, padding: 0, marginBottom: 12 },
  footerLogo: { width: 128, height: 44, objectFit: "contain" },
  titleAr: { fontSize: 23, fontWeight: 700, textAlign: "right" },
  accent: { color: "#69d7da" },
  smallMuted: { fontSize: 8.5, color: "#bcc9c9", textAlign: "right", marginTop: 3 },
  infoGrid: { flexDirection: "row", gap: 8, marginBottom: 12 },
  darkCard: { flex: 1, minHeight: 47, backgroundColor: "#112d3d", borderRadius: 12, padding: 9 },
  darkLabel: { color: "#cbe6fc", fontSize: 8, fontWeight: 700, textAlign: "right" },
  darkValue: { color: "#ffffff", fontSize: 10, fontWeight: 700, textAlign: "right", marginTop: 5 },
  darkValueRow: { flexDirection: "row-reverse", justifyContent: "space-between", marginTop: 5 },
  darkValuePart: { color: "#ffffff", fontSize: 9, fontWeight: 700, flex: 1 },
  darkValueLeft: { textAlign: "left" },
  darkValueRight: { textAlign: "right" },
  sectionRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  sectionHalf: { flex: 1, gap: 6 },
  infoCell: { backgroundColor: "#ffffff", borderRadius: 8, borderColor: "#d7e2ea", borderWidth: 1, padding: 8 },
  label: { color: "#5b6c78", fontSize: 8, textAlign: "right" },
  value: { color: "#102433", fontSize: 10, fontWeight: 700, textAlign: "right", marginTop: 3 },
  table: { borderColor: "#d7e2ea", borderWidth: 1, borderRadius: 6, overflow: "hidden", marginTop: 8 },
  row: { flexDirection: "row-reverse" },
  tableHeader: { backgroundColor: "#0B1E28" },
  headerCell: { color: "#ffffff", fontSize: 8, fontWeight: 700, padding: 6, textAlign: "center", borderLeftColor: "#1B2F3B", borderLeftWidth: 1 },
  cell: { color: "#102433", fontSize: 8, padding: 6, textAlign: "right", borderTopColor: "#d7e2ea", borderTopWidth: 1, borderLeftColor: "#d7e2ea", borderLeftWidth: 1 },
  totalsRow: { flexDirection: "row", gap: 16, marginTop: 16 },
  totalCard: { flex: 1, backgroundColor: "#112d3d", borderRadius: 12, padding: 10 },
  notesCard: { flex: 1, backgroundColor: "#ffffff", borderRadius: 12, borderColor: "#d7e2ea", borderWidth: 1, padding: 10 },
  totalLine: { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 },
  paymentMethods: { backgroundColor: "#e8fbfc", borderRadius: 8, color: "#102433", fontSize: 9, marginTop: 14, padding: 8, textAlign: "right" },
  watermark: { position: "absolute", top: 260, left: 95, width: 400, textAlign: "center", fontSize: 42, fontWeight: 700, opacity: 0.15 },
  termsContainer: { borderColor: "#d1d5db", borderWidth: 1, backgroundColor: "#f9fafb", padding: 12, borderRadius: 4, color: "#1f2937" },
  termsHeader: { borderBottomColor: "#e5e7eb", borderBottomWidth: 1, paddingBottom: 6, marginBottom: 9 },
  termsTitle: { fontSize: 14, fontWeight: 700, textAlign: "center" },
  termsSubtitle: { fontFamily: "ClashDisplay", fontSize: 8, color: "#6b7280", textAlign: "center", marginTop: 2 },
  termBlock: { marginBottom: 7 },
  termTitle: { fontSize: 8.2, fontWeight: 700, textAlign: "right", color: "#1f2937", marginBottom: 2 },
  termBody: { fontSize: 7.2, lineHeight: 1.6, textAlign: "right", color: "#1f2937" },
  termNote: { fontSize: 6.8, lineHeight: 1.6, textAlign: "right", color: "#4b5563", marginTop: 2 },
  paymentContainer: { marginTop: 12, borderColor: "#d1d5db", borderWidth: 1, backgroundColor: "#ffffff", padding: 9, borderRadius: 6 },
  paymentHeader: { borderBottomColor: "#e5e7eb", borderBottomWidth: 1, paddingBottom: 5, marginBottom: 7 },
  paymentTitle: { fontSize: 11, fontWeight: 700, textAlign: "center", color: "#102433" },
  paymentSubtitle: { fontFamily: "ClashDisplay", fontSize: 7, color: "#6b7280", textAlign: "center", marginTop: 2 },
  paymentGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 6 },
  paymentCard: { width: "49%", borderColor: "#d7e2ea", borderWidth: 1, backgroundColor: "#f8fafc", padding: 6, borderRadius: 5 },
  paymentMethodTitle: { fontSize: 7.5, fontWeight: 700, textAlign: "right", color: "#0B1E28", marginBottom: 3 },
  paymentDetail: { flexDirection: "row-reverse", alignItems: "flex-start", marginTop: 2 },
  paymentLabel: { width: "43%", fontSize: 6.2, textAlign: "right", color: "#5b6c78" },
  paymentValue: { width: "57%", paddingLeft: 3, fontSize: 7, fontWeight: 600, textAlign: "left", color: "#102433" },
  paymentInstructions: { marginTop: 7, padding: 6, borderRadius: 4, backgroundColor: "#e8fbfc" },
  paymentInstructionsTitle: { fontSize: 7.5, fontWeight: 700, textAlign: "right", color: "#102433", marginBottom: 3 },
  paymentInstruction: { fontSize: 6.5, lineHeight: 1.45, textAlign: "right", color: "#334155", marginTop: 1 },
  paymentClosing: { fontSize: 7, fontWeight: 700, textAlign: "center", color: "#102433", marginTop: 5 },
  paymentPoweredBy: { fontFamily: "ClashDisplay", fontSize: 6.5, textAlign: "center", color: "#6b7280", marginTop: 2 },
  footerRow: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-end", gap: 16, marginTop: 18, paddingTop: 12, borderTopColor: "#d7e2ea", borderTopWidth: 1 },
  footerHalf: { width: "50%", flexGrow: 0 },
  footerText: { color: "#102433", fontSize: 8, textAlign: "right", marginBottom: 6 },
  footerStampArea: { width: "50%", alignItems: "center", justifyContent: "center" },
  footerStampLabel: { color: "#102433", fontSize: 8, fontWeight: 700, textAlign: "center", marginBottom: 4 },
  footerStamp: { width: 105, height: 105, objectFit: "contain" },
  closing: { color: "#718096", fontSize: 8, textAlign: "left", marginTop: 2 },
});

function money(amount: number) {
  return `${(amount || 0).toFixed(0)} ${invoiceCompanyConfig?.currency ?? "EGP"}`;
}

function statusText(status?: string) {
  return statusLabelsAr[status ?? "unpaid"] ?? statusLabelsAr.unpaid;
}


function sessionText(invoice: InvoiceDetail) {
  return (invoice.booking ? readBookingRequirementsSnapshot(invoice.booking)?.session.label : null)
    || getSessionName(invoice?.booking?.session_key) || "-";
}

function quantityText(quantity: number) {
  return Number.isInteger(quantity) ? String(quantity) : quantity.toFixed(0);
}

function invoiceTime(invoice: InvoiceDetail) {
  if (!invoice?.created_at) return "-";
  try {
    return new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit" }).format(new Date(invoice.created_at));
  } catch {
    return "-";
  }
}

function confirmationDetails(invoice: InvoiceDetail) {
  if (invoice?.booking?.booking_statuses?.status_key !== "confirmed" || !invoice?.booking?.updated_at) return null;
  try {
    const confirmedAt = new Date(invoice.booking.updated_at);
    if (Number.isNaN(confirmedAt.getTime())) return null;
    return {
      date: new Intl.DateTimeFormat("ar-EG", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      }).format(confirmedAt),
      time: new Intl.DateTimeFormat("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
      }).format(confirmedAt),
    };
  } catch {
    return null;
  }
}

function bookingDate(invoice: InvoiceDetail) {
  return invoice?.booking?.booking_date ?? "-";
}

function itemsTotal(invoice: InvoiceDetail): number {
  return (Array.isArray(invoice?.items) ? invoice.items : []).reduce(
    (total, invoiceItem) => total + Math.max(Number(invoiceItem?.total_price) || 0, 0),
    0,
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoCell}>
      <PdfText style={styles.label}>{label || "-"}</PdfText>
      <PdfText style={styles.value}>{value || "-"}</PdfText>
    </View>
  );
}

function DarkInfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.darkCard}>
      <PdfText style={styles.darkLabel}>{label || "-"}</PdfText>
      <PdfText style={styles.darkValue}>{value || "-"}</PdfText>
    </View>
  );
}

function ConfirmationInfoCell({ date, time }: { date: string; time: string }) {
  return (
    <View style={styles.darkCard}>
      <PdfText style={styles.darkLabel}>{"تأكيد الحجز"}</PdfText>
      <View style={styles.darkValueRow}>
        <PdfText style={[styles.darkValuePart, styles.darkValueRight]}>{date}</PdfText>
        <PdfText style={[styles.darkValuePart, styles.darkValueLeft]}>{time}</PdfText>
      </View>
    </View>
  );
}

function InvoiceTable({ invoice }: { invoice: InvoiceDetail }) {
  const rows = (Array.isArray(invoice?.items) ? [...invoice.items] : [])
    .sort((firstItem, secondItem) => firstItem.sort_order - secondItem.sort_order)
    .filter(
      (invoiceItem) =>
        Boolean(invoiceItem) &&
        (invoiceItem?.item_name || invoiceItem?.description) &&
        Number(invoiceItem?.quantity) > 0
    );

  return (
    <View style={styles.table}>
      <View style={[styles.row, styles.tableHeader]}>
        <PdfText style={[styles.headerCell, { width: "6%" }]}>{"م"}</PdfText>
        <PdfText style={[styles.headerCell, { width: "34%", textAlign: "right" }]}>{"البند / الخدمة"}</PdfText>
        <PdfText style={[styles.headerCell, { width: "18%" }]}>{"النوع / الوحدة"}</PdfText>
        <PdfText style={[styles.headerCell, { width: "10%" }]}>{"الكمية"}</PdfText>
        <PdfText style={[styles.headerCell, { width: "18%" }]}>{"سعر الوحدة"}</PdfText>
        <PdfText style={[styles.headerCell, { width: "14%" }]}>{"الإجمالي"}</PdfText>
      </View>
      {rows.map((invoiceItem, index) => {
        if (!invoiceItem) return null;

        const rowKey = invoiceItem.id ? String(invoiceItem.id) : `item-${index}`;
        const totalPrice = Number(invoiceItem.total_price || 0);
        const quantity = Number(invoiceItem.quantity || 0);

        return (
          <View key={rowKey} wrap={false} style={[styles.row, { backgroundColor: index % 2 ? "#f8fafc" : "#ffffff" }]}>
            <PdfText style={[styles.cell, { width: "6%", textAlign: "center" }]}>{String(index + 1)}</PdfText>
            <View style={{ width: "34%" }}>
              <PdfText style={[styles.cell, { borderLeftWidth: 0, fontWeight: 600 }]}>{invoiceItemTitle(invoiceItem)}</PdfText>
            </View>
            <PdfText style={[styles.cell, { width: "18%", textAlign: "center" }]}>{invoiceItemUnit(invoiceItem.unit)}</PdfText>
            <PdfText style={[styles.cell, { width: "10%", textAlign: "center" }]}>{quantityText(quantity)}</PdfText>
            <PdfText style={[styles.cell, { width: "18%", textAlign: "center" }]}>{invoiceItemUnitPrice(invoiceItem)}</PdfText>
            <PdfText style={[styles.cell, { width: "14%", textAlign: "center" }]}>{totalPrice.toFixed(0)}</PdfText>
          </View>
        );
      })}
    </View>
  );
}

function TotalsBlock({ invoice }: { invoice: InvoiceDetail }) {
  const itemSubtotal = itemsTotal(invoice);
  const discountAmount = invoice?.discount_amount || 0;
  const subtotal = itemSubtotal > 0 ? itemSubtotal : Number(invoice?.subtotal || 0);
  const totalAmount = itemSubtotal > 0
    ? Math.max(subtotal - discountAmount, 0)
    : Number(invoice?.total_amount || 0);
  const discountPercent = subtotal > 0 ? (discountAmount / subtotal) * 100 : 0;
  const showPaymentSummary = invoice?.payment_status_key === "partial" || invoice?.payment_status_key === "paid";
  const summary = invoice.booking
    ? buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))
    : null;
  const summaryNotes =
    summary?.lines
      ?.filter((line) => line.key !== "session_details")
      .map((line) => `${line.label}: ${line.value}${line.priceText ? ` - ${line.priceText}` : ""}`)
      ?? [];
  const notes = invoice.notes?.trim()
    || (summaryNotes.length > 0 ? summaryNotes.join("، ") : "-");

  return (
    <View style={styles.totalsRow}>
      <View style={styles.totalCard}>
        <View style={styles.totalLine}>
          <PdfText style={styles.darkValue}>{money(subtotal)}</PdfText>
          <PdfText style={styles.darkLabel}>{"المجموع الفرعي"}</PdfText>
        </View>
        <View style={styles.totalLine}>
          <PdfText style={styles.darkValue}>{`${discountPercent.toFixed(0)}% / ${money(discountAmount)}`}</PdfText>
          <PdfText style={styles.darkLabel}>{"الخصم"}</PdfText>
        </View>
        <View style={styles.totalLine}>
          <PdfText style={[styles.darkValue, styles.accent]}>{money(totalAmount)}</PdfText>
          <PdfText style={[styles.darkLabel, styles.accent]}>{"الإجمالي المستحق"}</PdfText>
        </View>
        {showPaymentSummary ? (
          <View>
            <View style={styles.totalLine}>
              <PdfText style={styles.darkValue}>{money(invoice?.amount_paid || 0)}</PdfText>
              <PdfText style={styles.darkLabel}>{"المبلغ المدفوع"}</PdfText>
            </View>
            <View style={styles.totalLine}>
              <PdfText style={styles.darkValue}>{money(invoice?.balance_due || 0)}</PdfText>
              <PdfText style={styles.darkLabel}>{"المبلغ المتبقي"}</PdfText>
            </View>
          </View>
        ) : null}
      </View>
      <View style={styles.notesCard}>
        <PdfText style={styles.value}>{"الملاحظات"}</PdfText>
        <PdfText style={[styles.label, { marginTop: 6 }]}>{notes}</PdfText>
      </View>
    </View>
  );
}

function InvoiceDocument({ invoice }: { invoice: InvoiceDetail }) {
  const paymentStatusKey = invoice?.payment_status_key ?? "unpaid";
  const paymentStatus = statusText(paymentStatusKey);
  const bookingStatus = getBookingStatusConfig(invoice?.booking?.booking_statuses?.status_key ?? "pending");
  const customer = invoice?.customer ?? { full_name: "عميل غير محدد", whatsapp_number: "", email: null };
  const confirmation = confirmationDetails(invoice);
  const bookingSummary = invoice.booking
    ? buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))
    : null;
  const locationDetails = getInvoiceLocationDetails(invoice.booking, bookingSummary?.setupLabel);

  return (
    <Document title={invoice?.invoice_number || "Invoice"} author={invoiceCompanyConfig?.englishName || "Outwin"} language="ar">
      {/* 📄 الصفحة الأولى: تفاصيل الفاتورة والبنود */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Image src="/assets/main-studio-logo.png" style={styles.brandLogo} />
              <PdfText style={styles.smallMuted}>{invoiceCompanyConfig?.website || ""}</PdfText>
            </View>
            <View>
              <PdfText style={styles.titleAr}>{"فاتورة خدمات"}</PdfText>
              <PdfText style={styles.smallMuted}>{`رقم الفاتورة: ${invoice?.invoice_number || "-"}`}</PdfText>
            </View>
          </View>
        </View>

        <View style={styles.infoGrid}>
          <DarkInfoCell label="حالة الفاتورة" value={bookingStatus.label || paymentStatus} />
          <DarkInfoCell label="تاريخ الفاتورة" value={bookingDate(invoice)} />
          <DarkInfoCell label="وقت الفاتورة" value={invoiceTime(invoice)} />
          {confirmation ? (
            <ConfirmationInfoCell date={confirmation.date} time={confirmation.time} />
          ) : null}
        </View>

        <View style={styles.sectionRow}>
          <View style={styles.sectionHalf}>
            <InfoCell label="اسم العميل" value={customer.full_name || "عميل غير محدد"} />
            <InfoCell label="رقم الواتساب" value={customer.whatsapp_number || "-"} />
            <InfoCell label="البريد الإلكتروني" value={customer.email || "-"} />
            <InfoCell label="تاريخ الجلسة" value={bookingDate(invoice)} />
          </View>
          <View style={styles.sectionHalf}>
            <InfoCell label="الاسم" value={locationDetails.name} />
            {locationDetails.type ? <InfoCell label="النوع" value={locationDetails.type} /> : null}
            <InfoCell label="الباقة المختارة" value={sessionText(invoice)} />
            <InfoCell label="حالة الحجز" value={bookingStatus.label} />
          </View >
        </View >

        <InvoiceTable invoice={invoice} />
        <TotalsBlock invoice={invoice} />
      </Page >

      <Page size="A4" style={styles.page}>
        <View style={styles.termsContainer}>
          <View style={styles.termsHeader}>
            <PdfText style={styles.termsTitle}>{"الشروط والأحكام"}</PdfText>
            <PdfText style={styles.termsSubtitle}>Terms & Conditions</PdfText>
          </View>
          {INVOICE_TERMS.map((term, index) => (
            <View key={term.title} style={index === INVOICE_TERMS.length - 1 ? undefined : styles.termBlock}>
              <PdfText style={styles.termTitle}>{term.title}</PdfText>
              <PdfText style={styles.termBody}>{term.body}</PdfText>
              {term.note ? <PdfText style={styles.termNote}>{term.note}</PdfText> : null}
            </View>
          ))}
        </View>

        <View style={styles.paymentContainer}>
          <View style={styles.paymentHeader}>
            <PdfText style={styles.paymentTitle}>{"بيانات الدفع"}</PdfText>
            <PdfText style={styles.paymentSubtitle}>PAYMENT DETAILS</PdfText>
          </View>
          <View style={styles.paymentGrid}>
            {INVOICE_PAYMENT_METHODS.map((method) => (
              <View key={method.title} style={styles.paymentCard}>
                <PdfText style={styles.paymentMethodTitle}>{method.title}</PdfText>
                {method.details.map((detail) => (
                  <View key={detail.label} style={styles.paymentDetail}>
                    <PdfText style={styles.paymentLabel}>{detail.label}</PdfText>
                    <PdfText style={styles.paymentValue}>{detail.value}</PdfText>
                  </View>
                ))}
              </View>
            ))}
          </View>
          <View style={styles.paymentInstructions}>
            <PdfText style={styles.paymentInstructionsTitle}>{"تعليمات تأكيد الدفع | PAYMENT INSTRUCTIONS"}</PdfText>
            {INVOICE_PAYMENT_INSTRUCTIONS.map((instruction) => (
              <PdfText key={instruction} style={styles.paymentInstruction}>{instruction}</PdfText>
            ))}
          </View>
          <PdfText style={styles.paymentClosing}>{INVOICE_PAYMENT_CLOSING}</PdfText>
          <PdfText style={styles.paymentPoweredBy}>{INVOICE_PAYMENT_POWERED_BY}</PdfText>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.footerHalf}>
            <View style={styles.footerLogoContainer}>
              <Image src="/assets/studio-logo-footer.png" style={styles.footerLogo} />
            </View>
            <PdfText style={styles.footerText}>{invoiceCompanyConfig?.website || "-"}</PdfText>
            <PdfText style={styles.footerText}>{invoiceCompanyConfig?.email || "-"}</PdfText>
            <PdfText style={styles.footerText}>{invoiceCompanyConfig?.phone || "-"}</PdfText>
            <PdfText style={styles.footerText}>{`السجل التجاري: ${invoiceCompanyConfig?.commercial_registration || "-"}`}</PdfText>
          </View>
          <View style={styles.footerStampArea}>
            <PdfText style={styles.footerStampLabel}>{"توقيع المسؤول والختم الرسمي"}</PdfText>
            <Image src="/outwin-agency-stamp.png" style={styles.footerStamp} />
          </View>
        </View >
        <PdfText style={styles.closing}>
          {"هذه الوثيقة صادرة إلكترونياً وتعتبر معتمدة دون توقيع يدوي في حال وجود الختم الرقمي."}
        </PdfText>
      </Page >
    </Document >
  );
}

export function createInvoicePdf(invoice: InvoiceDetail) {
  registerInvoiceFonts();
  return pdf(<InvoiceDocument invoice={invoice} />);
}

export async function createInvoicePdfBlob(invoice: InvoiceDetail): Promise<Blob> {
  return createInvoicePdf(invoice).toBlob();
}

export async function downloadInvoicePdf(invoice: InvoiceDetail) {
  const blob = await createInvoicePdfBlob(invoice);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoice?.invoice_number || "invoice"}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
