let currentWindowId;

chrome.windows.getCurrent((window) => {
  currentWindowId = window.id;
});

chrome.tabs.onActivated.addListener((activeInfo) => {
  if (currentWindowId !== undefined) {
    chrome.tabs.get(activeInfo.tabId, (tab) => {
      if (tab.windowId === currentWindowId) {
        updateTabUsage(tab.id);
        checkTabCount();
      }
    });
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (currentWindowId !== undefined && tab.windowId === currentWindowId) {
    updateTabUsage(tabId);
    checkTabCount();
  }
});

chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  if (currentWindowId !== undefined) {
    removeTabUsage(tabId);
    checkTabCount();
  }
});

chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId === -1) return; // No window is focused
  chrome.windows.get(windowId, (window) => {
    currentWindowId = window.id;
  });
});

function updateTabUsage(tabId) {
  chrome.tabs.get(tabId, (tab) => {
    const now = Date.now();
    chrome.storage.local.get('tabUsage', (data) => {
      let tabUsage = data.tabUsage || {};
      if (!tabUsage[tabId]) {
        tabUsage[tabId] = {
          creationTime: now,
          lastAccessed: now
        };
      } else {
        tabUsage[tabId].lastAccessed = now;
      }
      chrome.storage.local.set({ tabUsage: tabUsage });
    });
  });
}

function removeTabUsage(tabId) {
  chrome.storage.local.get('tabUsage', (data) => {
    let tabUsage = data.tabUsage || {};
    delete tabUsage[tabId];
    chrome.storage.local.set({ tabUsage: tabUsage });
  });
}

function checkTabCount() {
  chrome.tabs.query({ windowId: currentWindowId }, (tabs) => {
    if (tabs.length > 10) {
      chrome.action.openPopup();
    }
  });
}
