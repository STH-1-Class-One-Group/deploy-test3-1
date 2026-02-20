document.getElementById('startBtn').addEventListener('click', () => {
  document.getElementById('status').innerText = "해킹 툴 가동 중... 🏴‍☠️";
  
  // 백그라운드 워커에 메시지 전송
  chrome.runtime.sendMessage({ action: "startCleaning" });
});

// 백그라운드에서 완료 메시지가 오면 상태 업데이트
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "cleaningDone") {
    document.getElementById('status').innerText = "초기화 완료! ✨";
    alert("유튜브 알고리즘이 바닐라 상태로 리셋되었습니다.");
  }
});