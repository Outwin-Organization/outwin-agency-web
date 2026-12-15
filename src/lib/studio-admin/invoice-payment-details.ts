export interface InvoicePaymentDetail {
  label: string;
  value: string;
}

export interface InvoicePaymentMethod {
  title: string;
  details: readonly InvoicePaymentDetail[];
}

export const INVOICE_PAYMENT_METHODS: readonly InvoicePaymentMethod[] = [
  {
    title: "التحويل البنكي | Bank Transfer",
    details: [
      { label: "اسم البنك", value: "Banque Misr" },
      { label: "اسم صاحب الحساب", value: "اوتوين ايجنسي outwin agency" },
      { label: "رقم الحساب", value: "2630555000003258" },
      { label: "رقم الـ IBAN", value: "EG540002026302630555000003258" },
    ],
  },
  {
    title: "إنستا باي | InstaPay",
    details: [
      { label: "عنوان الدفع الإلكتروني (IPA)", value: "omarelgeme@instapay" },
      { label: "رقم الهاتف المرتبط بالحساب", value: "01151993391" },
    ],
  },
  {
    title: "المحافظ الإلكترونية | E-Wallets",
    details: [
      { label: "اتصالات كاش", value: "01151993391" },
      { label: "فودافون كاش", value: "01029752463" },
    ],
  },
  {
    title: "الدفع النقدي | Cash Payment",
    details: [
      { label: "مكان الدفع", value: "في مقر Outwin Studio" },
    ],
  },
];

export const INVOICE_PAYMENT_INSTRUCTIONS = [
  "يرجى التأكد من صحة بيانات التحويل قبل إتمام عملية الدفع.",
  "بعد التحويل، يرجى إرسال صورة إيصال التحويل موضحاً بها قيمة المبلغ وتاريخ العملية.",
  "يجب أن يكون إيصال التحويل واضحاً حتى نتمكن من مراجعة العملية وتأكيدها.",
  "لا يُعتبر الحجز مؤكداً إلا بعد مراجعة الدفعة وتأكيد الحجز من فريق Outwin Studio.",
] as const;

export const INVOICE_PAYMENT_CLOSING = "شكراً لاختياركم Outwin Studio.";
export const INVOICE_PAYMENT_POWERED_BY = "Powered by Outwin Agency";
