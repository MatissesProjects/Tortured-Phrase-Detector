# Implementation Plan: Fuzzy Matching & User Reporting

## Objective
Enhance the Tortured Phrase Detector with fuzzy matching capabilities (to catch variations) and a user reporting system (via context menus).

## Proposed Changes

### 1. User Reporting System
- **Manifest Updates:** Add `contextMenus` permission.
- **Background Script (`service-worker.js`):** 
    - Create a context menu item: "Report as Tortured Phrase".
    - Handle `onClicked` event: Capture selected text and save it to `chrome.storage.local`.
- **Popup UI:** 
    - Add a "Reported Phrases" section to display locally stored reports.
    - Provide a button to clear reports.

### 2. Fuzzy Matching Implementation
- **Algorithm:** Implement a simple Levenshtein distance function in a new utility file (`src/utils/fuzzy.js`).
- **Optimization:** Fuzzy matching is computationally expensive. We should:
    - Only run it if enabled in settings (add a toggle in popup).
    - Limit the search space (e.g., only check n-grams that start with similar letters or have similar lengths).
- **Content Script Integration:**
    - Update `scanAndHighlight` to optionally use fuzzy matching.
    - Highlights from fuzzy matching should look slightly different (e.g., a different color) and mention "Fuzzy Match" in the tooltip.

## Detailed Task List

### Task 1: User Reporting (Immediate)
1. Update `manifest.json` with `contextMenus` permission.
2. Implement context menu creation in `src/background/service-worker.js`.
3. Update popup to show/clear reported phrases.

### Task 2: Fuzzy Matching Logic
1. Create `src/utils/fuzzy.js` with `levenshteinDistance` and a `isFuzzyMatch(str, target, threshold)` function.
2. Update `manifest.json` to include `src/utils/fuzzy.js` in `content_scripts`.
3. Implement a "Fuzzy Matching" toggle in `popup.html`.
4. Refactor `scanAndHighlight` in `src/content/content.js` to support fuzzy checks.

## Verification
- Test User Reporting: Highlight a phrase, right-click, report it, and verify it appears in the popup.
- Test Fuzzy Matching: Use a slight variation (e.g., "Counterfeit consciousnes" instead of "Counterfeit consciousness") and verify it's highlighted when the toggle is on.
