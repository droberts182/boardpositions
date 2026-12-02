/* "How it works": a silver seat travels along a teal track as you scroll, and each step
   comes alive when it arrives. On phones the steps stack and each wakes as it scrolls in. */
(function () {
  const wrap = document.querySelector("[data-journey]");
  if (!wrap) return;
  const steps = [...wrap.querySelectorAll(".step")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) {
    wrap.style.setProperty("--p", "1");
    steps.forEach((s) => s.classList.add("on"));
    return;
  }

  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    const r = wrap.getBoundingClientRect();
    const stacked = getComputedStyle(wrap).gridTemplateColumns.split(" ").length < 2;
    if (stacked) {
      // Phones: each step wakes when its own top reaches 80% of the screen.
      steps.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.8) s.classList.add("on"); });
      return;
    }
    // Wider screens: progress runs from the steps' top at 85% of the screen to 40%.
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.45)));
    wrap.style.setProperty("--p", p.toFixed(4));
    // A step lights up once the dot reaches its column (and stays lit).
    const wr = wrap.getBoundingClientRect();
    steps.forEach((s) => {
      const at = (s.getBoundingClientRect().left - wr.left + 8) / wr.width;
      if (p >= at) s.classList.add("on");
    });
    if (p >= 1) wrap.classList.add("done");
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();
})();
