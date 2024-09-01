document.addEventListener('DOMContentLoaded', () => {
    chrome.windows.getCurrent((window) => {
      const currentWindowId = window.id;
  
      chrome.storage.local.get('tabUsage', (data) => {
        const tabUsage = data.tabUsage;
        const tbody = document.querySelector('#tab-list tbody');
        const tabs = Object.keys(tabUsage).map(id => ({
          id: parseInt(id),
          ...tabUsage[id]
        }));
  
        tabs.forEach(tab => {
          chrome.tabs.get(tab.id, (tabInfo) => {
            if (tabInfo.windowId === currentWindowId) {
              const timeSpent = ((tab.lastAccessed - tab.creationTime) / 1000).toFixed(2);
              const lastActive = new Date(tab.lastAccessed);
              const formattedDate = lastActive.toLocaleDateString(); // Format the date
              const formattedTime = lastActive.toLocaleTimeString(); // Format the time
  
              const row = document.createElement('tr');
              row.innerHTML = `
                <td>${tabInfo.url}</td>
                <td>${timeSpent}</td>
                <td>${formattedDate} ${formattedTime}</td>
                <td><button data-id="${tab.id}">Close Tab</button></td>
              `;
              
              tbody.appendChild(row);
            }
          });
        });
  
        tbody.addEventListener('click', (event) => {
          if (event.target.tagName === 'BUTTON') {
            const tabId = parseInt(event.target.getAttribute('data-id'));
            chrome.tabs.remove(tabId);
          }
        });
      });
    });
  });
  