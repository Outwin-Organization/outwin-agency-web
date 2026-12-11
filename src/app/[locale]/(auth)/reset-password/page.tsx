"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

type PageStatus = "checking" | "ready" | "invalid" | "done";

export default function ResetPasswordPage() {
  const [status, setStatus] = useState<PageStatus>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.slice(1));
    const tokenHash =
      url.searchParams.get("token_hash") ?? hashParams.get("token_hash");
    const isRecovery =
      url.searchParams.get("recovery") === "1" ||
      url.searchParams.get("type") === "recovery" ||
      hashParams.get("type") === "recovery";

    if (!isRecovery) {
      setStatus("invalid");
      return;
    }

    let active = true;
    const supabase = createClient();
    const clearRecoveryTokensFromUrl = () => {
      const cleanUrl = new URL(window.location.href);
      for (const key of [
        "code",
        "token",
        "token_hash",
        "type",
        "access_token",
        "refresh_token",
        "expires_at",
        "expires_in",
        "token_type",
      ]) {
        cleanUrl.searchParams.delete(key);
      }
      cleanUrl.hash = "";
      cleanUrl.searchParams.set("recovery", "1");
      window.history.replaceState(window.history.state, "", cleanUrl.toString());
    };

    void (async () => {
      try {
        if (tokenHash && isRecovery) {
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "recovery",
          });
          if (!active) return;

          if (error) {
            toast.error(error.message);
            setStatus("invalid");
            return;
          }

          if (data.session) clearRecoveryTokensFromUrl();

          setStatus(data.session ? "ready" : "invalid");
          return;
        }

        const { data, error } = await supabase.auth.getSession();
        if (!active) return;

        if (error) {
          toast.error(error.message);
          setStatus("invalid");
          return;
        }

        if (data.session) clearRecoveryTokensFromUrl();

        setStatus(data.session ? "ready" : "invalid");
      } catch (error) {
        if (!active) return;
        toast.error(error instanceof Error ? error.message : "تعذر التحقق من رابط الاستعادة");
        setStatus("invalid");
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password.length < 6) {
      toast.error("كلمة المرور يجب ألا تقل عن 6 أحرف");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) {
        toast.error(error.message);
        return;
      }

      setStatus("done");
      toast.success("تم تغيير كلمة المرور بنجاح");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر تغيير كلمة المرور");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="dark min-h-screen flex items-center justify-center bg-studio-background selection:bg-studio-primary selection:text-studio-on-primary relative overflow-hidden"
    >
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-15%] right-[-10%] w-[55vw] h-[55vw] rounded-full bg-studio-primary/8 blur-[140px]" />
        <div className="absolute bottom-[-15%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-studio-secondary/10 blur-[160px]" />
      </div>

      <main className="relative z-10 w-full max-w-[420px] mx-4">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-studio-surface-container border border-studio-primary/20 flex items-center justify-center">
            <Image src="/Icon.svg" alt="Outwin Studio" width={40} height={40} />
          </div>
          <h1 className="font-studio-headline-lg text-studio-on-surface font-bold">
            Outwin Studio
          </h1>
        </div>

        <section className="bg-studio-surface-container rounded-2xl border border-studio-outline-variant overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
          <div className="h-[2px] w-full bg-gradient-to-l from-transparent via-studio-primary to-transparent" />
          <div className="p-8">
            {status === "checking" && (
              <p role="status" className="text-center text-studio-on-surface-variant">
                جاري التحقق من رابط الاستعادة...
              </p>
            )}

            {status === "invalid" && (
              <div className="space-y-4 text-center">
                <h2 className="font-studio-title-lg text-studio-on-surface font-semibold">
                  رابط الاستعادة غير صالح أو انتهت صلاحيته
                </h2>
                <p className="text-sm text-studio-on-surface-variant">
                  اطلب رسالة استعادة جديدة ثم افتح أحدث رابط وصلك.
                </p>
                <Link
                  href="/login"
                  className="inline-flex text-studio-primary hover:underline"
                >
                  العودة لتسجيل الدخول
                </Link>
              </div>
            )}

            {status === "ready" && (
              <>
                <div className="mb-6">
                  <h2 className="font-studio-title-lg text-studio-on-surface font-semibold">
                    تعيين كلمة مرور جديدة
                  </h2>
                  <p className="mt-1 text-sm text-studio-on-surface-variant">
                    أدخل كلمة المرور الجديدة لحساب لوحة الاستوديو.
                  </p>
                </div>

                <form className="flex flex-col gap-5" onSubmit={onSubmit}>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="new-password" className="text-sm text-studio-on-surface-variant">
                      كلمة المرور الجديدة
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-xl py-3 px-4 text-studio-on-surface focus:outline-none focus:border-studio-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="confirm-password" className="text-sm text-studio-on-surface-variant">
                      تأكيد كلمة المرور
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      required
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-xl py-3 px-4 text-studio-on-surface focus:outline-none focus:border-studio-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full bg-studio-primary text-studio-on-primary font-bold py-3.5 rounded-xl hover:bg-studio-primary-fixed transition-colors disabled:opacity-60"
                  >
                    {isSaving ? "جارٍ الحفظ..." : "حفظ كلمة المرور"}
                  </button>
                </form>
              </>
            )}

            {status === "done" && (
              <div className="space-y-4 text-center">
                <h2 className="font-studio-title-lg text-studio-on-surface font-semibold">
                  تم تغيير كلمة المرور
                </h2>
                <p className="text-sm text-studio-on-surface-variant">
                  يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.
                </p>
                <Link
                  href="/login"
                  className="inline-flex text-studio-primary hover:underline"
                >
                  تسجيل الدخول
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
