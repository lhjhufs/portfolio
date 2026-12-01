(() => {
  "use strict";

  const stage = document.getElementById("stage");
  const clip2d = document.getElementById("clip2d");
  const stage2d = document.getElementById("stage2d");
  const handle = document.getElementById("handle");

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  let percent = 50; // 0(완전히 3D) ~ 100(완전히 2D)
  let dragging = false;

  // 안쪽 2D 레이어의 실제 폭을 스테이지 폭에 맞춰 둡니다. 클리핑 컨테이너가
  // 좁아져도 캐릭터 위치가 3D 레이어와 정확히 일치하도록 하기 위함입니다.
  function syncStageWidth() {
    const width = stage.getBoundingClientRect().width;
    stage2d.style.width = `${width}px`;
  }

  function render() {
    clip2d.style.width = `${percent}%`;
    handle.style.left = `${percent}%`;
  }

  function setPercentFromClientX(clientX) {
    const rect = stage.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    percent = clamp(raw, 0, 100);
    render();
  }

  function onPointerDown(e) {
    dragging = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    setPercentFromClientX(clientX);
  }
  function onPointerMove(e) {
    if (!dragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    setPercentFromClientX(clientX);
    e.preventDefault();
  }
  function onPointerUp() {
    dragging = false;
  }

  stage.addEventListener("mousedown", onPointerDown);
  window.addEventListener("mousemove", onPointerMove);
  window.addEventListener("mouseup", onPointerUp);

  stage.addEventListener("touchstart", onPointerDown, { passive: true });
  window.addEventListener("touchmove", onPointerMove, { passive: false });
  window.addEventListener("touchend", onPointerUp);

  window.addEventListener("resize", syncStageWidth);

  syncStageWidth();
  render();
})();
