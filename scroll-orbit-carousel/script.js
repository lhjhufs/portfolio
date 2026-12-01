(() => {
  "use strict";

  // 새로고침 시 브라우저가 이전 스크롤 위치를 복원하면 레이어 상태와
  // 실제 스크롤 위치가 어긋날 수 있으므로 복원 기능을 끕니다.
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  const wrapper = document.getElementById("stageWrapper");
  const stage = document.getElementById("stage");
  const layers = Array.from(document.querySelectorAll(".char-layer"));
  const dots = Array.from(document.querySelectorAll(".progress-dots li"));
  const count = layers.length;

  // 캐릭터별 배경색 (스크롤에 따라 부드럽게 보간됩니다)
  // 주황/크림 톤이 강조되지 않도록 중성적인 회색 계열로 맞췄습니다.
  const colors = [
    [244, 244, 245], // 스피츠 - 뉴트럴 그레이
    [238, 240, 242], // 판다 - 쿨 그레이
    [242, 242, 246], // 양 - 라이트 그레이
  ];

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // smoothstep 이징: 0~1 구간을 부드러운 S자 곡선으로 변환
  const smoothstep = (t) => t * t * (3 - 2 * t);

  // 캐릭터 3개를 원 위에 120도 간격으로 놓고 실제로 빙글빙글 도는 것처럼
  // 각도(angle)를 계산합니다. sin은 "좌우 위치", cos은 "앞/뒤 깊이"를 뜻해서,
  // 반대편(뒤쪽)으로 갈수록 가운데를 가로질러 지나가며(behind) 자연스럽게
  // 왼쪽 ↔ 오른쪽이 바뀝니다. (삼각함수라서 점프 없이 항상 매끄럽습니다.)
  const TAU = Math.PI * 2;

  let ticking = false;

  function update() {
    ticking = false;

    const rect = wrapper.getBoundingClientRect();
    const scrollable = wrapper.offsetHeight - window.innerHeight;
    const scrolled = clamp(-rect.top, 0, Math.max(scrollable, 1));
    const p = scrollable > 0 ? scrolled / scrollable : 0; // 0 ~ 1
    const pos = p * (count - 1); // 0 ~ (count-1), 현재 "가운데 자리"를 향해 가는 위치

    let bg = [0, 0, 0];
    let bgWeightSum = 0;
    let activeIndex = 0;
    let bestCos = -Infinity;

    layers.forEach((layer, i) => {
      // angle: 이 캐릭터가 원 위에서 지금 어디쯤 있는지(라디안).
      // pos가 늘어날수록 모든 캐릭터가 같은 방향으로 계속 돌아갑니다.
      const angle = ((i - pos) / count) * TAU;
      const sinVal = Math.sin(angle); // 좌우 위치: -1(왼쪽) ~ 0(가운데) ~ 1(오른쪽)
      const cosVal = Math.cos(angle); // 깊이: 1(바로 앞) ~ -1(정반대 뒤쪽, 숨음)
      const depthT = (cosVal + 1) / 2; // 0(가장 뒤) ~ 1(가장 앞)으로 정규화

      // centerWeight: 가운데(정면)에 얼마나 가까운지. 캡션/배경색 전환에 사용.
      // cos이 0.5 이상(= 각도 60도 이내)일 때만 의미 있게 커지도록 합니다.
      const centerWeight = smoothstep(clamp((cosVal - 0.5) / 0.5, 0, 1));

      if (cosVal > bestCos) {
        bestCos = cosVal;
        activeIndex = i;
      }

      // 좌우 이동은 sin, 크기·흐림 정도는 cos(깊이)로 결정합니다.
      // → 회전은 하지 않고(항상 정면), 반대편으로 갈 때는 가운데를
      //    가로질러(= 가운데 캐릭터 뒤로) 지나가며 자연스럽게 반대쪽으로 넘어갑니다.
      // (이 모션은 사용자가 직접 스크롤할 때만 움직이는 스크럽 애니메이션이라
      //  시스템의 "모션 줄이기" 설정과 무관하게 항상 동일하게 보여줍니다.)
      const translateXPct = sinVal * 28; // %
      const translateY = (1 - depthT) * 26; // px
      // 가장 앞(1)일 때 가장 크고, 가장 뒤(0)일 때 가장 작습니다(최소 0.48배).
      const scale = lerp(0.48, 1, depthT);
      // 정반대편(완전히 뒤)에서는 투명도가 0이 되어, 가운데 캐릭터 뒤로
      // 숨었다가 반대쪽에서 나타나는 것처럼 보입니다. 제곱근 곡선을 써서
      // 평소 좌우 대기 위치(depthT≈0.25)에서도 충분히 또렷하게 보이게 합니다.
      const opacity = Math.sqrt(depthT);
      const grayscale = clamp((1 - cosVal) * 0.9, 0, 1);
      const zIndex = Math.round(depthT * 10) + 1;

      layer.style.transform =
        `translateX(${translateXPct.toFixed(2)}%) ` +
        `translateY(${translateY.toFixed(1)}px) ` +
        `scale(${scale.toFixed(3)})`;
      layer.style.opacity = opacity.toFixed(3);
      layer.style.filter = `grayscale(${grayscale.toFixed(3)})`;
      layer.style.zIndex = String(zIndex);
      layer.style.pointerEvents = centerWeight > 0.6 ? "auto" : "none";

      // 캡션은 가운데로 온 캐릭터에게만, 더 가파르게 전환해 보여줍니다.
      const caption = layer.querySelector(".char-caption");
      if (caption) {
        caption.style.opacity = (centerWeight ** 3).toFixed(3);
      }

      const c = colors[i] || colors[colors.length - 1];
      bg[0] += c[0] * centerWeight;
      bg[1] += c[1] * centerWeight;
      bg[2] += c[2] * centerWeight;
      bgWeightSum += centerWeight;
    });

    // centerWeight 합이 1이 아닐 수 있으므로(양 끝 구간) 정규화합니다.
    const norm = bgWeightSum > 0 ? bgWeightSum : 1;
    stage.style.backgroundColor = `rgb(${(bg[0] / norm).toFixed(0)}, ${(
      bg[1] / norm
    ).toFixed(0)}, ${(bg[2] / norm).toFixed(0)})`;

    dots.forEach((dot, i) =>
      dot.classList.toggle("active", i === activeIndex)
    );
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
