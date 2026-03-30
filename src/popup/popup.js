document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('enabled-toggle');
  const status = document.getElementById('status');

  // Load initial state
  chrome.storage.local.get(['enabled'], (result) => {
    toggle.checked = result.enabled !== false;
    updateStatus(toggle.checked);
  });

  // Handle toggle change
  toggle.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    chrome.storage.local.set({ enabled: isEnabled }, () => {
      updateStatus(isEnabled);
      // Notify active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'toggle', enabled: isEnabled });
        }
      });
    });
  });

  function updateStatus(isEnabled) {
    status.textContent = isEnabled ? 'Scanning enabled.' : 'Scanning disabled.';
    status.style.color = isEnabled ? '#4CAF50' : '#f44336';
  }
});
