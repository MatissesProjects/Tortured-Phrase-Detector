(function() {
  const HIGHLIGHT_CLASS = 'tortured-highlight';

  let lastCount = 0;

  function scanAndHighlight() {
    chrome.storage.local.get(['enabled', 'fuzzyMatching'], (result) => {
      if (result.enabled === false) {
        lastCount = 0;
        chrome.runtime.sendMessage({ action: 'updateBadge', count: 0 });
        return;
      }

      const fuzzyEnabled = result.fuzzyMatching === true;

      // Temporary disconnect to avoid observer triggering itself
      if (observer) observer.disconnect();

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            const parent = node.parentElement;
            if (parent && (
              parent.tagName === 'SCRIPT' ||
              parent.tagName === 'STYLE' ||
              parent.tagName === 'TEXTAREA' ||
              parent.tagName === 'INPUT' ||
              parent.tagName === 'CODE' ||
              parent.classList.contains(HIGHLIGHT_CLASS)
            )) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        }
      );

      const nodes = [];
      let node;
      while (node = walker.nextNode()) {
        nodes.push(node);
      }

      let totalMatches = 0;
      nodes.forEach(textNode => {
        let text = textNode.nodeValue;
        if (!text) return;
        
        let modified = false;
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;

        const phrases = Object.keys(torturedPhrases).sort((a, b) => b.length - a.length);
        const pattern = new RegExp(`\\b(${phrases.map(escapeRegExp).join('|')})\\b`, 'gi');

        let match;
        while ((match = pattern.exec(text)) !== null) {
          modified = true;
          totalMatches++;
          fragment.appendChild(document.createTextNode(text.substring(lastIndex, match.index)));

          const span = document.createElement('span');
          span.className = HIGHLIGHT_CLASS;
          const matchedText = match[0];
          span.textContent = matchedText;
          
          const originalPhrase = phrases.find(p => p.toLowerCase() === matchedText.toLowerCase());
          const correction = torturedPhrases[originalPhrase];
          span.title = `Likely: ${correction}`;
          
          fragment.appendChild(span);
          lastIndex = pattern.lastIndex;
        }

        // Fuzzy Matching (experimental)
        if (fuzzyEnabled) {
          const remainingText = text.substring(lastIndex);
          const wordsWithSpaces = remainingText.split(/(\s+)/);
          let currentPosInRemaining = 0;
          let fuzzyMatchFoundInNode = false;

          for (let i = 0; i < wordsWithSpaces.length; i++) {
            // Check 1 to 4 word phrases (accounting for separators)
            for (let len = 1; len <= 7; len += 2) {
              if (i + len > wordsWithSpaces.length) break;
              
              const candidate = wordsWithSpaces.slice(i, i + len).join('');
              if (candidate.length < 5) continue;

              let bestTarget = null;
              for (const target of phrases) {
                // If it's already an exact match, the regex should have caught it
                // isFuzzyMatch is true if distance <= 2
                if (isFuzzyMatch(candidate, target, 2) && !phrases.some(p => candidate.toLowerCase() === p.toLowerCase())) {
                  bestTarget = target;
                  break; 
                }
              }

              if (bestTarget) {
                modified = true;
                totalMatches++;
                
                // Add text between lastIndex and start of this fuzzy match
                fragment.appendChild(document.createTextNode(remainingText.substring(lastIndex - (text.length - remainingText.length), currentPosInRemaining)));
                
                const span = document.createElement('span');
                span.className = HIGHLIGHT_CLASS + ' fuzzy';
                span.textContent = candidate;
                span.title = `Fuzzy Match: ${torturedPhrases[bestTarget]}`;
                fragment.appendChild(span);
                
                lastIndex += currentPosInRemaining + candidate.length;
                // Move outer loop index
                i += len - 1; 
                currentPosInRemaining += candidate.length - wordsWithSpaces[i].length; // adjustment
                fuzzyMatchFoundInNode = true;
                break;
              }
            }
          }
        }

        if (modified) {
          fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
          textNode.parentNode.replaceChild(fragment, textNode);
        }
      });

      // Send the total count to the background worker
      lastCount = totalMatches;
      chrome.runtime.sendMessage({ action: 'updateBadge', count: totalMatches });

      // Reconnect observer
      if (observer) observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  let scanTimeout;
  function debouncedScan() {
    clearTimeout(scanTimeout);
    scanTimeout = setTimeout(scanAndHighlight, 500);
  }

  // Run on load
  if (document.readyState === 'complete') {
    scanAndHighlight();
  } else {
    window.addEventListener('load', scanAndHighlight);
  }

  // Set up MutationObserver
  const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        // Check if added nodes are not our own highlights
        const addedTextNodes = Array.from(mutation.addedNodes).some(node => 
          node.nodeType === Node.TEXT_NODE || 
          (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains(HIGHLIGHT_CLASS))
        );
        if (addedTextNodes) {
          shouldScan = true;
          break;
        }
      }
    }
    if (shouldScan) {
      debouncedScan();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Listen for messages from popup to re-scan or clear
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggle') {
      if (request.enabled) {
        scanAndHighlight();
      } else {
        location.reload(); // Simplest way to clear highlights for now
      }
    } else if (request.action === 'getCount') {
      sendResponse({ count: lastCount });
    } else if (request.action === 'updateFuzzy') {
      scanAndHighlight();
    }
  });
})();
