/* Shared behaviour: mobile menu and sign-up forms. */
(function () {
  // Where sign-up forms are sent. Leave empty until an inbox is chosen;
  // e.g. "https://formsubmit.co/ajax/hello@boardpositions.com".
  const FORM_ENDPOINT = "";

  // Mobile menu
  const header = document.querySelector("header.site");
  const menuBtn = document.querySelector(".menu-btn");
  if (header && menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = header.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "Close" : "Menu";
    });
  }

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
