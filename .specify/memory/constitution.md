<!--
Sync Impact Report:
- Version change: 0.0.0 → 1.0.0
- Modified principles: Initialized principles from template (1. Preserve Existing Design, 2. Improve, Don't Rewrite, 3. Code Quality, 4. Performance First, 5. Content Management, 6. Testing, 7. Architecture, 8. Decision Priority).
- Added sections: Core Rules, Decision Priority.
- Removed sections: N/A
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (updated Constitution Check)
  - ✅ .specify/templates/spec-template.md (no principle-driven updates needed, verified)
  - ✅ .specify/templates/tasks-template.md (no principle-driven updates needed, verified)
- Follow-up TODOs: none.
-->
# Outwin Frontend Constitution

## Purpose

Improve code quality, maintainability, performance, and project structure without changing the current user experience or brand identity.

## Core Rules

### 1. Preserve Existing Design

Do not change:
* Colors
* Typography
* Layouts
* Spacing
* Animations
* User experience

Unless explicitly requested.

### 2. Improve, Don't Rewrite

* Refactor existing code when possible.
* Avoid unnecessary rewrites.
* Keep backward compatibility.
* Focus on incremental improvements.

### 3. Code Quality

* Use TypeScript best practices.
* Avoid duplicated code.
* Create reusable components.
* Keep files small and maintainable.

### 4. Performance First

* Optimize images.
* Reduce bundle size.
* Prefer Server Components when possible.
* Follow Next.js best practices.

### 5. Content Management

* Sanity remains the source of truth.
* Avoid hardcoded content.
* Keep content editable by non-technical users.

### 6. Testing

* Test critical functionality.
* Do not reduce existing test coverage.
* Add tests for new business logic.

### 7. Architecture

Future improvements should move the project toward:
* Clear folder structure
* Reusable components
* Shared utilities
* Consistent naming conventions
* Separation of UI and business logic

## Decision Priority

1. Business continuity
2. Existing user experience
3. Brand consistency
4. Maintainability
5. Performance
6. Developer convenience

## Governance

All feature plans, code reviews, and architectural changes MUST comply with these core rules and follow the Decision Priority in case of conflicts. Violations of the "Preserve Existing Design" rule are considered breaking and require explicit user approval.

**Version**: 1.0.0 | **Ratified**: 2026-06-11 | **Last Amended**: 2026-06-11
