# Commands

## Development

```bash
npm run dev              # start dev server (http://localhost:3000)
npm run build            # production build
npm run lint             # next lint
npx tsc --noEmit --incremental false   # typecheck (no dedicated npm script)
```

## Testing

```bash
npm test                 # jest unit tests
npm run test:watch       # jest in watch mode
npm run test:coverage    # jest with coverage report
npx playwright test      # visual regression suite (tests/visual/)
```

### Test Guidelines

- **Unit tests** live in `__tests__/` (Jest + React Testing Library, jsdom)
  - Run single file: `npm test -- __tests__/SectionHeader.test.jsx`
  - Run specific test: `npm test -- -t "test name"`

- **Playwright visual tests** live in `tests/visual/` and compare against committed snapshots
  (`*-snapshots/`)
  - The constitution requires **0% visual regression** on refactors
  - Run `npx playwright test` after moving/splitting components
  - Use `--update-snapshots` **only** when a visual change is intentional and approved

## Image Optimization

```bash
npm run images:convert   # runs scripts/convert-images.js
```
