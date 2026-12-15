import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { launch, defaultArgs, type Browser } from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { canAccessStudioDashboard } from "@/lib/studio-admin/permissions";
import { getInvoiceDownloadFileName } from "@/lib/studio-admin/invoice-file-name";
import { getInvoicePrintPageStyles } from "@/lib/studio-admin/invoice-print-page-size";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

function resolveLocalChromePath() {
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
        return process.env.PUPPETEER_EXECUTABLE_PATH;
    }
    if (process.platform === "darwin") {
        return "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
    }
    if (process.platform === "win32") {
        return "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
    }
    return "/usr/bin/google-chrome";
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    let browser: Browser | null = null;

    try {
        const user = await fetchUser();
        if (!user) {
            return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        }

        const profile = await fetchProfile(user.id);
        if (!profile || !canAccessStudioDashboard(profile.role)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { id: invoiceId } = await params;
        const isDev = process.env.NODE_ENV === "development";
        const protocol =
            request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
            (isDev ? "http" : "https");
        const host = request.headers.get("host") ?? "localhost:3000";

        // autoprint=0 keeps PrintTrigger from calling window.print(), which
        // would leave the page in a printing state and make page.pdf() fail
        // with "Protocol error (Page.printToPDF): Page is already being printed".
        const printUrl = `${protocol}://${host}/invoices/${invoiceId}/print?autoprint=0`;

        browser = await launch({
            headless: isDev ? true : "shell",
            executablePath: isDev
                ? resolveLocalChromePath()
                : await chromium.executablePath(),
            args: isDev
                ? await defaultArgs({ headless: true })
                : await defaultArgs({ args: chromium.args, headless: "shell" }),
            defaultViewport: {
                width: 1400,
                height: 1800,
                deviceScaleFactor: 2,
            },
        });

        const page = await browser.newPage();

        const cookieHeader = request.headers.get("cookie");
        if (cookieHeader) {
            const cookies = cookieHeader.split(";").reduce<
                Array<{ name: string; value: string; url: string }>
            >((items, part) => {
                const separatorIndex = part.indexOf("=");
                if (separatorIndex < 1) return items;

                items.push({
                    name: part.slice(0, separatorIndex).trim(),
                    value: part.slice(separatorIndex + 1).trim(),
                    url: `${protocol}://${host}`,
                });
                return items;
            }, []);

            if (cookies.length > 0) {
                await page.setCookie(...cookies);
            }
        }

        await page.emulateMediaType("print");

        const res = await page.goto(printUrl, {
            waitUntil: "domcontentloaded",
            timeout: 60000,
        });

        try {
            await page.waitForSelector("#printable-invoice", {
                visible: true,
                timeout: 20000,
            });
        } catch {
            throw new Error(
                `Invoice not rendered: requested ${printUrl}, landed on ${page.url()} (HTTP ${res?.status()}, title "${await page.title()}"): ${(await page.evaluate(() => document.body?.innerText ?? "")).slice(0, 600)}`
            );
        }

        const customerName = await page.$eval(
            "#printable-invoice",
            (element) => element.getAttribute("data-customer-name") ?? "",
        );
        const downloadFileName = getInvoiceDownloadFileName(
            [customerName],
            `invoice-${invoiceId}`,
        );

        await page.evaluate(async () => {
            if ("fonts" in document) {
                await document.fonts.ready;
            }

            // Lazy images offscreen never fire load, so cap the wait or the request hangs.
            const imagesLoaded = Promise.all(
                Array.from(document.images)
                    .filter((img) => !img.complete)
                    .map(
                        (img) =>
                            new Promise<void>((resolve) => {
                                img.loading = "eager";
                                img.addEventListener("load", () => resolve(), { once: true });
                                img.addEventListener("error", () => resolve(), { once: true });
                            })
                    )
            );
            await Promise.race([imagesLoaded, new Promise((r) => setTimeout(r, 8000))]);

            // Remove dev-only overlays when running against a dev server.
            const selectors = [
                '[class*="ReactQueryDevtools"]',
                '[aria-label*="React Query"]',
                '[data-next-badge-root]',
                '[data-next-mark]',
                'nextjs-portal',
                '[data-sonner-toaster]',
                '[data-radix-portal]',
                '[role="dialog"]',
                '[role="alertdialog"]',
                '[role="tooltip"]',
                '#__next-build-watcher',
            ];

            selectors.forEach((selector) => {
                document.querySelectorAll(selector).forEach((el) => el.remove());
            });

            window.scrollTo(0, 0);
        });

        const pageHeights = await page.evaluate(() => {
            const firstPage = document.querySelector(".invoice-first-page");
            const termsPage = document.querySelector(".invoice-terms-page");
            if (!firstPage || !termsPage) {
                throw new Error("Invoice print pages were not found");
            }
            return {
                firstPage: firstPage.getBoundingClientRect().height,
                termsPage: termsPage.getBoundingClientRect().height,
            };
        });
        await page.addStyleTag({
            content: getInvoicePrintPageStyles(pageHeights.firstPage, pageHeights.termsPage),
        });

        const pdf = await page.pdf({
            format: "A4",
            pageRanges: "1-2",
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
                "Content-Disposition": `attachment; filename="invoice-${invoiceId}.pdf"; filename*=UTF-8''${encodeURIComponent(`${downloadFileName}.pdf`)}`,
                "Content-Length": String(pdf.length),
                "Cache-Control": "no-store",
            },
        });
    } catch (err) {
        console.error("PDF GENERATION ERROR");
        console.error(err);

        const error =
            err instanceof Error
                ? {
                    message: err.message,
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
        try {
            await browser?.close();
        } catch {
            // Browser may already be gone; nothing to do.
        }
    }
}
