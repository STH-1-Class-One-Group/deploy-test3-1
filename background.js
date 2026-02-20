let targetTabId = null;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "startCleaning") {
    chrome.tabs.create({ url: "https://myactivity.google.com/product/youtube" }, (tab) => {
      targetTabId = tab.id;
    });
  }

  if (request.action === "closeTab" && sender.tab) {
    chrome.tabs.remove(sender.tab.id, () => {
      chrome.runtime.sendMessage({ action: "cleaningDone" });
    });
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // 로딩이 완료되었고, 우리가 띄운 탭일 때
  if (tabId === targetTabId && changeInfo.status === 'complete') {
    
    // URL에 myactivity.google.com/product/youtube가 포함되어 있는지 확인 (?pli=1이 붙어도 통과)
    if (tab.url && tab.url.includes("myactivity.google.com/product/youtube")) {
      
      console.log("[백그라운드] 로드 감지됨. 구글의 리다이렉트가 끝날 때까지 대기...");
      
      // 구글 페이지가 스스로 새로고침하는 시간을 벌어주기 위해 1.5초 대기 후 투입
      setTimeout(() => {
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content.js']
        }).then(() => {
          console.log("[백그라운드] 스크립트 성공적으로 안착 완료!");
        }).catch(err => {
          // 리다이렉트가 아직 안 끝나서 에러가 나면 무시함 (다음 onUpdated 이벤트에서 다시 시도됨)
          console.log("[백그라운드] 투입 실패 (리다이렉트 진행 중):", err.message);
        });
      }, 1500); // 1500ms(1.5초) 대기
    }
  }
});