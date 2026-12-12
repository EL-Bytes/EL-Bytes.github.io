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

  // ── DARK EDITORIAL MODE LOCKED ──
  document.documentElement.setAttribute("data-theme", "dark");
  localStorage.removeItem("msa_theme");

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

  // ── SMOOTH PANEL MORPH TRANSITION HELPER ──
  function swapAnimated(el, renderFn, animate = true) {
    if (!el || !animate) {
      renderFn();
      return;
    }
    el.classList.remove("panel-enter");
    el.classList.add("panel-exit");
    window.setTimeout(() => {
      renderFn();
      el.classList.remove("panel-exit");
      void el.offsetWidth;
      el.classList.add("panel-enter");
    }, 150);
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

    function renderProjects(animate = false) {
      filterWrap.innerHTML = projCats
        .map((c) => `<button class="tab-btn ${activeCat === c.key ? "active" : ""}" data-cat="${c.key}">${esc(c.label)}</button>`)
        .join("");
      $$("button", filterWrap).forEach((b) =>
        b.addEventListener("click", () => {
          if (activeCat === b.dataset.cat) return;
          activeCat = b.dataset.cat;
          renderProjects(true);
        })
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
      swapAnimated(target, () => {
        if (!visible.length) {
          target.innerHTML = `<div class="frost" style="padding:28px;border-radius:14px;width:100%;color:var(--text-body)">No projects found matching "<strong>${esc(searchQ)}</strong>".</div>`;
          updateCounter();
          return;
        }

        target.innerHTML = visible.map((p) => projectCardHtml(p, Boolean(gridEl))).join("");
        $$(".proj-card", target).forEach((c, idx) => c.style.setProperty("--stagger", `${Math.min(idx, 10) * 40}ms`));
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
      }, animate);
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
    function renderComp(animate = false) {
      compNav.innerHTML = D.competencies
        .map((c, i) => `<button class="comp-nav-btn ${i === ci ? "active" : ""}" data-ci="${i}"><span>${esc(c.num)}</span>${esc(c.short)}</button>`)
        .join("");
      $$("button", compNav).forEach((b) =>
        b.addEventListener("click", () => {
          const next = Number(b.dataset.ci);
          if (next === ci) return;
          ci = next;
          renderComp(true);
        })
      );

      const c = D.competencies[ci];
      swapAnimated(compDetail, () => {
        compDetail.innerHTML = `
          <div class="kicker">Domain ${esc(c.num)} of 07</div>
          <h3>${esc(c.title)}</h3>
          <p class="lead">${esc(c.overview)}</p>
          <ul class="comp-list">
            ${c.points.map((pt, idx) => `<li style="--stagger:${idx * 55}ms">${esc(pt)}</li>`).join("")}
          </ul>
          <div class="tag-list" style="margin-bottom:0">
            ${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>`;
      }, animate);
    }
    renderComp(false);
  }

  // ── TECHNOLOGY STACK (index.html) ──
  const stackTabs = $("#stackTabs");
  const stackItems = $("#stackItems");
  if (stackTabs && stackItems) {
    let sk = "languages";
    function renderStack(animate = false) {
      const all = D.techStacks.flatMap((s) => s.items);
      const tabs = D.techStacks.map((s) => ({ key: s.key, label: `${s.category} (${s.items.length})` }))
        .concat([{ key: "all", label: `All (${all.length})` }]);

      stackTabs.innerHTML = tabs
        .map((t) => `<button class="tab-btn ${sk === t.key ? "active" : ""}" data-sk="${t.key}">${esc(t.label)}</button>`)
        .join("");
      $$("button", stackTabs).forEach((b) =>
        b.addEventListener("click", () => {
          if (sk === b.dataset.sk) return;
          sk = b.dataset.sk;
          renderStack(true);
        })
      );

      const items = sk === "all" ? all : (D.techStacks.find((s) => s.key === sk)?.items || []);
      swapAnimated(stackItems, () => {
        stackItems.innerHTML = items
          .map((x, idx) => `<span class="stack-pill" style="--stagger:${Math.min(idx, 18) * 22}ms">${esc(x)}</span>`)
          .join("");
      }, animate);
    }
    renderStack(false);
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
          <h3>${a.titleHtml ? a.titleHtml : esc(a.title)}</h3>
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
    function renderJourney(animate = false) {
      $$("button", jTabs).forEach((b) => b.classList.toggle("active", b.dataset.jtab === jTab));

      swapAnimated(jContent, () => {
        if (jTab === "experience") {
          jContent.innerHTML = `<div class="exp-grid">
            ${D.workExperience.map((w, idx) => `
              <article class="exp-card frost ${w.highlight ? "highlight" : ""}" style="--stagger:${idx * 65}ms">
                <span class="exp-badge">${esc(w.badge)}</span>
                <h3>${esc(w.role)}</h3>
                <div class="exp-sub">${esc(w.company)} · ${esc(w.period)}</div>
                <div class="exp-loc">${esc(w.location)}</div>
                <ul>${w.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
              </article>`).join("")}
          </div>`;
        } else if (jTab === "education") {
          jContent.innerHTML = `<div class="exp-grid">
            ${D.education.map((e, idx) => `
              <article class="exp-card frost" style="--stagger:${idx * 65}ms">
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
              ${D.profile.languages.map((l, idx) => `
                <div class="exp-card frost" style="--stagger:${idx * 55}ms">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                    <strong>${esc(l.name)}</strong>
                    <span class="tag">${esc(l.level)}</span>
                  </div>
                  <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px">${esc(l.note)}</div>
                  <div class="lang-bar"><div style="width:${l.pct}%"></div></div>
                </div>`).join("")}
            </div>
            <div class="exp-grid" style="margin-top:0">
              ${D.strengths.map((s, idx) => `
                <div class="exp-card frost" style="--stagger:${(idx + 3) * 55}ms">
                  <h3>${esc(s.title)}</h3>
                  <p style="font-size:0.9rem;color:var(--text-body);margin:6px 0 0">${esc(s.text)}</p>
                </div>`).join("")}
            </div>`;
        }
      }, animate);
    }
    $$("button", jTabs).forEach((b) => b.addEventListener("click", () => {
      if (jTab === b.dataset.jtab) return;
      jTab = b.dataset.jtab;
      renderJourney(true);
    }));
    renderJourney(false);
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

  // ── INTERACTIVE CYBER MESH CANVAS ──
  const canvas = $("#cyberCanvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const isSmall = window.innerWidth < 768;
    const count = isSmall ? 26 : 44;
    const maxDist = isSmall ? 125 : 150;
    const mouse = { x: -9999, y: -9999 };

    function resizeCanvas() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    if (window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      });
    } else {
      window.addEventListener("touchstart", (e) => {
        if (e.touches[0]) { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; }
      }, { passive: true });
      window.addEventListener("touchmove", (e) => {
        if (e.touches[0]) { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; }
      }, { passive: true });
      window.addEventListener("touchend", () => { mouse.x = -9999; mouse.y = -9999; }, { passive: true });
    }

    const nodes = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: idx % 3 === 0 ? 2 : 1.35,
      indigo: idx % 4 === 0,
    }));

    function drawMesh() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        const mdx = mouse.x - n.x;
        const mdy = mouse.y - n.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < 170) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - mDist / 170) * 0.25})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < maxDist) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - d / maxDist) * 0.18})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.indigo ? "rgba(129, 140, 248, 0.72)" : "rgba(94, 234, 212, 0.72)";
        ctx.fill();
      }
      window.requestAnimationFrame(drawMesh);
    }
    drawMesh();
  }

  // ── ANIMATED STAT COUNTERS ──
  $$("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const dec = Number(el.dataset.decimals || 0);
    const dur = 950;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(dec);
    }
    requestAnimationFrame(tick);
  });

  // ── INTERACTIVE CS TERMINAL ──
  const termOut = $("#termOutput");
  const termForm = $("#termForm");
  const termInput = $("#termInput");
  if (termOut && termForm && termInput) {
    const cmds = {
      help: [
        "Available commands: <strong>whoami</strong>, <strong>skills</strong>, <strong>fyp</strong>, <strong>intern</strong>, <strong>clear</strong>",
      ],
      whoami: [
        "<strong>Muhammad Suhail Azman (EL)</strong> — Final-year BSc (Hons.) Netcentric Computing @ UiTM Arau",
        "Recognition: <strong>Anugerah Ketua Jabatan (AKJ)</strong> + <strong>Multiple Dean's Lists</strong>",
      ],
      skills: [
        "<strong>Security:</strong> Cowrie Honeypot, ELK/Zeek, OWASP ZAP, Metasploit, Wireshark, Nmap",
        "<strong>Dev &amp; Cloud:</strong> Python/FastAPI, scikit-learn, Laravel/PHP, Flutter, Android, ESP32, Cloudflare",
        "<strong>Network:</strong> Cisco IOS, Firepower 1010, Catalyst 3650, VLAN/QoS, IPsec VPN, Ubuntu 24.04",
      ],
      fyp: [
        "<strong>FALSEDOOR (falsedoor.dev) [In Progress]:</strong> Raspberry Pi 5 Cowrie Honeypot + Random Forest ML (<strong>94.4% CV / 100% test</strong>) + Interactive FastAPI Web Platform (PWA).",
      ],
      intern: [
        "<strong>Availability:</strong> Open for Industrial Training (CST688) starting <strong>1 February 2027</strong>.",
        "<strong>Contact:</strong> suhaaael@outlook.com | github.com/EL-Bytes",
      ],
    };

    function printTerm(lines, cmdText) {
      if (cmdText) {
        const cEl = document.createElement("div");
        cEl.className = "term-line cmd term-anim";
        cEl.textContent = cmdText;
        termOut.appendChild(cEl);
      }
      lines.forEach((html, i) => {
        setTimeout(() => {
          const row = document.createElement("div");
          row.className = "term-line term-anim";
          row.innerHTML = html;
          termOut.appendChild(row);
          termOut.scrollTop = termOut.scrollHeight;
        }, i * 110);
      });
      termOut.scrollTop = termOut.scrollHeight;
    }

    function runCmd(raw) {
      const c = raw.trim().toLowerCase();
      if (!c) return;
      if (c === "clear") {
        termOut.innerHTML = "";
        return;
      }
      if (cmds[c]) {
        printTerm(cmds[c], c);
      } else {
        printTerm([`Command not found: <strong>${esc(c)}</strong>. Try <strong>help</strong>.`], c);
      }
    }

    printTerm(["System initialized. Click a command below or type <strong>help</strong>."], "whoami");
    printTerm(cmds.whoami);

    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runCmd(termInput.value);
      termInput.value = "";
    });
    $$("#termQuick .term-chip").forEach((b) =>
      b.addEventListener("click", () => runCmd(b.dataset.cmd))
    );
  }

  // ── TECH STACK CYBER MARQUEE ──
  const stackMarquee = $("#stackMarquee");
  if (stackMarquee && D.techStacks) {
    const featured = D.techStacks.flatMap((g) => g.items.slice(0, 4));
    const pills = featured.map((t) => `<span class="marquee-pill"><strong>//</strong> ${esc(t)}</span>`).join("");
    stackMarquee.innerHTML = pills + pills;
  }

  // ── 3D TILT, HOLOGRAPHIC CARD SHEEN & SCROLL REVEAL ──
  if (window.matchMedia("(pointer: fine)").matches) {
    let activeTilt = null;
    document.addEventListener("mousemove", (e) => {
      const card = e.target.closest?.(".proj-card, .award-row, .t-card");
      if (activeTilt && activeTilt !== card) {
        activeTilt.style.transform = "";
        activeTilt = null;
      }
      if (!card) return;
      activeTilt = card;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
      const rx = (0.5 - py) * 6;
      const ry = (px - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });
    document.addEventListener("mouseleave", () => {
      if (activeTilt) {
        activeTilt.style.transform = "";
        activeTilt = null;
      }
    });
  }

  const revealTargets = $$("main section:not(.hero)");
  revealTargets.forEach((s) => s.classList.add("reveal"));
  const revIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        revIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.01, rootMargin: "0px 0px -20px 0px" });
  revealTargets.forEach((s) => revIO.observe(s));

  function revealFallback() {
    revealTargets.forEach((s) => {
      if (!s.classList.contains("in") && s.getBoundingClientRect().top < window.innerHeight * 0.95) {
        s.classList.add("in");
      }
    });
  }
  window.addEventListener("scroll", revealFallback, { passive: true });
  revealFallback();
})();
