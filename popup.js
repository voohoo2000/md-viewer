(function () {
  "use strict";

  document.getElementById("openViewer").addEventListener("click", () => {
    chrome.tabs.create({
      url: chrome.runtime.getURL("viewer.html")
    });
  });
})();
