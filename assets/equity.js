/* Startup advisor equity guide and vesting preview. */
(function () {
  const form = document.getElementById("equity-form");
  if (!form) return;
  // Common starting points (% of company) by stage and involvement.
  const TABLE = {
    idea:   { light: [0.15, 0.35], standard: [0.25, 0.6], deep: [0.5, 1.0] },
    early:  { light: [0.1, 0.25], standard: [0.2, 0.5], deep: [0.4, 0.8] },
    growth: { light: [0.05, 0.15], standard: [0.15, 0.3], deep: [0.25, 0.6] },
  };
  const NOTES = {
    light: "A quarterly call or occasional email. Sits at the low end; many founders start here and top up later.",
    standard: "A monthly meeting and real engagement between calls. The most common arrangement.",
    deep: "Monthly meetings plus introductions to customers or investors and some hands-on work. Track contributions so the grant reflects the work.",
  };
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => (n < 1 ? n.toFixed(2).replace(/0$/, "") : n.toFixed(1)) + "%";

  function render() {
    const stage = form.querySelector('input[name="stage"]:checked').value;
    const inv = form.querySelector('input[name="inv"]:checked').value;
    const [lo, hi] = TABLE[stage][inv];
    $("e-range").textContent = `${fmt(lo)} to ${fmt(hi)}`;
    const bar = $("e-bar");
    bar.style.left = (lo / 2) * 100 + "%";
    bar.style.width = ((hi - lo) / 2) * 100 + "%";
    $("e-note").textContent = NOTES[inv];

    const months = +$("e-months").value;
    const cliff = +$("e-cliff").value;
    const vest = $("e-vest");
    vest.style.gridTemplateColumns = `repeat(${months},1fr)`;
    vest.innerHTML = Array.from({ length: months }, (_, i) =>
      `<i class="${i + 1 === cliff ? "cliff" : i + 1 > cliff ? "on" : ""}"></i>`).join("");
    $("e-end").textContent = "Month " + months;
    $("e-vest-note").textContent = cliff
      ? `Nothing vests for the first ${cliff} months. At month ${cliff}, ${Math.round((cliff / months) * 100)}% vests at once, then the rest vests monthly. If the advisor leaves before the cliff, they keep nothing.`
      : `Equal monthly vesting over ${months} months, starting from month one.`;
  }
  form.addEventListener("change", render);
  render();
})();
