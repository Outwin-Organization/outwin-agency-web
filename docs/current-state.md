# Current Architecture State

The following table summarizes the current state of data handling and routing across the application's primary modules.

| Module | Data Source | Routing | Issues |
| :--- | :--- | :--- | :--- |
| **Projects** | `lib/projectsData.js` | Dynamic `[slug]` | Usage of centralized file is good, but file naming is inconsistent with the proposed `lib/data/` standard. |
| **Blogs** | Hardcoded in `page.jsx` AND `[slug]/page.jsx` | Dynamic `[slug]` | **Critical**: Data is duplicated in two files (list view and detail view). |
| **Services** | Hardcoded in `page.jsx` | Single Page | Data mixed with UI logic. Hard to maintain or migrate to CMS. |
| **Portfolio** | Sanity CMS (`client.fetch`) | Single Page | Reference implementation. Uses `client.fetch` directly in the server component. |

## Legend
- **Data Source**: Where the content is fetched from (Hardcoded file, CMS, API).
- **Routing**: How pages are structured (Dynamic routes vs Single Page).
- **Issues**: Architectural violations or technical debt identified.
