// 업그레이드된 초정밀 버튼 타겟팅 함수
function waitAndClick(text, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const checkExist = setInterval(() => {
      // 1. 클릭 가능한 모든 요소 후보군 가져오기
      const candidates = document.querySelectorAll('button, div[role="button"], li, div[role="menuitem"]');
      let targetBtn = null;

      for (let btn of candidates) {
        // 🌟 핵심 1: 화면에 안 보이는(숨겨진) 요소는 패스 (offsetWidth 활용)
        if (btn.offsetWidth === 0 && btn.offsetHeight === 0) continue;

        // 🌟 핵심 2: 올려주신 HTML 구조처럼, 버튼 자체의 텍스트나 내부 span의 텍스트가 일치하는지 확인
        const innerText = btn.innerText.trim();
        const spanText = btn.querySelector('span') ? btn.querySelector('span').innerText.trim() : "";

        if (innerText === text || spanText === text || innerText.includes(text)) {
          targetBtn = btn;
          break; // 진짜 버튼을 찾았으니 탐색 종료
        }
      }

      if (targetBtn) {
        clearInterval(checkExist);
        console.log(`[봇] 🎯 타겟 확인완료! '${text}' 버튼 클릭 시도:`, targetBtn);
        
        // 너무 기계적인 클릭을 피하고, 구글의 jsaction이 인식하도록 약간의 시간차 클릭
        setTimeout(() => {
          targetBtn.focus(); // 포커스를 먼저 주고
          targetBtn.click(); // 클릭!
          resolve(true);
        }, 500);

      } else if (Date.now() - startTime > timeout) {
        clearInterval(checkExist);
        console.error(`[봇] ❌ 타임아웃: 화면에서 '${text}' 버튼을 찾을 수 없습니다.`);
        reject(new Error("요소 찾기 실패"));
      }
    }, 500); // 0.5초마다 탐색
  });
}

// 자동 삭제 시퀀스
async function runAutoDelete() {
  try {
    console.log("[봇] 🚀 자동 삭제 시퀀스 가동 시작...");

    await waitAndClick('삭제');
    await waitAndClick('모든 데이터 삭제');
    await waitAndClick('삭제');

    console.log("[봇] 🗑️ 실제 삭제 완료. 완료 모달창 닫기 시도...");

    const finalTexts = ['확인', '알겠습니다', '닫기'];
    let modalClosed = false;

    for (let text of finalTexts) {
      try {
        await waitAndClick(text, 3000);
        modalClosed = true;
        break; 
      } catch (e) { }
    }

    if (modalClosed) {
      console.log("[봇] ✨ 모달창 닫기 완료! 백그라운드에 탭 종료 요청.");
    } else {
      console.log("[봇] ⚠️ 완료 버튼은 못 찾았지만 삭제 로직은 끝났습니다. 탭 종료 요청.");
    }
    
    chrome.runtime.sendMessage({ action: "closeTab" });

  } catch (error) {
    console.error("[봇] 💥 시퀀스 중단:", error);
  }
}

// 실행
runAutoDelete();