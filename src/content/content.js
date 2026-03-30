(function() {
  const HIGHLIGHT_CLASS = 'tortured-highlight';

  function scanAndHighlight() {
    chrome.storage.local.get(['enabled'], (result) => {
      if (result.enabled === false) return;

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

      nodes.forEach(textNode => {
        let text = textNode.nodeValue;
        let modified = false;
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;

        // Create a regex for all phrases
        // We sort by length descending to match longer phrases first
        const phrases = Object.keys(torturedPhrases).sort((a, b) => b.length - a.length);
        const pattern = new RegExp(`\\b(${phrases.map(escapeRegExp).join('|')})\\b`, 'gi');

        let match;
        while ((match = pattern.exec(text)) !== null) {
          modified = true;
          // Add text before match
          fragment.appendChild(document.createTextNode(text.substring(lastIndex, match.index)));

          // Add highlighted span
          const span = document.createElement('span');
          span.className = HIGHLIGHT_CLASS;
          const matchedText = match[0];
          span.textContent = matchedText;
          
          // Find the correction (case insensitive lookup)
          const originalPhrase = phrases.find(p => p.toLowerCase() === matchedText.toLowerCase());
          const correction = torturedPhrases[originalPhrase];
          span.title = `Likely: ${correction}`;
          
          fragment.appendChild(span);
          lastIndex = pattern.lastIndex;
        }

        if (modified) {
          fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
          textNode.parentNode.replaceChild(fragment, textNode);
        }
      });
    });
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Run on load
  if (document.readyState === 'complete') {
    scanAndHighlight();
  } else {
    window.addEventListener('load', scanAndHighlight);
  }

  // Listen for messages from popup to re-scan or clear
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggle') {
      if (request.enabled) {
        scanAndHighlight();
      } else {
        location.reload(); // Simplest way to clear highlights for now
      }
    }
  });
})();
