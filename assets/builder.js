/* Board builder: suggests seats, format, cost and a draft posting from a few answers. */
(function () {
  const form = document.getElementById("builder");
  if (!form) return;

  const SEATS = {
    cash: { role: "Finance", title: "Finance advisor", why: "Pricing, margins, cash flow and lender conversations." },
    sales: { role: "Sales", title: "Sales and business development advisor", why: "Building a pipeline and landing larger accounts." },
    marketing: { role: "Marketing", title: "Marketing and brand advisor", why: "Positioning, local marketing and getting found online." },
    people: { role: "People", title: "People and operations advisor", why: "Hiring, managers, pay and keeping good staff." },
    ops: { role: "Operations", title: "Operations advisor", why: "Systems, processes and getting the owner out of the day-to-day." },
    expand: { role: "Growth", title: "Multi-location operator", why: "Someone who has opened a second site in your industry." },
    tech: { role: "Technology", title: "Technology advisor", why: "Software choices, automation and online ordering or booking." },
    exit: { role: "Succession", title: "Succession and exit advisor", why: "Valuation, buyers, and handing over the business." },
    capital: { role: "Capital", title: "Capital and lending advisor", why: "SBA loans, lines of credit, and outside investors." },
  };
  const FMT = {
    room: { title: "One-time decision room", meetings: 1, length: "60 minutes", cadence: "one session" },
    lite: { title: "Three-seat advisory board", meetings: 4, length: "90 minutes", cadence: "quarterly" },
    monthly: { title: "Three-seat advisory board, monthly", meetings: 12, length: "60 minutes", cadence: "monthly" },
  };
  // Suggested honorarium per advisor per meeting, by revenue band (illustrative).
  const HONOR = { 1: 150, 2: 250, 3: 400, 4: 600 };
  const PLATFORM = { room: 450, lite: 1500 + 149 * 12, monthly: 1500 + 149 * 12 };

  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + n.toLocaleString("en-US");

  function limitChallenges(e) {
    const boxes = [...form.querySelectorAll("#b-chal input")];
    const on = boxes.filter((b) => b.checked);
    if (on.length > 3 && e && e.target.checked) e.target.checked = false;
  }

  function render() {
    const ind = $("b-ind").value;
    const rev = +$("b-rev").value;
    const team = $("b-team").value;
    const fmtKey = form.querySelector('input[name="fmt"]:checked').value;
    const fmt = FMT[fmtKey];
    let chal = [...form.querySelectorAll("#b-chal input:checked")].map((b) => b.value);
    if (!chal.length) chal = ["cash", "sales"];

    // Build up to three seats: always an industry operator, then the chosen challenges.
    const seats = [];
    const industrySeat = {
      role: "Industry", title: `Experienced ${ind.toLowerCase().replace("other", "industry")} operator`,
      why: `Someone who has already grown a ${ind === "Other" ? "business like yours" : ind.toLowerCase() + " business"} past your size.`,
    };
    if (chal.includes("expand")) {
      seats.push({ ...SEATS.expand, title: `Multi-location ${ind === "Other" ? "" : ind.toLowerCase() + " "}operator`.replace("  ", " ") });
    } else {
      seats.push(industrySeat);
    }
    for (const c of chal) {
      if (c === "expand") continue;
      if (seats.length < 3) seats.push(SEATS[c]);
    }
    const fillers = ["cash", "marketing", "ops"];
    for (const f of fillers) if (seats.length < 3 && !seats.some((s) => s === SEATS[f])) seats.push(SEATS[f]);

    $("r-title").textContent = fmt.title;
    $("r-seats").innerHTML = seats.map((s, i) =>
      `<div class="rec"><div class="avatar">${i + 1}</div><div><strong>${s.title}</strong><p>${s.why}</p></div></div>`
    ).join("");

    const honorTotal = HONOR[rev] * 3 * fmt.meetings;
    const platform = PLATFORM[fmtKey];
    $("r-cost").innerHTML = `
      <dt>Meetings</dt><dd>${fmt.meetings} × ${fmt.length}</dd>
      <dt>BoardPositions fee</dt><dd>${money(platform)}${fmtKey === "room" ? "" : " first year"}</dd>
      <dt>Suggested honoraria</dt><dd>${money(honorTotal)}</dd>
      <dt>Estimated total</dt><dd>${money(platform + honorTotal)}</dd>`;

    const first = seats[1] || seats[0];
    $("r-draft").textContent =
`${first.title} wanted
${ind} business · Los Angeles area · ${team} people

We're a growing ${ind === "Other" ? "" : ind.toLowerCase() + " "}business looking for an advisor to ${fmtKey === "room" ? "join a one-time decision session" : "join a small advisory board"}.
Focus: ${first.why.replace(/\.$/, "").toLowerCase()}.

Commitment: ${fmt.cadence === "one session" ? "one 60-minute video session" : `${fmt.meetings} ${fmt.length.replace(" minutes", "-minute")} video meetings a year`}, plus occasional questions by message.
Compensation: ${money(HONOR[rev])} honorarium ${fmtKey === "room" ? "for the session" : "per meeting"}.
Term: ${fmt.cadence === "one session" ? "single session" : "12 months, renewable"}.`.replace(/  +/g, " ");
  }

  form.addEventListener("change", (e) => { limitChallenges(e); render(); });
  render();
})();
