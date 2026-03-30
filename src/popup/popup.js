document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('enabled-toggle');
  const fuzzyToggle = document.getElementById('fuzzy-toggle');
  const status = document.getElementById('status');
  const reportedList = document.getElementById('reported-list');
  const clearReportsBtn = document.getElementById('clear-reports');

  // Load initial state
  chrome.storage.local.get(['enabled', 'fuzzyMatching', 'reportedPhrases'], (result) => {
    const isEnabled = result.enabled !== false;
    toggle.checked = isEnabled;
    fuzzyToggle.checked = result.fuzzyMatching === true;
    
    updateReportedList(result.reportedPhrases || []);

    if (isEnabled) {
      // Get count from active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'getCount' }, (response) => {
            if (response && response.count !== undefined) {
              updateStatus(true, response.count);
            } else {
              updateStatus(true);
            }
          });
        } else {
          updateStatus(true);
        }
      });
    } else {
      updateStatus(false);
    }
  });

  // Handle toggle change
  toggle.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    chrome.storage.local.set({ enabled: isEnabled }, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'toggle', enabled: isEnabled }, () => {
            updateStatus(isEnabled);
          });
        } else {
          updateStatus(isEnabled);
        }
      });
    });
  });

  // Handle fuzzy toggle change
  fuzzyToggle.addEventListener('change', () => {
    const isFuzzyEnabled = fuzzyToggle.checked;
    chrome.storage.local.set({ fuzzyMatching: isFuzzyEnabled }, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'updateFuzzy', enabled: isFuzzyEnabled });
        }
      });
    });
  });

  // Handle clear reports
  clearReportsBtn.addEventListener('click', () => {
    chrome.storage.local.set({ reportedPhrases: [] }, () => {
      updateReportedList([]);
    });
  });

  function updateStatus(isEnabled, count) {
    if (!isEnabled) {
      status.textContent = 'Scanning disabled.';
      status.style.color = '#f44336';
    } else {
      if (count !== undefined) {
        status.textContent = `Found ${count} tortured phrase${count === 1 ? '' : 's'}.`;
      } else {
        status.textContent = 'Scanning enabled.';
      }
      status.style.color = '#4CAF50';
    }
  }

  function updateReportedList(phrases) {
    reportedList.innerHTML = '';
    if (phrases.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No phrases reported yet.';
      li.style.fontStyle = 'italic';
      reportedList.appendChild(li);
      return;
    }
    phrases.forEach(phrase => {
      const li = document.createElement('li');
      li.textContent = phrase;
      reportedList.appendChild(li);
    });
  }
});
