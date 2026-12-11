"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";

export function PasswordRecoveryRedirect() {
  const locale = useLocale();

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const hashParams = new URLSearchParams(currentUrl.hash.slice(1));
    const isRecovery =
      currentUrl.searchParams.get("type") === "recovery" ||
      hashParams.get("type") === "recovery";

    if (!isRecovery || currentUrl.pathname === `/${locale}/reset-password`) {
      return;
    }

    const destination = new URL(`/${locale}/reset-password`, currentUrl.origin);
    currentUrl.searchParams.forEach((value, key) => {
      destination.searchParams.append(key, value);
    });
    destination.searchParams.set("recovery", "1");
    destination.hash = currentUrl.hash;
    window.location.replace(destination.toString());
  }, [locale]);

  return null;
}
