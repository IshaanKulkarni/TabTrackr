let tabUsage = {};

// Initialize tab usage on creation
chrome.tabs.onCreated.addListener(tab => {
  tabUsage[tab.id] = {
    creationTime: Date.now(),
    lastAccessed: Date.now()
  };
});

// Update tab usage on activation
chrome.tabs.onActivated.addListener(activeInfo => {
  const currentTime = Date.now();
  chrome.tabs.query({}, tabs => {
    tabs.forEach(tab => {
      if (tab.id !== activeInfo.tabId && tabUsage[tab.id]) {
        tabUsage[tab.id].lastAccessed = currentTime;
      }
    });
  });
});

// Check tab count and notify user
chrome.tabs.onUpdated.addListener(() => {
  chrome.tabs.query({}, tabs => {
    if (tabs.length > 10) {
      chrome.action.openPopup();
      chrome.storage.local.set({ tabUsage: tabUsage });
    }
  });
});
