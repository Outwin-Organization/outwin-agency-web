# Deployment & Rollback Guide

## 1. Deployment Commands

Since you are currently on the `main` branch and have uncommitted changes, follow these steps to deploy the latest fixes (Error Boundaries, CSP updates) to production.

### Step 1: Commit Final Changes
First, secure your recent work (Error Boundaries & Security Fixes).

```bash
git add .
git commit -m "chore: merge mvp-stabilization to production"
```

### Step 2: Push to Trigger Production Deployment
This will trigger the Vercel production build.

```bash
git push origin main
```

---

## 2. Rollback Instructions

### Option A: Via Vercel Dashboard (Fastest)
If the new deployment breaks critical functionality (e.g., White Screen of Death), use the Vercel "Instant Rollback" feature.

1.  Go to your **Vercel Dashboard** > **Project** > **Deployments**.
2.  Find the **previous successful deployment** (look for the green "Ready" status before the current one).
3.  Click the **three dots (...)** menu on that deployment row.
4.  Select **"Redeploy"** (or "Instant Rollback" if available).
5.  Confirm that you want to redeploy this specific version to Production.
6.  *Result:* Vercel will switch traffic back to this functioning version immediately.

### Option B: Emergency Git Revert (If strict version control is required)
If you need to revert the code in the repository itself:

1.  **Find the bad commit hash** (the one you just pushed):
    ```bash
    git log -1
    ```
2.  **Revert it**:
    ```bash
    git revert HEAD -m 1
    # This creates a NEW commit that undoes the changes
    ```
3.  **Push the revert**:
    ```bash
    git push origin main
    ```

---

## 3. Post-Deployment Monitoring Checklist

Perform these checks immediately after the deployment status turns "Ready" in Vercel.

- [ ] **Homepage Health**: Loads in < 3 seconds (clean cache if measuring).
- [ ] **Console check**: Open DevTools (F12) > Console. Verify no red errors appear on load.
- [ ] **Navigation**: Click "Work", "Services", "About". Ensure no full page reloads.
- [ ] **Key Functionality**:
    - [ ] Contact Form: Send a test message.
    - [ ] PDF Portfolio: Go to `/portfolio` -> Ensure PDF loads.
    - [ ] Project Detail: Open a project (e.g., `/projects/air-arabia`).
- [ ] **Sanity Validation**: Make a small content update in Sanity (e.g., fix a typo) and verifying it reflects on the site (verifies revalidation webhooks).

## 4. Current Deployment ID
*Action Required*: Before pushing, login to Vercel and note down the **Deployment ID** of the *currently live* version (e.g., `dpl_...`). Write it below for safety.

**Stable Deployment ID**: _____________________________