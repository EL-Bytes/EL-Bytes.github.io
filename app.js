// Portfolio Controller — Works seamlessly on both index.html and projects.html

(() => {
  const D = PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ── TOAST ──
  let toastT = null;
  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2400);
  }

  // ── THEME TOGGLE (CRISP SVG SUN / MOON) ──
  const SUN_SVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const themeBtn = $("#themeToggle");
  const initTheme =
    document.documentElement.getAttribute("data-theme") ||
    localStorage.getItem("msa_theme") ||
    "dark";
  document.documentElement.setAttribute("data-theme", initTheme);
  if (themeBtn) {
    themeBtn.innerHTML = initTheme === "light" ? MOON_SVG : SUN_SVG;
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("msa_theme", next);
      themeBtn.innerHTML = next === "light" ? MOON_SVG : SUN_SVG;
    });
  }

  // ── INTERACTIVE FLOATING NAVBAR (SLIDING PILL + PROGRESS BAR + MOBILE HAMBURGER) ──
  const navWrap = $("#navWrap");
  const navLinks = $("#navLinks");
  const navPillBg = $("#navPillBg");
  const navProgressBar = $("#navProgressBar");
  const mobileToggle = $("#mobileToggle");

  function moveNavPill(el) {
    if (!navPillBg || !navLinks || window.innerWidth <= 960) return;
    if (!el) { navPillBg.style.opacity = "0"; return; }
    navPillBg.style.opacity = "1";
    navPillBg.style.width = `${el.offsetWidth}px`;
    navPillBg.style.transform = `translateX(${el.offsetLeft - 4}px)`;
  }

  if (navLinks) {
    const anchors = $$("a", navLinks);
    anchors.forEach((a) => {
      a.addEventListener("mouseenter", () => moveNavPill(a));
      a.addEventListener("focus", () => moveNavPill(a));
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileToggle?.classList.remove("open");
      });
    });
    navLinks.addEventListener("mouseleave", () => moveNavPill($("a.active", navLinks)));
    window.addEventListener("resize", () => moveNavPill($("a.active", navLinks)));
    requestAnimationFrame(() => moveNavPill($("a.active", navLinks)));
  }

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      mobileToggle.classList.toggle("open", open);
    });
    document.addEventListener("click", (e) => {
      if (navLinks.classList.contains("open") && !navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
        navLinks.classList.remove("open");
        mobileToggle.classList.remove("open");
      }
    });
  }

  function updateScrollBar() {
    const y = window.scrollY;
    navWrap?.classList.toggle("scrolled", y > 16);
    if (navProgressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      navProgressBar.style.width = `${pct}%`;
    }
  }
  window.addEventListener("scroll", () => window.requestAnimationFrame(updateScrollBar), { passive: true });
  updateScrollBar();

  // ── HERO HYDRATION (index.html) ──
  if ($("#heroAvail")) $("#heroAvail").textContent = D.profile.availability;
  if ($("#heroAvailNote")) $("#heroAvailNote").textContent = D.profile.availabilityNote;
  if ($("#heroRole")) $("#heroRole").textContent = D.profile.headline;
  if ($("#heroBio")) $("#heroBio").textContent = D.profile.subline;

  // ── LIGHTBOX ──
  let lbList = [];
  let lbIdx = 0;
  const lb = $("#lightbox");
  function openLightbox(items, idx = 0) {
    lbList = items;
    lbIdx = idx;
    syncLightbox();
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function syncLightbox() {
    if (!lbList.length) return;
    const it = lbList[lbIdx];
    $("#lbImg").src = it.src;
    $("#lbImg").alt = it.caption || "";
    $("#lbCaption").textContent = `${lbIdx + 1} / ${lbList.length}  —  ${it.caption || ""}`;
    $("#lbPrev").style.display = lbList.length > 1 ? "grid" : "none";
    $("#lbNext").style.display = lbList.length > 1 ? "grid" : "none";
  }
  function closeLightbox() {
    lb.classList.remove("open");
    if (!$("#projectModal")?.classList.contains("open")) document.body.style.overflow = "";
  }
  $("#lbClose")?.addEventListener("click", closeLightbox);
  $("#lbPrev")?.addEventListener("click", () => { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; syncLightbox(); });
  $("#lbNext")?.addEventListener("click", () => { lbIdx = (lbIdx + 1) % lbList.length; syncLightbox(); });
  lb?.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });

  // ── PROJECT DETAIL MODAL ──
  const modal = $("#projectModal");
  function openModal(id) {
    const p = D.projects.find((x) => x.id === id);
    if (!p || !modal) return;
    $("#modalMeta").textContent = `#${p.num} · ${p.course} · ${p.year}`;
    $("#modalTitle").textContent = p.title;

    const linksHtml = p.links.length
      ? `<div class="hero-actions" style="margin-bottom:18px">
          ${p.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" class="btn ${l.type === "live" ? "btn-primary" : "btn-outline"} btn-sm">${esc(l.label)} ↗</a>`).join("")}
        </div>`
      : "";

    const containClass = p.coverFit === "contain-light" ? "contain" : "";
    $("#modalBody").innerHTML = `
      ${linksHtml}
      <div class="modal-gallery">
        ${p.screenshots.map((s, i) => `
          <figure class="modal-shot" data-mi="${i}">
            <div class="modal-shot-img ${containClass}">
              <img src="${esc(s.src)}" alt="${esc(s.caption)}" loading="lazy" />
            </div>
            <figcaption>${esc(s.caption)}</figcaption>
          </figure>`).join("")}
      </div>
      <div class="spec-grid">
        <div class="spec-box"><label>System Developed</label><div>${esc(p.systemDeveloped)}</div></div>
        <div class="spec-box"><label>Role &amp; Context</label><div>${esc(p.role)}</div></div>
        <div class="spec-box"><label>Tech Stack</label><div>${esc(p.languages)}</div></div>
        <div class="spec-box"><label>OS / Platform</label><div>${esc(p.os)}</div></div>
        <div class="spec-box" style="grid-column:1 / -1"><label>Database / Data Layer</label><div>${esc(p.database)}</div></div>
      </div>
      <div class="detail-stack">
        ${p.details.map((d) => `<div class="detail-row"><strong>${esc(d.lead)}:</strong> ${esc(d.text)}</div>`).join("")}
      </div>
      <div class="tag-list" style="margin-bottom:0">
        ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
      </div>`;

    $$(".modal-shot", modal).forEach((el) =>
      el.addEventListener("click", () => openLightbox(p.screenshots, Number(el.dataset.mi)))
    );
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal?.classList.remove("open");
    document.body.style.overflow = "";
  }
  $("#modalClose")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lb?.classList.contains("open")) closeLightbox();
      else if (modal?.classList.contains("open")) closeModal();
    } else if (lb?.classList.contains("open")) {
      if (e.key === "ArrowLeft") $("#lbPrev")?.click();
      if (e.key === "ArrowRight") $("#lbNext")?.click();
    }
  });

  // ── SHARED PROJECT CARD MARKUP ──
  const projCats = [
    { key: "all", label: `All (${D.projects.length})` },
    { key: "cybersecurity", label: "Cybersecurity" },
    { key: "web", label: "Web & Back-End" },
    { key: "mobile-iot", label: "Mobile & IoT" },
    { key: "networking", label: "Networking" },
    { key: "forensics", label: "Forensics & Academic" },
  ];

  function projectCardHtml(p, fullTitle = false) {
    const fitCls = p.coverFit === "contain-light" ? "contain-light" : "";
    const firstLink = p.links[0]
      ? `<a href="${esc(p.links[0].url)}" target="_blank" rel="noopener" class="link-subtle">${p.links[0].type === "live" ? "Live Site ↗" : p.links[0].type === "pdf" ? "Report PDF ↗" : "GitHub ↗"}</a>`
      : `<span class="link-subtle">${p.screenshots.length} ${p.screenshots.length === 1 ? "image" : "images"}</span>`;

    return `
      <article class="proj-card frost">
        <div class="proj-media ${fitCls}" data-open="${esc(p.id)}" title="Inspect project details">
          <img src="${esc(p.screenshots[0].src)}" alt="${esc(p.screenshots[0].caption)}" loading="lazy" />
        </div>
        <div class="proj-body">
          <div class="proj-meta-row">
            <span>${esc(p.categoryLabel)}</span>
            <span>#${esc(p.num)} · ${esc(p.year)}</span>
          </div>
          <h3>${esc(fullTitle ? p.title : p.shortTitle)}</h3>
          <p class="proj-summary">${esc(p.tagline)}</p>
          <div class="tag-list">
            ${p.tags.slice(0, fullTitle ? 5 : 4).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>
          <div class="proj-footer">
            <button class="link-action" data-open="${esc(p.id)}">View details →</button>
            ${firstLink}
          </div>
        </div>
      </article>`;
  }

  // ── PROJECTS SLIDER (index.html) OR FULL GRID (projects.html) ──
  const sliderEl = $("#projectSlider");
  const gridEl = $("#projectsGrid");
  const filterWrap = $("#projectFilters");

  if (filterWrap && (sliderEl || gridEl)) {
    let activeCat = "all";
    let searchQ = "";
    let visible = [];
    const counterEl = $("#projCounter");
    const dotsEl = $("#projectDots");

    function updateCounter() {
      if (!counterEl || !sliderEl) return;
      if (!visible.length) { counterEl.textContent = "00 / 00"; return; }
      const maxScroll = Math.max(0, sliderEl.scrollWidth - sliderEl.clientWidth);
      const idx = maxScroll > 0
        ? Math.min(visible.length - 1, Math.max(0, Math.round((sliderEl.scrollLeft / maxScroll) * (visible.length - 1))))
        : 0;
      counterEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
      if (dotsEl) $$(".slider-dot", dotsEl).forEach((d, i) => d.classList.toggle("active", i === idx));
    }

    function renderProjects() {
      filterWrap.innerHTML = projCats
        .map((c) => `<button class="tab-btn ${activeCat === c.key ? "active" : ""}" data-cat="${c.key}">${esc(c.label)}</button>`)
        .join("");
      $$("button", filterWrap).forEach((b) =>
        b.addEventListener("click", () => { activeCat = b.dataset.cat; renderProjects(); })
      );

      const q = searchQ.trim().toLowerCase();
      visible = D.projects.filter((p) => {
        if (activeCat !== "all" && p.category !== activeCat) return false;
        if (!q) return true;
        return [p.title, p.course, p.tagline, p.languages, p.os, ...p.tags, ...p.details.map((d) => d.text)]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });

      const target = sliderEl || gridEl;
      if (!visible.length) {
        target.innerHTML = `<div class="frost" style="padding:28px;border-radius:14px;width:100%;color:var(--text-body)">No projects found matching "<strong>${esc(searchQ)}</strong>".</div>`;
        updateCounter();
        return;
      }

      target.innerHTML = visible.map((p) => projectCardHtml(p, Boolean(gridEl))).join("");
      $$("[data-open]", target).forEach((el) =>
        el.addEventListener("click", () => openModal(el.dataset.open))
      );

      if (sliderEl) {
        if (dotsEl) {
          dotsEl.innerHTML = visible
            .map((_, i) => `<button class="slider-dot ${i === 0 ? "active" : ""}" data-di="${i}" aria-label="Slide ${i + 1}"></button>`)
            .join("");
          $$(".slider-dot", dotsEl).forEach((d) =>
            d.addEventListener("click", () => {
              const maxScroll = Math.max(0, sliderEl.scrollWidth - sliderEl.clientWidth);
              const ratio = visible.length > 1 ? Number(d.dataset.di) / (visible.length - 1) : 0;
              sliderEl.scrollTo({ left: maxScroll * ratio, behavior: "smooth" });
            })
          );
        }
        sliderEl.scrollLeft = 0;
        updateCounter();
      }
    }

    sliderEl?.addEventListener("scroll", () => window.requestAnimationFrame(updateCounter));
    $("#projPrev")?.addEventListener("click", () => {
      const maxScroll = Math.max(0, sliderEl.scrollWidth - sliderEl.clientWidth);
      if (sliderEl.scrollLeft <= 4) {
        sliderEl.scrollTo({ left: maxScroll, behavior: "smooth" });
        return;
      }
      const step = sliderEl.firstElementChild ? sliderEl.firstElementChild.offsetWidth + 20 : 400;
      sliderEl.scrollBy({ left: -step, behavior: "smooth" });
    });
    $("#projNext")?.addEventListener("click", () => {
      const maxScroll = Math.max(0, sliderEl.scrollWidth - sliderEl.clientWidth);
      if (sliderEl.scrollLeft >= maxScroll - 4) {
        sliderEl.scrollTo({ left: 0, behavior: "smooth" });
        return;
      }
      const step = sliderEl.firstElementChild ? sliderEl.firstElementChild.offsetWidth + 20 : 400;
      sliderEl.scrollBy({ left: step, behavior: "smooth" });
    });
    $("#projectSearch")?.addEventListener("input", (e) => { searchQ = e.target.value; renderProjects(); });
    renderProjects();
  }

  // ── CORE COMPETENCIES (index.html) ──
  const compNav = $("#compNav");
  const compDetail = $("#compDetail");
  if (compNav && compDetail) {
    let ci = 0;
    function renderComp() {
      compNav.innerHTML = D.competencies
        .map((c, i) => `<button class="comp-nav-btn ${i === ci ? "active" : ""}" data-ci="${i}"><span>${esc(c.num)}</span>${esc(c.short)}</button>`)
        .join("");
      $$("button", compNav).forEach((b) =>
        b.addEventListener("click", () => { ci = Number(b.dataset.ci); renderComp(); })
      );

      const c = D.competencies[ci];
      compDetail.innerHTML = `
        <div class="kicker">Domain ${esc(c.num)} of 07</div>
        <h3>${esc(c.title)}</h3>
        <p class="lead">${esc(c.overview)}</p>
        <ul class="comp-list">
          ${c.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}
        </ul>
        <div class="tag-list" style="margin-bottom:0">
          ${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
        </div>`;
    }
    renderComp();
  }

  // ── TECHNOLOGY STACK (index.html) ──
  const stackTabs = $("#stackTabs");
  const stackItems = $("#stackItems");
  if (stackTabs && stackItems) {
    let sk = "languages";
    function renderStack() {
      const all = D.techStacks.flatMap((s) => s.items);
      const tabs = D.techStacks.map((s) => ({ key: s.key, label: `${s.category} (${s.items.length})` }))
        .concat([{ key: "all", label: `All (${all.length})` }]);

      stackTabs.innerHTML = tabs
        .map((t) => `<button class="tab-btn ${sk === t.key ? "active" : ""}" data-sk="${t.key}">${esc(t.label)}</button>`)
        .join("");
      $$("button", stackTabs).forEach((b) =>
        b.addEventListener("click", () => { sk = b.dataset.sk; renderStack(); })
      );

      const items = sk === "all" ? all : (D.techStacks.find((s) => s.key === sk)?.items || []);
      stackItems.innerHTML = items.map((x) => `<span class="stack-pill">${esc(x)}</span>`).join("");
    }
    renderStack();
  }

  // ── AWARDS & HONOURS (index.html) ──
  const awardsList = $("#awardsList");
  if (awardsList) {
    awardsList.innerHTML = D.awards
      .map((a, i) => `
        <article class="award-row frost ${i === 0 ? "featured" : ""}">
          <div class="award-head">
            <span class="award-tag">${esc(a.badge)} · ${esc(a.year)}</span>
            ${a.photo ? `<button class="link-action" style="font-size:0.8rem" data-award-photo="${i}">View booth photo →</button>` : ""}
          </div>
          <h3>${esc(a.title)}</h3>
          <div class="award-org">${esc(a.org)}</div>
          <p>${esc(a.summary)}</p>
        </article>`)
      .join("");

    $$("[data-award-photo]", awardsList).forEach((b) =>
      b.addEventListener("click", () => {
        const a = D.awards[Number(b.dataset.awardPhoto)];
        openLightbox([{ src: a.photo, caption: a.photoCaption }], 0);
      })
    );
  }

  // ── EXPERIENCE, EDUCATION & LANGUAGES (index.html) ──
  const jContent = $("#journeyContent");
  const jTabs = $("#journeyTabs");
  if (jContent && jTabs) {
    let jTab = "experience";
    function renderJourney() {
      $$("button", jTabs).forEach((b) => b.classList.toggle("active", b.dataset.jtab === jTab));

      if (jTab === "experience") {
        jContent.innerHTML = `<div class="exp-grid">
          ${D.workExperience.map((w) => `
            <article class="exp-card frost ${w.highlight ? "highlight" : ""}">
              <span class="exp-badge">${esc(w.badge)}</span>
              <h3>${esc(w.role)}</h3>
              <div class="exp-sub">${esc(w.company)} · ${esc(w.period)}</div>
              <div class="exp-loc">${esc(w.location)}</div>
              <ul>${w.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
            </article>`).join("")}
        </div>`;
      } else if (jTab === "education") {
        jContent.innerHTML = `<div class="exp-grid">
          ${D.education.map((e) => `
            <article class="exp-card frost">
              <span class="exp-badge">${esc(e.result)} · ${esc(e.period)}</span>
              <h3>${esc(e.degree)}</h3>
              <div class="exp-sub">${esc(e.institution)}</div>
              <p style="font-size:0.88rem;color:var(--text-body);margin:8px 0 12px">${esc(e.details)}</p>
              <div class="tag-list" style="margin-bottom:0">${e.highlights.map((h) => `<span class="tag">${esc(h)}</span>`).join("")}</div>
            </article>`).join("")}
        </div>`;
      } else {
        jContent.innerHTML = `
          <div class="lang-row-grid">
            ${D.profile.languages.map((l) => `
              <div class="exp-card frost">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong>${esc(l.name)}</strong>
                  <span class="tag">${esc(l.level)}</span>
                </div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px">${esc(l.note)}</div>
                <div class="lang-bar"><div style="width:${l.pct}%"></div></div>
              </div>`).join("")}
          </div>
          <div class="exp-grid" style="margin-top:0">
            ${D.strengths.map((s) => `
              <div class="exp-card frost">
                <h3>${esc(s.title)}</h3>
                <p style="font-size:0.9rem;color:var(--text-body);margin:6px 0 0">${esc(s.text)}</p>
              </div>`).join("")}
          </div>`;
      }
    }
    $$("button", jTabs).forEach((b) => b.addEventListener("click", () => { jTab = b.dataset.jtab; renderJourney(); }));
    renderJourney();
  }

  // ── COPY EMAIL BUTTONS ──
  $$("[data-copy]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      try { await navigator.clipboard.writeText(val); toast(`Copied: ${val}`); }
      catch { toast(val); }
    })
  );

  // ── TRANSCRIPTS PDF SWITCHER (transcripts.html) ──
  const pdfFrame = $("#pdfFrame");
  if (pdfFrame) {
    const docs = {
      degree: {
        title: "Degree Mini Transcript — UiTM Kampus Arau (CGPA 3.50)",
        src: "assets/transcripts/DEGREE_TRANSCRIPT.pdf",
      },
      diploma: {
        title: "Diploma Academic Transcript — Politeknik Mersing (CGPA 3.61)",
        src: "assets/transcripts/DIPLOMA_TRANSCRIPT.pdf",
      },
    };
    function selectTranscript(key) {
      const doc = docs[key];
      if (!doc) return;
      pdfFrame.src = `${doc.src}#view=FitH`;
      if ($("#pdfTitle")) $("#pdfTitle").textContent = doc.title;
      if ($("#pdfOpenLink")) $("#pdfOpenLink").href = doc.src;
      $$("[data-tcard]").forEach((c) => c.classList.toggle("active", c.dataset.tcard === key));
      $$(".pdf-toolbar [data-view-pdf]").forEach((b) => b.classList.toggle("active", b.dataset.viewPdf === key));
      $$(".t-card [data-view-pdf]").forEach((b) => {
        const active = b.dataset.viewPdf === key;
        b.classList.toggle("btn-primary", active);
        b.classList.toggle("btn-outline", !active);
      });
    }
    $$("[data-view-pdf]").forEach((b) =>
      b.addEventListener("click", () => {
        selectTranscript(b.dataset.viewPdf);
        pdfFrame.scrollIntoView({ behavior: "smooth", block: "nearest" });
      })
    );
  }

  // ── DESKTOP CURSOR GLOW, CHARACTER PARALLAX & CYCLING SPECIALTY ──
  const cursorGlow = $("#cursorGlow");
  const heroChar = $("#heroCharacter");
  if (window.matchMedia("(pointer: fine)").matches && (cursorGlow || heroChar)) {
    window.addEventListener("mousemove", (e) => {
      if (cursorGlow) {
        cursorGlow.style.opacity = "1";
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      }
      if (heroChar && window.innerWidth > 960) {
        const rx = (e.clientX / window.innerWidth - 0.5) * 14;
        const ry = (e.clientY / window.innerHeight - 0.5) * 10;
        heroChar.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      }
    });
  }

  const rotatingTitle = $("#heroRotatingTitle");
  if (rotatingTitle) {
    const titles = [
      "Cybersecurity &<br />ML Honeypot Dev",
      "Network &amp; Cisco<br />Infrastructure Eng.",
      "Full-Stack, Mobile<br />&amp; ESP32 IoT Builder",
    ];
    let tIdx = 0;
    setInterval(() => {
      tIdx = (tIdx + 1) % titles.length;
      rotatingTitle.style.opacity = "0";
      setTimeout(() => {
        rotatingTitle.innerHTML = titles[tIdx];
        rotatingTitle.style.opacity = "1";
      }, 220);
    }, 3400);
  }

  // ── ACTIVE NAV SCROLL SPY (index.html only) ──
  if (document.body.dataset.page === "home") {
    const sections = $$("main section[id]");
    const linkMap = new Map($$("#navLinks a[href^='#']").map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          linkMap.forEach((a) => a.classList.remove("active"));
          const activeLink = linkMap.get(en.target.id);
          if (activeLink) {
            activeLink.classList.add("active");
            moveNavPill(activeLink);
          }
        }
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach((s) => io.observe(s));
  }
})();
