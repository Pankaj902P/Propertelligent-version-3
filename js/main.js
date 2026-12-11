/* Propertelligent - website (version 3) */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const desktopMQ = window.matchMedia("(min-width: 1081px)");
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = hasGsap && !reduceMotion;

  if (motion) {
    document.documentElement.classList.add("js-motion");
    gsap.registerPlugin(ScrollTrigger);
  }
  /* ---------------------------------------------------------------------
     Announcement rotation
     --------------------------------------------------------------------- */
  const msgs = $$(".announce__msg");
  if (msgs.length > 1 && !reduceMotion) {
    let idx = 0;
    setInterval(() => {
      const cur = msgs[idx];
      idx = (idx + 1) % msgs.length;
      cur.classList.remove("is-active");
      cur.classList.add("is-leaving");
      msgs[idx].classList.add("is-active");
      setTimeout(() => cur.classList.remove("is-leaving"), 650);
    }, 4500);
  }

  /* ---------------------------------------------------------------------
     Header: compact on scroll, dropdowns, mobile menu
     --------------------------------------------------------------------- */
  const topbar = $("[data-topbar]");
  const onScrollHeader = () => topbar.classList.toggle("is-compact", window.scrollY > 40);
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  const dropItems = $$(".nav__item--drop");
  const closeDrops = (except) => dropItems.forEach((it) => {
    if (it === except) return;
    it.classList.remove("is-open");
    $(".nav__trigger", it).setAttribute("aria-expanded", "false");
  });
  dropItems.forEach((item) => {
    const trigger = $(".nav__trigger", item);
    const open = () => { closeDrops(item); item.classList.add("is-open"); trigger.setAttribute("aria-expanded", "true"); };
    const close = () => { item.classList.remove("is-open"); trigger.setAttribute("aria-expanded", "false"); };
    let t;
    if (finePointer) {
      item.addEventListener("mouseenter", () => { clearTimeout(t); open(); });
      item.addEventListener("mouseleave", () => { t = setTimeout(close, 160); });
    }
    trigger.addEventListener("click", (e) => {
      if (finePointer && e.detail > 0) { open(); return; }
      item.classList.contains("is-open") ? close() : open();
    });
    $$("a", item).forEach((a) => a.addEventListener("click", close));
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav__item--drop")) closeDrops(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrops(); toggleMenu(false); } });

  const burger = $("[data-burger]");
  const menu = $("[data-mobile-menu]");
  const toggleMenu = (force) => {
    const open = typeof force === "boolean" ? force : !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
    $$("[data-mm-item]", menu).forEach((el, i) => { el.style.transitionDelay = open ? 0.15 + i * 0.05 + "s" : "0s"; });
  };
  burger.addEventListener("click", () => toggleMenu());
  $$("a", menu).forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
  desktopMQ.addEventListener("change", (e) => { if (e.matches) toggleMenu(false); });

  /* ---------------------------------------------------------------------
     Split headings into words (keeps nested .accent spans)
     --------------------------------------------------------------------- */
  const splitInto = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "word";
          const inner = document.createElement("span");
          inner.textContent = p;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        splitInto(child);
      }
    });
  };
  if (motion) $$("[data-split]").forEach((el) => { el.setAttribute("aria-label", el.textContent.trim()); splitInto(el); $$(".word", el).forEach((w) => w.setAttribute("aria-hidden", "true")); });

  /* ---------------------------------------------------------------------
     Counters (hero dashboard)
     --------------------------------------------------------------------- */
  const fmt = new Intl.NumberFormat("en-US");
  const runCounters = (scope) => {
    $$("[data-count]", scope).forEach((el) => {
      const end = parseFloat(el.dataset.count);
      if (!motion) { el.textContent = fmt.format(end); return; }
      const o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.6, ease: "power3.out", delay: 0.6, onUpdate: () => { el.textContent = fmt.format(Math.round(o.v)); } });
    });
  };
  /* ---------------------------------------------------------------------
     Ramla chat demo (sample data)
     --------------------------------------------------------------------- */
  const chat = $("[data-chat]");
  if (chat) {
  const chatBody = $("[data-chat-body]");
  const chips = $$("[data-q]", chat);
  const answers = [
    {
      q: "Show vacant units",
      a: "You have <b>3 vacant units</b> across your portfolio. 14 Birch Lane is listed and has 2 applications waiting for review.",
      extra: `<table class="msg__table"><thead><tr><th>Property</th><th>Unit</th><th>Rent</th></tr></thead><tbody>
        <tr><td>Maple Court</td><td>4A</td><td>$1,350</td></tr>
        <tr><td>Oak Street Duplex</td><td>2</td><td>$1,600</td></tr>
        <tr><td>14 Birch Lane</td><td>House</td><td>$2,150</td></tr></tbody></table>
        <span class="msg__export"><svg class="i"><use href="#i-download"/></svg>Export to Excel</span>`
    },
    {
      q: "Overdue rent payments",
      a: "One payment is overdue: <b>$1,200.00</b> from James Patel at Riverside Lofts, Unit 5. It was due on Nov 1 and the grace period has ended.",
      extra: `<table class="msg__table"><thead><tr><th>Tenant</th><th>Due</th><th>Amount</th></tr></thead><tbody>
        <tr><td>James Patel</td><td>Nov 1</td><td>$1,200.00</td></tr></tbody></table>`
    },
    {
      q: "Open service requests",
      a: "There are <b>6 open service requests</b>: 2 new and 4 in progress. The oldest is AC not cooling at Oak Street Duplex, assigned to R. Martinez.",
      extra: `<table class="msg__table"><thead><tr><th>Request</th><th>Status</th></tr></thead><tbody>
        <tr><td>Kitchen sink leak</td><td><em class="st st--info">New</em></td></tr>
        <tr><td>AC not cooling</td><td><em class="st st--warn">In progress</em></td></tr>
        <tr><td>Broken window latch</td><td><em class="st st--warn">In progress</em></td></tr></tbody></table>`
    },
    {
      q: "What's my occupancy rate?",
      a: "Your occupancy rate is <b>86%</b>: 18 of 21 units are occupied.",
      extra: `<div class="msg__ring"><svg viewBox="0 0 100 100"><circle class="track" cx="50" cy="50" r="40"/><circle class="val" cx="50" cy="50" r="40" stroke-dasharray="251.3" stroke-dashoffset="251.3" data-ring="0.86"/></svg><span><b>86%</b><small>18 of 21 units occupied</small></span></div>`
    }
  ];
  let chatBusy = false;
  const scrollChat = () => { chatBody.scrollTop = chatBody.scrollHeight; };
  const addMsg = (cls, html) => {
    const m = document.createElement("div");
    m.className = "msg " + cls;
    m.innerHTML = html;
    chatBody.appendChild(m);
    scrollChat();
    return m;
  };
  const ask = (i) => {
    if (chatBusy) return;
    const item = answers[i];
    chatBusy = true;
    chips.forEach((c) => { c.disabled = true; });
    chips[i].classList.add("is-used");
    addMsg("msg--user", `<p>${item.q}</p>`);
    const typing = addMsg("msg--bot", '<span class="typing"><i></i><i></i><i></i></span>');
    setTimeout(() => {
      typing.remove();
      const m = addMsg("msg--bot", `<p>${item.a}</p><div class="msg__extra">${item.extra}</div>`);
      const ring = $("[data-ring]", m);
      if (ring) requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.strokeDashoffset = String(251.3 * (1 - parseFloat(ring.dataset.ring))); }));
      chatBusy = false;
      chips.forEach((c) => { c.disabled = false; });
      scrollChat();
    }, reduceMotion ? 200 : 1100);
  };
  chips.forEach((c) => c.addEventListener("click", () => ask(Number(c.dataset.q))));
  if ("IntersectionObserver" in window) {
    const chatIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { chatIO.disconnect(); setTimeout(() => ask(0), 600); }
    }, { threshold: 0.5 });
    chatIO.observe(chat);
  }
  }
  /* ---------------------------------------------------------------------
     Floating Ramla assistant (answers from the published site content)
     --------------------------------------------------------------------- */
  const rfab = $("[data-rfab]");
  if (rfab) {
    const box = $("[data-rchat]", rfab);
    const toggleBtn = $("[data-rfab-toggle]", rfab);
    const tip = $("[data-rfab-tip]", rfab);
    const log = $("[data-rchat-log]", rfab);
    const form = $("[data-rchat-form]", rfab);
    const input = $("[data-rchat-input]", rfab);
    const kb = {
      plan: 'Starter ($9.99 / month) covers the essentials. Essential ($19.99 / month) adds tenant applications, messaging, contractors and financial reports. Pro ($39.99 / month) adds advanced analytics and listing management. Every plan starts with a 14-day free trial, yearly billing saves 20%, and you can change plans as your portfolio grows. <a href="#pricing">Compare plans</a>',
      rent: "Yes. Tenants can pay through a secure bank connection, and you can also record cash, check and other payments manually so your ledger stays complete.",
      card: 'No. Every new organization can try Propertelligent free for 14 days, and no credit card is required to start. <a href="https://app.propertelligent.com/signup">Start your free trial</a>',
      demo: 'Yes. The live demo is a shared sandbox with sample data, refreshed every Sunday. <a href="#demo">See the live demo</a>',
      data: "Access is role-based. Your team, your tenants and your contractors only see what their role allows, and sensitive values such as bank-connection tokens are encrypted at rest.",
      what: "Propertelligent is property management software for independent landlords and small portfolios. It brings properties, tenants, leases, rent, maintenance, documents and reports into one organized platform.",
      fallback: 'I can help with plans and pricing, the free trial, rent collection, data security and the live demo. For anything else, email <a href="mailto:support@propertelligent.com">support@propertelligent.com</a>.'
    };
    const route = (q) => {
      const s = q.toLowerCase();
      if (/credit card|\bcard\b|trial|free/.test(s)) return "card";
      if (/\brent\b|pay|collect/.test(s)) return "rent";
      if (/plan|price|pricing|cost|starter|essential|\bpro\b|month|year|discount/.test(s)) return "plan";
      if (/demo|try it|sandbox/.test(s)) return "demo";
      if (/data|secur|safe|privacy|role|access|encrypt/.test(s)) return "data";
      if (/what is|about|propertelligent/.test(s)) return "what";
      return "fallback";
    };
    const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
    const add = (cls, html) => {
      const m = document.createElement("div");
      m.className = "msg " + cls;
      m.innerHTML = html;
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
      return m;
    };
    let busy = false;
    const ask = (text, key) => {
      if (busy || !text.trim()) return;
      busy = true;
      $("[data-rchat-sugg]", rfab).classList.add("is-compact");
      add("msg--user", `<p>${esc(text.trim())}</p>`);
      const typing = add("msg--bot", '<span class="typing"><i></i><i></i><i></i></span>');
      setTimeout(() => {
        typing.remove();
        add("msg--bot", `<p>${kb[key || route(text)]}</p>`);
        busy = false;
      }, reduceMotion ? 150 : 750);
    };
    const hideTip = () => { tip.hidden = true; try { sessionStorage.setItem("ramlaTip", "1"); } catch (e) { /* storage unavailable */ } };
    const setOpen = (open) => {
      box.hidden = !open;
      rfab.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Close chat" : "Chat with Ramla");
      if (open) { hideTip(); setTimeout(() => input.focus({ preventScroll: true }), 50); }
    };
    toggleBtn.addEventListener("click", () => setOpen(box.hidden));
    $("[data-rchat-close]", rfab).addEventListener("click", () => { setOpen(false); toggleBtn.focus(); });
    $("[data-rfab-tip-open]", rfab).addEventListener("click", () => setOpen(true));
    $("[data-rfab-tip-x]", rfab).addEventListener("click", hideTip);
    $$("[data-rq]", rfab).forEach((b) => b.addEventListener("click", () => ask(b.textContent, b.dataset.rq)));
    form.addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; ask(v); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    log.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (a) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) { setOpen(false); toggleBtn.focus(); } });
    let tipSeen = false;
    try { tipSeen = sessionStorage.getItem("ramlaTip") === "1"; } catch (e) { tipSeen = false; }
    if (!tipSeen) setTimeout(() => { if (box.hidden) tip.hidden = false; }, 5000);
  }

  /* ---------------------------------------------------------------------
     Current page in the main nav
     --------------------------------------------------------------------- */
  const page = document.body.dataset.page;
  $$("[data-nav]").forEach((a) => { if (a.dataset.nav === page) a.setAttribute("aria-current", "page"); });

  /* ---------------------------------------------------------------------
     Accordion + collapsible panels (height animation)
     --------------------------------------------------------------------- */
  const setOpen = (panel, open) => {
    panel.style.height = panel.scrollHeight + "px";
    if (!open) requestAnimationFrame(() => { panel.style.height = "0px"; });
    else panel.addEventListener("transitionend", function done() { if (panel.style.height !== "0px") panel.style.height = "auto"; panel.removeEventListener("transitionend", done); });
  };
  $$(".acc").forEach((acc) => {
    const btn = $(".acc__btn", acc);
    const panel = $(".acc__panel", acc);
    btn.addEventListener("click", () => {
      const open = !acc.classList.contains("is-open");
      $$(".acc.is-open").forEach((o) => { if (o !== acc) { o.classList.remove("is-open"); $(".acc__btn", o).setAttribute("aria-expanded", "false"); setOpen($(".acc__panel", o), false); } });
      acc.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      setOpen(panel, open);
    });
  });
  const compareBtn = $("[data-compare-toggle]");
  const comparePanel = $("[data-compare-panel]");
  if (compareBtn && comparePanel) {
    compareBtn.addEventListener("click", () => {
      const open = compareBtn.getAttribute("aria-expanded") !== "true";
      compareBtn.setAttribute("aria-expanded", String(open));
      compareBtn.firstChild.textContent = open ? "Hide feature comparison " : "Compare all features ";
      setOpen(comparePanel, open);
    });
  }

  /* ---------------------------------------------------------------------
     Marquees: duplicate each list for a seamless loop
     --------------------------------------------------------------------- */
  $$("[data-marquee]").forEach((row) => {
    const list = row.firstElementChild;
    const trackEl = document.createElement("div");
    trackEl.className = "facts__track";
    const clone = list.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    row.appendChild(trackEl);
    trackEl.appendChild(list);
    trackEl.appendChild(clone);
  });

  /* ---------------------------------------------------------------------
     Hero: rotating lifestyle photos with captions
     --------------------------------------------------------------------- */
  const vhero = $("[data-vhero]");
  let startHero = () => {};
  if (vhero) {
    const slides = $$(".vhero__slide", vhero);
    const caps = $$(".vcap", vhero);
    const DUR = 6000;
    vhero.style.setProperty("--slide-dur", DUR / 1000 + "s");
    let cur = 0;
    let timer;
    let paused = false;
    let visible = true;
    const show = (i) => {
      cur = i;
      slides.forEach((s, n) => s.classList.toggle("is-active", n === i));
      caps.forEach((c, n) => {
        const on = n === i;
        if (on) { c.classList.remove("is-active"); void c.offsetWidth; }
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
    };
    const schedule = () => {
      clearTimeout(timer);
      if (paused || !visible || reduceMotion) return;
      timer = setTimeout(() => { show((cur + 1) % slides.length); schedule(); }, DUR);
    };
    caps.forEach((c, i) => c.addEventListener("click", () => { show(i); schedule(); }));
    const capsWrap = $(".vhero__caps", vhero);
    if (capsWrap && finePointer) {
      capsWrap.addEventListener("mouseenter", () => { paused = true; clearTimeout(timer); vhero.classList.add("is-paused"); });
      capsWrap.addEventListener("mouseleave", () => { paused = false; vhero.classList.remove("is-paused"); show(cur); schedule(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) schedule(); else clearTimeout(timer); }).observe(vhero);
    }
    startHero = () => { show(0); schedule(); };
  }

  /* ---------------------------------------------------------------------
     Hero: Ramla pops out of the frame and chats (sample conversation)
     --------------------------------------------------------------------- */
  const rpop = $("[data-rpop]");
  let startRpop = () => {};
  if (rpop) {
    const log = $("[data-rpop-log]", rpop);
    const script = [
      { who: "bot", text: "Hi, I'm Ramla. Ask me anything about your portfolio." },
      { who: "user", text: "Which of my units are vacant?" },
      { who: "bot", text: "You have <b>3 vacant units</b>. 14 Birch Lane is listed and has 2 new applications." },
      { who: "user", text: "Any overdue rent this month?" },
      { who: "bot", text: "One payment is overdue: <b>$1,200</b> for Unit 5 at Riverside Lofts." }
    ];
    let step = 0;
    let rTimer;
    let rVisible = true;
    let rStarted = false;
    const add = (who, html) => {
      const m = document.createElement("div");
      m.className = "msg msg--" + who;
      m.innerHTML = `<p>${html}</p>`;
      log.appendChild(m);
      while (log.children.length > 4) log.firstElementChild.remove();
      return m;
    };
    const next = () => {
      clearTimeout(rTimer);
      if (!rVisible) return;
      if (step >= script.length) {
        rTimer = setTimeout(() => { log.innerHTML = ""; step = 0; next(); }, 3500);
        return;
      }
      const item = script[step];
      if (item.who === "user") {
        rpop.classList.remove("is-tapping"); void rpop.offsetWidth; rpop.classList.add("is-tapping");
        rTimer = setTimeout(() => { add("user", item.text); step++; rTimer = setTimeout(next, 700); }, 600);
      } else {
        const typing = add("bot", '<span class="typing"><i></i><i></i><i></i></span>');
        rTimer = setTimeout(() => { typing.innerHTML = `<p>${item.text}</p>`; step++; rTimer = setTimeout(next, 1800); }, reduceMotion ? 100 : 1100);
      }
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { rVisible = en[0].isIntersecting; if (rVisible && rStarted) next(); else if (!rVisible) clearTimeout(rTimer); }).observe(rpop);
    }
    startRpop = () => { setTimeout(() => { rStarted = true; next(); }, reduceMotion ? 0 : 1800); };
  }

  /* ---------------------------------------------------------------------
     Features: sticky lifestyle photo stage driven by scroll
     --------------------------------------------------------------------- */
  const vshow = $("[data-show]");
  if (vshow) {
    const steps = $$(".vstep", vshow);
    const shots = $$("[data-shot]", vshow);
    const dots = $$(".vshow__dots i", vshow);
    const num = $("[data-show-num]", vshow);
    const snip = $("[data-snip]", vshow);
    const snipIco = $("[data-snip-ico]", vshow);
    const snipTitle = $("[data-snip-title]", vshow);
    const snipSub = $("[data-snip-sub]", vshow);
    // Small product snippets on each photo (sample data)
    const snips = [
      { icon: "building-2", tone: "", title: "18 of 21 units occupied", sub: "Portfolio overview" },
      { icon: "user-plus", tone: "", title: "2 new applications", sub: "14 Birch Lane · Listed" },
      { icon: "file-pen-line", tone: "", title: "Lease signed", sub: "Riverside Lofts · Unit 5" },
      { icon: "banknote", tone: "green", title: "Rent received · $1,450", sub: "Maple Court · Unit 3B" },
      { icon: "wrench", tone: "amber", title: "Service request in progress", sub: "Kitchen sink · Oak Street" },
      { icon: "file-spreadsheet", tone: "", title: "Rent Roll exported", sub: "Report downloaded to Excel" }
    ];
    let active = -1;
    const setStep = (i) => {
      if (i === active) return;
      active = i;
      steps.forEach((s, n) => s.classList.toggle("is-active", n === i));
      shots.forEach((s, n) => s.classList.toggle("is-active", n === i));
      dots.forEach((d, n) => d.classList.toggle("is-active", n === i));
      if (num) num.textContent = String(i + 1).padStart(2, "0");
      const s = snips[i];
      if (snip && s) {
        snipIco.className = "snip__ico" + (s.tone ? " snip__ico--" + s.tone : "");
        snipIco.innerHTML = `<svg class="i"><use href="#i-${s.icon}"/></svg>`;
        snipTitle.textContent = s.title;
        snipSub.textContent = s.sub;
        snip.classList.remove("is-swap"); void snip.offsetWidth; snip.classList.add("is-swap");
      }
    };
    setStep(0);
    if (hasGsap) {
      steps.forEach((step, i) => ScrollTrigger.create({ trigger: step, start: "top 55%", end: "bottom 55%", onToggle: (self) => { if (self.isActive) setStep(i); } }));
    } else if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) setStep(steps.indexOf(e.target)); }), { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach((s) => io.observe(s));
    }
    $$("[data-feature-link]").forEach((a) => a.addEventListener("click", (e) => {
      const step = steps[Number(a.dataset.featureLink)];
      if (!step) return;
      e.preventDefault();
      step.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: desktopMQ.matches ? "center" : "start" });
    }));
  }

  /* ---------------------------------------------------------------------
     Features explorer: list + photo stage, auto-advancing
     --------------------------------------------------------------------- */
  const fx = $("[data-fx]");
  if (fx) {
    const items = $$(".fx__item", fx);
    const tabs = $$("[data-fx-tab]", fx);
    const imgs = $$("[data-fx-img]", fx);
    const bars = tabs.map((t) => $(".fx__bar i", t));
    const num = $("[data-fx-num]", fx);
    const snip = $("[data-snip]", fx);
    const snipIco = $("[data-snip-ico]", fx);
    const snipTitle = $("[data-snip-title]", fx);
    const snipSub = $("[data-snip-sub]", fx);
    // Small product snippets on each photo (sample data)
    const snips = [
      { icon: "building-2", tone: "", title: "18 of 21 units occupied", sub: "Portfolio overview" },
      { icon: "user-plus", tone: "", title: "2 new applications", sub: "14 Birch Lane · Listed" },
      { icon: "file-pen-line", tone: "", title: "Lease signed", sub: "Riverside Lofts · Unit 5" },
      { icon: "banknote", tone: "green", title: "Rent received · $1,450", sub: "Maple Court · Unit 3B" },
      { icon: "wrench", tone: "amber", title: "Request in progress", sub: "Kitchen sink · Oak Street" },
      { icon: "file-spreadsheet", tone: "", title: "Rent Roll exported", sub: "Downloaded to Excel" }
    ];
    const DUR = 6500;
    fx.style.setProperty("--fx-dur", DUR / 1000 + "s");
    let cur = 0;
    let timer;
    let paused = false;
    let visible = false;
    const set = (i) => {
      cur = i;
      items.forEach((it, n) => it.classList.toggle("is-active", n === i));
      tabs.forEach((t, n) => { t.setAttribute("aria-selected", String(n === i)); t.tabIndex = n === i ? 0 : -1; });
      imgs.forEach((im, n) => im.classList.toggle("is-active", n === i));
      bars.forEach((b) => b.classList.remove("is-run"));
      void bars[i].offsetWidth;
      if (!reduceMotion && !paused && visible) bars[i].classList.add("is-run");
      if (num) num.textContent = String(i + 1).padStart(2, "0");
      const s = snips[i];
      if (snip && s) {
        snipIco.className = "snip__ico" + (s.tone ? " snip__ico--" + s.tone : "");
        snipIco.innerHTML = `<svg class="i"><use href="#i-${s.icon}"/></svg>`;
        snipTitle.textContent = s.title;
        snipSub.textContent = s.sub;
        snip.classList.remove("is-swap"); void snip.offsetWidth; snip.classList.add("is-swap");
      }
    };
    const schedule = () => {
      clearTimeout(timer);
      if (paused || !visible || reduceMotion) return;
      timer = setTimeout(() => { set((cur + 1) % items.length); schedule(); }, DUR);
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { set(i); schedule(); });
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); const n = (i + 1) % tabs.length; set(n); tabs[n].focus(); schedule(); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); const n = (i - 1 + tabs.length) % tabs.length; set(n); tabs[n].focus(); schedule(); }
      });
    });
    if (finePointer) {
      fx.addEventListener("mouseenter", () => { paused = true; clearTimeout(timer); fx.classList.add("is-paused"); });
      fx.addEventListener("mouseleave", () => { paused = false; fx.classList.remove("is-paused"); set(cur); schedule(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) { set(cur); schedule(); } else clearTimeout(timer); }, { threshold: 0.35 }).observe(fx);
    }
    // Deep links from the Features menu (index.html#feat-N)
    const fromHash = () => {
      const m = /^#feat-(\d)$/.exec(location.hash);
      if (!m) return;
      const i = Math.min(items.length - 1, Number(m[1]));
      set(i); schedule();
      $("#features").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    };
    set(0);
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* ---------------------------------------------------------------------
     Platform in a minute: chaptered auto-playing story
     --------------------------------------------------------------------- */
  const mp = $("[data-mplayer]");
  if (mp) {
    const scenes = $$("[data-scene]", mp);
    const chaps = $$("[data-chap]", mp);
    const bars = chaps.map((c) => $(".mchap__bar i", c));
    const playBtn = $("[data-mplay]", mp);
    const timeEl = $("[data-mtime]", mp);
    const SCENE = 12000;
    const total = SCENE * scenes.length;
    mp.style.setProperty("--scene-dur", SCENE / 1000 + "s");
    let cur = 0;
    let elapsed = 0;
    let last = 0;
    let playing = false;
    let raf;
    let started = false;
    const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    const setScene = (i) => {
      cur = i;
      scenes.forEach((s, n) => s.classList.toggle("is-active", n === i));
      chaps.forEach((c, n) => c.classList.toggle("is-active", n === i));
      bars.forEach((b, n) => { b.classList.remove("is-run"); b.style.transform = n < i ? "scaleX(1)" : ""; });
      void bars[i].offsetWidth;
      bars[i].style.transform = "";
      if (playing) bars[i].classList.add("is-run");
      elapsed = 0;
      timeEl.textContent = fmt(i * SCENE) + " / " + fmt(total);
    };
    const tick = (t) => {
      if (!playing) return;
      if (last) elapsed += t - last;
      last = t;
      timeEl.textContent = fmt(Math.min(total, cur * SCENE + elapsed)) + " / " + fmt(total);
      if (elapsed >= SCENE) {
        if (cur < scenes.length - 1) setScene(cur + 1);
        else { pause(); bars[cur].style.transform = "scaleX(1)"; return; }
      }
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (cur === scenes.length - 1 && elapsed >= SCENE) setScene(0);
      playing = true; last = 0;
      mp.classList.remove("is-paused");
      playBtn.setAttribute("aria-label", "Pause");
      bars[cur].classList.add("is-run");
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      playing = false;
      mp.classList.add("is-paused");
      playBtn.setAttribute("aria-label", "Play");
      cancelAnimationFrame(raf);
    };
    playBtn.addEventListener("click", () => (playing ? pause() : play()));
    chaps.forEach((c, i) => c.addEventListener("click", () => { setScene(i); if (!playing) play(); else bars[i].classList.add("is-run"); }));
    setScene(0);
    pause();
    if ("IntersectionObserver" in window && !reduceMotion) {
      new IntersectionObserver((en) => {
        const vis = en[0].isIntersecting;
        if (vis && !started) { started = true; play(); }
        else if (!vis && playing) pause();
      }, { threshold: 0.45 }).observe(mp);
    }
  }

  /* ---------------------------------------------------------------------
     Resources page: video library with filter + modal player
     --------------------------------------------------------------------- */
  const lib = $("[data-vlib]");
  if (lib) {
    const base = "https://prptlgnttrainingcontent.blob.core.windows.net/training-content/videos/";
    const grid = $("[data-vlib-grid]", lib);
    const filters = $$("[data-vfilter]", lib);
    const modal = $("[data-vmodal]");
    const mVideo = $("[data-vmodal-video]", modal);
    const mTitle = $("[data-vmodal-title]", modal);
    const mDesc = $("[data-vmodal-desc]", modal);
    let lastFocus = null;
    const cards = $$("[data-video]", grid);
    filters.forEach((f) => f.addEventListener("click", () => {
      const cat = f.dataset.vfilter;
      filters.forEach((x) => { const on = x === f; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", String(on)); });
      cards.forEach((c) => { c.hidden = cat !== "all" && c.dataset.cat !== cat; });
    }));
    const open = (card) => {
      lastFocus = card;
      const slug = card.dataset.video;
      mTitle.textContent = card.dataset.title;
      mDesc.textContent = card.dataset.desc;
      mVideo.poster = base + slug + "/" + slug + ".jpg";
      mVideo.src = base + slug + "/" + slug + ".mp4";
      modal.hidden = false;
      document.body.classList.add("is-locked");
      const p = mVideo.play(); if (p && p.catch) p.catch(() => {});
      $("[data-vmodal-close]", modal).focus();
    };
    const close = () => {
      mVideo.pause(); mVideo.removeAttribute("src"); mVideo.load();
      modal.hidden = true;
      document.body.classList.remove("is-locked");
      if (lastFocus) lastFocus.focus();
    };
    cards.forEach((c) => c.addEventListener("click", () => open(c)));
    $$("[data-vmodal-close]", modal).forEach((b) => b.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  }

  // Buttons elsewhere on the page that open the floating Ramla chat
  $$("[data-open-ramla]").forEach((b) => b.addEventListener("click", () => { const t = $("[data-rfab-toggle]"); if (t && t.getAttribute("aria-expanded") !== "true") t.click(); }));

  /* ---------------------------------------------------------------------
     Count-up numbers when they scroll into view
     --------------------------------------------------------------------- */
  $$("[data-count-scope]").forEach((scope) => {
    if (!motion || !("IntersectionObserver" in window)) return;
    $$("[data-count]", scope).forEach((el) => { el.textContent = "0"; });
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); runCounters(scope); } }, { threshold: 0.3 });
    io.observe(scope);
  });

  /* ---------------------------------------------------------------------
     Back to top + mobile trial bar
     --------------------------------------------------------------------- */
  const trialbar = $("[data-trialbar]");
  const firstSection = $("main > section");
  const footer = $(".footer");
  const toTop = $("[data-to-top]");
  const ring = $("[data-to-top-ring]");
  const onScrollUi = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pastHero = firstSection ? y > firstSection.offsetHeight - window.innerHeight * 0.3 : y > 400;
    const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
    if (trialbar) trialbar.classList.toggle("is-visible", pastHero && !nearFooter);
    if (toTop) {
      toTop.classList.toggle("is-visible", y > window.innerHeight);
      ring.style.strokeDashoffset = String(138.2 * (1 - Math.min(1, y / Math.max(1, max))));
    }
  };
  onScrollUi();
  window.addEventListener("scroll", onScrollUi, { passive: true });
  if (toTop) toTop.addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });

  /* ---------------------------------------------------------------------
     Page loader (first visit per session) then the hero intro
     --------------------------------------------------------------------- */
  const loader = $("[data-loader]");
  let heroStart = () => { startHero(); startRpop(); };
  let loaderFinished = false;
  const skipLoader = document.documentElement.classList.contains("no-loader");
  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;
    try { sessionStorage.setItem("ptLoaderSeen", "1"); } catch (e) { /* storage unavailable */ }
    setTimeout(() => {
      if (loader) loader.classList.add("is-done");
      document.documentElement.classList.remove("is-loading");
      heroStart();
      if (loader) setTimeout(() => loader.remove(), 1200);
    }, reduceMotion || skipLoader ? 0 : 250);
  };
  let pageLoaded = skipLoader;
  let buildDone = skipLoader || reduceMotion || !loader;
  const tryFinish = () => { if (pageLoaded && buildDone) finishLoader(); };
  if (!pageLoaded) (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { pageLoaded = true; tryFinish(); });
  const barFill = loader && $(".loader__bar i", loader);
  if (barFill && !buildDone) barFill.addEventListener("animationend", () => { buildDone = true; tryFinish(); });
  tryFinish();
  setTimeout(finishLoader, 3500);

  if (!motion) return;

  /* ---------------------------------------------------------------------
     Motion (GSAP)
     --------------------------------------------------------------------- */
  const heroTl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
  heroStart = () => { heroTl.play(); startHero(); startRpop(); };
  heroTl
    .from(".vhero [data-hero-in], .phero [data-hero-in]", { y: 26, opacity: 0, duration: 1, stagger: 0.08 }, 0.1)
    .from(".vhero__title .word > span, .phero__title .word > span", { yPercent: 110, duration: 1.1, stagger: 0.05 }, 0.15);

  $$("[data-split]").forEach((el) => {
    if (el.closest(".vhero, .phero")) return;
    gsap.from($$(".word > span", el), { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.04, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%", once: true,
    onEnter: (batch) => gsap.fromTo(batch, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true })
  });
  if ($(".vshow__sticky")) gsap.from(".vshow__sticky", { y: 60, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".vshow", start: "top 75%", once: true } });
  if ($(".vramla .chat")) gsap.from(".vramla .chat", { y: 60, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".vramla", start: "top 70%", once: true } });
  if ($(".mscreen")) gsap.from(".mscreen", { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".minute", start: "top 75%", once: true } });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
