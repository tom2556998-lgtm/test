// 后台脚本 - 处理来自content script的消息

// 监听来自content script的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCities') {
    // 从storage获取城市数据并返回
    chrome.storage.local.get(['cities'], (result) => {
      sendResponse({ cities: result.cities || [] });
    });
    // 返回true表示异步响应
    return true;
  }
});

