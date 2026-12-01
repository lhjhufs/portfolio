(() => {
  "use strict";

  const MAX_TILT = 20; // 최대 기울기 각도(도)
  const cards = document.querySelectorAll(".tilt-card");

  cards.forEach((card) => {
    const inner = card.querySelector(".tilt-inner");

    function handleMove(e) {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width; // 0 ~ 1
      const py = (e.clientY - rect.top) / rect.height; // 0 ~ 1

      // 중앙(0.5, 0.5) 기준으로 얼마나 벗어났는지에 비례해 기울입니다.
      const rotateY = (px - 0.5) * 2 * MAX_TILT;
      const rotateX = (0.5 - py) * 2 * MAX_TILT;

      inner.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.05)`;

      // 커서 위치를 따라 하이라이트(유광) 위치도 함께 이동시킵니다.
      inner.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      inner.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);

      // 기울기 방향과 반대로 그림자를 옮겨 "떠 있는" 느낌을 더합니다.
      const shadowX = (-rotateY * 1.6).toFixed(1);
      const shadowY = (rotateX * 1.6 + 20).toFixed(1);
      inner.style.boxShadow = `${shadowX}px ${shadowY}px 34px rgba(0, 0, 0, 0.2)`;
    }

    function handleEnter() {
      card.classList.add("active");
    }

    function handleLeave() {
      card.classList.remove("active");
      // 인라인 스타일을 비워 CSS의 기본 상태(평평하게)로 부드럽게 복귀시킵니다.
      inner.style.transform = "";
      inner.style.boxShadow = "";
    }

    card.addEventListener("mouseenter", handleEnter);
    card.addEventListener("mousemove", handleMove);
    card.addEventListener("mouseleave", handleLeave);
  });
})();
