# App 4 Perfection Plan

## 1) Reliability first
- Keep API key naming consistent everywhere (`GEMINI_API_KEY`).
- Add explicit empty/error states for AI generation and audio playback.
- Add retry buttons for failed network/AI calls.

## 2) Product quality
- Add search/filter for Student Enrollment lessons.
- Add progress tracking (completed rules, streaks, last session).
- Add a "Practice mode" with quick quiz cards.

## 3) Performance
- Lazy-load non-critical visual effects.
- Memoize heavy components and static datasets.
- Add a tiny loading skeleton for first render.

## 4) Accessibility
- Add keyboard navigation for rule selection.
- Add ARIA labels to all interactive controls.
- Respect `prefers-reduced-motion` and provide a low-animation mode.

## 5) Engineering hygiene
- Add ESLint + Prettier with CI checks.
- Add unit tests for helper functions and interaction flows.
- Add Playwright smoke test for the main user journey.

## 6) Growth-ready features
- Save and sync user progress.
- Add language/voice options for narration.
- Add analytics events for lesson usage and drop-off points.
