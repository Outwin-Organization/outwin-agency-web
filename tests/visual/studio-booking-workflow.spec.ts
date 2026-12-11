import { test, expect } from "@playwright/test";

test.describe("Studio booking workflow smoke", () => {
  test("customer booking page renders on mobile and desktop", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/studio/booking", { waitUntil: "domcontentloaded", timeout: 15000 });
    await expect(page.locator("body")).not.toBeEmpty();
    await expect(page.locator("body")).toContainText(/Outwin|الحجز|استوديو/i);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/studio/booking", { waitUntil: "domcontentloaded", timeout: 15000 });
    await expect(page.locator("body")).not.toBeEmpty();
  });

  test("anonymous dashboard visitors are redirected to the localized login", async ({ page }) => {
    await page.goto("/studio/bookings", { waitUntil: "domcontentloaded", timeout: 15000 });
    await expect(page.locator("body")).not.toBeEmpty();
    await expect(page).toHaveURL(/\/login(?:\?|$)/);
    expect(new URL(page.url()).searchParams.get('next')).toBe('/studio/bookings');
  });

  test("anonymous users cannot access invoice PDFs", async ({ request }) => {
    const response = await request.get('/api/invoices/11111111-1111-4111-8111-111111111111/pdf');
    expect(response.status()).toBe(401);
  });

  test("public booking remains accessible without dashboard access", async ({ page }) => {
    await page.goto('/studio/booking', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await expect(page).toHaveURL(/\/studio\/booking$/);
    await expect(page.getByRole('heading', { name: /احجز جلستك/ })).toBeVisible();
  });
});
