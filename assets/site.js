/* Shared behaviour: mobile menu and sign-up forms. */
(function () {
  // Where sign-up forms are sent. Leave empty until an inbox is chosen;
  // e.g. "https://formsubmit.co/ajax/hello@boardpositions.com".
  const FORM_ENDPOINT = "";

  const phone = matchMedia("(max-width: 640px)");

  // Mobile menu: a full-screen sheet with big links and the main actions.
  const header = document.querySelector("header.site");
  const menuBtn = document.querySelector(".menu-btn");
  if (header && menuBtn) {
    const label = menuBtn.querySelector(".mb-text");
    const setOpen = (open) => {
      header.classList.toggle("nav-open", open);
      document.documentElement.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (label) label.textContent = open ? "Close" : "Menu";
    };
    menuBtn.addEventListener("click", () => setOpen(!header.classList.contains("nav-open")));
    header.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  }

  // Phones: a sticky action bar after the first screen, hidden near forms and the footer.
  const bar = document.querySelector(".m-cta");
  if (bar) {
    const avoid = [...document.querySelectorAll("form.signup, footer.site, #build")];
    const near = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target)));
      update();
    }, { rootMargin: "0px 0px -10% 0px" });
    avoid.forEach((el) => io.observe(el));
    const update = () => {
      const show = phone.matches && scrollY > innerHeight * 0.8 && near.size === 0;
      bar.classList.toggle("show", show);
      bar.setAttribute("aria-hidden", String(!show));
      bar.querySelectorAll("a").forEach((a) => (a.tabIndex = show ? 0 : -1));
    };
    addEventListener("scroll", update, { passive: true });
    phone.addEventListener("change", update);
    update();
  }

  // Phones: card rows become swipeable carousels with dots.
  document.querySelectorAll("[data-m-scroll]").forEach((row) => {
    const cards = [...row.children];
    const dots = document.createElement("div");
    dots.className = "m-dots";
    dots.setAttribute("aria-hidden", "true");
    cards.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.tabIndex = -1;
      b.addEventListener("click", () => row.scrollTo({ left: cards[i].offsetLeft - row.offsetLeft - 18, behavior: "smooth" }));
      dots.append(b);
    });
    row.after(dots);
    const mark = () => {
      const mid = row.scrollLeft + row.clientWidth / 2;
      let best = 0, d = Infinity;
      cards.forEach((c, i) => { const cm = c.offsetLeft - row.offsetLeft + c.offsetWidth / 2; if (Math.abs(cm - mid) < d) { d = Math.abs(cm - mid); best = i; } });
      [...dots.children].forEach((b, i) => b.classList.toggle("on", i === best));
    };
    row.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
    mark();
  });

  // Collapsible filter panels (open seats on phones).
  document.querySelectorAll(".filters-toggle").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const count = btn.querySelector(".f-count");
    btn.addEventListener("click", () => {
      const open = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    panel.addEventListener("change", () => {
      const n = panel.querySelectorAll("input:checked").length;
      count.hidden = !n; count.textContent = n;
    });
  });

  // Forms
  document.querySelectorAll("form.signup").forEach((form) => {
    const err = form.querySelector(".form-err");
    const ok = form.querySelector(".form-msg");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.hidden = true; ok.hidden = true;
      for (const el of form.querySelectorAll("[required]")) {
        if (!el.value.trim()) {
          err.textContent = `Enter ${el.dataset.label || "this field"}.`;
          err.hidden = false; el.focus(); return;
        }
      }
      const email = form.querySelector('input[type="email"]');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        err.textContent = "Enter a valid email, such as you@company.com.";
        err.hidden = false; email.focus(); return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      data._subject = "BoardPositions: " + (form.dataset.kind || "sign-up");
      const first = (data.name || "").trim().split(" ")[0];
      const btn = form.querySelector('button[type="submit"]');

      if (!FORM_ENDPOINT) {
        err.textContent = `Thanks${first ? ", " + first : ""}. Online sign-up opens soon. This form isn't connected yet, so nothing was sent.`;
        err.hidden = false; return;
      }
      btn.disabled = true;
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(res.status);
        ok.textContent = `Thanks${first ? ", " + first : ""}. We've got your details and will be in touch at ${data.email}.`;
        ok.hidden = false; form.reset();
      } catch {
        err.textContent = "That didn't send. Please try again in a minute.";
        err.hidden = false;
      } finally {
        btn.disabled = false;
      }
    });
  });

  // Prefill a form's hidden "context" field from the URL, e.g. ?seat=BP-104
  const params = new URLSearchParams(location.search);
  const seat = params.get("seat");
  if (seat) document.querySelectorAll('input[name="seat"]').forEach((i) => (i.value = seat));

  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
