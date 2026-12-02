/* Open seats board with filters. Listings below are examples until real seats are posted. */
(function () {
  const list = document.getElementById("seat-list");
  if (!list) return;

  const SEATS = [
    { id: "BP-101", title: "Finance advisor for a catering company", type: "Small business", area: "Finance", comp: "Honorarium", format: "Standing board",
      where: "Van Nuys", size: "18 people · $2M revenue", time: "4 × 90 min a year", pay: "$300 per meeting", why: "Pricing wedding and corporate events, and whether to lease a second kitchen." },
    { id: "BP-102", title: "Go-to-market advisor for a B2B SaaS", type: "Startup", area: "Sales", comp: "Equity", format: "Standing board",
      where: "Santa Monica", size: "Pre-seed · 4 people", time: "Monthly 60 min", pay: "0.25% to 0.5%, 24-month vesting", why: "First ten paying customers and pricing for a scheduling tool for clinics." },
    { id: "BP-103", title: "Multi-location operator for a fitness studio", type: "Small business", area: "Industry", comp: "Honorarium", format: "Decision room",
      where: "Burbank", size: "9 people · $900K revenue", time: "One 60-min session", pay: "$250", why: "Second studio: which neighborhood, and lease versus buy-in." },
    { id: "BP-104", title: "Marketing advisor for a family-owned bakery", type: "Small business", area: "Marketing", comp: "Honorarium", format: "Standing board",
      where: "Glendale", size: "22 people · $1.6M revenue", time: "4 × 90 min a year", pay: "$250 per meeting", why: "Wholesale accounts, online ordering and a brand refresh." },
    { id: "BP-105", title: "Technical advisor for a consumer app", type: "Startup", area: "Technology", comp: "Equity", format: "Standing board",
      where: "Culver City", size: "Pre-product · 2 founders", time: "Monthly 60 min", pay: "0.5% to 1.0%, 24-month vesting", why: "Architecture choices and hiring the first engineer." },
    { id: "BP-106", title: "Operations advisor for an HVAC contractor", type: "Small business", area: "Operations", comp: "Honorarium", format: "Standing board",
      where: "Sherman Oaks", size: "35 people · $6M revenue", time: "4 × 90 min a year", pay: "$400 per meeting", why: "Dispatch, field software and getting the owner off the trucks." },
    { id: "BP-107", title: "Finance advisor for a nonprofit-adjacent social enterprise", type: "Small business", area: "Finance", comp: "Pro bono", format: "Standing board",
      where: "Pasadena", size: "11 people · $700K revenue", time: "4 × 60 min a year", pay: "Pro bono", why: "Grant versus earned revenue mix and a first line of credit." },
    { id: "BP-108", title: "Retail and e-commerce operator for a skincare brand", type: "Startup", area: "Industry", comp: "Equity", format: "Standing board",
      where: "Downtown LA", size: "Seed · 6 people", time: "Quarterly 90 min", pay: "0.2% to 0.4%, plus $200 per meeting", why: "Getting into regional retail and managing inventory cash." },
    { id: "BP-109", title: "Sales advisor for a commercial cleaning company", type: "Small business", area: "Sales", comp: "Honorarium", format: "Decision room",
      where: "Northridge", size: "40 people · $3M revenue", time: "One 60-min session", pay: "$300", why: "Whether to bid on a large property-management contract." },
  ];

  const form = document.getElementById("seat-filters");
  const selected = () => {
    const out = {};
    form.querySelectorAll(".chips[data-key]").forEach((g) => {
      out[g.dataset.key] = [...g.querySelectorAll("input:checked")].map((i) => i.value);
    });
    return out;
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function render() {
    const f = selected();
    const shown = SEATS.filter((s) =>
      Object.entries(f).every(([k, vals]) => !vals.length || vals.includes(s[k])));
    document.getElementById("seat-count").textContent = `${shown.length} open seat${shown.length === 1 ? "" : "s"}`;
    document.getElementById("seat-sub").textContent = "Los Angeles area · example listings";
    if (!shown.length) {
      list.innerHTML = '<div class="empty">No seats match those filters yet. Clear a filter, or <a class="textlink" href="advisors.html#apply">get alerts</a> when one is posted.</div>';
      return;
    }
    list.innerHTML = shown.map((s) => `
      <article class="listing">
        <div class="meta"><span class="pill">${esc(s.type)}</span><span class="pill">${esc(s.area === "Industry" ? "Industry operator" : s.area)}</span><span class="pill ${s.format === "Decision room" ? "brass" : ""}">${esc(s.format)}</span><span class="pill">Example</span></div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.where)} · ${esc(s.size)} · ${esc(s.time)}</p>
        <p>${esc(s.why)}</p>
        <div class="side"><span class="comp">${esc(s.pay)}</span><span class="fine mono">${esc(s.id)}</span><a class="btn small" href="advisors.html?seat=${encodeURIComponent(s.id)}#apply">Apply</a></div>
      </article>`).join("");
  }
  form.addEventListener("change", render);
  render();
})();
