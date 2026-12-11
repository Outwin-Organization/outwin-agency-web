"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

type LanguageSwitcherProps = {
    mobile?: boolean;
};

const LANGUAGES = [
    { code: "ar", label: "العربية" },
    { code: "en", label: "English" },
];

export default function LanguageSwitcher({ mobile = false }: LanguageSwitcherProps) {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();
    const t = useTranslations("Navbar");
    const [isPending, startTransition] = useTransition();

    function handleLanguageChange(nextLocale: string) {
        if (nextLocale === locale) return;

        startTransition(() => {
            router.replace(pathname, { locale: nextLocale });
        });
    }

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button
                    type="button"
                    disabled={isPending}
                    className={
                        mobile
                            ? "flex w-full items-center justify-between rounded-xl border border-[#64C0C5]/30 bg-[#04364A]/40 px-5 py-3 text-sm font-semibold text-[#DAFFFF] backdrop-blur-md transition-all hover:border-[#64C0C5] hover:bg-[#64C0C5]/10 disabled:opacity-50"
                            : "flex items-center gap-2 rounded-xl border border-[#64C0C5]/30 bg-[#04364A]/40 px-3.5 py-2 text-xs font-semibold text-[#DAFFFF] backdrop-blur-md transition-all hover:border-[#64C0C5] hover:bg-[#64C0C5]/10 disabled:opacity-50"
                    }
                    aria-label={t("switchLanguage")}
                >
                    <div className="flex items-center gap-2">
                        <svg
                            className="h-4 w-4 text-[#64C0C5]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                            />
                        </svg>
                        <span className="uppercase">{locale}</span>
                    </div>

                    <svg
                        className="h-3.5 w-3.5 text-gray-400 transition-transform duration-200 group-data-[state=open]:rotate-180"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    side={mobile ? "top" : "bottom"}
                    sideOffset={8}
                    avoidCollisions={mobile ? false : true}
                    align="start"
                    className={
                        mobile
                            ? "z-[9999] w-[var(--radix-dropdown-menu-trigger-width)] rounded-xl border border-[#64C0C5]/30 bg-[#032131] p-1.5 shadow-2xl backdrop-blur-xl animate-in fade-in-80 zoom-in-95"
                            : "z-[9999] w-40 rounded-xl border border-[#64C0C5]/30 bg-[#032131] p-1.5 shadow-2xl backdrop-blur-xl animate-in fade-in-80 zoom-in-95"
                    }
                >
                    {LANGUAGES.map((lang) => {
                        const isSelected = locale === lang.code;

                        return (
                            <DropdownMenu.Item
                                key={lang.code}
                                onClick={() => handleLanguageChange(lang.code)}
                                disabled={isPending}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-4 py-3 text-xs font-medium outline-none transition-all ${isSelected
                                    ? "bg-[#64C0C5]/15 text-[#64C0C5]"
                                    : "text-gray-300 hover:bg-white/5 hover:text-white focus:bg-white/5 focus:text-white"
                                    }`}
                            >
                                <span>{lang.label}</span>

                                {isSelected && (
                                    <svg
                                        className="h-4 w-4 text-[#64C0C5]"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2.5}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                )}
                            </DropdownMenu.Item>
                        );
                    })}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}