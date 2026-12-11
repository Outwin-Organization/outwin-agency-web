import { test, expect } from '@playwright/test';

test.describe('Marketing Routes Visual Regression', () => {
  const routes = [
    { name: 'home', path: '/' },
    { name: 'about', path: '/about' },
    { name: 'blogs', path: '/blogs' },
    { name: 'projects', path: '/projects' },
    { name: 'contact', path: '/contact' },
  ];

  for (const route of routes) {
    test(`visual baseline for ${route.name}`, async ({ page }) => {
      // Go to the route
      await page.goto(route.path, { waitUntil: 'load' });

      // Take a full-page screenshot and compare it with baseline
      await expect(page).toHaveScreenshot(`${route.name}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.01, // allow small differences due to animations/rendering
      });
    });
  }
});
