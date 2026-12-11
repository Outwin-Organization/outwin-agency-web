import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { launch, type Browser } from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { canAccessStudioDashboard } from "@/lib/studio-admin/permissions";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    let browser: Browser | null = null;

    try {
        const user = await fetchUser();
        if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        const profile = await fetchProfile(user.id);
        if (!profile || !canAccessStudioDashboard(profile.role)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        const resolvedParams = await params;
        const invoiceId = resolvedParams.id;

        const host = request.headers.get("host") ?? "localhost:3000";
        const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

        const printUrl = `${protocol}://${host}/invoices/${invoiceId}/print`;

        const isDev = process.env.NODE_ENV === "development";

        browser = await launch({
            headless: true,
            executablePath: isDev
                ? process.platform === "win32"
                    ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
                    : "/usr/bin/google-chrome"
                : await chromium.executablePath(),
            args: isDev ? [] : chromium.args,
            defaultViewport: {
                width: 1400,
                height: 1800,
                deviceScaleFactor: 2,
            },
        });

        const page = await browser.newPage();

        const cookieHeader = request.headers.get("cookie");
        if (cookieHeader) {
            await page.setExtraHTTPHeaders({ cookie: cookieHeader });
        }

        await page.emulateMediaType("print");

        await page.goto(printUrl, {
            waitUntil: "networkidle0",
            timeout: 60000,
        });

        await page.evaluate(() => {
            const selectors = [
                // React Query Devtools
                '[class*="ReactQueryDevtools"]',
                '[aria-label*="React Query"]',

                // Next.js Dev Indicator
                '[data-next-badge-root]',
                '[data-next-mark]',
                'nextjs-portal',

                // Sonner
                '[data-sonner-toaster]',

                // Radix Portals
                '[data-radix-portal]',

                // Dialogs / Popovers
                '[role="dialog"]',
                '[role="alertdialog"]',
                '[role="tooltip"]',

                // أي Portal عام
                '#__next-build-watcher',
            ];

            selectors.forEach((selector) => {
                document.querySelectorAll(selector).forEach((el) => {
                    el.remove();
                });
            });

            document.querySelectorAll("*").forEach((el) => {
                const style = window.getComputedStyle(el);

                if (
                    style.position === "fixed" &&
                    Number(style.zIndex || 0) > 9999
                ) {
                    const element = el as HTMLElement;
                    element.style.display = "none";
                }
            });
        });

        await page.waitForSelector("#printable-invoice", {
            visible: true,
            timeout: 60000,
        });

        await page.evaluate(async () => {
            if ("fonts" in document) {
                await document.fonts.ready;
            }
        });

        await new Promise((resolve) => setTimeout(resolve, 1000));

        // شيل الـ DevTools
        await page.evaluate(() => {
            document
                .querySelectorAll(
                    '[class*="ReactQueryDevtools"],[aria-label*="React Query"],div[style*="z-index:9999"]'
                )
                .forEach((el) => el.remove());

            window.scrollTo(0, 0);
        });

        const pdf = await page.pdf({
            format: "A4",
            printBackground: true,
            preferCSSPageSize: true,
            displayHeaderFooter: false,
            margin: {
                top: "0mm",
                right: "0mm",
                bottom: "0mm",
                left: "0mm",
            },
        });

        return new NextResponse(Buffer.from(pdf), {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="invoice-${invoiceId}.pdf"`,
            },
        });
    } catch (err) {
        console.error("PDF GENERATION ERROR");
        console.error(err);

        const error =
            err instanceof Error
                ? {
                    message: err.message,
                    stack: err.stack,
                    name: err.name,
                }
                : {
                    message: String(err),
                };

        return NextResponse.json(
            {
                success: false,
                error,
            },
            {
                status: 500,
            }
        );
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}
