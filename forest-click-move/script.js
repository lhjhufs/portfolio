(() => {
  "use strict";

  const scene = document.getElementById("scene");
  const chars = Array.from(document.querySelectorAll(".char"));

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // 캐릭터별로 클릭 지점에서 살짝 어긋난 자리를 잡아, 세 마리가 한 점에
  // 완전히 겹치지 않고 옹기종기 모이는 것처럼 보이게 합니다.
  const OFFSETS = {
    "c-spitz": { dx: 0, dy: 0 }, // 맨 앞에서 클릭 지점으로 곧장 달려갑니다.
    "c-sheep": { dx: -54, dy: 22 },
    "c-panda": { dx: 48, dy: 38 },
  };

  // 스피츠 → 양 → 판다 순서로, 조금씩 늦게 출발해서 앞 캐릭터를 쫓아가는
  // 것처럼 보이게 합니다.
  const CHASE_ORDER = ["c-spitz", "c-sheep", "c-panda"];
  const CHASE_DELAY_MS = 170;

  function depthScale(y, sceneHeight) {
    // 화면 위쪽(안쪽)일수록 작게, 아래쪽(앞쪽)일수록 크게 보이도록 해
    // 원근감을 흉내냅니다.
    const t = clamp(y / sceneHeight, 0, 1);
    return lerp(0.55, 1.15, t);
  }

  function moveCharTo(el, x, y, sceneRect) {
    const scale = depthScale(y, sceneRect.height);
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
    el.style.setProperty("--s", scale.toFixed(3));

    el.classList.add("walking");
    el.style.zIndex = String(100 + Math.round(y)); // 아래쪽(앞쪽)에 있는 캐릭터가 위로 겹치게

    const onEnd = (e) => {
      if (e.propertyName !== "transform") return;
      el.classList.remove("walking");
      el.removeEventListener("transitionend", onEnd);
      // 도착하는 순간 말랑하게 짜부라졌다 돌아오는 "쫀득한" 느낌을 더합니다.
      el.classList.remove("landed");
      void el.offsetWidth; // 강제 리플로우: 같은 애니메이션을 다시 재생할 수 있게 함
      el.classList.add("landed");
    };
    el.addEventListener("transitionend", onEnd);
  }

  // 처음에는 길 초입(화면 아래쪽 가운데)에 세 캐릭터를 모아 둡니다.
  // (트랜지션 없이 즉시 배치해, 로드되자마자 날아오는 것처럼 보이지 않게 합니다.)
  function placeInitial() {
    const rect = scene.getBoundingClientRect();
    chars.forEach((el) => {
      el.classList.add("instant");
      const off = OFFSETS[el.id] || { dx: 0, dy: 0 };
      const scale = depthScale(rect.height * 0.86, rect.height);
      el.style.setProperty("--x", `${rect.width * 0.5 + off.dx}px`);
      el.style.setProperty("--y", `${rect.height * 0.86 + off.dy}px`);
      el.style.setProperty("--s", scale.toFixed(3));
      el.style.zIndex = String(100 + Math.round(rect.height * 0.86));
    });
    // 다음 프레임부터는 다시 트랜지션이 걸리도록 instant 클래스를 해제합니다.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        chars.forEach((el) => el.classList.remove("instant"));
      });
    });
  }

  scene.addEventListener("click", (e) => {
    const rect = scene.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    CHASE_ORDER.forEach((id, index) => {
      const el = document.getElementById(id);
      if (!el) return;
      const off = OFFSETS[id] || { dx: 0, dy: 0 };
      const targetX = clamp(clickX + off.dx, rect.width * 0.04, rect.width * 0.96);
      const targetY = clamp(clickY + off.dy, rect.height * 0.3, rect.height * 0.97);
      setTimeout(() => {
        moveCharTo(el, targetX, targetY, rect);
      }, index * CHASE_DELAY_MS);
    });
  });

  window.addEventListener("load", placeInitial);
  if (document.readyState === "complete") placeInitial();
})();
