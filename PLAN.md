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
* Initialize standard Manifest V3 boilerplate.
* Gather a baseline dataset of tortured phrases (e.g., utilizing open-source lists from researchers who track this phenomenon).
* Structure the data for fast, efficient text matching (accounting for case insensitivity and pluralization).

### Phase 2: Safe DOM Traversal & Highlighting
* Implement a `TreeWalker` or similar recursive text-node search in `content.js`.
* **Constraint:** Skip non-visible or interactive elements (`<script>`, `<style>`, `<textarea>`, `<input>`, `<code>`).
* **Implementation:** When a match is found, safely split the text node and wrap the phrase in a `<span class="tortured-highlight">`.
* Inject a lightweight CSS file into the page to handle the styling of the `.tortured-highlight` class (e.g., a distinct yellow background and an underline).

### Phase 3: User Interface & Communication
* Build the popup interface with a simple toggle switch (On/Off).
* Establish message passing between `popup.js`, `background.js`, and `content.js` so toggling the switch immediately updates the active tab.
* Add an event listener to update the extension's icon badge with the number of detected phrases on the current page.

### Phase 4: Optimization & Polish
* **Debouncing:** Ensure the DOM scanner runs efficiently, especially on long, heavily formatted academic papers. Consider `MutationObserver` to scan newly loaded content (like infinite scrolling) without re-scanning the whole page.
* Add tooltips on hover to the highlighted words, showing the user the likely "standard" phrase.

## 4. Future Enhancements (v2.0)
* **User Reporting:** Allow users to highlight suspicious text, right-click, and submit it to improve the dictionary.
* **Fuzzy Matching:** Implement algorithms like Levenshtein distance to catch slight variations of known tortured phrases.
* **Cloud Sync:** Fetch dictionary updates from a remote server so the extension doesn't need a full version update just to add new phrases.