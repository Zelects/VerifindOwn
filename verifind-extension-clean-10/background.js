//background.js
//Handles messages from the popup and updates the extension badge.

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "SET_BADGE") {
    chrome.action.setBadgeText({ text: msg.text ?? "" });
    chrome.action.setBadgeBackgroundColor({ color: "#00AAFF" });
    sendResponse({ ok: true });
  }
//Keep the message channel open for async responses
  return true;
});

//Clear badge when the user navigates to a new tab
chrome.tabs.onActivated.addListener(() => {
  chrome.action.setBadgeText({ text: "" });
});
