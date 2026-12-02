/* Features page: filter feature cards by audience. */
(function () {
  const buttons = [...document.querySelectorAll(".feature-filter button")];
  if (!buttons.length) return;
  const cards = [...document.querySelectorAll(".fcard")];
  const groups = [...document.querySelectorAll(".fgroup")];
  function apply(who) {
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.for === who)));
    cards.forEach((c) => { c.hidden = who !== "all" && !c.dataset.for.split(" ").includes(who); });
    groups.forEach((g) => { g.hidden = ![...g.querySelectorAll(".fcard")].some((c) => !c.hidden); });
  }
  buttons.forEach((b) => b.addEventListener("click", () => apply(b.dataset.for)));
})();
