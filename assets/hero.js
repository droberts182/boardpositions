/* Home hero: a boardroom table where example advisors take their seats. */
(function () {
  const fig = document.querySelector(".table-hero");
  if (!fig) return;
  const BOARDS = {
    catering: {
      q: "Do we open a second kitchen?", meta: "90 min · 3 advisors · West Midtown", owner: "Catering owner",
      seats: [
        ["Finance", "Former restaurant-group CFO", "Pricing, cash flow"],
        ["Growth", "Events marketing lead", "Corporate accounts"],
        ["Industry", "Multi-site food operator", "Opened 4 kitchens"],
      ],
    },
    hvac: {
      q: "Can I step off the trucks this year?", meta: "90 min · 3 advisors · Alpharetta", owner: "Contractor owner",
      seats: [
        ["Operations", "Field-service COO", "Dispatch and software"],
        ["People", "HR director, trades", "Hiring a general manager"],
        ["Finance", "Fractional CFO", "Service contracts and margin"],
      ],
    },
    saas: {
      q: "Who are our first ten customers?", meta: "60 min monthly · 3 advisors · Midtown", owner: "Founders",
      seats: [
        ["Sales", "B2B sales VP", "First ten customers"],
        ["Product", "Product lead, health tech", "Clinic workflows"],
        ["Capital", "Angel investor", "Pre-seed round"],
      ],
    },
  };
  const tabs = [...fig.querySelectorAll("[data-board]")];
  const seats = [...fig.querySelectorAll(".th-seat[data-i]")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer;

  function show(key, animate) {
    const b = BOARDS[key];
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.board === key)));
    document.getElementById("th-q").textContent = b.q;
    document.getElementById("th-meta").textContent = b.meta;
    document.getElementById("th-owner").textContent = b.owner;
    seats.forEach((el, i) => {
      const [role, who, why] = b.seats[i];
      el.classList.remove("seated");
      el.querySelector(".role").textContent = role;
      el.querySelector("strong").textContent = who;
      el.querySelector("small").textContent = why;
      if (!animate || reduce) { el.classList.add("seated"); return; }
      void el.offsetWidth; // restart the transition
      setTimeout(() => el.classList.add("seated"), 140 + i * 160);
    });
  }

  tabs.forEach((t) => t.addEventListener("click", () => { clearInterval(timer); show(t.dataset.board, true); }));
  show("catering", true);
  // Gently rotate examples until the visitor picks one.
  if (!reduce) {
    const keys = Object.keys(BOARDS); let n = 0;
    timer = setInterval(() => { n = (n + 1) % keys.length; show(keys[n], true); }, 6500);
    fig.addEventListener("pointerenter", () => clearInterval(timer), { once: true });
  }
})();
