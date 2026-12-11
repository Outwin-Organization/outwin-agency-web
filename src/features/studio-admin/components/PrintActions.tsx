"use client";

import { useEffect } from "react";

export function PrintActions() {
  useEffect(() => {
    // Add dark mode to html just for preview to match dashboard theme
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <div className="no-print w-full max-w-[850px] flex flex-col sm:flex-row gap-4 justify-between items-center mb-8 bg-studio-surface-container border border-studio-outline-variant rounded-xl p-4 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-studio-primary/10 flex items-center justify-center text-studio-primary shrink-0">
          <span className="material-symbols-outlined">receipt_long</span>
        </div>
        <div>
          <h1 className="text-studio-on-surface font-bold text-lg leading-tight">معاينة الفاتورة</h1>
          <p className="text-studio-on-surface-variant text-sm">أوتوين ستوديو - لوحة التحكم الإدارية</p>
        </div>
      </div>
      <div className="flex gap-3 shrink-0">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-studio-primary text-studio-on-primary px-6 py-2.5 rounded-lg font-bold hover:opacity-90 transition-all active:scale-95 shadow-[0_0_15px_rgba(105,215,218,0.2)] hover:shadow-[0_0_20px_rgba(105,215,218,0.4)]"
        >
          <span className="material-symbols-outlined">print</span>
          طباعة / حفظ PDF
        </button>
        <button
          onClick={() => window.close()}
          className="flex items-center gap-2 bg-studio-surface-container-high text-studio-on-surface px-6 py-2.5 rounded-lg font-bold hover:bg-studio-surface-container-highest transition-all"
        >
          <span className="material-symbols-outlined">close</span>
          إغلاق
        </button>
      </div>
    </div>
  );
}
