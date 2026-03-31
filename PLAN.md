# Project Plan: Tortured Phrases Detector (Chrome Extension)

## 1. Project Overview
**Goal:** Build a Chrome extension that automatically scans web pages (e.g., scientific journals, articles) for "tortured phrases" and visually highlights them to alert the reader.
**Target Audience:** Peer reviewers, academics, editors, and researchers.

## 2. Core Architecture (Manifest V3)
* **`manifest.json`**: The configuration file requesting necessary permissions (`activeTab`, `scripting`, `storage`).
* **`content.js`**: The script injected into the webpage. It traverses the DOM, matches text against our dictionary, and wraps matches in a custom highlighting tag.
* **`background.js`**: The service worker handling the extension's lifecycle, managing global state, and listening for tab updates.
* **`popup.html` / `popup.js`**: The UI that appears when clicking the extension icon. It will allow users to toggle the detector on/off and display a count of phrases found on the current page.
* **`dictionary.js`**: A centralized data file containing an array or Map of known tortured phrases, ideally mapped to their standard equivalents for tooltips (e.g., `{"counterfeit cognizance": "artificial intelligence"}`).

## 3. Development Phases

### Phase 1: Setup & Dictionary Compilation
* [x] Initialize standard Manifest V3 boilerplate.
* [x] Gather a baseline dataset of tortured phrases.
* [x] Structure the data for fast, efficient text matching.

### Phase 2: Safe DOM Traversal & Highlighting
* [x] Implement a `TreeWalker` or similar recursive text-node search in `content.js`.
* [x] **Constraint:** Skip non-visible or interactive elements (`<script>`, `<style>`, `<textarea>`, `<input>`, `<code>`).
* [x] **Implementation:** When a match is found, safely split the text node and wrap the phrase in a `<span class="tortured-highlight">`.
* [x] Inject a lightweight CSS file into the page to handle the styling of the `.tortured-highlight` class.

### Phase 3: User Interface & Communication
* [x] Build the popup interface with a simple toggle switch (On/Off).
* [x] Establish message passing between `popup.js`, `background.js`, and `content.js` so toggling the switch immediately updates the active tab.
* [x] Add an event listener to update the extension's icon badge with the number of detected phrases on the current page.

### Phase 4: Optimization & Polish
* [x] **Debouncing:** Ensure the DOM scanner runs efficiently.
* [x] **MutationObserver:** Scan newly loaded content.
* [x] **Bug Fix:** Prevent infinite loop and duplication in fuzzy matching.
* [x] Add tooltips on hover to the highlighted words.

## 4. Future Enhancements (v2.0)
* [x] **User Reporting:** Allow users to highlight suspicious text, right-click, and submit it to improve the dictionary.
* [x] **Fuzzy Matching:** Implement algorithms like Levenshtein distance to catch slight variations of known tortured phrases.
* **Cloud Sync:** Fetch dictionary updates from a remote server so the extension doesn't need a full version update just to add new phrases.