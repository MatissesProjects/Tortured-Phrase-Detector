chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ enabled: true, fuzzyMatching: false, reportedPhrases: [] });

  // Create context menu for reporting
  chrome.contextMenus.create({
    id: "reportTorturedPhrase",
    title: "Report as Tortured Phrase",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "reportTorturedPhrase" && info.selectionText) {
    const reportedText = info.selectionText.trim();
    chrome.storage.local.get(['reportedPhrases'], (result) => {
      const phrases = result.reportedPhrases || [];
      if (!phrases.includes(reportedText)) {
        phrases.push(reportedText);
        chrome.storage.local.set({ reportedPhrases: phrases }, () => {
          console.log(`Reported phrase: ${reportedText}`);
          // Optional: Notify user (could use chrome.notifications if we had permission)
        });
      }
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateBadge' && sender.tab) {
    const count = request.count;
    chrome.action.setBadgeText({
      text: count > 0 ? count.toString() : '',
      tabId: sender.tab.id
    });
    chrome.action.setBadgeBackgroundColor({
      color: '#f44336',
      tabId: sender.tab.id
    });
  }
});
