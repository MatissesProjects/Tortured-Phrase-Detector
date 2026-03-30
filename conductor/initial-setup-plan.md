# Implementation Plan: Tortured Phrase Detector - Phase 1

## Objective
Initialize the Chrome Extension (Manifest V3) boilerplate, establish a baseline dictionary of tortured phrases, and implement a basic highlighting mechanism.

## Key Files & Context
- `manifest.json`: Extension configuration.
- `src/utils/dictionary.js`: Data source for tortured phrases.
- `src/content/content.js`: Main logic for DOM scanning and highlighting.
- `src/content/styles.css`: CSS for visual highlights.
- `src/popup/`: User interface for toggling the extension.

## Implementation Steps

### 1. Boilerplate Setup
- Create `manifest.json` with version 3.
- Define permissions: `activeTab`, `scripting`, `storage`.
- Register `background.js` (service worker) and `content.js`.
- Set up `popup.html` as the default action popup.

### 2. Dictionary Compilation
- Create `src/utils/dictionary.js`.
- Populate with initial phrases (e.g., "Counterfeit consciousness" -> "Artificial intelligence").
- Export as a constant for use in `content.js`.

### 3. DOM Traversal & Highlighting (Basic)
- Implement `src/content/content.js` using `TreeWalker` to find text nodes.
- Use Case-insensitive Regex matching for dictionary keys.
- Wrap matches in `<span class="tortured-highlight" title="Likely: [Correct Term]">`.
- Create `src/content/styles.css` with a distinct highlight style (e.g., wavy underline or yellow background).

### 4. Popup & State Management
- Create `src/popup/popup.html` with a toggle switch.
- Create `src/popup/popup.js` to save the "enabled" state to `chrome.storage`.
- Update `content.js` to check the "enabled" state before running.

## Verification & Testing
- Load the extension in Chrome via `chrome://extensions`.
- Navigate to a test page (or create a local `test.html`) containing tortured phrases.
- Verify that phrases are highlighted and tooltips show the suggested correction.
- Verify that the toggle in the popup correctly enables/disables the highlighting.
