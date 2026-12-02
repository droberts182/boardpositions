/* Home hero: an animated board meeting.
   Advisors walk in and take their seats, their name cards fold up, lines connect them to the
   owner, then each advisor "speaks" in turn and the owner makes the call. Then the next example
   board sits down. Picking a tab plays that board and keeps it. Respects reduced motion. */
(function () {
  const fig = document.querySelector(".table-hero");
  if (!fig) return;

  const BOARDS = {
    catering: {
      q: "Do we open a second kitchen?", meta: "90 min · 3 advisors · West Midtown", owner: "Catering owner",
      seats: [
        ["Finance", "Former restaurant-group CFO", "Pricing, cash flow", "Price weddings per guest, not per event."],
        ["Growth", "Events marketing lead", "Corporate accounts", "Three office lunch accounts would cover the lease."],
        ["Industry", "Multi-site food operator", "Opened 4 kitchens", "Rent a shared kitchen before you sign anything."],
      ],
      decision: "Test demand in a shared kitchen for 90 days.",
    },
    hvac: {
      q: "Can I step off the trucks this year?", meta: "90 min · 3 advisors · Alpharetta", owner: "Contractor owner",
      seats: [
        ["Operations", "Field-service COO", "Dispatch and software", "Put dispatch on software before you hire a manager."],
        ["People", "HR director, trades", "Hiring a general manager", "Promote your best tech to field lead first."],
        ["Finance", "Fractional CFO", "Service contracts and margin", "Service contracts will smooth out the slow months."],
      ],
      decision: "Hire a general manager in Q3, once dispatch runs itself.",
    },
    saas: {
      q: "Who are our first ten customers?", meta: "60 min monthly · 3 advisors · Midtown", owner: "Founders",
      seats: [
        ["Sales", "B2B sales VP", "First ten customers", "Sell to five clinics you can visit in person."],
        ["Product", "Product lead, health tech", "Clinic workflows", "Charge from day one, even if it's small."],
        ["Capital", "Angel investor", "Pre-seed round", "Raise after ten paying clinics, not before."],
      ],
      decision: "Land ten paying clinics before raising.",
    },
  };
  const KEYS = Object.keys(BOARDS);

  const $ = (id) => document.getElementById(id);
  const stage = fig.querySelector(".th-stage");
  const tabs = [...fig.querySelectorAll("[data-board]")];
  const seats = [...fig.querySelectorAll(".th-seat[data-i]")];
  const owner = fig.querySelector(".th-owner");
  const svg = fig.querySelector(".th-links");
  const say = $("th-say");
  const sayWho = say.querySelector(".th-say-who");
  const sayWhat = say.querySelector(".th-say-what");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  let run = 0;          // bumps to cancel a running sequence
  let pinned = false;   // the visitor picked a tab
  let visible = true;
  let current = KEYS[0];

  const wait = (ms, id) => new Promise((res, rej) => {
    const t0 = performance.now();
    (function tick() {
      if (id !== run) return rej("cancelled");
      // Hold the timeline while the hero is off screen or the tab is hidden.
      if (!visible || document.hidden) return setTimeout(tick, 250);
      if (performance.now() - t0 >= ms) return res();
      setTimeout(tick, Math.min(60, ms));
    })();
  });

  async function type(el, text, id) {
    if (reduce) { el.textContent = text; return; }
    el.textContent = "";
    el.classList.add("typing");
    for (let i = 1; i <= text.length; i++) {
      el.textContent = text.slice(0, i);
      await wait(26, id);
    }
    el.classList.remove("typing");
  }

  // ---- connection lines from the owner's chair to each advisor's chair ----
  function center(el) {
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2];
  }
  function drawLinks() {
    const s = stage.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${s.width} ${s.height}`);
    svg.replaceChildren();
    if (getComputedStyle(svg).display === "none") return;
    const [ox, oy] = center(owner.querySelector(".chair"));
    // Route each line around the table's rim (never across the text on the table top):
    // the curve's control point sits outside the oval, beyond the midpoint of its two chairs.
    const t = fig.querySelector(".th-table").getBoundingClientRect();
    const tcx = t.left - s.left + t.width / 2, tcy = t.top - s.top + t.height / 2;
    const rx = t.width / 2, ry = t.height / 2;
    seats.forEach((seat, i) => {
      const [x, y] = center(seat.querySelector(".chair"));
      const mx = (ox + x) / 2 - tcx, my = (oy + y) / 2 - tcy;
      const len = Math.hypot(mx, my) || 1, ux = mx / len, uy = my / len;
      // Distance from the centre to the table's (rectangular) edge in this direction.
      const rim = Math.min(rx / Math.max(Math.abs(ux), 1e-6), ry / Math.max(Math.abs(uy), 1e-6));
      const qx = tcx + ux * rim * 1.45, qy = tcy + uy * rim * 1.45;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", `M${ox} ${oy} Q${qx} ${qy} ${x} ${y}`);
      path.setAttribute("class", "th-link");
      path.dataset.i = i;
      path.setAttribute("pathLength", "100");
      svg.append(path);
    });
  }
  const link = (i) => svg.querySelector(`.th-link[data-i="${i}"]`);

  function setSay(who, what, decision) {
    say.classList.remove("show");
    void say.offsetWidth;
    sayWho.textContent = who;
    sayWhat.textContent = what;
    say.classList.toggle("decision", Boolean(decision));
    say.classList.add("show");
  }

  async function play(key, id) {
    const b = BOARDS[key];
    current = key;
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.board === key)));

    // 1. The previous board stands up.
    say.classList.remove("show");
    owner.classList.remove("deciding");
    svg.querySelectorAll(".th-link").forEach((p) => p.classList.remove("on", "hot"));
    seats.forEach((s) => { s.classList.remove("speaking"); if (s.classList.contains("seated")) s.classList.add("leaving"); });
    if (!reduce) await wait(520, id);

    // 2. New question and names.
    seats.forEach((el, i) => {
      const [role, who, why] = b.seats[i];
      el.classList.remove("seated", "leaving");
      el.querySelector(".role").textContent = role;
      el.querySelector("strong").textContent = who;
      el.querySelector("small").textContent = why;
    });
    $("th-meta").textContent = b.meta;
    $("th-owner").textContent = b.owner;

    if (reduce) {
      $("th-q").textContent = b.q;
      seats.forEach((el) => el.classList.add("seated"));
      drawLinks();
      svg.querySelectorAll(".th-link").forEach((p) => p.classList.add("on"));
      setSay(b.seats[0][0], `“${b.seats[0][3]}”`);
      return;
    }
    await type($("th-q"), b.q, id);

    // 3. Advisors take their seats, one after another; each line draws as they sit.
    drawLinks();
    for (let i = 0; i < seats.length; i++) {
      seats[i].classList.add("seated");
      await wait(260, id);
      link(i)?.classList.add("on");
      await wait(220, id);
    }
    await wait(500, id);

    // 4. The conversation: each advisor speaks, then the owner decides.
    for (;;) {
      for (let i = 0; i < seats.length; i++) {
        seats.forEach((s, j) => s.classList.toggle("speaking", i === j));
        svg.querySelectorAll(".th-link").forEach((p) => p.classList.toggle("hot", p.dataset.i === String(i)));
        setSay(b.seats[i][0], `“${b.seats[i][3]}”`);
        await wait(2600, id);
      }
      seats.forEach((s) => s.classList.remove("speaking"));
      svg.querySelectorAll(".th-link").forEach((p) => p.classList.add("hot"));
      owner.classList.add("deciding");
      setSay("Decision", b.decision, true);
      await wait(3400, id);
      owner.classList.remove("deciding");
      svg.querySelectorAll(".th-link").forEach((p) => p.classList.remove("hot"));
      if (!pinned) return; // move on to the next example board
    }
  }

  async function loop(startKey) {
    const id = ++run;
    let key = startKey;
    try {
      for (;;) {
        await play(key, id);
        if (reduce) return;
        await wait(500, id);
        key = KEYS[(KEYS.indexOf(key) + 1) % KEYS.length];
      }
    } catch { /* cancelled by a newer run */ }
  }

  tabs.forEach((t) => t.addEventListener("click", () => { pinned = true; loop(t.dataset.board); }));

  // Redraw the lines when the layout changes size.
  let rt;
  new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      drawLinks();
      seats.forEach((s, i) => { if (s.classList.contains("seated")) link(i)?.classList.add("on", "instant"); });
    }, 120);
  }).observe(stage);

  new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); }, { threshold: 0.15 }).observe(fig);

  loop(current);
})();
