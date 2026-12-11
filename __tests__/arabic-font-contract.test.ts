import { readFileSync } from "fs";
import path from "path";

function source(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("Arabic font contract", () => {
  it("loads the bundled Arabic font and applies it through the global sans stack", () => {
    const globalCss = source("src/app/[locale]/globals.css");
    const rootLayout = source("src/app/layout.tsx");
    const localeLayout = source("src/app/[locale]/layout.tsx");
    const marketingLayout = source("src/app/[locale]/(main)/layout.tsx");
    const studioLayout = source("src/app/[locale]/studio/layout.tsx");

    expect(globalCss).toContain('font-family: "PingAR"');
    expect(globalCss).toContain('url("/fonts/Ping.Font.Tlwen.com/PingAR+LT-Regular.otf")');
    expect(globalCss).toContain('--font-arabic: "PingAR"');
    expect(globalCss).toContain('--font-english: "ClashDisplay"');
    expect(globalCss).toContain('--font-mono: var(--font-english)');
    expect(globalCss).toContain(".font-arabic");
    expect(globalCss).toContain(".font-english");
    expect(globalCss).toContain(':is([lang="ar"], [dir="rtl"]) .font-clash');
    expect(globalCss).toContain(
      ".studio-font-ping :where(*):not(.material-symbols-outlined)",
    );
    expect(globalCss).toMatch(/input,[\s\S]*textarea,[\s\S]*button,[\s\S]*select,[\s\S]*option[\s\S]*font-family: var\(--font-sans\)/);
    expect(globalCss).toContain(':is([lang="ar"], [dir="rtl"])');
    expect(rootLayout).toContain('<html lang="ar" dir="rtl" className="font-arabic">');
    expect(localeLayout).toContain('locale === "ar" ? "font-arabic" : "font-english"');
    expect(marketingLayout).toContain('locale === "ar" ? "font-arabic" : "font-english"');
    expect(studioLayout).toContain('lang="ar" dir="rtl" className="studio-font-ping');
    expect(rootLayout).not.toMatch(/from\s+["']next\/font\/google["']/);
  });

  it("uses the same Arabic face through global browser print styles and React PDF output", () => {
    const globalCss = source("src/app/[locale]/globals.css");
    const printTemplate = source(
      "src/app/[locale]/(invoices)/invoices/[id]/preview/_components/InvoicePrintTemplate.tsx",
    );
    const pdfTemplate = source("src/features/studio-admin/components/invoice-pdf.tsx");

    expect(globalCss).toMatch(/@media print[\s\S]*font-family: var\(--font-arabic\) !important/);
    expect(printTemplate).not.toContain('fontFamily: "var(--font-sans)"');
    expect(printTemplate).not.toContain("'Cairo'");
    expect(pdfTemplate).toContain('const arabicFontPath = "/fonts/Ping.Font.Tlwen.com/PingAR+LT-Regular.otf"');
    expect(pdfTemplate).toContain('family: "Ping"');
    expect(pdfTemplate).toContain('fontFamily: "Ping"');
  });
});
