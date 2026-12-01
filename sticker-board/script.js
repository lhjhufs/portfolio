(() => {
  "use strict";

  const board = document.getElementById("board");
  let topZ = 10;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  document.querySelectorAll(".sticker").forEach((sticker) => {
    // style 속성에 넣어둔 초기 --x/--y/--r 값을 읽어와 시작 상태로 씁니다.
    const cs = getComputedStyle(sticker);
    let x = parseFloat(cs.getPropertyValue("--x")) || 0;
    let y = parseFloat(cs.getPropertyValue("--y")) || 0;
    const baseRotation = parseFloat(cs.getPropertyValue("--r")) || 0;

    let activePointerId = null;
    let startPointerX = 0;
    let startPointerY = 0;
    let startX = 0;
    let startY = 0;
    let tilt = 0;

    function apply() {
      sticker.style.setProperty("--x", `${x}px`);
      sticker.style.setProperty("--y", `${y}px`);
      sticker.style.setProperty("--r", `${baseRotation + tilt}deg`);
    }

    // Pointer Capture로 이 스티커를 집은 손가락/마우스의 움직임만 이 스티커에
    // 전달되도록 해서, 다른 스티커나 외부 입력과 섞이지 않게 합니다.
    function onPointerDown(e) {
      activePointerId = e.pointerId;
      sticker.setPointerCapture(e.pointerId);
      sticker.classList.add("dragging");
      sticker.style.setProperty("--s", "1.08");
      sticker.style.zIndex = String(++topZ);
      startPointerX = e.clientX;
      startPointerY = e.clientY;
      startX = x;
      startY = y;
    }

    function onPointerMove(e) {
      if (e.pointerId !== activePointerId) return;
      const dx = e.clientX - startPointerX;
      const dy = e.clientY - startPointerY;
      x = startX + dx;
      y = startY + dy;
      // 움직이는 방향으로 살짝 기울여, 종이를 끌어당기는 듯한 느낌을 줍니다.
      tilt = clamp(dx * 0.08, -12, 12);
      apply();
    }

    function onPointerUp(e) {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      sticker.classList.remove("dragging");
      sticker.style.setProperty("--s", "1");
      tilt = 0;
      apply();
    }

    sticker.addEventListener("pointerdown", onPointerDown);
    sticker.addEventListener("pointermove", onPointerMove);
    sticker.addEventListener("pointerup", onPointerUp);
    sticker.addEventListener("pointercancel", onPointerUp);

    apply();
  });
})();
