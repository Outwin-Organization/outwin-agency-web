# Outwin Website Testing Checklist

## Pre-Deployment Verification

### 1. Build & Performance
- [ ] Run `npm run build` - No errors
- [ ] Run `npm run lint` - No critical warnings
- [ ] Check bundle size in build output
- [ ] Run Lighthouse audit (target: 90+ on all metrics)

### 2. Lighthouse Audit Steps
1. Open Chrome DevTools (F12)
2. Go to **Lighthouse** tab
3. Select: Performance, Accessibility, Best Practices, SEO
4. Choose: Mobile & Desktop
5. Click **Analyze page load**

#### Target Scores:
| Metric | Target | Priority |
|--------|--------|----------|
| Performance | 90+ | High |
| Accessibility | 95+ | High |
| Best Practices | 90+ | Medium |
| SEO | 100 | High |

---

## Page-by-Page Testing

### Homepage (/)
- [ ] Hero section displays correctly
- [ ] Hero buttons work (navigation + PDF download)
- [ ] Counters animate on scroll
- [ ] Services cards display correctly
- [ ] Projects showcase loads and animates
- [ ] Clients logos display
- [ ] Reasons section renders
- [ ] FAQs expand/collapse
- [ ] CTA section displays
- [ ] Footer links work

### Projects Page (/projects)
- [ ] Project cards load with images
- [ ] Category filter works (if applicable)
- [ ] "View All" link works
- [ ] Clicking project card navigates to detail

### Project Detail (/projects/[slug])
- [ ] Main image displays
- [ ] Video plays (if available)
- [ ] Gallery thumbnails work
- [ ] Challenge/Solution sections display
- [ ] Results list renders
- [ ] Related projects show
- [ ] CTA button works
- [ ] Back to projects link works

### Portfolio Page (/portfolio)
- [ ] PDF loads or displays fallback
- [ ] Download button works

### Contact Page (/contact)
- [ ] Form fields validate
- [ ] Form submits successfully
- [ ] Success message displays
- [ ] Error handling works

### About Page (/about)
- [ ] Content loads from Sanity (if applicable)
- [ ] Images display

### Services Page (/services)
- [ ] Service cards display
- [ ] Service detail pages work

### Blog Page (/blogs) - if applicable
- [ ] Blog posts list
- [ ] Post detail pages work
- [ ] Author info displays

---

## Mobile Responsiveness Testing

Test at these breakpoints:
- [ ] 375px (iPhone SE)
- [ ] 414px (iPhone XR)
- [ ] 768px (iPad)
- [ ] 1024px (iPad Pro)
- [ ] 1440px (Desktop)

### Mobile-Specific Checks:
- [ ] No horizontal scrolling on any page
- [ ] Navigation menu opens/closes correctly
- [ ] Buttons are tap-friendly (min 44px)
- [ ] Text is readable without zooming
- [ ] Images scale correctly
- [ ] Forms are usable
- [ ] Hero buttons stack vertically

---

## Form Testing

### Contact Form
| Test Case | Expected Result | Pass |
|-----------|-----------------|------|
| Submit empty form | Validation errors show | [ ] |
| Invalid email format | Email error shows | [ ] |
| Valid submission | Success message | [ ] |
| Network error | Error message shows | [ ] |
| Button shows loading state | Spinner/disabled | [ ] |

### Newsletter Form (if applicable)
| Test Case | Expected Result | Pass |
|-----------|-----------------|------|
| Empty email | Error message | [ ] |
| Invalid email | Validation error | [ ] |
| Valid email | Success message | [ ] |
| Duplicate email | Appropriate message | [ ] |

---

## Sanity Integration Testing

### Data Flow
- [ ] Homepage data loads from Sanity
- [ ] Projects list populates from Sanity
- [ ] Project detail fetches correct data
- [ ] Images come from Sanity CDN
- [ ] Portfolio PDF URL is correct

### Webhook Testing
1. Edit a project in Sanity
2. Publish changes
3. Wait 60 seconds
4. Refresh frontend
5. [ ] Changes are visible

---

## Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## SEO Verification

- [ ] Each page has unique title
- [ ] Meta descriptions are present
- [ ] OpenGraph tags work (use Facebook/LinkedIn debugger)
- [ ] Twitter cards work (use Twitter card validator)
- [ ] robots.txt accessible at /robots.txt
- [ ] sitemap.xml accessible at /sitemap.xml
- [ ] Canonical URLs are correct
- [ ] No broken links (use a link checker)

---

## Performance Optimization Verification

- [ ] Images load lazily (check Network tab)
- [ ] Images use WebP/AVIF formats
- [ ] No render-blocking resources
- [ ] CSS is minified
- [ ] JS is code-split
- [ ] Third-party scripts load async
- [ ] Fonts use `font-display: swap`

---

## Accessibility Testing

- [ ] Keyboard navigation works
- [ ] Focus states are visible
- [ ] Alt text on all images
- [ ] Color contrast passes (4.5:1 minimum)
- [ ] Form labels are associated
- [ ] ARIA labels where needed
- [ ] Skip to content link (optional)

---

## Security Checks

- [ ] No sensitive data in client-side code
- [ ] API routes have proper authentication
- [ ] Environment variables not exposed
- [ ] CSP headers configured (optional)
- [ ] Forms have CSRF protection

---

## Deployment Checklist

### Vercel Configuration
- [ ] Environment variables set in Vercel
- [ ] Domain configured correctly
- [ ] SSL certificate active
- [ ] Redirects configured (if needed)

### Post-Deployment
- [ ] Site loads on production URL
- [ ] All pages accessible
- [ ] Forms work in production
- [ ] Sanity webhook points to production URL
- [ ] Analytics working (GA, etc.)

---

## Bug Report Template

When reporting issues, include:
```
**Page:** [URL]
**Browser:** [Name + Version]
**Device:** [Desktop/Mobile + OS]
**Steps to Reproduce:**
1. ...
2. ...
**Expected:** ...
**Actual:** ...
**Screenshot:** [if applicable]
```

---

*Last Updated: January 2026*
