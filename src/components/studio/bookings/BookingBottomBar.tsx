interface BookingBottomBarProps {
  onStatusClick: () => void;
  onEditClick: () => void;
  onSaveClick?: () => void;
  onCancelEditClick?: () => void;
  onViewInvoiceClick?: () => void;
  onContactClick?: () => void;
  invoiceButtonLabel?: string;
  isEditing?: boolean;
  readOnly?: boolean;
  editDisabled?: boolean;
  saveDisabled?: boolean;
  contactDisabled?: boolean;
  invoiceDisabled?: boolean;
}

const DISABLED_CLS = "opacity-50 cursor-not-allowed pointer-events-none";

export function BookingBottomBar({
  onStatusClick,
  onEditClick,
  onSaveClick = () => { },
  onCancelEditClick = () => { },
  onViewInvoiceClick = () => { },
  onContactClick = () => { },
  invoiceButtonLabel = "عرض الفاتورة",
  isEditing = false,
  readOnly = false,
  editDisabled = false,
  saveDisabled = false,
  contactDisabled = false,
  invoiceDisabled = false,
}: BookingBottomBarProps) {
  return (
    <div className="border-t border-studio-outline-variant px-6 py-4 bg-studio-surface-container-low/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 flex-wrap">
      {!readOnly && <div className="flex gap-2 flex-wrap">
        {isEditing ? (
          <>
            <button
              onClick={onSaveClick}
              disabled={readOnly || saveDisabled}
              className={`bg-studio-primary hover:bg-studio-primary-fixed text-studio-on-primary px-5 py-2.5 rounded-xl font-studio-label-lg text-studio-label-lg font-bold flex items-center gap-2 transition-colors ${readOnly || saveDisabled ? DISABLED_CLS : ""}`}
            >
              <span className="material-symbols-outlined text-xl">save</span>
              حفظ التعديلات
            </button>

            <button
              onClick={onCancelEditClick}
              className="bg-studio-surface-container-high hover:bg-studio-surface-container-highest text-studio-on-surface border border-studio-outline-variant px-5 py-2.5 rounded-xl font-studio-label-lg text-studio-label-lg flex items-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
              إلغاء التعديل
            </button>
          </>
        ) : (
          <button
            onClick={onEditClick}
            disabled={readOnly || editDisabled}
            className={`bg-studio-surface-container-high hover:bg-studio-surface-container-highest text-studio-on-surface border border-studio-outline-variant px-5 py-2.5 rounded-xl font-studio-label-lg text-studio-label-lg flex items-center gap-2 transition-colors ${readOnly || editDisabled ? DISABLED_CLS : ""}`}
          >
            <span className="material-symbols-outlined text-xl">edit</span>
            تعديل الحجز
          </button>
        )}
      </div>}

      <div className="flex gap-2 flex-wrap">
        {!readOnly && <button
          onClick={onContactClick}
          disabled={contactDisabled}
          className={`bg-studio-surface-container-high hover:bg-studio-surface-container-highest text-studio-tertiary border border-studio-outline-variant px-5 py-2.5 rounded-xl font-studio-label-lg text-studio-label-lg flex items-center gap-2 transition-colors ${contactDisabled ? DISABLED_CLS : ""}`}
        >
          <span className="material-symbols-outlined text-xl">forum</span>
          تواصل مع العميل
        </button>}

        <button
          onClick={onViewInvoiceClick}
          disabled={invoiceDisabled}
          className={`bg-studio-surface-container-high hover:bg-studio-surface-container-highest text-studio-on-surface border border-studio-outline-variant px-5 py-2.5 rounded-xl font-studio-label-lg text-studio-label-lg flex items-center gap-2 transition-colors ${invoiceDisabled ? DISABLED_CLS : ""}`}
        >
          <span className="material-symbols-outlined text-xl">receipt</span>
          {invoiceButtonLabel}
        </button>

        {!readOnly && <button
          onClick={onStatusClick}
          disabled={readOnly}
          className={`bg-studio-primary hover:bg-studio-primary-fixed text-studio-on-primary px-6 py-2.5 rounded-xl font-studio-label-lg text-studio-label-lg font-bold flex items-center gap-2 transition-colors shadow-lg shadow-studio-primary/20 ${readOnly ? DISABLED_CLS : ""}`}
        >
          <span className="material-symbols-outlined text-xl">rule</span>
          تغيير حالة الطلب
        </button>}
      </div>
    </div>
  );
}
