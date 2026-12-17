"use client";

import { useEffect } from "react";
import { Link } from "@/i18n/routing";
import { toast } from "sonner";

const MESSAGE = "عذراً، ليس لديك صلاحية للوصول إلى لوحة التحكم";

export default function UnauthorizedPage() {
  useEffect(() => {
    toast.error(MESSAGE);
  }, []);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-950 text-white grid place-items-center p-6">
      <section className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
        <h1 className="text-xl font-bold">غير مصرح بالدخول</h1>
        <p className="mt-3 text-slate-300">{MESSAGE}</p>
        <Link href="/" className="mt-6 inline-flex rounded-lg bg-cyan-300 px-5 py-2.5 font-bold text-slate-950">
          العودة للرئيسية
        </Link>
      </section>
    </main>
  );
}
