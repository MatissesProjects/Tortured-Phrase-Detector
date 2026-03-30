document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('enabled-toggle');
  const status = document.getElementById('status');

  // Load initial state
  chrome.storage.local.get(['enabled'], (result) => {
    const isEnabled = result.enabled !== false;
    toggle.checked = isEnabled;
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
      // Notify active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'toggle', enabled: isEnabled }, (response) => {
            // After toggle, the page might reload or re-scan, so we might not get an immediate count update here
            // But we can update the status text at least
            updateStatus(isEnabled);
          });
        } else {
          updateStatus(isEnabled);
        }
      });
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
});
