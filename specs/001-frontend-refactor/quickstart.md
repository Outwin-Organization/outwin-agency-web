# Validation Quickstart

This guide explains how to validate the frontend refactoring changes.

## Prerequisites
- Node.js installed
- Dependencies installed (`npm install`)

## 1. Run the application
```bash
npm run dev
```
Verify that the site loads locally without errors.

## 2. Visual Regression Validation
Before refactoring, run Playwright to capture base snapshots:
```bash
npx playwright test --update-snapshots
```

After refactoring, run the tests to verify 0% visual difference:
```bash
npx playwright test
```

## 3. Run Unit Tests
```bash
npm run test
```
